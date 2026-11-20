import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

export const compactPdfText = text => text.replace(/\s+/g, "");

function pdftotext(pdf, options) {
  const result = spawnSync("pdftotext", [...options, "-enc", "UTF-8", "-", "-"], {
    input: Buffer.from(pdf.output("arraybuffer")), encoding: "utf8", maxBuffer: 16 * 1024 * 1024,
  });
  assert.ifError(result.error); // Missing Poppler is a failed check, never a skipped assertion.
  assert.equal(result.status, 0, `pdftotext failed: ${result.stderr}`);
  return result.stdout;
}

const unescapeXml = value => value.replace(/&(amp|lt|gt|quot|apos);/g,
  (_, entity) => ({ amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" })[entity]);

/** Inspect real rendered text, not /URI metadata or just text starting points. */
export function inspectResearchPdf(pdf, report) {
  const rawText = pdftotext(pdf, ["-raw", "-nopgbrk"]);
  const text = rawText
    .replace(/ZCC DEPOT\s+\/\s+DEMO RESEARCH\s+\d{4}-\d{2}-\d{2}\s+Page \d+ of \d+/g, "")
    .replaceAll(`PLATFORM ARCHITECT DEPOT ${report.companyName}`, "")
    .split(/\r?\n/).filter(line =>
      !/\(continued\)$/.test(line) && !/^\[\d+\] SOURCE$/.test(line) &&
      !/^(?:\d{2}|S)\s*\/\s*DEMO CONVERSATION$/.test(line),
    ).map(line => line.replace(/^WEB /, "")).join("\n");
  const xml = pdftotext(pdf, ["-bbox"]);
  const pages = [...xml.matchAll(/<page width="([\d.]+)" height="([\d.]+)">([\s\S]*?)<\/page>/g)].map(match => ({
    width: Number(match[1]), height: Number(match[2]),
    words: [...match[3].matchAll(/<word xMin="([\d.-]+)" yMin="([\d.-]+)" xMax="([\d.-]+)" yMax="([\d.-]+)">([\s\S]*?)<\/word>/g)].map(word => ({
      xMin: Number(word[1]), yMin: Number(word[2]), xMax: Number(word[3]), yMax: Number(word[4]), text: unescapeXml(word[5]),
    })),
  }));
  assert.equal(pages.length, pdf.getNumberOfPages(), "Every exported page must be inspected");
  for (const [index, page] of pages.entries()) {
    assert.equal(page.width, 612);
    assert.equal(page.height, 792);
    assert.ok(page.words.length > 0, `Page ${index + 1} must contain selectable text`);
    for (const word of page.words) {
      const label = `Page ${index + 1}, ${JSON.stringify(word.text)}`;
      // The nominal margin is 44pt. Helvetica's built-in jsPDF metrics and
      // Poppler's substitute font can differ cumulatively by ~4pt on long lines.
      // Retain a 40pt safe printable margin; exact line widths are checked too.
      assert.ok(word.xMin >= 40 && word.xMax <= 572.1, `${label}: full glyph bounds must stay inside horizontal margins`);
      assert.ok(word.yMin >= 19 && word.yMax <= 772, `${label}: full glyph bounds must stay on the page`);
      // Running headers end above 40pt; footer text starts below 748pt.
      if (word.yMin > 40 && word.yMin < 748) {
        assert.ok(word.yMax <= 730.5, `${label}: body text must not enter the footer area`);
      }
    }
  }
  return { text, rawText, pages };
}

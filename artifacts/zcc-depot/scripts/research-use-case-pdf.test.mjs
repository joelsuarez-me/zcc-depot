import assert from "node:assert/strict";
import { test } from "node:test";
import { jsPDF } from "jspdf";
import { createResearchPdf } from "../src/lib/research-pdf.ts";
import { RESEARCH_AGENDA_HEADINGS, splitResearchAgenda } from "../src/lib/research-agenda.ts";
import { inlineRuns, parsePdfBlocks, pdfText } from "../src/lib/research-pdf-markdown.ts";
import { ResearchPdfLayout } from "../src/lib/research-pdf-layout.ts";
import { researchUseCasePreviews } from "../src/lib/research-pdf-cover.ts";
import { useCaseReport, overflowingUseCaseReport } from "./fixtures/use-case-research.mjs";
import { compactPdfText, inspectResearchPdf } from "./research-pdf-checks.mjs";

for (const [name, report] of [["long", useCaseReport], ["overflowing", overflowingUseCaseReport]]) {
  test(`${name} six-section PDF preserves every use-case detail and wraps inside printable bounds`, () => {
    const sections = splitResearchAgenda(report.markdown).filter(section => section.title !== "Sources");
    assert.deepEqual(sections.map(section => section.title), [...RESEARCH_AGENDA_HEADINGS]);
    assert.equal(parsePdfBlocks(sections[5].markdown).filter(block =>
      block.kind === "heading" && /^Use case \d:/.test(block.text)).length, 3);
    const pdf = createResearchPdf(report);
    const { text, rawText, pages } = inspectResearchPdf(pdf, report);
    const exported = compactPdfText(text);
    assert.ok(pages.length >= 6, "Long use cases must trigger substantial pagination");
    assert.ok(pages.length <= (name === "long" ? 16 : 40), "Wrapping must not create near-empty pages for each line");

    // Compare all original visible content, including middle sentences, not only
    // sentinels. Link labels are visible; their destinations are checked separately.
    const visible = value => inlineRuns(value, report.sources).map(run => run.text).join("");
    const contains = value => assert.ok(exported.includes(compactPdfText(value)),
      `Export lost visible content: ${value.slice(0, 130)}`);
    for (const section of sections) {
      contains(pdfText(section.title));
      for (const block of parsePdfBlocks(section.markdown)) {
        const values = block.kind === "table" ? [...block.headers, ...block.rows.flat()] : [block.text];
        for (const value of values) contains(visible(value));
      }
    }
    contains(report.companyWebsite);
    const sourceText = compactPdfText(text.slice(text.indexOf("\nSources\n")));
    assert.ok(sourceText.length > 0, "Export must include its structured source appendix");
    for (const source of report.sources) {
      contains(source.title);
      assert.ok(sourceText.includes(compactPdfText(source.url)),
        `Source ${source.id} URL must be complete selectable appendix text, not just a body link or annotation`);
      assert.ok(pdf.output().includes(`/URI (${source.url})`), "Full source target must remain clickable");
    }
    let previousEnd = -1;
    for (let n = 1; n <= 3; n++) {
      const start = exported.lastIndexOf(`UC${n}-START`), end = exported.indexOf(`UC${n}-END.`);
      assert.ok(start > previousEnd && end > start, "Use cases must remain complete and in order");
      previousEnd = end;
      const startPage = pages.findLastIndex(page => page.words.some(word => word.text.startsWith(`UC${n}-START`)));
      const endPage = pages.findIndex(page => page.words.some(word => word.text.startsWith(`UC${n}-END`)));
      assert.ok(endPage > startPage, `Use case ${n} must exercise a page break`);
      for (const page of pages.slice(1)) for (const word of page.words.filter(word => /^UC\d-/.test(word.text))) {
        assert.ok(word.yMax - word.yMin >= 9, "Body text must remain readable rather than shrink to fit");
      }
    }
    assert.match(rawText, /TOP 3 Use Cases \(continued\)/);
    for (let n = 1; n <= pages.length; n++) assert.ok(rawText.includes(`Page ${n} of ${pages.length}`));
  });
}

test("wrapping preserves every character of long mixed-style tokens at body and source-card widths", () => {
  const doc = new jsPDF({ unit: "pt", format: "letter" });
  const layout = new ResearchPdfLayout(doc, useCaseReport.companyName, useCaseReport.sources);
  const runs = inlineRuns(`**Setup prerequisites** [1] ${useCaseReport.sources[0].url} final-readable-token`, useCaseReport.sources);
  for (const [width, size, bold] of [[499, 10, false], [231, 8, false], [524, 11.5, true]]) {
    const lines = layout.lines(runs, width, size, bold);
    assert.ok(lines.length > 1);
    assert.equal(compactPdfText(lines.flat().map(run => run.text).join("")),
      compactPdfText(runs.map(run => run.text).join("")));
    for (const line of lines) {
      assert.ok(line.reduce((sum, run) => sum + run.width, 0) <= width + .01, "Entire line must fit, not just its origin");
      for (const run of line) {
        layout.font(size, bold || !!run.bold);
        assert.ok(Math.abs(doc.getTextWidth(run.text) - run.width) < .01, "Stored bounds must match rendered font metrics");
        if (run.text.includes("https://")) assert.equal(run.url, useCaseReport.sources[0].url);
      }
    }
  }
});

test("exceptionally long sources split across pages with full selectable URLs and continued labels", () => {
  const url = `https://example.com/${"unbroken-evidence-".repeat(1200)}`;
  const report = { ...useCaseReport, companyWebsite: "https://example.com",
    markdown: "## Company and objective\nValidate the public evidence. [1]",
    sources: [{ ...useCaseReport.sources[0], url }],
  };
  const pdf = createResearchPdf(report);
  const { rawText, text } = inspectResearchPdf(pdf, report);
  assert.match(rawText, /\[1\] SOURCE \(continued\)/);
  assert.ok(compactPdfText(text).includes(compactPdfText(url)));
  assert.ok(pdf.output().includes(`/URI (${url})`));
});

test("all three abbreviated use cases and linked customer evidence appear on page one", () => {
  const fields = Array.from({ length: 3 }, (_, i) => `### ${i + 1}. Customer scenario ${i + 1}
**Customer fit:** Evidence ${i + 1} suggests an opportunity; confirm this hypothesis in discovery. [1]
**Demo Moments:** 01 Arrival; 09 Agent experience.
**Zendesk setup:** Prepare the test agent and mapped context.
**Amazon Connect setup:** Prepare a test queue and error branch.
**Agentic CX designer:** Optional for this deterministic test.
**Prerequisites and fallback:** Validate licensing; use prepared records.
**Success check:** Confirm the agent receives context and error handling works.`).join("\n\n");
  const report = { ...useCaseReport, companyWebsite: "https://example.com",
    markdown: `## Company and objective\nResearch evidence. [1]\n## TOP 3 Use Cases\n${fields}` };
  const previews = researchUseCasePreviews(report.markdown);
  assert.equal(previews.length, 3);
  assert.ok(previews.every(item => !item.fit.includes("Zendesk setup")), "Preview must stop at the next field");
  const pdf = createResearchPdf(report);
  const { pages } = inspectResearchPdf(pdf, report);
  const cover = pages[0].words.map(word => word.text).join(" ");
  for (let n = 1; n <= 3; n++) assert.ok(cover.includes(`Customer scenario ${n}`));
  assert.match(cover, /Abbreviated view/);
  assert.ok(pdf.getPageInfo(1).pageNumber === 1);
  assert.ok(pdf.output().includes(`/URI (${report.sources[0].url})`));
});

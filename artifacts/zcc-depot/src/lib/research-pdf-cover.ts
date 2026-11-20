import type { ResearchReport } from "@workspace/api-client-react";
import { splitResearchAgenda } from "./research-agenda";
import { ResearchPdfLayout, PDF_COLORS as C } from "./research-pdf-layout";
import { inlineRuns, type PdfRun } from "./research-pdf-markdown";
import { drawResearchIllustration } from "./research-pdf-visuals";

/** A labelled excerpt only. Full research and citations are never truncated. */
export function researchUseCasePreviews(markdown: string) {
  const section = splitResearchAgenda(markdown).find(item => item.title === "TOP 3 Use Cases");
  if (!section) return [];
  const cases = [...section.markdown.matchAll(/^###\s+((?:Use case\s+)?[123][.:)]\s*.+)$/gim)];
  return cases.slice(0, 3).map((match, i) => {
    const body = section.markdown.slice(match.index! + match[0].length, cases[i + 1]?.index ?? section.markdown.length);
    const fit = /\*\*Customer fit:?\*\*:?\s*([\s\S]*?)(?=\n\s*(?:[-*]\s+)?\*\*[^*]+\*\*|$)/i.exec(body)?.[1]?.trim();
    return { title: match[1].replace(/^(?:Use case\s+)?[123][.:)]\s*/i, ""), fit: fit || body.trim() };
  });
}

function excerpt(layout: ResearchPdfLayout, value: string, width: number, size: number, maxLines: number, bold = false) {
  const runs: PdfRun[] = inlineRuns(value.replace(/\n/g, " "), layout.sources);
  const lines = layout.lines(runs, width, size, bold);
  if (lines.length <= maxLines) return lines;
  // Explicitly abbreviated cover view; keep the last line inside its measured box.
  const kept = lines.slice(0, maxLines);
  const last = kept[maxLines - 1];
  while (last.length && last.reduce((sum, run) => sum + run.width, 0) > width - 12) last.pop();
  kept[maxLines - 1] = layout.lines([...last, { text: "..." }], width, size, bold)[0];
  return kept;
}

export function drawResearchCover(layout: ResearchPdfLayout, report: ResearchReport, logoDataUrl?: string) {
  const { doc, margin: M, contentWidth: W } = layout;
  layout.text("zendesk", M, 40, 23, true);
  layout.text("CONTACT CENTER  /  DEMO RESEARCH", M, 65, 8, true, C.muted);
  const title = layout.plainLines(report.companyName, W - 135, 26, true);
  title.forEach((line, i) => layout.paint(line, M, 82 + i * 30, 26, true));
  const bottom = 82 + title.length * 30;
  layout.text("Customer context. Focused conversation. Clear next steps.", M, bottom + 19, 10);
  if (logoDataUrl) {
    try {
      const image = doc.getImageProperties(logoDataUrl);
      const scale = Math.min(100 / image.width, 65 / image.height);
      const width = image.width * scale, height = image.height * scale;
      doc.addImage(logoDataUrl, M + W - 112 + (100 - width) / 2, 83 + (65 - height) / 2, width, height);
    } catch { throw new Error("The company logo could not be added to the PDF. Refresh its lookup or export without a logo."); }
  } else drawResearchIllustration(doc, "06", M + W - 104, 82, 94);
  layout.y = bottom + 38;
  const audience = layout.plainLines(`Audience: ${report.audience}`, W - 24, 10);
  const region = layout.plainLines(`Region: ${report.region || "Not specified"}`, W - 24, 9);
  const height = (audience.length + region.length) * 14 + 43;
  doc.setFillColor(244, 245, 240); doc.roundedRect(M, layout.y, W, height, 9, 9, "F");
  let y = layout.y + 12;
  for (const line of audience) { layout.paint(line, M + 12, y, 10, true); y += 14; }
  for (const line of region) { layout.paint(line, M + 12, y, 9); y += 14; }
  layout.text(`${report.researchedAt.slice(0, 10)}  /  ${report.sources.length} cited sources`, M + 12, y + 17, 8, false, C.muted);
  layout.y += height + 10;
  const website = layout.lines([{ text: report.companyWebsite, url: report.companyWebsite }], W, 8);
  website.forEach(line => { layout.paint(line, M, layout.y, 8); layout.y += 11; });
  layout.y += 19;
  layout.text("TOP 3 USE CASES  /  EXECUTIVE SNAPSHOT", M, layout.y, 10, true);
  layout.y += 9;
  const previews = researchUseCasePreviews(report.markdown);
  if (previews.length) {
    previews.forEach((item, i) => {
      layout.ensure(104);
      const top = layout.y;
      doc.setFillColor(244, 245, 240); doc.roundedRect(M, top, W, 94, 9, 9, "F");
      doc.setFillColor(...C.lime); doc.roundedRect(M, top, 42, 94, 9, 9, "F");
      layout.text(`0${i + 1}`, M + 10, top + 26, 15, true);
      const heading = excerpt(layout, item.title, W - 70, 11, 2, true);
      heading.forEach((line, n) => layout.paint(line, M + 55, top + 10 + n * 14, 11, true));
      const detail = excerpt(layout, item.fit, W - 70, 9.5, 3);
      detail.forEach((line, n) => layout.paint(line, M + 55, top + 15 + heading.length * 14 + n * 12, 9.5));
      layout.y += 104;
    });
    layout.paragraph("Abbreviated view. See section 06 for setup, Demo Moments, prerequisites, fallback and success checks.", { size: 8 });
  } else {
    layout.paragraph("This saved report predates structured use cases. Generate new research to include three customer-specific proposals.", { size: 10 });
  }
  layout.paragraph("AI-generated preparation, not confirmed customer requirements. Verify cited evidence and configured capabilities before presenting.", { size: 8, quote: true });
  layout.newPage(false);
}

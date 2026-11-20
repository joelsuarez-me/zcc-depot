import { jsPDF } from "jspdf";
import type { ResearchReport } from "@workspace/api-client-react";
import { splitResearchAgenda } from "./research-agenda";
import { ResearchPdfLayout, PDF_COLORS as C } from "./research-pdf-layout";
import { inlineRuns, parsePdfBlocks, pdfText } from "./research-pdf-markdown";
import { drawResearchCover } from "./research-pdf-cover";
export { pdfText } from "./research-pdf-markdown";

function sourceCards(layout: ResearchPdfLayout, report: ResearchReport) {
  const width = (layout.contentWidth - 14) / 2, { doc } = layout;
  for (let start = 0; start < report.sources.length; start += 2) {
    const pair = report.sources.slice(start, start + 2);
    const cards = pair.map(source => [
      ...layout.lines(inlineRuns(`**${source.title}**`, report.sources), width - 24, 9, true).map(line => ({ line, size: 9, bold: true })),
      ...layout.plainLines(`${source.publisher} · Accessed ${source.accessedAt}`, width - 24, 8).map(line => ({ line, size: 8 })),
      ...layout.lines([{ text: pdfText(source.url), url: source.url }], width - 24, 8).map(line => ({ line, size: 8 })),
    ]);
    const count = Math.max(...cards.map(card => card.length));
    layout.ensure(Math.min(count * 13 + 34, 112));
    let offset = 0;
    while (offset < count) {
      let capacity = Math.floor((layout.bottom - layout.y - 34) / 13);
      if (capacity < 1) { layout.newPage(); capacity = Math.floor((layout.bottom - layout.y - 34) / 13); }
      const take = Math.min(capacity, count - offset), height = take * 13 + 34;
      cards.forEach((card, col) => {
        if (offset >= card.length) return;
        const x = layout.margin + col * (width + 14);
        doc.setDrawColor(...C.line); doc.setFillColor(...C.mist); doc.setLineWidth(.6);
        doc.roundedRect(x, layout.y, width, height, 8, 8, "FD");
        layout.text(`[${pair[col].id}] SOURCE${offset ? " (continued)" : ""}`, x + 12, layout.y + 15, 7, true, C.muted);
        card.slice(offset, offset + take).forEach((row, i) =>
          layout.paint(row.line, x + 12, layout.y + 24 + i * 13, row.size, "bold" in row, C.ink));
      });
      layout.y += height + 12; offset += take;
      if (offset < count) layout.newPage();
    }
  }
}

export function createResearchPdf(report: ResearchReport, logoDataUrl?: string): jsPDF {
  const doc = new jsPDF({ unit: "pt", format: "letter", putOnlyUsedFonts: true });
  doc.setProperties({ title: `${report.companyName} | Zendesk Contact Center Demo Research`, author: "Platform Architect Depot",
    subject: "Customer demo agenda and top three researched use cases with cited public sources", creator: "ZCC Depot" });
  const layout = new ResearchPdfLayout(doc, report.companyName, report.sources, true);
  drawResearchCover(layout, report, logoDataUrl);
  const sections = splitResearchAgenda(report.markdown).filter(section => !/^(?:\d+\.\s*)?sources$/i.test(section.title));
  sections.forEach((section, i) => {
    layout.section(section.title, String(i + 1).padStart(2, "0"));
    // Model output commonly uses single newlines between bold fields. Keep
    // each setup label scannable instead of merging seven fields into a wall of text.
    const readable = section.markdown.replace(
      /^([ \t]*(?:[-*][ \t]+)?\*\*(?:Customer fit|Demo Moments|Zendesk setup|Amazon Connect setup|Agentic CX designer|Prerequisites and fallback|Success check):\*\*)/gm,
      "\n$1",
    );
    layout.blocks(parsePdfBlocks(readable || "No information provided."));
    layout.y += 12;
  });
  if (report.sources.length) {
    layout.section("Sources", "S");
    layout.paragraph("Use these links to validate the evidence before the customer conversation.", { size: 9 });
    sourceCards(layout, report);
  }
  layout.footers(report.researchedAt.slice(0, 10));
  return doc;
}

export function researchPdfFilename(report: ResearchReport): string {
  const slug = report.companyName.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "company";
  return `${slug}-zcc-demo-research-${report.researchedAt.slice(0, 10)}.pdf`;
}

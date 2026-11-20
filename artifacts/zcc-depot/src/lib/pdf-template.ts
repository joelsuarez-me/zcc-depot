import type { jsPDF } from "jspdf";
import assets from "../assets/pdf-template/assets.json";

/** Source: ZCC_PDF_Template, supplied by the user. All PDF exporters share this. */
export const TEMPLATE = {
  ink: [3, 54, 61] as [number, number, number],
  body: [51, 64, 63] as [number, number, number],
  teal: [3, 54, 61] as [number, number, number],
  lime: [210, 245, 110] as [number, number, number],
  mint: [227, 241, 237] as [number, number, number],
  warm: [245, 244, 239] as [number, number, number],
  muted: [124, 138, 140] as [number, number, number],
  line: [225, 228, 225] as [number, number, number],
  white: [255, 255, 255] as [number, number, number],
};

export function installTemplateFonts(doc: jsPDF) {
  for (const [style, data] of [["normal", assets.regular], ["bold", assets.bold], ["display", assets.display]]) {
    doc.addFileToVFS(`DMSans-${style}.ttf`, data);
    doc.addFont(`DMSans-${style}.ttf`, "DMSans", style);
  }
  doc.setFont("DMSans", "normal");
}

export function templatePage(doc: jsPDF) {
  doc.setFillColor(...TEMPLATE.white); doc.rect(0, 0, 612, 792, "F");
  doc.setFillColor(...TEMPLATE.mint);
  // The reference's cropped mint corner ornament.
  doc.circle(606, 7, 92, "F");
}

export function templateArtwork(doc: jsPDF, x: number, y: number, width: number) {
  doc.addImage(assets.cover, "JPEG", x, y, width, width * 412 / 445, "zcc-template-art", "FAST");
}

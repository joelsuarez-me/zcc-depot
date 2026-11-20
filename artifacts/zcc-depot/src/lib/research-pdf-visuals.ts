import type { jsPDF } from "jspdf";

/** Original, vector-only topic illustrations: no customer data or marketing metrics. */
export function drawResearchIllustration(doc: jsPDF, topic: string, x: number, y: number, width = 80) {
  const scale = width / 80;
  const line = (a: number, b: number, c: number, d: number) => doc.line(x + a * scale, y + b * scale, x + c * scale, y + d * scale);
  const box = (a: number, b: number, w: number, h: number) =>
    doc.roundedRect(x + a * scale, y + b * scale, w * scale, h * scale, 4 * scale, 4 * scale, "FD");
  const dot = (a: number, b: number, r = 4) => doc.circle(x + a * scale, y + b * scale, r * scale, "FD");
  doc.setDrawColor(73, 99, 63); doc.setLineWidth(1.2 * scale);
  doc.setFillColor(255, 255, 255);
  if (topic === "01") {
    doc.circle(x + 40 * scale, y + 30 * scale, 24 * scale, "S");
    doc.circle(x + 40 * scale, y + 30 * scale, 14 * scale, "S");
    doc.setFillColor(209, 244, 112); dot(40, 30, 6); line(42, 28, 68, 5); line(58, 6, 68, 5); line(68, 5, 67, 15);
  } else if (topic === "02") {
    box(4, 6, 47, 30); box(27, 22, 47, 30); line(35, 32, 65, 32); line(35, 39, 58, 39);
    doc.setFillColor(209, 244, 112); dot(14, 16, 3);
  } else if (topic === "04") {
    box(5, 5, 56, 33); line(16, 38, 16, 47); line(16, 47, 27, 38);
    line(16, 16, 50, 16); line(16, 24, 41, 24); doc.setFillColor(209, 244, 112); dot(65, 43, 10);
  } else if (topic === "05") {
    box(19, 4, 42, 52); line(28, 22, 34, 28); line(34, 28, 50, 13);
    line(28, 39, 34, 45); line(34, 45, 50, 30);
  } else if (topic === "S") {
    box(8, 8, 27, 43); box(39, 8, 27, 43); line(16, 20, 27, 20); line(47, 20, 58, 20);
    line(16, 28, 27, 28); line(47, 28, 58, 28);
  } else {
    line(10, 35, 39, 14); line(39, 14, 68, 35); line(10, 35, 68, 35);
    doc.setFillColor(209, 244, 112); dot(10, 35, 8); dot(39, 14, 8); dot(68, 35, 8);
  }
}

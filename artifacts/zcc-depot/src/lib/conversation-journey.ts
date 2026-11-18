/** Parses "Today's conversation" text into ordered journey stages plus untouched supplementary blocks. */
export type JourneyStageKind = "outcomes" | "entry" | "workspace" | "copilot" | "qa" | "architecture" | "value" | null;

export type JourneyStage = {
  number: number;
  title: string;
  /** Duration in minutes, only when the agenda line actually states one. */
  minutes: number | null;
  /** Text after a leading "Label:" if present. */
  detail: string;
  kind: JourneyStageKind;
};

export type SupplementaryBlock = { heading: string | null; lines: string[] };
export type ParsedConversation = { stages: JourneyStage[]; supplementary: SupplementaryBlock[] };

const MARKER = /^\s*(?:\d+[.)]|[-*\u2022\u2013])\s+/;
const DURATION = /\s*[([]\s*(\d+(?:\.\d+)?)\s*(?:m|min|mins|minutes?)\.?\s*[)\]]\s*$/i;

const KINDS: Array<[Exclude<JourneyStageKind, null>, RegExp]> = [
  ["outcomes", /\b(align|outcome|goal|objective|success metric)/i],
  ["entry", /\b(entry|handoff|hand-off|inquiry|ivr|self-service|routing in)/i],
  ["workspace", /\b(workspace|agent experience|context|desktop)/i],
  ["copilot", /\b(copilot|co-pilot|wrap-up|wrap up|assist)/i],
  ["qa", /\b(qa|quality|operational|supervisor|analytics|wfm)/i],
  ["architecture", /\b(architecture|confidence|integration|amazon connect|crm)/i],
  ["value", /\b(value|next step|pilot|roi|close)/i],
];

export const STAGE_DESCRIPTIONS: Record<Exclude<JourneyStageKind, null>, string> = {
  outcomes: "Business goals and success metrics.",
  entry: "Customer inquiry, AI qualification, and routing.",
  workspace: "Intelligent routing and a connected agent experience.",
  copilot: "AI assistance and automated follow-up.",
  qa: "Supervisor analytics and performance.",
  architecture: "Amazon Connect, Zendesk, and CRM integration.",
  value: "Measurable outcomes and a technical pilot.",
};

export function classifyStage(title: string): JourneyStageKind {
  for (const [kind, pattern] of KINDS) if (pattern.test(title)) return kind;
  return null;
}

function isHeading(line: string) {
  return !MARKER.test(line) && /:\s*$/.test(line.trim());
}

export function parseConversation(text: string): ParsedConversation {
  const blocks = (text ?? "").split(/\r?\n\s*\r?\n/).map(b => b.split(/\r?\n/).map(l => l.trimEnd()).filter(l => l.trim())).filter(b => b.length);
  const stages: JourneyStage[] = [];
  const supplementary: SupplementaryBlock[] = [];
  let inSupplement = false;
  for (const block of blocks) {
    // A block that opens with a "Heading:" line, or anything after one, is supplementary content.
    if (!inSupplement && isHeading(block[0]) && stages.length) inSupplement = true;
    if (inSupplement) {
      const heading = isHeading(block[0]) ? block[0].trim().replace(/:\s*$/, "") : null;
      supplementary.push({ heading, lines: (heading ? block.slice(1) : block).map(l => l.replace(MARKER, "").trim()).filter(Boolean) });
      continue;
    }
    for (const raw of block) {
      if (stages.length && isHeading(raw)) {
        inSupplement = true;
        supplementary.push({ heading: raw.trim().replace(/:\s*$/, ""), lines: [] });
        continue;
      }
      if (inSupplement) {
        supplementary[supplementary.length - 1].lines.push(raw.replace(MARKER, "").trim());
        continue;
      }
      let line = raw.replace(MARKER, "").trim();
      if (!line) continue;
      const match = line.match(DURATION);
      const minutes = match ? Number(match[1]) : null;
      if (match) line = line.slice(0, match.index).trim();
      const colon = line.indexOf(":");
      const title = colon > 0 && colon <= 80 ? line.slice(0, colon).trim() : line;
      const detail = colon > 0 && colon <= 80 ? line.slice(colon + 1).trim() : "";
      stages.push({ number: stages.length + 1, title, minutes, detail, kind: classifyStage(title) });
    }
  }
  return { stages, supplementary };
}

export function clampStage(index: number, count: number) {
  return count ? Math.min(Math.max(index, 0), count - 1) : 0;
}

export function totalMinutes(stages: JourneyStage[]): number | null {
  return stages.length && stages.every(s => s.minutes !== null) ? stages.reduce((sum, s) => sum + (s.minutes ?? 0), 0) : null;
}

export type Point = { x: number; y: number };

/** Serpentine route geometry in a fixed-width viewBox; height grows with stage count. */
export function journeyGeometry(count: number, width = 600) {
  const height = Math.max(320, count * 92 + 40);
  const points: Point[] = Array.from({ length: count }, (_, i) => {
    const t = count > 1 ? i / (count - 1) : 0.5;
    return { x: width / 2 + Math.sin(i * 1.25 + 0.4) * width * 0.22, y: 56 + t * (height - 112) };
  });
  const segments: string[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i], p1 = points[i], p2 = points[i + 1], p3 = points[i + 2] ?? p2;
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    segments.push(`M${p1.x.toFixed(1)} ${p1.y.toFixed(1)} C${c1.x.toFixed(1)} ${c1.y.toFixed(1)} ${c2.x.toFixed(1)} ${c2.y.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`);
  }
  const full = segments.map((s, i) => (i ? s.replace(/^M[^C]+/, "") : s)).join(" ");
  return { width, height, points, segments, full };
}

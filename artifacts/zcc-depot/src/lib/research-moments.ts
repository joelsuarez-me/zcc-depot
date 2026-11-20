import { z } from "zod";

export const journeyStorageKey = "zcc-demo-moments-v1";
export const researchMomentsKey = "zcc-research-moments-preview-v1";
const proposalSchema = z.object({
  companyName: z.string().trim().min(1),
  title: z.string().trim().min(1),
  markdown: z.string().trim().min(1),
  sources: z.string(),
});
export type ResearchMomentProposal = z.infer<typeof proposalSchema>;
const momentSchema = z.object({ tag: z.string(), title: z.string(), detail: z.string() });
export const journeySchema = z.object({
  queue: z.string(), intent: z.string(), tasks: z.string(), destination: z.string(), agent: z.string(),
  moments: z.array(momentSchema).length(9),
  research: proposalSchema.optional(),
});
export type Journey = z.infer<typeof journeySchema>;
export type Moment = z.infer<typeof momentSchema>;

export function parseResearchUseCases(markdown: string, companyName: string, sources: string): ResearchMomentProposal[] {
  const headings = [...markdown.matchAll(/^###[ \t]+([123])\.[ \t]+(.+?)[ \t]*#*[ \t]*$/gm)];
  if (headings.length !== 3 || headings.some((match, i) => Number(match[1]) !== i + 1)) return [];
  return headings.map((match, index) => ({
    companyName,
    title: match[2].trim(),
    markdown: markdown.slice(match.index! + match[0].length, headings[index + 1]?.index ?? markdown.length).trim(),
    sources,
  })).filter(proposal => proposalSchema.safeParse(proposal).success);
}

export function readResearchProposal(raw: string): ResearchMomentProposal {
  return proposalSchema.parse(JSON.parse(raw));
}

export function researchField(proposal: ResearchMomentProposal, label: string): string {
  const marker = `**${label}:**`;
  const start = proposal.markdown.indexOf(marker);
  return start < 0 ? "" : proposal.markdown.slice(start + marker.length).split(/\n[ \t]*\*\*[^*\n]+:\*\*/)[0].trim();
}

const momentNames = ["Arrival", "Greeting", "Customer intent", "Understanding", "AI resolution", "Escalation", "Intelligent routing", "Contextual handoff", "Agent experience"];
const preparedTitles = [
  "Prepared arrival: {{queue}}", "Prepared greeting for the customer", "Customer intent: {{intent}}",
  "Review the proposed customer request", "Walk through the prepared resolution", "Offer a prepared human escalation",
  "Prepared destination: {{destination}}", "Review the prepared handoff context", "{{agent}} reviews the prepared scenario",
];

export function renderJourneyText(value: string, journey: Journey): string {
  // Single pass: never interpret template-like strings within customer-provided values.
  return value.replace(/\{\{(queue|intent|tasks|destination|agent)\}\}/g, (_match, key: "queue" | "intent" | "tasks" | "destination" | "agent") => journey[key]);
}

/** Keep source wording intact: generated fields are prepared placeholders, not inferred configuration. */
export function prepareResearchJourney(proposal: ResearchMomentProposal): Journey {
  const mapping = researchField(proposal, "Demo Moments");
  return {
    queue: `${proposal.companyName} · prepared test queue`,
    intent: proposal.title,
    tasks: `Prepared walkthrough only: ${proposal.title}. Validate the proposed steps before presenting.`,
    destination: "Prepared specialist team — confirm routing",
    agent: "Prepared demo agent",
    research: proposal,
    moments: momentNames.map((name, i) => ({
      tag: `${String(i + 1).padStart(2, "0")} · ${name.toUpperCase()}`,
      title: `${proposal.companyName} · ${preparedTitles[i]}`,
      detail: (new RegExp(`\\b0?${i + 1}\\b|\\b${name}\\b`, "i").test(mapping)
        ? `Prepared proposal — researched moment mapping: ${mapping}`
        : i === 2 ? "Proposed customer intent: {{intent}}. Prepared scenario, not a verified customer requirement."
        : `Not explicitly mapped in the research: prepared ${name.toLowerCase()} checkpoint for “${proposal.title}”. Validate whether this moment belongs in the demo. No live action is performed.`)
        + (i === 4 ? " Prepared tasks: {{tasks}}" : ""),
    })),
  };
}

export function needsJourneyReplacementConfirmation(current: Journey, sample: Journey, hasStoredJourney: boolean): boolean {
  return hasStoredJourney || JSON.stringify(current) !== JSON.stringify(sample);
}

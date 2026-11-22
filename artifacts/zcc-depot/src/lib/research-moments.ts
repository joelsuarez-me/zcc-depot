import { z } from "zod";

export const journeyStorageKey = "zcc-demo-moments-v1";
export const journeyLibraryKey = "zcc-demo-moments-library-v1";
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

const savedJourneySchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1).max(120),
  updatedAt: z.string().datetime(),
  journey: journeySchema,
});
export type SavedJourney = z.infer<typeof savedJourneySchema>;
export const journeyLibrarySchema = z.object({
  version: z.literal(1),
  activeId: z.string().nullable(),
  entries: z.array(savedJourneySchema),
}).superRefine((library, context) => {
  const ids = new Set(library.entries.map(entry => entry.id));
  if (ids.size !== library.entries.length || (library.activeId !== null && !ids.has(library.activeId))) {
    context.addIssue({ code: "custom", message: "Invalid journey references" });
  }
});
export type JourneyLibrary = z.infer<typeof journeyLibrarySchema>;

/** Read legacy data without modifying it. Migration is committed only on an explicit save. */
export function readJourneyLibrary(storage: Pick<Storage, "getItem">): JourneyLibrary {
  const raw = storage.getItem(journeyLibraryKey);
  if (raw !== null) return journeyLibrarySchema.parse(JSON.parse(raw));
  const legacy = storage.getItem(journeyStorageKey);
  if (legacy === null) return { version: 1, activeId: null, entries: [] };
  const journey = journeySchema.parse(JSON.parse(legacy));
  return {
    version: 1, activeId: "legacy",
    entries: [{ id: "legacy", name: journey.research ? `${journey.research.companyName} — saved journey`.slice(0, 120) : "Previously saved journey", updatedAt: new Date(0).toISOString(), journey }],
  };
}

export function saveJourneyToLibrary(library: JourneyLibrary, entry: SavedJourney): JourneyLibrary {
  return journeyLibrarySchema.parse({
    ...library, activeId: entry.id,
    entries: [entry, ...library.entries.filter(existing => existing.id !== entry.id)],
  });
}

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

/** Match both legacy sample wording and prepared template tokens in previews and playback. */
export function renderJourneyCaption(value: string, journey: Journey): string {
  if (journey.research) return renderJourneyText(value, journey);
  return value.replaceAll("Customer Care", journey.queue).replaceAll("purchase order bill", journey.intent.toLowerCase()).replaceAll("Create a purchase order bill", journey.intent).replaceAll("Verify the order, create the bill, and confirm next steps", journey.tasks).replaceAll("Billing Support", journey.destination).replaceAll("Alex Morgan", journey.agent);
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

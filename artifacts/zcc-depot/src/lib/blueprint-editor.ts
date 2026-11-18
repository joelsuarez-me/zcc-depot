import { BLUEPRINT_STAGES, SESSION_LENGTHS, buildBlueprintTimeline, type BlueprintEdit, type SessionLength } from "@/data/demo-blueprint";
import { EMPTY_AGENDA, type AgendaFields } from "@/data/agenda-template";
import { NAVIGATE_PRIORITIES } from "@/data/navigate-blueprint-content";

export const BLUEPRINT_STORAGE_KEY = "zcc-depot:blueprint:v1";
const DRAFT_PREFIX = "zcc-depot:blueprint-agenda:";
export type BlueprintSettings = { length: SessionLength; edits: BlueprintEdit[]; painPoints: string; businessOutcomes: string; useCases: string };

export function validateBlueprint(value: unknown): BlueprintSettings {
  const input = value as BlueprintSettings | null;
  if (!input || !SESSION_LENGTHS.includes(input.length) || !Array.isArray(input.edits)
    || input.edits.length !== BLUEPRINT_STAGES.length) throw new Error("The saved blueprint is invalid.");
  const edits = BLUEPRINT_STAGES.map(stage => {
    const matches = input.edits.filter(edit => edit?.id === stage.id);
    const edit = matches[0];
    if (matches.length !== 1 || typeof edit.title !== "string" || !edit.title.trim() || edit.title.length > 160
      || !Number.isInteger(edit.minutes) || edit.minutes < 1 || edit.minutes > 180) {
      throw new Error("Each of the seven topics needs a name and a whole-number duration between 1 and 180 minutes.");
    }
    if (edit.presenterCue !== undefined && (typeof edit.presenterCue !== "string" || edit.presenterCue.length > 10000)) {
      throw new Error("Each presenter cue must be text of 10,000 characters or fewer.");
    }
    return { id: stage.id, title: edit.title.trim(), minutes: edit.minutes,
      ...(edit.presenterCue !== undefined ? { presenterCue: edit.presenterCue } : {}) };
  });
  // Older browser-saved blueprints do not contain customer context.
  const context = (key: "painPoints" | "businessOutcomes" | "useCases") => {
    const text = input[key] ?? "";
    if (typeof text !== "string" || text.length > 10000) {
      throw new Error("Pain points, business outcomes, and use cases must each be text of 10,000 characters or fewer.");
    }
    return text;
  };
  return { length: input.length, edits, painPoints: context("painPoints"), businessOutcomes: context("businessOutcomes"), useCases: context("useCases") };
}

export function blueprintDefaults(length: SessionLength): BlueprintSettings {
  return { length, edits: BLUEPRINT_STAGES.map(stage => ({ id: stage.id, title: stage.title, minutes: stage.minutes[length] })), ...NAVIGATE_PRIORITIES };
}

export function blueprintToAgenda(settings: BlueprintSettings): AgendaFields {
  const valid = validateBlueprint(settings);
  const stages = buildBlueprintTimeline(valid.length, valid.edits);
  const total = stages.reduce((sum, stage) => sum + stage.durationSeconds / 60, 0);
  return {
    ...EMPTY_AGENDA,
    description: `Zendesk Contact Center demonstration · ${total} minutes`,
    conversation: [
      stages.map(stage => `${stage.number}. ${stage.title} (${stage.durationSeconds / 60} min)`).join("\n"),
      ...(valid.useCases.trim() ? [`Use cases to demonstrate:\n${valid.useCases.trim()}`] : []),
    ].join("\n\n"),
    problems: valid.painPoints.trim() ? `Pain points to validate:\n${valid.painPoints.trim()}` : "",
    outcomes: valid.businessOutcomes.trim() || "Agree on the customer's success measures, validate the demonstrated capabilities, and confirm next steps.",
  };
}

/** A new token never overwrites another agenda or a previous converted draft. */
export function storeBlueprintDraft(settings: BlueprintSettings): string {
  const id = crypto.randomUUID();
  sessionStorage.setItem(DRAFT_PREFIX + id, JSON.stringify(validateBlueprint(settings)));
  return id;
}

export function readBlueprintDraft(id: string): AgendaFields {
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw new Error("This blueprint draft link is invalid.");
  const raw = sessionStorage.getItem(DRAFT_PREFIX + id);
  if (!raw) throw new Error("This blueprint draft is unavailable in this tab. Return to Demo Blueprint and convert it again.");
  return blueprintToAgenda(validateBlueprint(JSON.parse(raw)));
}

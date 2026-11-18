// Demo Journey Studio: data model, defaults and safe JSON (v1) import/export.
// Pure module: no DOM, no network.

export const INDUSTRIES = ["Financial Services", "Healthcare", "Retail & E-commerce", "Travel & Hospitality", "Energy & Utilities", "Telecommunications"] as const;
export const TIERS = ["Platinum", "Standard", "VIP"] as const;
export const SENTIMENTS = ["Frustrated", "Calm", "Urgent", "Confused"] as const;
export const BRANCHES = ["human", "ai", "callback"] as const;
export const PERSONAS = ["Expressive", "Professional", "Empathetic", "Calm", "Energetic"] as const;
export const ROLES = ["customer", "ai", "human"] as const;

export type Industry = (typeof INDUSTRIES)[number];
export type Tier = (typeof TIERS)[number];
export type Sentiment = (typeof SENTIMENTS)[number];
export type Branch = (typeof BRANCHES)[number];
export type Persona = (typeof PERSONAS)[number];
export type Role = (typeof ROLES)[number];

export const BRANCH_LABEL: Record<Branch, string> = { human: "Escalate to human specialist", ai: "AI resolves the issue", callback: "Offer a callback" };
export const ROLE_LABEL: Record<Role, string> = { customer: "Customer", ai: "AI voice agent", human: "Human agent" };

export const EVENT_COUNT = 7;
export const MAX_FILE_BYTES = 256 * 1024;
export const LIMITS = { customer: 80, intent: 120, prompt: 2000, line: 1200 };

export interface Scenario {
  industry: Industry; customer: string; tier: Tier; intent: string; sentiment: Sentiment; prompt: string; branch: Branch;
  voices: Record<Role, Persona>;
  lines: Partial<Record<number, string>>;
  index: number; selected: number; architecture: boolean;
}

export const TEMPLATES: { industry: Industry; intent: string; prompt: string }[] = [
  { industry: "Financial Services", intent: "Dispute a transaction", prompt: "A frustrated customer reports an unfamiliar $249 charge. The AI verifies identity and transfers the customer to a fraud specialist." },
  { industry: "Healthcare", intent: "Schedule an appointment", prompt: "A patient calls to schedule an appointment. The AI checks mock appointment availability and offers a scheduling specialist." },
  { industry: "Retail & E-commerce", intent: "Missing delivery", prompt: "A customer calls about a missing order. The AI retrieves mock order tracking and escalates a replacement request." },
  { industry: "Travel & Hospitality", intent: "Flight disruption", prompt: "A traveler needs help after a canceled flight. The AI retrieves a mock itinerary and offers rebooking assistance." },
  { industry: "Energy & Utilities", intent: "Service outage", prompt: "A customer reports a neighborhood outage. The AI retrieves mock service status and offers a callback." },
  { industry: "Telecommunications", intent: "Unexpected bill", prompt: "A customer calls about a higher monthly bill. The AI checks mock charges and routes to billing support." },
];

export const DEFAULT_SCENARIO: Scenario = {
  industry: "Financial Services", customer: "Alex Morgan", tier: "Platinum", intent: "Dispute a transaction", sentiment: "Frustrated",
  prompt: "A frustrated customer calls about an unfamiliar $249 charge. An AI agent greets the caller, verifies identity, checks mock account data, and transfers the customer to a fraud specialist with full context.",
  branch: "human", voices: { customer: "Expressive", ai: "Professional", human: "Empathetic" }, lines: {}, index: 0, selected: 0, architecture: false,
};

export interface JourneyNode { title: string; desc: string; role: Role; arch: string }

export function buildNodes(branch: Branch): JourneyNode[] {
  const end = branch === "human" ? "Human specialist handoff" : branch === "ai" ? "AI-led resolution" : "Courtesy callback";
  return [
    { title: "Incoming call", desc: "Customer connects to support", role: "customer", arch: "Telephony entry · simulated inbound voice" },
    { title: "AI greeting", desc: "Intent capture and welcome", role: "ai", arch: "AI conversational layer · scripted dialogue" },
    { title: "Identity verification", desc: "Customer validation", role: "ai", arch: "Verification decision · mock result" },
    { title: "Account lookup", desc: "Retrieve relevant context", role: "ai", arch: "Mock CRM / API response" },
    { title: "Routing decision", desc: "Evaluate intent, priority and outcome", role: "ai", arch: "Conditional routing · simulated flow" },
    { title: end, desc: branch === "human" ? "Agent receives contextual summary" : branch === "ai" ? "AI communicates next steps" : "Callback request is captured", role: branch === "human" ? "human" : "ai", arch: "Outcome handler · no real transfer or callback" },
    { title: "Resolution & insights", desc: "Summarize journey and demo metrics", role: "human", arch: "Mock reporting and CSAT" },
  ];
}

export function defaultLines(s: Pick<Scenario, "customer" | "intent" | "branch">): string[] {
  const intent = s.intent.toLowerCase();
  return [
    `Hi, I'm ${s.customer}. I'm calling because I need help with ${intent}.`,
    `Thank you for calling. I can help with ${intent}. Let's get started.`,
    "Before we continue, I'll walk through a quick identity verification in this demonstration.",
    "I found the relevant sample account information. I'll use that context to help with your request.",
    "Based on your request and account context, I'll choose the best next step.",
    s.branch === "human" ? "I'll connect you with a specialist and pass along what you've shared." : s.branch === "ai" ? "I can help resolve this request. Here are the next steps." : "I can arrange a courtesy callback at a convenient time.",
    "Thanks for contacting us. Your interaction summary is ready.",
  ];
}

export const lineFor = (s: Scenario, i: number) => s.lines[i] ?? defaultLines(s)[i];

// ---------- Export ----------
export function serialize(s: Scenario): string {
  const lines: Record<string, string> = {};
  for (let i = 0; i < EVENT_COUNT; i++) if (typeof s.lines[i] === "string") lines[String(i)] = s.lines[i]!;
  // Stable key order. Voices keep the source "role · Persona" shape for round-trip compatibility.
  const scenario = {
    industry: s.industry, customer: s.customer, tier: s.tier, intent: s.intent, sentiment: s.sentiment, prompt: s.prompt, branch: s.branch,
    voices: { customer: `customer · ${s.voices.customer}`, ai: `ai · ${s.voices.ai}`, human: `human · ${s.voices.human}` },
    lines, index: s.index, selected: s.selected, architecture: s.architecture, playing: false,
  };
  return JSON.stringify({ format: "zcc-demo-journey", version: 1, scenario }, null, 2);
}

// ---------- Import ----------
export type ImportResult = { ok: true; scenario: Scenario; warnings: string[] } | { ok: false; error: string };

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const fail = (error: string): ImportResult => ({ ok: false, error });

function enumField<T extends string>(s: Record<string, unknown>, key: string, allowed: readonly T[], fallback: T): T | string {
  if (!(key in s)) return fallback;
  const v = s[key];
  if (typeof v !== "string") return `"${key}" must be text.`;
  return (allowed as readonly string[]).includes(v) ? (v as T) : `"${key}" has an unsupported value.`;
}

function textField(s: Record<string, unknown>, key: string, max: number, fallback: string): string | { err: string } {
  if (!(key in s)) return fallback;
  const v = s[key];
  if (typeof v !== "string") return { err: `"${key}" must be text.` };
  if (v.length > max) return { err: `"${key}" is longer than ${max} characters.` };
  return v;
}

function parsePersona(v: unknown, role: Role): Persona | null {
  if (typeof v !== "string") return null;
  // Accept "Persona" or source "role · Persona" (also "Customer · Expressive" from the original defaults).
  const tail = v.includes("·") ? v.split("·").pop()!.trim() : v.trim();
  void role;
  return (PERSONAS as readonly string[]).includes(tail) ? (tail as Persona) : null;
}

export function parseJourney(raw: string, byteSize: number): ImportResult {
  if (byteSize > MAX_FILE_BYTES) return fail(`File is ${(byteSize / 1024).toFixed(1)} KB; the limit is ${MAX_FILE_BYTES / 1024} KB.`);
  let data: unknown;
  try { data = JSON.parse(raw); } catch { return fail("File is not valid JSON."); }
  if (!isObj(data)) return fail("Top level must be a JSON object.");
  if (data.format !== "zcc-demo-journey") return fail('Missing format "zcc-demo-journey".');
  if (data.version !== 1) return fail("Only version 1 journey files are supported.");
  const s = data.scenario;
  if (!isObj(s)) return fail('"scenario" must be an object.');

  const warnings: string[] = [];
  const out: Scenario = { ...DEFAULT_SCENARIO, voices: { ...DEFAULT_SCENARIO.voices }, lines: {} };

  const enums: [keyof Scenario, readonly string[]][] = [["industry", INDUSTRIES], ["tier", TIERS], ["sentiment", SENTIMENTS], ["branch", BRANCHES]];
  for (const [k, allowed] of enums) {
    const r = enumField(s, k, allowed, DEFAULT_SCENARIO[k] as string);
    if (!allowed.includes(r)) return fail(r);
    (out as unknown as Record<string, unknown>)[k] = r;
  }
  for (const k of ["customer", "intent", "prompt"] as const) {
    const r = textField(s, k, LIMITS[k], DEFAULT_SCENARIO[k]);
    if (typeof r !== "string") return fail(r.err);
    out[k] = r;
  }

  if ("voices" in s) {
    if (!isObj(s.voices)) return fail('"voices" must be an object.');
    for (const role of ROLES) {
      if (!(role in s.voices)) continue;
      const p = parsePersona(s.voices[role], role);
      if (!p) return fail(`Voice for "${role}" is not one of ${PERSONAS.join(", ")}.`);
      out.voices[role] = p;
    }
  }

  if ("lines" in s && s.lines !== null) {
    if (!isObj(s.lines)) return fail('"lines" must be an object keyed by event number.');
    for (const [k, v] of Object.entries(s.lines)) {
      if (v === null || v === undefined) continue; // source writes undefined/null for reset branch line
      if (!/^\d+$/.test(k) || Number(k) >= EVENT_COUNT) { warnings.push(`Ignored dialogue for unknown event "${k.slice(0, 12)}".`); continue; }
      if (typeof v !== "string") return fail(`Dialogue for event ${Number(k) + 1} must be text.`);
      if (v.length > LIMITS.line) return fail(`Dialogue for event ${Number(k) + 1} is longer than ${LIMITS.line} characters.`);
      out.lines[Number(k)] = v;
    }
  }

  for (const k of ["index", "selected"] as const) {
    if (!(k in s)) continue;
    const v = s[k];
    if (typeof v !== "number" || !Number.isInteger(v) || v < 0 || v >= EVENT_COUNT) return fail(`"${k}" must be a whole number from 0 to ${EVENT_COUNT - 1}.`);
    out[k] = v;
  }
  if ("architecture" in s) {
    if (typeof s.architecture !== "boolean") return fail('"architecture" must be true or false.');
    out.architecture = s.architecture;
  }
  // Imported files always start at the first event; remember selected step only.
  out.index = 0;
  return { ok: true, scenario: out, warnings };
}

// ---------- Browser speech persona mapping (local preview only) ----------
export const PERSONA_PROSODY: Record<Persona, { rate: number; pitch: number }> = {
  Expressive: { rate: 1.05, pitch: 1.2 }, Professional: { rate: 1, pitch: 1 }, Empathetic: { rate: 0.92, pitch: 1.05 },
  Calm: { rate: 0.85, pitch: 0.9 }, Energetic: { rate: 1.15, pitch: 1.15 },
};

export function pickVoice(voices: SpeechSynthesisVoice[], role: Role, persona: Persona): SpeechSynthesisVoice | null {
  if (!voices.length) return null;
  const en = voices.filter(v => /^en(-|_|$)/i.test(v.lang));
  const pool = en.length ? en : voices;
  const idx = (ROLES.indexOf(role) * 2 + PERSONAS.indexOf(persona)) % pool.length;
  return pool[idx];
}

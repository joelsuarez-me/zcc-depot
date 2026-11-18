/** Fictional, local-only demo logic. These algorithms are not native routing guarantees. */
export type Agent = { id: string; name: string; city: string; territories: string[]; experience: number; languages: string[]; available: boolean };
export const AGENTS: readonly Agent[] = [
  { id: "sarah", name: "Sarah", city: "Charlotte", territories: ["Charlotte"], experience: 12, languages: ["English", "Spanish"], available: true },
  { id: "marcus", name: "Marcus", city: "Concord", territories: ["Concord", "Charlotte"], experience: 8, languages: ["English"], available: true },
  { id: "jennifer", name: "Jennifer", city: "Huntersville", territories: ["Huntersville", "Charlotte"], experience: 5, languages: ["English", "Spanish"], available: true },
  { id: "david", name: "David", city: "Matthews", territories: ["Matthews"], experience: 7, languages: ["English", "French"], available: true },
  { id: "rachel", name: "Rachel", city: "Pineville", territories: ["Pineville"], experience: 3, languages: ["English"], available: true },
];
export type RoundRobinState = {
  agents: Agent[]; counts: Record<string, number>; lastAssigned: Record<string, number>; cursor: number;
  history: { lead: number; agentId: string }[]; total: number; error: string | null;
};
export function createRoundRobin(): RoundRobinState {
  const agents = AGENTS.slice(0, 4).map(a => ({ ...a }));
  return { agents, counts: Object.fromEntries(agents.map(a => [a.id, 0])), lastAssigned: {}, cursor: 0, history: [], total: 0, error: null };
}
export function setAgentAvailability(state: RoundRobinState, id: string, available: boolean): RoundRobinState {
  return { ...state, agents: state.agents.map(a => a.id === id ? { ...a, available } : a), error: null };
}
export function nextEligibleAgent(state: RoundRobinState): Agent | null {
  for (let offset = 0; offset < state.agents.length; offset++) {
    const agent = state.agents[(state.cursor + offset) % state.agents.length];
    if (agent.available) return agent;
  }
  return null;
}
export function assignLeads(state: RoundRobinState, count: number): RoundRobinState {
  if (!Number.isInteger(count) || count < 1 || count > 1000) return { ...state, error: "Choose between 1 and 1,000 leads." };
  if (!nextEligibleAgent(state)) return { ...state, error: "No eligible agents. Mark an agent available before assigning a lead." };
  let next = { ...state, counts: { ...state.counts }, lastAssigned: { ...state.lastAssigned }, history: [...state.history], error: null };
  for (let i = 0; i < count; i++) {
    const agent = nextEligibleAgent(next)!;
    next.total++;
    next.counts[agent.id]++;
    next.lastAssigned[agent.id] = next.total;
    next.history.unshift({ lead: next.total, agentId: agent.id });
    next.cursor = (next.agents.findIndex(a => a.id === agent.id) + 1) % next.agents.length;
  }
  next.history = next.history.slice(0, 30);
  return next;
}
export const GROUPS = ["Senior Agents", "Mid-Level Agents", "New Agents"] as const;
export const DEFAULT_WEIGHTS: readonly number[] = [50, 30, 20];
export function normalizedWeights(weights: readonly number[]): number[] {
  if (weights.length !== 3 || weights.some(w => !Number.isFinite(w) || w < 0 || w > 100)) return [0, 0, 0];
  const sum = weights.reduce((a, b) => a + b, 0);
  return weights.map(w => sum > 0 ? w / sum * 100 : 0);
}
function seededRandom(seed: number) {
  let state = seed >>> 0;
  return () => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state / 4294967296; };
}
export function distributeWeighted(weights: readonly number[], count: number, seed = 2026) {
  const percentages = normalizedWeights(weights);
  const counts = [0, 0, 0];
  if (!percentages.some(p => p > 0)) return { counts, percentages, total: 0, error: "Set at least one weight above zero. Use weights between 0 and 100." };
  if (!Number.isInteger(count) || count < 1 || count > 10000) return { counts, percentages, total: 0, error: "Choose between 1 and 10,000 leads." };
  const random = seededRandom(seed);
  for (let i = 0; i < count; i++) {
    const value = random() * 100;
    const group = value < percentages[0] ? 0 : value < percentages[0] + percentages[1] ? 1 : 2;
    counts[group]++;
  }
  return { counts, percentages, total: count, error: null };
}
export type LeadInput = { zip: string; value: number; priority: "High" | "Normal" | "Low"; experience: number; language: string };
export const DEFAULT_LEAD: LeadInput = { zip: "28211", value: 950000, priority: "High", experience: 5, language: "English" };
export type RoutingDecision = { valid: boolean; error: string | null; territory: string; queue: string; rules: string[]; agent: Agent | null; steps: string[] };
export function routeLead(input: LeadInput, agents: readonly Agent[] = AGENTS): RoutingDecision {
  const base: RoutingDecision = { valid: false, error: null, territory: "", queue: "", rules: [], agent: null, steps: [] };
  if (!/^\d{5}$/.test(input.zip) || !Number.isFinite(input.value) || input.value < 0 || !Number.isFinite(input.experience)
    || input.experience < 0 || input.experience > 30 || !["High", "Normal", "Low"].includes(input.priority) || !input.language.trim()) {
    return { ...base, error: "Enter a five-digit ZIP, a nonnegative property value, an experience requirement between 0 and 30 years, a language and a valid priority." };
  }
  const territory = ({ "28211": "Charlotte", "28025": "Concord", "28078": "Huntersville", "28105": "Matthews", "28134": "Pineville" } as Record<string, string>)[input.zip];
  if (!territory) return { ...base, error: "This ZIP is outside the sample territory map. Validate a territory rule before routing." };
  const queue = input.value > 750000 ? "Luxury Buyers Queue" : "Buyer Inquiries Queue";
  const agent = agents.find(a => a.available && a.territories.includes(territory) && a.experience >= input.experience && a.languages.includes(input.language)) ?? null;
  const rules = [
    `ZIP ${input.zip} → ${territory} Territory`,
    input.value > 750000 ? "Property value above $750,000 → Luxury Buyers Queue" : "Property value at or below $750,000 → Buyer Inquiries Queue",
    `${input.priority} priority → ${input.priority === "High" ? "priority handling" : "standard handling"}`,
    `Minimum ${input.experience} years of experience · ${input.language}`,
    agent ? `${agent.name} meets territory, experience, language and availability rules` : "No available agent meets every rule; retain the lead for follow-up",
  ];
  return {
    valid: true, error: null, territory, queue, rules, agent,
    steps: ["Lead received", "CRM data retrieved (simulated)", "Territory identified", "Experience requirements evaluated", agent ? "Available agent selected" : "No eligible agent: follow-up required", agent ? `Call delivered to ${agent.name} (simulated)` : "Callback offered (simulated)"],
  };
}
export type BroadcastState = { phase: "idle" | "ringing" | "connected"; winnerId: string | null; events: string[] };
export function createBroadcast(): BroadcastState { return { phase: "idle", winnerId: null, events: ["Ready for a fictional buyer inquiry."] }; }
export function startBroadcast(): BroadcastState {
  return { phase: "ringing", winnerId: null, events: ["New buyer inquiry received.", "Custom orchestration creates five illustrative offers.", "Sarah, Marcus, Jennifer, David and Rachel are ringing."] };
}
export function answerBroadcast(state: BroadcastState, agentId = "sarah"): BroadcastState {
  if (state.phase !== "ringing" || !AGENTS.some(a => a.id === agentId)) return state;
  return { phase: "connected", winnerId: agentId, events: [...state.events, `${AGENTS.find(a => a.id === agentId)!.name} answers first.`, "Other offers canceled by the conceptual orchestration layer.", "Lead connected successfully."] };
}
export type FollowUpBranch = "available" | "unavailable" | "callback" | "no-answer";
export const FOLLOW_UP_BRANCHES: { id: FollowUpBranch; label: string }[] = [
  { id: "available", label: "Agent Available" }, { id: "unavailable", label: "Agent Unavailable" },
  { id: "callback", label: "Customer Requests Callback" }, { id: "no-answer", label: "Customer Does Not Answer" },
];
export type ContactPolicy = { consent: boolean; suppressed: boolean; inContactWindow: boolean };
export const DEFAULT_POLICY: ContactPolicy = { consent: true, suppressed: false, inContactWindow: true };
export function followUpSteps(branch: FollowUpBranch, policy: ContactPolicy = DEFAULT_POLICY) {
  const steps = ["New lead generated", "Lead information synchronized (simulated)", "Consent, suppression, local time and contact-window rules checked"];
  if (!policy.consent || policy.suppressed || !policy.inContactWindow) {
    const reason = !policy.consent ? "Consent is missing" : policy.suppressed ? "Contact is on a suppression list" : "Outside the permitted local contact window";
    return { steps: [...steps, `${reason} — no outbound contact`, "CRM updated with blocked contact outcome (simulated)"], outcome: `${reason}. Outbound contact blocked; review eligibility before proceeding.`, blocked: true };
  }
  steps.push("Outbound contact initiated (simulated)");
  if (branch === "no-answer") return { steps: [...steps, "Customer does not answer", "No qualification or transfer attempted", "CRM updated; policy-approved retry requires separate review"], outcome: "No answer. Record the attempt and review an eligible follow-up; no automatic unlimited retries.", blocked: false };
  steps.push("Customer responds", "Qualification completed (illustrative)", "Agent availability checked");
  const outcome = branch === "available" ? "Warm transfer to an available agent (simulated)"
    : branch === "callback" ? "Customer-selected callback captured (simulated)" : "No agent available — callback offered (simulated)";
  return { steps: [...steps, outcome, "CRM updated (simulated)"], outcome, blocked: false };
}
export type WorkspaceState = {
  status: "ringing" | "connected" | "held" | "consulting" | "ended"; events: string[]; notes: string; disposition: string; saved: boolean; error: string | null;
};
export type WorkspaceAction = { type: "answer" | "hold" | "resume" | "consult" | "transfer" | "end" | "save" | "reset" } | { type: "notes" | "disposition"; value: string };
export function createWorkspace(): WorkspaceState {
  return { status: "ringing", events: ["Jessica Miller's fictional inquiry is ringing."], notes: "", disposition: "", saved: false, error: null };
}
export function workspaceReducer(state: WorkspaceState, action: WorkspaceAction): WorkspaceState {
  if (action.type === "reset") return createWorkspace();
  if (action.type === "notes" || action.type === "disposition") return { ...state, [action.type]: action.value, saved: false, error: null };
  if (action.type === "save") {
    if (state.status !== "ended" || !state.disposition.trim()) return { ...state, error: "End the simulated call and choose a disposition before saving." };
    return { ...state, saved: true, error: null, events: [...state.events, `Disposition saved for this demo session only: ${state.disposition}`] };
  }
  const transitions: Record<string, { from: string[]; to: WorkspaceState["status"]; event: string }> = {
    answer: { from: ["ringing"], to: "connected", event: "Call answered. Customer context is visible." },
    hold: { from: ["connected"], to: "held", event: "Call placed on hold." },
    resume: { from: ["held"], to: "connected", event: "Call resumed." },
    consult: { from: ["connected"], to: "consulting", event: "Consultation with a qualified colleague started." },
    transfer: { from: ["consulting"], to: "ended", event: "Warm transfer completed. Context handed to the consulted agent." },
    end: { from: ["ringing", "connected", "held", "consulting"], to: "ended", event: "Call ended. Capture disposition and follow-up." },
  };
  const next = transitions[action.type];
  if (!next || !next.from.includes(state.status)) return { ...state, error: "That action is unavailable in the current call state." };
  return { ...state, status: next.to, saved: false, error: null, events: [...state.events, `${next.event} (Simulation)`] };
}
export const SCENES = [
  { id: "business", title: "Business Challenge and Architecture", minutes: 3, target: "overview", description: "See how a buyer inquiry moves from lead capture to an agent conversation, and where routing can reduce missed opportunities." },
  { id: "intelligence", title: "Intelligent ZIP Code Routing", minutes: 5, target: "zip-routing", description: "Match a lead to an eligible agent using ZIP code, property value, priority, experience, language, and availability." },
  { id: "allocation", title: "Round Robin and Weighted Routing", minutes: 5, target: "allocation", description: "Round Robin splits leads evenly across eligible team members in turn. Weighted routing allocates leads according to the percentages you choose." },
  { id: "broadcast", title: "Broadcast Routing", minutes: 5, target: "broadcast", description: "Offer a lead to multiple agents simultaneously; the first to answer gets the connection and the other offers are canceled. This custom-concept simulation uses five agents, not native queue broadcasting." },
  { id: "follow-up", title: "Automated Lead Follow-Up", minutes: 6, target: "follow-up", description: "Simulate an outbound follow-up, callback, or no-answer path, with consent, suppression, and calling-window checks before an attempt." },
  { id: "agent", title: "Agent Experience and Warm Transfer", minutes: 5, target: "workspace", description: "Give the agent buyer context alongside call controls to answer, hold, consult, transfer, and record the outcome of a simulated call." },
  { id: "analytics", title: "Supervisor Analytics", minutes: 4, target: "analytics", description: "Explore call performance over time, the call journey, and queue performance in three illustrative dashboards. Fictional sample data; coming-soon design concepts, not live reports." },
  { id: "value", title: "Business Value and Closing", minutes: 2, target: "deal-closer", description: "Connect routing and follow-up to business goals, agree on pilot success measures, and choose the next step with the customer." },
] as const;
export const ARCHITECTURE = [
  { id: "source", label: "Zillow / Lead Sources", kind: "Third-party integration", business: "Preserve lead generation while improving engagement after an inquiry.", technical: "An authorized lead event initiates an integration. This diagram does not assert Zillow's actual infrastructure or API entitlements." },
  { id: "crm", label: "Follow Up Boss / CRM", kind: "Third-party integration", business: "Keep lead ownership and customer context in the agreed system of record.", technical: "CRM reads and writes require supported APIs, permission mapping, event handling and integration validation." },
  { id: "gateway", label: "API Gateway / Integration Layer", kind: "AWS customization", business: "Connect systems through an agreed, secure entry point.", technical: "A proposed API Gateway boundary validates authorized requests. Authentication, limits and event payloads must be designed." },
  { id: "lambda", label: "AWS Lambda", kind: "AWS customization", business: "Apply business logic without manual handoffs.", technical: "Proposed custom functions enrich attributes and orchestrate requests. Validate permissions, error handling, retries and idempotency." },
  { id: "connect", label: "Amazon Connect", kind: "Amazon Connect functionality", business: "Deliver configured voice workflows to eligible agents.", technical: "Flows, queues and routing profiles provide contact handling. Not every AWS feature is exposed natively in Zendesk Contact Center." },
  { id: "rules", label: "Routing Rules / DynamoDB", kind: "AWS customization", business: "Make assignment choices measurable and aligned with strategy.", technical: "Proposed durable assignment state supports strict rotation, weights and first-answer arbitration. Native queue routing is not a simultaneous broadcast guarantee." },
  { id: "workspace", label: "Zendesk Agent Workspace", kind: "Native Zendesk Contact Center functionality", business: "Bring configured call controls and relevant context into the agent workflow.", technical: "Zendesk Contact Center integrates call controls into Agent Workspace. Context, permissions and supported actions depend on configuration and plan." },
  { id: "analytics", label: "Supervisor Analytics", kind: "Requires integration / validation", business: "Connect engagement activity with qualified conversations and appointments.", technical: "This demo's charts use one fictional dataset. Cross-system conversion reporting requires agreed event mapping, integration and metric definitions." },
] as const;
export type SampleLead = { id: number; agentId: string; connected: boolean; qualified: boolean; appointment: boolean; callback: boolean; callbackCompleted: boolean; missed: boolean; routingMatched: boolean; speedSeconds: number };
function createSampleLeads(): SampleLead[] {
  const random = seededRandom(4597);
  return Array.from({ length: 100 }, (_, i) => {
    const connected = random() < 0.82;
    const qualified = connected && random() < 0.77;
    const appointment = qualified && random() < 0.65;
    const callback = random() < 0.23;
    return { id: i + 1, agentId: AGENTS[Math.floor(random() * AGENTS.length)].id, connected, qualified, appointment, callback,
      callbackCompleted: callback && random() < 0.78, missed: !connected, routingMatched: random() < 0.95, speedSeconds: 15 + Math.floor(random() * 85) };
  });
}
export const SAMPLE_LEADS: readonly SampleLead[] = createSampleLeads();
export function analyticsFor(leads: readonly SampleLead[] = SAMPLE_LEADS) {
  const total = leads.length;
  const connected = leads.filter(l => l.connected).length;
  const qualified = leads.filter(l => l.qualified).length;
  const appointments = leads.filter(l => l.appointment).length;
  const callbacks = leads.filter(l => l.callback).length;
  const missed = leads.filter(l => l.missed).length;
  const speeds = leads.map(l => l.speedSeconds).sort((a, b) => a - b);
  const medianSpeed = total ? (speeds[Math.floor((total - 1) / 2)] + speeds[Math.floor(total / 2)]) / 2 : 0;
  const rate = (n: number, d = total) => d ? n / d * 100 : 0;
  return {
    total, medianSpeed, connected, qualified, appointments, missed, available: AGENTS.filter(a => a.available).length,
    connectionRate: rate(connected), routingAccuracy: rate(leads.filter(l => l.routingMatched).length),
    callbackCompletion: rate(leads.filter(l => l.callbackCompleted).length, callbacks),
    agentStats: AGENTS.map(a => ({ id: a.id, name: a.name, leads: leads.filter(l => l.agentId === a.id).length,
      connected: leads.filter(l => l.agentId === a.id && l.connected).length, appointments: leads.filter(l => l.agentId === a.id && l.appointment).length })),
    outcomes: [{ name: "Appointment booked", value: appointments }, { name: "Connected, no appointment", value: connected - appointments }, { name: "Not connected", value: missed }],
    funnel: [{ name: "Leads received", value: total }, { name: "Connected", value: connected }, { name: "Qualified", value: qualified }, { name: "Appointments", value: appointments }],
  };
}

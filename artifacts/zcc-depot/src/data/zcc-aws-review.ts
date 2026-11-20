// Review-only defaults, validation and helpers for the internal ZCC-AWS peer-review draft.
// Customer-facing content never reads from here except the unchanged defaults.
import type { ZccAwsDocument, ZccAwsPageCopy, ZccAwsTopic } from "@workspace/api-client-react";
import { ZCC_AWS_TOPICS, type IconKey } from "./zcc-aws";

export const ZCC_AWS_PAGE_DEFAULTS: ZccAwsPageCopy = {
  heroEyebrow: "Resources · Architect-led enablement",
  heroTitle: "ZCC-AWS, in motion",
  heroLede: "Twelve Zendesk Contact Center and Amazon Connect integration topics, each told as a step-by-step simulation. Press play, step through, and see what moves where.",
  primaryLabel: "Choose a topic",
  secondaryLabel: "System overview",
  indexEyebrow: "Topic index",
  indexTitle: "Twelve integrations. One player at a time.",
  indexLede: "Each simulation uses synthetic data only. No calls are placed, nothing is deployed, and only the player you start will run.",
  footerNote: "Adapted from the supplied executive integration brief dated November 19, 2026, with official references beside each topic. Simulations are original illustrations, not live integrations. Payloads, names, numbers and transcripts are fictional. Exact services, paths, availability, ownership and costs depend on plan, region and configuration; confirm against the official references for each topic. Feature availability, early access status and pricing can change.",
};

export const PAGE_FIELD_LABELS: Record<keyof ZccAwsPageCopy, string> = {
  heroEyebrow: "Hero eyebrow", heroTitle: "Hero title", heroLede: "Hero lede", primaryLabel: "Primary button", secondaryLabel: "Secondary button",
  indexEyebrow: "Index eyebrow", indexTitle: "Index title", indexLede: "Index lede", footerNote: "Footer note",
};
const PAGE_MAX: Record<keyof ZccAwsPageCopy, number> = { heroEyebrow: 300, heroTitle: 200, heroLede: 2000, primaryLabel: 120, secondaryLabel: 120, indexEyebrow: 300, indexTitle: 200, indexLede: 2000, footerNote: 4000 };

export const ICON_KEYS: IconKey[] = ["phone", "cloud", "ticket", "user", "shield", "key", "stack", "flow", "queue", "wave", "stream", "fn", "bell", "bus", "db", "spark", "book", "bot", "globe", "chart", "lock", "check", "eye"];
export const TOPIC_IDS = ZCC_AWS_TOPICS.map((t) => t.id);

/** Visible sample copy inside each topic's side panel, keyed semantically. Values equal the published strings. */
export const ARTIFACT_COPY_DEFAULTS: Record<string, Record<string, string>> = {
  "platform-deployment": {
    label: "Ownership by model", tag: "illustrative", toggleZendesk: "Zendesk-managed", toggleCustomer: "Customer-managed",
    row1Label: "AWS account", row1Zendesk: "Zendesk", row1Customer: "Customer",
    row2Label: "Integration stack", row2Zendesk: "Zendesk", row2Customer: "Customer deploys",
    row3Label: "Connect instance", row3Zendesk: "1 per environment", row3Customer: "1 per environment",
    row4Label: "Identity", row4Zendesk: "SAML via Zendesk + IdP", row4Customer: "SAML via Zendesk + IdP",
    row5Label: "Agent workspace", row5Zendesk: "Zendesk", row5Customer: "Zendesk",
  },
  "telephony-routing": {
    label: "Attribute to ticket field", tag: "synthetic", attrKey: "reason", attrValue: "billing", attrType: "string",
    fieldLabel: "Contact reason (dropdown)", fieldValue: "Billing", fieldMatch: "key + type match",
    warning: "+1 555 0142 matched a profile. Lookup only, not authentication.",
  },
  "contact-lens": {
    label: "Synthetic transcript", tag: "sample, not real audio", toggleRedacted: "Redacted", toggleUnredacted: "Unredacted", waiting: "Waiting for analysis...",
    line1Speaker: "Agent", line1Text: "Thanks for calling. Can I confirm the card ending ", line1Pii: "4417", line1Redacted: "[CREDIT_DEBIT_NUMBER]", line1Sentiment: "neutral",
    line2Speaker: "Customer", line2Text: "Yes, and my email is ", line2Pii: "r.okafor@example.net", line2Redacted: "[EMAIL]", line2Sentiment: "negative",
    line3Speaker: "Customer", line3Text: "I was charged twice this month.", line3Pii: "", line3Redacted: "", line3Sentiment: "negative",
    line4Speaker: "Agent", line4Text: "I can see that and will reverse it today.", line4Pii: "", line4Redacted: "", line4Sentiment: "positive",
  },
  "live-transcript": {
    label: "Example stream payload", tag: "fictional", contactId: "c-7f1a-demo", participantRole: "CUSTOMER",
    segment1: "I'd like to update my shipping address.", segment2: "It moved to the Elm Street location.", segment3: "Can you confirm the next delivery date?",
    liveViewLabel: "Live view", noCaptions: "No captions yet",
  },
  "rules-eventbridge": {
    label: "Rule match to guidance", tag: "custom wiring", ruleLabel: "Rule", ruleText: "Customer says \"cancel\" AND sentiment < 0", matched: "matched", watching: "watching",
    eventDetailType: "Contact Lens Realtime Rules Matched", eventRuleName: "retention-risk",
    attributes: "label_retention = \"Offer pause\" · panel_retention = \"true\"",
    guidanceTitle: "Retention guidance", guidanceBody: "Offer a 2-month pause before cancellation. Shown only if validated in your UI.",
  },
  writeback: {
    label: "Ticket #48213 timeline", tag: "async", event1: "Call ended · 6m 41s", event2: "Recording attached (S3)", event3: "Queue Billing · agent M. Lindqvist",
    event4: "Posted via Voice API", event5: "Ticket #48213 updated", note: "Chat transcripts take the separate TranscriptIngestLambda path.",
  },
  "ai-summaries": {
    label: "Generated summary", tag: "draft", toggleAws: "Lens (AWS)", toggleZendesk: "Copilot (Zendesk)",
    sourceAws: "Contact Lens post-contact summary · viewed in AWS", sourceZendesk: "Copilot ticket summary · viewed in Zendesk",
    summary: "Customer reported a duplicate charge on the account ending [REDACTED]. Agent confirmed and initiated a reversal. Follow-up email promised.",
    statusDraft: "Needs review", statusApproved: "Approved by reviewer", statusEdit: "Sent back for edit", approveLabel: "Approve", requestEditLabel: "Request edit",
  },
  "knowledge-assist": {
    label: "Agent recommendation", tag: "conceptual", toggleQ: "Amazon Q", toggleCopilot: "Copilot", customerQuote: "\"My router keeps dropping after the update.\"",
    sourceQ: "Proactive recommendation · synced help center", sourceCopilot: "On-demand answer · transcript + help center",
    answerTitle: "Roll back firmware to 4.2.1", answerBody: "Settings, then System, then Restore previous version. Restart the router.", answerSource: "Source: Router firmware rollback (help center)",
    waiting: "Waiting for context...", loadingQ: "Using configured article index...", loadingCopilot: "Preparing transcript context...",
    "scenario.copilot.step1.title": "Approved knowledge", "scenario.copilot.step1.caption": "Copilot uses the approved Zendesk help center rather than the Amazon Q synced copy.",
    "scenario.copilot.step2.title": "Live transcript", "scenario.copilot.step2.caption": "The configured live transcript provides conversation context.",
    "scenario.copilot.step3.title": "Agent requests help", "scenario.copilot.step3.caption": "The agent requests Copilot knowledge suggestions; licensing and deployment requirements apply.",
    "scenario.copilot.step4.title": "Answer suggested", "scenario.copilot.step4.caption": "Copilot returns a help-center-grounded answer for the agent to review.",
  },
  "agentic-ai": {
    label: "Guardrail evaluation", tag: "test response", toggleVerified: "Verified caller", toggleUnverified: "Unverified",
    check1: "Intent in approved scope", check2: "Identity verified (not caller ID)", check3: "Action not on sensitive list",
    toolName: "reschedule_delivery (test)", toolRunning: "Running approved tool...", toolResult: "Returned: new window Thu 2-4pm. Logged for review.",
    escalateTitle: "Escalated to a human", escalateBody: "Context and transcript passed. No action taken.",
    "scenario.unverified.step3.title": "Verification failed", "scenario.unverified.laterTitle": "Human handoff",
    "scenario.unverified.caption": "Identity has not been verified. No tool runs and no account change is made; the configured flow escalates to a human for verification.",
  },
  "voice-translation": {
    label: "Bilingual exchange", tag: "closed early access · preview",
    callerLabel: "Caller · ES", callerText: "Mi pedido llegó dañado.", agentSeesLabel: "Agent sees · EN (concept)", agentSeesText: "My order arrived damaged.",
    agentLabel: "Agent · EN", agentText: "I'll send a replacement today.", callerHearsLabel: "Caller hears · ES (concept)", callerHearsText: "Le enviaré un reemplazo hoy.",
    handoff: "Handoff context: intent \"damaged order\", transcript attached.",
  },
  reporting: {
    label: "Queue status snapshot", tag: "example data", colQueue: "Queue", colWaiting: "Waiting", colOldest: "Oldest", colAvailable: "Agents avail.", colAcw: "On ACW",
    row1Queue: "Billing", row1Waiting: "4", row1Oldest: "1:12", row1Available: "6", row1Acw: "2",
    row2Queue: "Tech support", row2Waiting: "9", row2Oldest: "3:47", row2Available: "11", row2Acw: "1",
    row3Queue: "Retention", row3Waiting: "1", row3Oldest: "0:28", row3Available: "3", row3Acw: "0",
    resolutionLabel: "Resolution code on last contact:", resolutionLive: "Refund issued", resolutionPending: "pending", footnote: "Snapshot, not raw AWS metrics.",
  },
  governance: {
    label: "Decision checklist", tag: "assign before go-live",
    item1Owner: "Deployment support", item1Value: "Partner or Zendesk", item2Owner: "AI owner", item2Value: "Named per feature",
    item3Owner: "Attribute mapping", item3Value: "Admin + AWS owner", item4Owner: "Redaction policy", item4Value: "Privacy lead",
    item5Owner: "Knowledge sync", item5Value: "Content owner", item6Owner: "Availability", item6Value: "Region + plan review",
    item7Owner: "Cost", item7Value: "Subscription · AWS usage · AI processing",
  },
};

export const humanizeKey = (k: string) => k.replace(/\./g, " · ").replace(/([a-z])([A-Z0-9])/g, "$1 $2").replace(/^./, (c) => c.toUpperCase());

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

export function buildDefaultDocument(): ZccAwsDocument {
  return {
    page: { ...ZCC_AWS_PAGE_DEFAULTS },
    topics: ZCC_AWS_TOPICS.map((t) => ({ ...clone(t), artifactCopy: { ...(ARTIFACT_COPY_DEFAULTS[t.id] ?? {}) } }) as ZccAwsTopic),
  };
}

/** Deep clone a stored document and fill any panel-copy keys that did not exist when it was saved. */
export function normalizeDocument(doc: ZccAwsDocument): ZccAwsDocument {
  const d = clone(doc);
  d.topics = (d.topics ?? []).map((t) => ({ ...t, artifactCopy: { ...(ARTIFACT_COPY_DEFAULTS[t.id] ?? {}), ...(t.artifactCopy ?? {}) } }));
  return d;
}

export function isSafeHttpUrl(v: string) {
  if (!v || /[\s\u0000-\u001f]/.test(v)) return false;
  try {
    const u = new URL(v);
    return (u.protocol === "http:" || u.protocol === "https:") && !u.username && !u.password && !!u.hostname;
  } catch { return false; }
}

export type Issue = { target: string; message: string };
const HEX = /^#[0-9a-fA-F]{6}$/;
const NODE_ID = /^[a-zA-Z0-9_-]{1,60}$/;
const COPY_KEY = /^[a-zA-Z0-9_.-]{1,160}$/;
const inRange = (n: number, max: number) => Number.isInteger(n) && n >= 0 && n <= max;

export function validateDocument(doc: ZccAwsDocument): Issue[] {
  const out: Issue[] = [];
  const add = (target: string, message: string) => out.push({ target, message });
  const text = (target: string, v: unknown, max: number, required = false, name = "This field") => {
    if (typeof v !== "string") { add(target, `${name} must be text.`); return; }
    if (required && !v.trim()) add(target, `${name} is required.`);
    if (v.length > max) add(target, `${name} is ${v.length} characters; limit is ${max}.`);
  };
  for (const k of Object.keys(PAGE_MAX) as (keyof ZccAwsPageCopy)[]) text(`page/${k}`, doc.page?.[k], PAGE_MAX[k], k === "heroTitle" || k === "indexTitle", PAGE_FIELD_LABELS[k]);
  if (!Array.isArray(doc.topics) || doc.topics.length !== 12 || doc.topics.some((t, i) => t.id !== TOPIC_IDS[i])) {
    add("page/heroTitle", "The draft must contain exactly the twelve published topics in order.");
    return out;
  }
  for (const t of doc.topics) {
    const p = `topics/${t.id}`;
    text(`${p}/title`, t.title, 200, true, "Title"); text(`${p}/kicker`, t.kicker, 400, false, "Kicker");
    text(`${p}/summary`, t.summary, 3000, false, "Summary"); text(`${p}/caution`, t.caution, 4000, false, "Caution");
    if (!HEX.test(t.color)) add(`${p}/color`, "Topic color must be a #RRGGBB hex value.");
    if (t.points.length > 30) add(`${p}/points`, "At most 30 guidance points.");
    t.points.forEach((x, i) => text(`${p}/points/${i}`, x, 3000, true, `Point ${i + 1}`));
    if (!t.nodes.length || t.nodes.length > 32) add(`${p}/nodes`, "A diagram needs 1 to 32 nodes.");
    const ids = new Set<string>(); const cells = new Map<string, string>();
    for (const n of t.nodes) {
      const np = `${p}/nodes/${n.id}`;
      if (!NODE_ID.test(n.id)) add(np, `Node id "${n.id}" must be 1-60 letters, digits, _ or -.`);
      if (ids.has(n.id)) add(np, `Node id "${n.id}" is used twice.`);
      ids.add(n.id);
      if (!inRange(n.c, 4)) add(`${np}/c`, "Column must be 0-4."); if (!inRange(n.r, 8)) add(`${np}/r`, "Row must be 0-8.");
      const cell = `${n.c}:${n.r}`;
      if (cells.has(cell)) add(`${np}/c`, `Shares column ${n.c}, row ${n.r} with "${cells.get(cell)}".`);
      cells.set(cell, n.id);
      text(`${np}/t`, n.t, 120, true, "Node label"); text(`${np}/d`, n.d ?? "", 300, false, "Node detail");
      if (!ICON_KEYS.includes(n.i as IconKey)) add(`${np}/i`, "Choose a supported icon.");
      if (!HEX.test(n.color)) add(`${np}/color`, "Node color must be #RRGGBB.");
    }
    const zones = t.zones ?? [];
    if (zones.length > 16) add(`${p}/zones`, "At most 16 zones.");
    zones.forEach((z, i) => {
      const zp = `${p}/zones/${i}`;
      text(`${zp}/label`, z.label, 180, true, "Zone label");
      if (![z.c0, z.c1].every((v) => inRange(v, 4)) || ![z.r0, z.r1].every((v) => inRange(v, 8))) add(zp, "Zone bounds are out of range.");
      if (z.c0 > z.c1 || z.r0 > z.r1) add(zp, "Zone start must not be after its end.");
      if (!HEX.test(z.color)) add(`${zp}/color`, "Zone color must be #RRGGBB.");
    });
    if (t.edges.length > 80) add(`${p}/edges`, "At most 80 connections.");
    const edgeIds = new Set<string>();
    for (const e of t.edges) {
      const ep = `${p}/edges/${e.id}`;
      if (!ids.has(e.from)) add(ep, `Connection starts at missing node "${e.from}".`);
      if (!ids.has(e.to)) add(ep, `Connection ends at missing node "${e.to}".`);
      if (e.from === e.to) add(ep, "A connection cannot loop to the same node.");
      if (edgeIds.has(e.id)) add(ep, `Connection ${e.from} to ${e.to} exists twice.`);
      edgeIds.add(e.id);
    }
    if (!t.steps.length || t.steps.length > 24) add(`${p}/steps`, "A simulation needs 1 to 24 steps.");
    t.steps.forEach((s, i) => {
      const sp = `${p}/steps/${i}`;
      text(`${sp}/t`, s.t, 200, true, `Step ${i + 1} title`); text(`${sp}/c`, s.c, 3000, false, `Step ${i + 1} caption`);
      if (s.on.length > 32) add(`${sp}/on`, "Too many active nodes.");
      s.on.filter((x) => !ids.has(x)).forEach((x) => add(`${sp}/on`, `Step ${i + 1} highlights missing node "${x}".`));
      if (s.edge && !edgeIds.has(s.edge)) add(`${sp}/edge`, `Step ${i + 1} animates a missing connection.`);
    });
    if (t.refs.length > 30) add(`${p}/refs`, "At most 30 references.");
    t.refs.forEach((r, i) => {
      const rp = `${p}/refs/${i}`;
      text(`${rp}/label`, r.label, 300, true, "Reference label"); text(`${rp}/note`, r.note ?? "", 2000, false, "Reference note");
      if (!isSafeHttpUrl(r.href) || r.href.length > 2000) add(`${rp}/href`, "Link must be an absolute http(s) URL without credentials.");
    });
    const copy = t.artifactCopy ?? {};
    const keys = Object.keys(copy);
    if (keys.length > 250) add(`${p}/artifactCopy`, "Too many panel copy entries.");
    for (const k of keys) {
      if (!COPY_KEY.test(k)) add(`${p}/artifactCopy`, `Panel key "${k}" is not allowed.`);
      else text(`${p}/artifactCopy/${k}`, copy[k], 2000, false, humanizeKey(k));
    }
  }
  return out;
}

/** Rename a node and carry edges and step references with it. */
export function renameNode(t: ZccAwsTopic, from: string, to: string): ZccAwsTopic {
  const edgeMap = new Map<string, string>();
  const edges = t.edges.map((e) => {
    const f = e.from === from ? to : e.from, d = e.to === from ? to : e.to;
    const id = `${f}>${d}`; edgeMap.set(e.id, id);
    return { ...e, from: f, to: d, id };
  });
  return {
    ...t, edges,
    nodes: t.nodes.map((n) => (n.id === from ? { ...n, id: to } : n)),
    steps: t.steps.map((s) => ({ ...s, on: s.on.map((x) => (x === from ? to : x)), edge: s.edge ? edgeMap.get(s.edge) ?? s.edge : s.edge })),
  };
}

export const topicLocator = (topicId: string, ...parts: (string | number)[]) => ["topics", topicId, ...parts].join("/");

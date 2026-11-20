import { useState, type ReactNode } from "react";
import { AlertTriangle, ArrowRight, Check, CircleDashed, Lock, ShieldCheck, UserRound } from "lucide-react";

type P = { step: number; scenario?: string; onScenarioChange?: (value: string) => void };

export function Shell({ label, tag, children, right }: { label: string; tag?: string; children: ReactNode; right?: ReactNode }) {
  return <div className="zx-art">
    <div className="zx-art-bar"><span className="zx-art-l">{label}</span>{tag && <span className="zx-tag">{tag}</span>}{right}</div>
    <div className="zx-art-body">{children}</div>
  </div>;
}

function Seg<T extends string>({ value, options, onChange, testId }: { value: T; options: [T, string][]; onChange: (v: T) => void; testId: string } & { options: readonly (readonly [T, string])[] }) {
  return <div className="zx-seg" role="group">{options.map(([v, l]) => <button key={v} type="button" aria-pressed={value === v} className={value === v ? "on" : ""} onClick={() => onChange(v)} data-testid={`${testId}-${v}`}>{l}</button>)}</div>;
}

const Reveal = ({ when, children, className = "" }: { when: boolean; children: ReactNode; className?: string }) => <div className={`zx-rv ${when ? "in" : ""} ${className}`} aria-hidden={!when} inert={!when}>{children}</div>;

function Platform({ step }: P) {
  const [m, setM] = useState<"zd" | "cust">("zd");
  const rows: [string, string, string, number][] = [
    ["AWS account", "Zendesk", "Customer", 0], ["Integration stack", "Zendesk", "Customer deploys", 1], ["Connect instance", "1 per environment", "1 per environment", 2], ["Identity", "SAML via Zendesk + IdP", "SAML via Zendesk + IdP", 3], ["Agent workspace", "Zendesk", "Zendesk", 4],
  ];
  return <Shell label="Ownership by model" tag="illustrative" right={<Seg value={m} onChange={v => setM(v === "cust" ? "cust" : "zd")} testId="toggle-model" options={[["zd", "Zendesk-managed"], ["cust", "Customer-managed"]]} />}>
    <ul className="zx-own">{rows.map(([k, a, b, at]) => <li key={k} className={step >= at ? "in" : ""}><span>{k}</span><b>{m === "zd" ? a : b}</b></li>)}</ul>
  </Shell>;
}

function Telephony({ step }: P) {
  return <Shell label="Attribute to ticket field" tag="synthetic">
    <div className="zx-map">
      <Reveal when={step >= 1}><code className="zx-kv"><span>reason</span> = "billing" <em>string</em></code></Reveal>
      <ArrowRight className="zx-map-arrow" aria-hidden />
      <Reveal when={step >= 5}><div className="zx-field"><small>Contact reason (dropdown)</small><b>Billing</b><span className="zx-ok"><Check aria-hidden />key + type match</span></div></Reveal>
    </div>
    <Reveal when={step >= 2}><p className="zx-warn"><AlertTriangle aria-hidden />+1 555 0142 matched a profile. Lookup only, not authentication.</p></Reveal>
  </Shell>;
}

const LENS = [
  { s: "Agent", t: "Thanks for calling. Can I confirm the card ending ", p: "4417", r: "[CREDIT_DEBIT_NUMBER]", sent: "neutral" },
  { s: "Customer", t: "Yes, and my email is ", p: "r.okafor@example.net", r: "[EMAIL]", sent: "negative" },
  { s: "Customer", t: "I was charged twice this month.", p: "", r: "", sent: "negative" },
  { s: "Agent", t: "I can see that and will reverse it today.", p: "", r: "", sent: "positive" },
];
function Lens({ step }: P) {
  const [red, setRed] = useState(true);
  const show = step >= 1 ? LENS.length : 0;
  return <Shell label="Synthetic transcript" tag="sample, not real audio" right={<Seg value={red ? "r" : "u"} onChange={(v) => setRed(v === "r")} testId="toggle-redaction" options={[["r", "Redacted"], ["u", "Unredacted"]]} />}>
    <div className={`zx-wave ${step === 0 ? "live" : ""}`} aria-hidden>{Array.from({ length: 36 }, (_, i) => <i key={i} style={{ height: `${18 + ((i * 37) % 70)}%`, animationDelay: `${-(i % 9) * .12}s` }} />)}</div>
    <ol className="zx-lines">{LENS.slice(0, show).map((l, i) => <li key={i} className="in"><span className="zx-spk">{l.s}</span><span>{l.t}{l.p && (red && step >= 2 ? <mark className="zx-red"><Lock aria-hidden />{l.r}</mark> : <mark className="zx-pii">{l.p}</mark>)}</span><span className={`zx-sent ${l.sent}`}>{l.sent}</span></li>)}</ol>
    {show === 0 && <p className="zx-muted">Waiting for analysis...</p>}
  </Shell>;
}

const SEGS = ["I'd like to update my shipping address.", "It moved to the Elm Street location.", "Can you confirm the next delivery date?"];
function Live({ step }: P) {
  const n = step >= 4 ? 3 : step >= 3 ? 1 : 0;
  return <Shell label="Example stream payload" tag="fictional">
    <pre className="zx-json"><code>{`{\n  "EventType": "SEGMENTS",\n  "ContactId": "c-7f1a-demo",\n  "Segments": [{\n    "Utterance": {\n      "ParticipantRole": "CUSTOMER",\n      "PartialContent": ${step >= 1 ? `"${SEGS[step >= 4 ? 2 : 0].slice(0, 22)}..."` : "..."}\n    }\n  }]\n}`}</code></pre>
    <div className="zx-cc"><p className="zx-art-l">Live view</p>{n === 0 ? <p className="zx-muted">No captions yet</p> : SEGS.slice(0, n).map((x) => <p key={x} className="zx-cap in">{x}</p>)}</div>
  </Shell>;
}

function Rules({ step }: P) {
  return <Shell label="Rule match to guidance" tag="custom wiring">
    <div className="zx-rule"><b>Rule</b><span>Customer says "cancel" AND sentiment &lt; 0</span><span className={`zx-pill ${step >= 1 ? "hit" : ""}`}>{step >= 1 ? "matched" : "watching"}</span></div>
    <Reveal when={step >= 2}><pre className="zx-json sm"><code>{`detail-type: "Contact Lens Realtime Rules Matched"\nruleName: "retention-risk"`}</code></pre></Reveal>
    <Reveal when={step >= 3}><code className="zx-kv">label_retention = "Offer pause" · panel_retention = "true"</code></Reveal>
    <Reveal when={step >= 4}><div className="zx-guide"><ShieldCheck aria-hidden /><div><b>Retention guidance</b><p>Offer a 2-month pause before cancellation. Shown only if validated in your UI.</p></div></div></Reveal>
  </Shell>;
}

function Writeback({ step }: P) {
  const ev: [string, number][] = [["Call ended · 6m 41s", 0], ["Recording attached (S3)", 1], ["Queue Billing · agent M. Lindqvist", 2], ["Posted via Voice API", 3], ["Ticket #48213 updated", 4]];
  return <Shell label="Ticket #48213 timeline" tag="async">
    <ol className="zx-tl">{ev.map(([t, at]) => <li key={t} className={step >= at ? "in" : ""}><span className="zx-dot" />{t}{step < at && <CircleDashed className="zx-pend" aria-label="pending" />}</li>)}</ol>
    <p className="zx-muted">Chat transcripts take the separate TranscriptIngestLambda path.</p>
  </Shell>;
}

function Summaries({ step }: P) {
  const [src, setSrc] = useState<"aws" | "zd">("aws");
  const [st, setSt] = useState<"draft" | "ok" | "edit">("draft");
  return <Shell label="Generated summary" tag="draft" right={<Seg value={src} onChange={v => setSrc(v === "zd" ? "zd" : "aws")} testId="toggle-summary-source" options={[["aws", "Lens (AWS)"], ["zd", "Copilot (Zendesk)"]]} />}>
    <Reveal when={step >= 1}><div className="zx-sum"><small>{src === "aws" ? "Contact Lens post-contact summary · viewed in AWS" : "Copilot ticket summary · viewed in Zendesk"}</small>
      <p>Customer reported a duplicate charge on the account ending [REDACTED]. Agent confirmed and initiated a reversal. Follow-up email promised.</p></div></Reveal>
    <Reveal when={step >= 4}><div className="zx-review"><span className={`zx-pill ${st === "ok" ? "hit" : ""}`}>{st === "draft" ? "Needs review" : st === "ok" ? "Approved by reviewer" : "Sent back for edit"}</span>
      <button type="button" className="zx-mini" onClick={() => setSt("ok")} data-testid="button-summary-approve">Approve</button>
      <button type="button" className="zx-mini ghost" onClick={() => setSt("edit")} data-testid="button-summary-edit">Request edit</button></div></Reveal>
  </Shell>;
}

function Knowledge({ step, scenario, onScenarioChange }: P) {
  const p = scenario === "cp" ? "cp" : "q";
  const setP = (value: "q" | "cp") => onScenarioChange?.(value);
  return <Shell label="Agent recommendation" tag="conceptual" right={<Seg value={p} onChange={setP} testId="toggle-knowledge-path" options={[["q", "Amazon Q"], ["cp", "Copilot"]]} />}>
    <p className="zx-quote">"My router keeps dropping after the update."</p>
    <Reveal when={step >= 3}><div className="zx-ans"><small>{p === "q" ? "Proactive recommendation · synced help center" : "On-demand answer · transcript + help center"}</small>
      <b>Roll back firmware to 4.2.1</b><p>Settings, then System, then Restore previous version. Restart the router.</p>
      <span className="zx-src">Source: Router firmware rollback (help center)</span></div></Reveal>
    {step < 3 && <p className="zx-muted">{step >= 1 ? p === "q" ? "Using configured article index..." : "Preparing transcript context..." : "Waiting for context..."}</p>}
  </Shell>;
}

function Agentic({ step, scenario, onScenarioChange }: P) {
  const sc = scenario === "fail" ? "fail" : "pass";
  const setSc = (value: "pass" | "fail") => onScenarioChange?.(value);
  const checks = ["Intent in approved scope", "Identity verified (not caller ID)", "Action not on sensitive list"];
  const fail = sc === "fail";
  return <Shell label="Guardrail evaluation" tag="test response" right={<Seg value={sc} onChange={setSc} testId="toggle-agentic-scenario" options={[["pass", "Verified caller"], ["fail", "Unverified"]]} />}>
    <ul className="zx-checks">{checks.map((c, i) => { const bad = fail && i === 1; return <li key={c} className={step >= 1 ? (bad ? "bad" : "in") : ""}>{step >= 1 ? (bad ? <AlertTriangle aria-hidden /> : <Check aria-hidden />) : <CircleDashed aria-hidden />}{c}</li>; })}</ul>
    {step >= 2 && !fail && <Reveal when className="zx-guide"><Check aria-hidden /><div><b>reschedule_delivery (test)</b><p>{step >= 3 ? "Returned: new window Thu 2-4pm. Logged for review." : "Running approved tool..."}</p></div></Reveal>}
    {step >= 2 && fail && <Reveal when className="zx-guide warn"><UserRound aria-hidden /><div><b>Escalated to a human</b><p>Context and transcript passed. No action taken.</p></div></Reveal>}
  </Shell>;
}

function Translation({ step }: P) {
  return <Shell label="Bilingual exchange" tag="closed early access · preview">
    <div className="zx-bi">
      <Reveal when={step >= 0}><div className="zx-bub l"><small>Caller · ES</small>Mi pedido llegó dañado.</div></Reveal>
      <Reveal when={step >= 3}><div className="zx-bub l alt"><small>Agent sees · EN (concept)</small>My order arrived damaged.</div></Reveal>
      <Reveal when={step >= 3}><div className="zx-bub r"><small>Agent · EN</small>I'll send a replacement today.</div></Reveal>
      <Reveal when={step >= 3}><div className="zx-bub r alt"><small>Caller hears · ES (concept)</small>Le enviaré un reemplazo hoy.</div></Reveal>
    </div>
    <Reveal when={step >= 2}><p className="zx-muted">Handoff context: intent "damaged order", transcript attached.</p></Reveal>
  </Shell>;
}

function Reporting({ step }: P) {
  const base = [["Billing", 4, "1:12", 6, 2], ["Tech support", 9, "3:47", 11, 1], ["Retention", 1, "0:28", 3, 0]] as const;
  const live = step >= 3;
  return <Shell label="Queue status snapshot" tag="example data">
    <div className="zx-tbl-wrap"><table className="zx-tbl"><thead><tr><th>Queue</th><th>Waiting</th><th>Oldest</th><th>Agents avail.</th><th>On ACW</th></tr></thead>
      <tbody>{base.map(([q, w, o, a, acw], i) => <tr key={q} className={live && i === 0 ? "flash" : ""}><td>{q}</td><td>{live && i === 0 ? w - 1 : w}</td><td>{o}</td><td>{a}</td><td>{live && i === 0 ? acw + 1 : acw}</td></tr>)}</tbody></table></div>
    <p className="zx-muted">Resolution code on last contact: {live ? "Refund issued" : "pending"}. Snapshot, not raw AWS metrics.</p>
  </Shell>;
}

function Governance({ step }: P) {
  const items: [string, string, number][] = [["Deployment support", "Partner or Zendesk", 0], ["AI owner", "Named per feature", 1], ["Attribute mapping", "Admin + AWS owner", 1], ["Redaction policy", "Privacy lead", 2], ["Knowledge sync", "Content owner", 3], ["Availability", "Region + plan review", 3], ["Cost", "Subscription · AWS usage · AI processing", 4]];
  return <Shell label="Decision checklist" tag="assign before go-live">
    <ul className="zx-checks">{items.map(([k, v, at]) => <li key={k} className={step >= at ? "in" : ""}>{step >= at ? <Check aria-hidden /> : <CircleDashed aria-hidden />}<span><b>{k}</b> · {v}</span></li>)}</ul>
  </Shell>;
}

export const ARTIFACTS: Record<string, (p: P) => ReactNode> = {
  "platform-deployment": Platform, "telephony-routing": Telephony, "contact-lens": Lens, "live-transcript": Live, "rules-eventbridge": Rules, writeback: Writeback, "ai-summaries": Summaries, "knowledge-assist": Knowledge, "agentic-ai": Agentic, "voice-translation": Translation, reporting: Reporting, governance: Governance,
};

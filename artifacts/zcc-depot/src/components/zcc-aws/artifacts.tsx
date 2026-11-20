import { useState, type ReactNode } from "react";
import { AlertTriangle, ArrowRight, Check, CircleDashed, Lock, ShieldCheck, UserRound } from "lucide-react";
import { useArtCopy } from "./review-copy";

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
  const c = useArtCopy("platform-deployment");
  const [m, setM] = useState<"zd" | "cust">("zd");
  const rows = [1, 2, 3, 4, 5].map((n, at) => [c(`row${n}Label`), c(`row${n}Zendesk`), c(`row${n}Customer`), at] as const);
  return <Shell label={c("label")} tag={c("tag")} right={<Seg value={m} onChange={v => setM(v === "cust" ? "cust" : "zd")} testId="toggle-model" options={[["zd", c("toggleZendesk")], ["cust", c("toggleCustomer")]]} />}>
    <ul className="zx-own">{rows.map(([k, a, b, at]) => <li key={at} className={step >= at ? "in" : ""}><span>{k}</span><b>{m === "zd" ? a : b}</b></li>)}</ul>
  </Shell>;
}

function Telephony({ step }: P) {
  const c = useArtCopy("telephony-routing");
  return <Shell label={c("label")} tag={c("tag")}>
    <div className="zx-map">
      <Reveal when={step >= 1}><code className="zx-kv"><span>{c("attrKey")}</span> = "{c("attrValue")}" <em>{c("attrType")}</em></code></Reveal>
      <ArrowRight className="zx-map-arrow" aria-hidden />
      <Reveal when={step >= 5}><div className="zx-field"><small>{c("fieldLabel")}</small><b>{c("fieldValue")}</b><span className="zx-ok"><Check aria-hidden />{c("fieldMatch")}</span></div></Reveal>
    </div>
    <Reveal when={step >= 2}><p className="zx-warn"><AlertTriangle aria-hidden />{c("warning")}</p></Reveal>
  </Shell>;
}

const SENT = ["neutral", "negative", "negative", "positive"];
function Lens({ step }: P) {
  const c = useArtCopy("contact-lens");
  const [red, setRed] = useState(true);
  const lines = [1, 2, 3, 4].map((n, i) => ({ s: c(`line${n}Speaker`), t: c(`line${n}Text`), p: c(`line${n}Pii`), r: c(`line${n}Redacted`), sent: c(`line${n}Sentiment`), cls: SENT[i] }));
  const show = step >= 1 ? lines.length : 0;
  return <Shell label={c("label")} tag={c("tag")} right={<Seg value={red ? "r" : "u"} onChange={(v) => setRed(v === "r")} testId="toggle-redaction" options={[["r", c("toggleRedacted")], ["u", c("toggleUnredacted")]]} />}>
    <div className={`zx-wave ${step === 0 ? "live" : ""}`} aria-hidden>{Array.from({ length: 36 }, (_, i) => <i key={i} style={{ height: `${18 + ((i * 37) % 70)}%`, animationDelay: `${-(i % 9) * .12}s` }} />)}</div>
    <ol className="zx-lines">{lines.slice(0, show).map((l, i) => <li key={i} className="in"><span className="zx-spk">{l.s}</span><span>{l.t}{l.p && (red && step >= 2 ? <mark className="zx-red"><Lock aria-hidden />{l.r}</mark> : <mark className="zx-pii">{l.p}</mark>)}</span><span className={`zx-sent ${l.cls}`}>{l.sent}</span></li>)}</ol>
    {show === 0 && <p className="zx-muted">{c("waiting")}</p>}
  </Shell>;
}

function Live({ step }: P) {
  const c = useArtCopy("live-transcript");
  const segs = [c("segment1"), c("segment2"), c("segment3")];
  const n = step >= 4 ? 3 : step >= 3 ? 1 : 0;
  return <Shell label={c("label")} tag={c("tag")}>
    <pre className="zx-json"><code>{`{\n  "EventType": "SEGMENTS",\n  "ContactId": "${c("contactId")}",\n  "Segments": [{\n    "Utterance": {\n      "ParticipantRole": "${c("participantRole")}",\n      "PartialContent": ${step >= 1 ? `"${segs[step >= 4 ? 2 : 0].slice(0, 22)}..."` : "..."}\n    }\n  }]\n}`}</code></pre>
    <div className="zx-cc"><p className="zx-art-l">{c("liveViewLabel")}</p>{n === 0 ? <p className="zx-muted">{c("noCaptions")}</p> : segs.slice(0, n).map((x, i) => <p key={i} className="zx-cap in">{x}</p>)}</div>
  </Shell>;
}

function Rules({ step }: P) {
  const c = useArtCopy("rules-eventbridge");
  return <Shell label={c("label")} tag={c("tag")}>
    <div className="zx-rule"><b>{c("ruleLabel")}</b><span>{c("ruleText")}</span><span className={`zx-pill ${step >= 1 ? "hit" : ""}`}>{step >= 1 ? c("matched") : c("watching")}</span></div>
    <Reveal when={step >= 2}><pre className="zx-json sm"><code>{`detail-type: "${c("eventDetailType")}"\nruleName: "${c("eventRuleName")}"`}</code></pre></Reveal>
    <Reveal when={step >= 3}><code className="zx-kv">{c("attributes")}</code></Reveal>
    <Reveal when={step >= 4}><div className="zx-guide"><ShieldCheck aria-hidden /><div><b>{c("guidanceTitle")}</b><p>{c("guidanceBody")}</p></div></div></Reveal>
  </Shell>;
}

function Writeback({ step }: P) {
  const c = useArtCopy("writeback");
  const ev = [1, 2, 3, 4, 5].map((n, at) => [c(`event${n}`), at] as const);
  return <Shell label={c("label")} tag={c("tag")}>
    <ol className="zx-tl">{ev.map(([t, at]) => <li key={at} className={step >= at ? "in" : ""}><span className="zx-dot" />{t}{step < at && <CircleDashed className="zx-pend" aria-label="pending" />}</li>)}</ol>
    <p className="zx-muted">{c("note")}</p>
  </Shell>;
}

function Summaries({ step }: P) {
  const c = useArtCopy("ai-summaries");
  const [src, setSrc] = useState<"aws" | "zd">("aws");
  const [st, setSt] = useState<"draft" | "ok" | "edit">("draft");
  return <Shell label={c("label")} tag={c("tag")} right={<Seg value={src} onChange={v => setSrc(v === "zd" ? "zd" : "aws")} testId="toggle-summary-source" options={[["aws", c("toggleAws")], ["zd", c("toggleZendesk")]]} />}>
    <Reveal when={step >= 1}><div className="zx-sum"><small>{src === "aws" ? c("sourceAws") : c("sourceZendesk")}</small>
      <p>{c("summary")}</p></div></Reveal>
    <Reveal when={step >= 4}><div className="zx-review"><span className={`zx-pill ${st === "ok" ? "hit" : ""}`}>{st === "draft" ? c("statusDraft") : st === "ok" ? c("statusApproved") : c("statusEdit")}</span>
      <button type="button" className="zx-mini" onClick={() => setSt("ok")} data-testid="button-summary-approve">{c("approveLabel")}</button>
      <button type="button" className="zx-mini ghost" onClick={() => setSt("edit")} data-testid="button-summary-edit">{c("requestEditLabel")}</button></div></Reveal>
  </Shell>;
}

function Knowledge({ step, scenario, onScenarioChange }: P) {
  const c = useArtCopy("knowledge-assist");
  const p = scenario === "cp" ? "cp" : "q";
  const setP = (value: "q" | "cp") => onScenarioChange?.(value);
  return <Shell label={c("label")} tag={c("tag")} right={<Seg value={p} onChange={setP} testId="toggle-knowledge-path" options={[["q", c("toggleQ")], ["cp", c("toggleCopilot")]]} />}>
    <p className="zx-quote">{c("customerQuote")}</p>
    <Reveal when={step >= 3}><div className="zx-ans"><small>{p === "q" ? c("sourceQ") : c("sourceCopilot")}</small>
      <b>{c("answerTitle")}</b><p>{c("answerBody")}</p>
      <span className="zx-src">{c("answerSource")}</span></div></Reveal>
    {step < 3 && <p className="zx-muted">{step >= 1 ? p === "q" ? c("loadingQ") : c("loadingCopilot") : c("waiting")}</p>}
  </Shell>;
}

function Agentic({ step, scenario, onScenarioChange }: P) {
  const c = useArtCopy("agentic-ai");
  const sc = scenario === "fail" ? "fail" : "pass";
  const setSc = (value: "pass" | "fail") => onScenarioChange?.(value);
  const checks = [c("check1"), c("check2"), c("check3")];
  const fail = sc === "fail";
  return <Shell label={c("label")} tag={c("tag")} right={<Seg value={sc} onChange={setSc} testId="toggle-agentic-scenario" options={[["pass", c("toggleVerified")], ["fail", c("toggleUnverified")]]} />}>
    <ul className="zx-checks">{checks.map((x, i) => { const bad = fail && i === 1; return <li key={i} className={step >= 1 ? (bad ? "bad" : "in") : ""}>{step >= 1 ? (bad ? <AlertTriangle aria-hidden /> : <Check aria-hidden />) : <CircleDashed aria-hidden />}{x}</li>; })}</ul>
    {step >= 2 && !fail && <Reveal when className="zx-guide"><Check aria-hidden /><div><b>{c("toolName")}</b><p>{step >= 3 ? c("toolResult") : c("toolRunning")}</p></div></Reveal>}
    {step >= 2 && fail && <Reveal when className="zx-guide warn"><UserRound aria-hidden /><div><b>{c("escalateTitle")}</b><p>{c("escalateBody")}</p></div></Reveal>}
  </Shell>;
}

function Translation({ step }: P) {
  const c = useArtCopy("voice-translation");
  return <Shell label={c("label")} tag={c("tag")}>
    <div className="zx-bi">
      <Reveal when={step >= 0}><div className="zx-bub l"><small>{c("callerLabel")}</small>{c("callerText")}</div></Reveal>
      <Reveal when={step >= 3}><div className="zx-bub l alt"><small>{c("agentSeesLabel")}</small>{c("agentSeesText")}</div></Reveal>
      <Reveal when={step >= 3}><div className="zx-bub r"><small>{c("agentLabel")}</small>{c("agentText")}</div></Reveal>
      <Reveal when={step >= 3}><div className="zx-bub r alt"><small>{c("callerHearsLabel")}</small>{c("callerHearsText")}</div></Reveal>
    </div>
    <Reveal when={step >= 2}><p className="zx-muted">{c("handoff")}</p></Reveal>
  </Shell>;
}

const bump = (v: string, d: number) => { const n = Number(v); return v.trim() !== "" && Number.isFinite(n) ? String(n + d) : v; };
function Reporting({ step }: P) {
  const c = useArtCopy("reporting");
  const base = [1, 2, 3].map((n) => [c(`row${n}Queue`), c(`row${n}Waiting`), c(`row${n}Oldest`), c(`row${n}Available`), c(`row${n}Acw`)] as const);
  const live = step >= 3;
  return <Shell label={c("label")} tag={c("tag")}>
    <div className="zx-tbl-wrap"><table className="zx-tbl"><thead><tr><th>{c("colQueue")}</th><th>{c("colWaiting")}</th><th>{c("colOldest")}</th><th>{c("colAvailable")}</th><th>{c("colAcw")}</th></tr></thead>
      <tbody>{base.map(([q, w, o, a, acw], i) => <tr key={i} className={live && i === 0 ? "flash" : ""}><td>{q}</td><td>{live && i === 0 ? bump(w, -1) : w}</td><td>{o}</td><td>{a}</td><td>{live && i === 0 ? bump(acw, 1) : acw}</td></tr>)}</tbody></table></div>
    <p className="zx-muted">{c("resolutionLabel")} {live ? c("resolutionLive") : c("resolutionPending")}. {c("footnote")}</p>
  </Shell>;
}

const GOV_AT = [0, 1, 1, 2, 3, 3, 4];
function Governance({ step }: P) {
  const c = useArtCopy("governance");
  return <Shell label={c("label")} tag={c("tag")}>
    <ul className="zx-checks">{GOV_AT.map((at, i) => <li key={i} className={step >= at ? "in" : ""}>{step >= at ? <Check aria-hidden /> : <CircleDashed aria-hidden />}<span><b>{c(`item${i + 1}Owner`)}</b> · {c(`item${i + 1}Value`)}</span></li>)}</ul>
  </Shell>;
}

export const ARTIFACTS: Record<string, (p: P) => ReactNode> = {
  "platform-deployment": Platform, "telephony-routing": Telephony, "contact-lens": Lens, "live-transcript": Live, "rules-eventbridge": Rules, writeback: Writeback, "ai-summaries": Summaries, "knowledge-assist": Knowledge, "agentic-ai": Agentic, "voice-translation": Translation, reporting: Reporting, governance: Governance,
};

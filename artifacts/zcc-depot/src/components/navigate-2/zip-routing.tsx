import { useEffect, useMemo, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Check, MapPin, Play, X } from "lucide-react";
import { DEFAULT_LEAD, routeLead, type LeadInput } from "./model";
import { Caveat, EventLog, ResetBtn, SimFrame, initials } from "./shared";

const LANGS = ["English", "Spanish", "Mandarin", "Hindi", "French"];
const ZIPS = ["28211", "28025", "28078", "28105", "28134"];

export function ZipRouting() {
  const reduce = useReducedMotion();
  const [form, setForm] = useState({ zip: DEFAULT_LEAD.zip, value: String(DEFAULT_LEAD.value), priority: DEFAULT_LEAD.priority, experience: String(DEFAULT_LEAD.experience), language: DEFAULT_LEAD.language });
  const [shown, setShown] = useState(0);
  const [run, setRun] = useState(0);
  const input: LeadInput = { zip: form.zip.trim(), value: Number(form.value), priority: form.priority as LeadInput["priority"], experience: Number(form.experience), language: form.language };
  const decision = useMemo(() => routeLead(input), [form]); // eslint-disable-line react-hooks/exhaustive-deps
  const steps = decision.steps;

  useEffect(() => {
    if (run === 0) return;
    if (reduce) { setShown(steps.length); return; }
    setShown(0);
    const t = window.setInterval(() => setShown(s => { if (s >= steps.length) { window.clearInterval(t); return s; } return s + 1; }), 520);
    return () => window.clearInterval(t);
  }, [run]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (k: keyof typeof form, v: string) => { setForm(f => ({ ...f, [k]: v })); setShown(0); setRun(0); };
  const reset = () => { setForm({ zip: DEFAULT_LEAD.zip, value: String(DEFAULT_LEAD.value), priority: DEFAULT_LEAD.priority, experience: String(DEFAULT_LEAD.experience), language: DEFAULT_LEAD.language }); setShown(0); setRun(0); };
  const done = shown >= steps.length && run > 0;
  const log = steps.slice(0, shown).map(s => s).reverse();

  return (
    <SimFrame title="Lead intelligence routing" testId="sim-zip" actions={<ResetBtn onClick={reset} testId="button-zip-reset" />}>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)]">
        <div className="min-w-0">
          <div className="rounded-2xl bg-[#11110D] p-4 text-[#F5F5F2]">
            <div className="flex items-center gap-3">
              <span className="n2-avatar !bg-[#D1F470] !text-[#11110D]">JM</span>
              <div className="min-w-0"><div className="font-semibold">Jessica Miller <span className="text-xs font-normal text-[#F5F5F2]/55">(fictional buyer)</span></div><div className="text-xs text-[#F5F5F2]/60">Zillow Premier Agent · Charlotte, NC</div></div>
            </div>
            <p className="mt-3 text-sm text-[#F5F5F2]/80">Intent: schedule a property showing</p>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div><label className="n2-label" htmlFor="n2-zip">Property ZIP</label><input id="n2-zip" list="n2-zip-list" inputMode="numeric" className="n2-input" value={form.zip} onChange={e => set("zip", e.target.value)} aria-invalid={!decision.valid} data-testid="input-zip" />
              <datalist id="n2-zip-list">{ZIPS.map(z => <option key={z} value={z} />)}</datalist></div>
            <div><label className="n2-label" htmlFor="n2-value">Property value (USD)</label><input id="n2-value" type="number" min={0} step={5000} className="n2-input" value={form.value} onChange={e => set("value", e.target.value)} data-testid="input-value" /></div>
            <div><label className="n2-label" htmlFor="n2-priority">Lead priority</label><select id="n2-priority" className="n2-input" value={form.priority} onChange={e => set("priority", e.target.value)} data-testid="select-priority">{["High", "Normal", "Low"].map(p => <option key={p}>{p}</option>)}</select></div>
            <div><label className="n2-label" htmlFor="n2-exp">Min. agent experience (yrs)</label><input id="n2-exp" type="number" min={0} max={30} className="n2-input" value={form.experience} onChange={e => set("experience", e.target.value)} data-testid="input-experience" /></div>
            <div className="sm:col-span-2"><label className="n2-label" htmlFor="n2-lang">Preferred language</label><select id="n2-lang" className="n2-input" value={form.language} onChange={e => set("language", e.target.value)} data-testid="select-language">{LANGS.map(l => <option key={l}>{l}</option>)}</select></div>
          </div>
          {decision.error && <p role="alert" className="mt-2 rounded-xl bg-[#f7e6e0] px-3 py-2 text-xs text-[#5c1d10]" data-testid="text-zip-error">{decision.error}</p>}
          <button type="button" onClick={() => setRun(r => r + 1)} className="depot-btn depot-btn-ink mt-3 w-full justify-center" data-testid="button-route-lead"><Play className="h-4 w-4" aria-hidden />Route this lead</button>
          <div className="mt-3 rounded-2xl bg-[#ECECE6] p-3">
            <div className="eyebrow mb-2 text-[#11110D]/55">Rules evaluated</div>
            <ul className="flex flex-wrap gap-1.5" data-testid="list-rules">
              {[["Territory", decision.territory], ["Queue", decision.queue], ["Priority", input.priority === "High" ? "Priority handling" : "Standard"]].map(([k, v]) => (
                <li key={k} className="room-tag"><MapPin className="h-3 w-3" aria-hidden /><b>{k}:</b> {v || "None"}</li>
              ))}
              {decision.rules.map(r => <li key={r} className="room-tag !bg-[#D1F470]"><Check className="h-3 w-3" aria-hidden />{r}</li>)}
            </ul>
          </div>
        </div>
        <div className="min-w-0">
          <ol className="n2-steps" data-testid="list-zip-steps">
            {steps.map((s, i) => {
              const state = run === 0 ? "is-wait" : i < shown - 1 ? "is-done" : i === shown - 1 ? (!decision.valid && i === steps.length - 1 ? "is-block" : "is-now") : "is-wait";
              return <li key={i} className={`n2-step ${state}`}><span className="n2-step-i">{i + 1}</span><span className="min-w-0 break-words">{s}</span></li>;
            })}
          </ol>
          <div className={`mt-3 rounded-2xl border p-4 transition-colors ${done && decision.agent ? "border-[#203524] bg-[#203524] text-[#F5F5F2]" : done ? "border-[#a2361f]/40 bg-[#f7e6e0]" : "border-dashed border-[#11110D]/25"}`} aria-live="polite" data-testid="panel-zip-outcome">
            {!done ? <p className="text-sm text-[#11110D]/55">Press Route this lead to evaluate the rules in sequence.</p>
              : decision.agent ? (
                <div className="flex items-center gap-3 n2-enter">
                  <span className="n2-avatar !bg-[#D1F470] !text-[#11110D]">{initials(decision.agent.name)}</span>
                  <div className="min-w-0"><div className="text-xs text-[#D1F470]">Call delivered to</div><div className="font-semibold" data-testid="text-zip-agent">{decision.agent.name} · {decision.agent.city}</div><div className="text-xs text-[#F5F5F2]/65">{decision.agent.experience} yrs · {decision.agent.languages.join(", ")} · {decision.queue}</div></div>
                </div>
              ) : <div className="flex items-start gap-2 text-sm text-[#5c1d10] n2-enter"><X className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /><span data-testid="text-zip-noagent">No eligible agent. The lead fails closed for review rather than routing to the wrong professional.</span></div>}
          </div>
          <div className="mt-3"><EventLog events={log} testId="log-zip" empty="No routing run yet." /></div>
        </div>
      </div>
      <Caveat>Rules, ZIP territories and agent roster are illustrative. In a deployment, attribute-based routing like this can be designed with Amazon Connect flows, contact attributes and a data lookup (for example AWS Lambda); it requires integration and is subject to technical validation.</Caveat>
    </SimFrame>
  );
}

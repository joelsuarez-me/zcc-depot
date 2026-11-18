import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Play, ShieldCheck } from "lucide-react";
import { DEFAULT_POLICY, FOLLOW_UP_BRANCHES, followUpSteps, type ContactPolicy, type FollowUpBranch } from "./model";
import { Caveat, EventLog, ResetBtn, SimFrame } from "./shared";

export function FollowUp() {
  const reduce = useReducedMotion();
  const [branch, setBranch] = useState<FollowUpBranch>("available");
  const [policy, setPolicy] = useState<ContactPolicy>({ ...DEFAULT_POLICY });
  const [shown, setShown] = useState(0);
  const [run, setRun] = useState(0);
  const r = followUpSteps(branch, policy);

  useEffect(() => {
    if (run === 0) return;
    if (reduce) { setShown(r.steps.length); return; }
    setShown(0);
    const t = window.setInterval(() => setShown(s => { if (s >= r.steps.length) { window.clearInterval(t); return s; } return s + 1; }), 450);
    return () => window.clearInterval(t);
  }, [run]); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (b: FollowUpBranch) => { setBranch(b); setRun(x => x + 1); };
  const toggle = (k: keyof ContactPolicy) => { setPolicy(p => ({ ...p, [k]: !p[k] })); setShown(0); setRun(0); };
  const done = run > 0 && shown >= r.steps.length;
  const POL: { k: keyof ContactPolicy; label: string; good: boolean }[] = [
    { k: "consent", label: "Calling consent on file", good: true },
    { k: "suppressed", label: "Number on suppression / do-not-call list", good: false },
    { k: "inContactWindow", label: "Inside permitted local contact window", good: true },
  ];

  return (
    <SimFrame title="Automated lead follow-up" testId="sim-followup" actions={<ResetBtn onClick={() => { setBranch("available"); setPolicy({ ...DEFAULT_POLICY }); setShown(0); setRun(0); }} testId="button-fu-reset" />}>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)]">
        <div className="min-w-0">
          <div className="eyebrow mb-2 text-[#11110D]/55">Scenario branch</div>
          <div className="grid gap-2" role="radiogroup" aria-label="Follow-up scenario">
            {FOLLOW_UP_BRANCHES.map(b => (
              <button key={b.id} type="button" role="radio" aria-checked={branch === b.id} onClick={() => pick(b.id)} className={`room-pill justify-between !rounded-xl !py-2.5 ${branch === b.id ? "is-on" : ""}`} data-testid={`button-fu-${b.id}`}>{b.label}<Play className="h-3.5 w-3.5" aria-hidden /></button>
            ))}
          </div>
          <div className="mt-4 rounded-2xl bg-[#ECECE6] p-3">
            <div className="eyebrow mb-2 flex items-center gap-1.5 text-[#11110D]/55"><ShieldCheck className="h-3.5 w-3.5" aria-hidden />Safeguard checks (editable)</div>
            {POL.map(p => (
              <label key={p.k} className="flex cursor-pointer items-center gap-2.5 py-1 text-sm">
                <input type="checkbox" checked={policy[p.k]} onChange={() => toggle(p.k)} className="h-4 w-4 accent-[#203524]" data-testid={`check-fu-${p.k}`} />{p.label}
              </label>
            ))}
            <p className="mt-1 text-xs text-[#11110D]/60">Any failed check blocks outbound contact before it starts.</p>
          </div>
        </div>
        <div className="min-w-0">
          <ol className="n2-steps" data-testid="list-fu-steps">
            {r.steps.map((s, i) => {
              const last = i === r.steps.length - 1;
              const st = run === 0 ? "is-wait" : i < shown - 1 ? "is-done" : i === shown - 1 ? (r.blocked && last ? "is-block" : "is-now") : "is-wait";
              return <li key={`${branch}-${i}`} className={`n2-step ${st}`}><span className="n2-step-i">{i + 1}</span><span className="min-w-0 break-words">{s}</span></li>;
            })}
          </ol>
          {run === 0 && <p className="mt-3 text-sm text-[#11110D]/55">Select a branch to play the workflow.</p>}
          {done && <p role="status" className={`n2-enter mt-3 rounded-xl px-4 py-2.5 text-sm font-semibold ${r.blocked ? "bg-[#f7e6e0] text-[#5c1d10]" : "bg-[#203524] text-[#D1F470]"}`} data-testid="text-fu-outcome">Outcome: {r.outcome}</p>}
          <div className="mt-3"><EventLog events={r.steps.slice(0, shown).reverse()} testId="log-fu" empty="No workflow run yet." /></div>
        </div>
      </div>
      <Caveat>No calls are placed. Outbound engagement is a potential solution design, subject to supported capabilities, integration, consent, suppression lists, time-zone restrictions and applicable telemarketing requirements. No specific voice AI integration is represented as generally available.</Caveat>
    </SimFrame>
  );
}

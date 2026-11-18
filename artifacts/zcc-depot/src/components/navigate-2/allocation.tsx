import { useMemo, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ArrowRight, Dices, UserCheck, UserX } from "lucide-react";
import { DEFAULT_WEIGHTS, GROUPS, assignLeads, createRoundRobin, distributeWeighted, nextEligibleAgent, normalizedWeights, setAgentAvailability } from "./model";
import { Caveat, EventLog, ResetBtn, SimFrame, initials } from "./shared";

export function RoundRobin() {
  const [s, setS] = useState(createRoundRobin);
  const [hit, setHit] = useState<{ id: string; n: number } | null>(null);
  const next = nextEligibleAgent(s);
  const assign = (n: number) => {
    const ns = assignLeads(s, n); setS(ns);
    const last = ns.history[0];
    if (!ns.error && last) setHit({ id: last.agentId, n: ns.total });
  };
  const name = (id: string) => s.agents.find(a => a.id === id)?.name ?? id;
  return (
    <SimFrame title="Round Robin allocation" testId="sim-rr" actions={<ResetBtn onClick={() => { setS(createRoundRobin()); setHit(null); }} testId="button-rr-reset" />}>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className="depot-btn depot-btn-ink" onClick={() => assign(1)} data-testid="button-rr-next">Assign Next Lead</button>
        <button type="button" className="depot-btn depot-btn-lime" onClick={() => assign(10)} data-testid="button-rr-ten">Assign 10 Leads</button>
        <span className="ml-auto inline-flex items-center gap-1.5 text-sm" data-testid="text-rr-next">Next eligible <ArrowRight className="h-3.5 w-3.5" aria-hidden /><b>{next ? next.name : "None available"}</b></span>
      </div>
      {s.error && <p role="alert" className="mt-3 rounded-xl bg-[#f7e6e0] px-3 py-2 text-sm text-[#5c1d10]" data-testid="text-rr-error">{s.error}</p>}
      <div className="mt-4 grid gap-3 grid-cols-1 sm:grid-cols-2 xl:grid-cols-4">
        {s.agents.map(a => {
          const isHit = hit?.id === a.id;
          return (
            <div key={isHit ? `${a.id}-${hit?.n}` : a.id} className={`n2-agent ${!a.available ? "is-off" : ""} ${isHit ? "is-hit" : ""} ${next?.id === a.id ? "is-next" : ""}`} data-testid={`card-rr-${a.id}`}>
              <div className="flex items-center gap-2.5">
                <span className="n2-avatar">{initials(a.name)}</span>
                <div className="min-w-0"><div className="font-semibold">{a.name}</div><div className="n2-muted text-xs">{a.city}</div></div>
                <span className={`n2-dot ml-auto ${a.available ? "is-on" : ""}`} aria-hidden />
              </div>
              <div className="mt-3 flex items-end justify-between">
                <div><div className="n2-muted text-[0.68rem]">Assigned</div><div className="text-3xl font-semibold tabular-nums" data-testid={`text-rr-count-${a.id}`}>{s.counts[a.id] ?? 0}</div></div>
                <div className="text-right"><div className="n2-muted text-[0.68rem]">Last lead</div><div className="mono text-sm">{s.lastAssigned[a.id] ? `#${s.lastAssigned[a.id]}` : "None"}</div></div>
              </div>
              <button type="button" onClick={() => setS(setAgentAvailability(s, a.id, !a.available))} aria-pressed={!a.available}
                className={`mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border px-2 py-1.5 text-xs font-semibold transition-colors ${a.available ? "border-[#11110D]/15 hover:border-[#11110D]" : "border-[#203524] bg-[#203524] text-[#D1F470]"}`} data-testid={`button-rr-toggle-${a.id}`}>
                {a.available ? <><UserX className="h-3.5 w-3.5" aria-hidden />Mark unavailable</> : <><UserCheck className="h-3.5 w-3.5" aria-hidden />Mark available</>}
              </button>
            </div>
          );
        })}
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-[minmax(0,1fr)_14rem]">
        <EventLog events={s.history.map(h => `Lead #${h.lead} assigned to ${name(h.agentId)}`)} testId="log-rr" empty="No leads assigned yet." />
        <div className="rounded-2xl bg-[#ECECE6] p-3 text-sm"><div className="eyebrow text-[#11110D]/55">Total assigned</div><div className="text-4xl font-semibold tabular-nums" data-testid="text-rr-total">{s.total}</div><p className="mt-1 text-xs text-[#11110D]/60">Unavailable agents are skipped; their position in rotation is preserved.</p></div>
      </div>
      <Caveat>Strict Round Robin lead ownership requires additional assignment-state logic (for example a stored cursor). Standard queue routing distributes to available agents but should not be assumed to guarantee exact rotation.</Caveat>
    </SimFrame>
  );
}

export function Weighted() {
  const reduce = useReducedMotion();
  const [w, setW] = useState<number[]>([...DEFAULT_WEIGHTS]);
  const [res, setRes] = useState<ReturnType<typeof distributeWeighted> | null>(null);
  const norm = useMemo(() => normalizedWeights(w), [w]);
  const allZero = w.every(x => x === 0);
  const sim = (n: number) => setRes(distributeWeighted(w, n));
  const chart = GROUPS.map((g, i) => ({ name: g.replace(" Agents", ""), target: Math.round(norm[i] * 10) / 10, actual: res && !res.error && res.total > 0 ? Math.round(((res.counts[i] ?? 0) / res.total) * 1000) / 10 : 0, leads: res && !res.error ? res.counts[i] ?? 0 : 0 }));
  const COLORS = ["#203524", "#17494D", "#9DBB4A"];
  return (
    <SimFrame title="Weighted lead distribution" testId="sim-weighted" actions={<ResetBtn label="Reset Allocation" onClick={() => { setW([...DEFAULT_WEIGHTS]); setRes(null); }} testId="button-w-reset" />}>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,.85fr)_minmax(0,1.15fr)]">
        <div className="min-w-0 space-y-4">
          {GROUPS.map((g, i) => (
            <div key={g}>
              <div className="flex items-baseline justify-between gap-2"><label htmlFor={`n2-w-${i}`} className="text-sm font-semibold">{g}</label><span className="mono text-xs text-[#11110D]/60">weight {w[i]} · <b className="text-[#11110D]" data-testid={`text-w-norm-${i}`}>{norm[i].toFixed(1)}%</b></span></div>
              <input id={`n2-w-${i}`} type="range" min={0} max={100} value={w[i]} className="n2-range mt-1" onChange={e => { const v = Number(e.target.value); setW(p => p.map((x, j) => j === i ? v : x)); setRes(null); }} data-testid={`slider-w-${i}`} />
              <div className="h-1.5 overflow-hidden rounded-full bg-[#11110D]/8"><div className="h-full origin-left rounded-full transition-transform duration-500" style={{ transform: `scaleX(${norm[i] / 100})`, background: COLORS[i] }} /></div>
            </div>
          ))}
          <div className="flex flex-wrap gap-2">
            <button type="button" className="depot-btn depot-btn-ink" onClick={() => sim(100)} data-testid="button-w-100"><Dices className="h-4 w-4" aria-hidden />Simulate 100 Leads</button>
            <button type="button" className="depot-btn depot-btn-lime" onClick={() => sim(1000)} data-testid="button-w-1000">Simulate 1,000 Leads</button>
          </div>
          {allZero && !res && <p className="rounded-xl bg-[#ECECE6] px-3 py-2 text-xs text-[#11110D]/70" data-testid="text-w-zero">All weights are zero. Simulation will report that no group is eligible.</p>}
          {res?.error && <p role="alert" className="rounded-xl bg-[#f7e6e0] px-3 py-2 text-sm text-[#5c1d10]" data-testid="text-w-error">{res.error}</p>}
        </div>
        <div className="min-w-0">
          <div className="flex items-center justify-between"><div className="eyebrow text-[#11110D]/55">Target vs simulated share</div><span className="mono text-xs" data-testid="text-w-total">{res && !res.error ? `${res.total.toLocaleString()} leads · seed 2026` : "Not simulated"}</span></div>
          <div className="mt-2 h-56 w-full">
            <ResponsiveContainer>
              <BarChart data={chart} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="rgba(17,17,13,.08)" />
                <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis domain={[0, 100]} tickFormatter={v => `${v}%`} tickLine={false} axisLine={false} fontSize={11} />
                <Tooltip formatter={(v: number, k: string) => [`${v}%`, k === "target" ? "Target share" : "Simulated share"]} contentStyle={{ borderRadius: 12, border: "1px solid rgba(17,17,13,.1)", background: "#FBFBF8" }} />
                <Bar dataKey="target" fill="#D9DCCB" radius={[6, 6, 0, 0]} isAnimationActive={!reduce} />
                <Bar dataKey="actual" radius={[6, 6, 0, 0]} isAnimationActive={!reduce}>{chart.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}</Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <table className="mt-2 w-full text-sm" data-testid="table-weighted">
            <thead><tr className="text-left text-xs text-[#11110D]/55"><th className="py-1 font-medium">Group</th><th className="font-medium">Target</th><th className="font-medium">Leads</th><th className="font-medium">Actual</th></tr></thead>
            <tbody>{chart.map((c, i) => <tr key={c.name} className="border-t border-[#11110D]/8"><td className="py-1.5"><span className="mr-2 inline-block h-2 w-2 rounded-sm" style={{ background: COLORS[i] }} />{GROUPS[i]}</td><td className="mono">{norm[i].toFixed(1)}%</td><td className="mono" data-testid={`text-w-count-${i}`}>{res && !res.error ? c.leads : "–"}</td><td className="mono">{res && !res.error ? `${c.actual}%` : "–"}</td></tr>)}</tbody>
          </table>
        </div>
      </div>
      <Caveat>Weighted distribution is statistical: results converge toward the target but do not guarantee exact quotas, especially at low volumes. A seeded generator keeps this demo repeatable. Groups with zero weight are never selected.</Caveat>
    </SimFrame>
  );
}

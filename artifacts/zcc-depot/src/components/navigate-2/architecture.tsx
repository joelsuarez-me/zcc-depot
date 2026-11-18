import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { ARCHITECTURE } from "./model";
import { SimFlag, SimFrame } from "./shared";

export function ArchitectureExplorer() {
  const reduce = useReducedMotion();
  const [view, setView] = useState<"business" | "technical">("business");
  const [sel, setSel] = useState<string>(ARCHITECTURE[0]?.id ?? "");
  const [flow, setFlow] = useState(-1);
  const [playing, setPlaying] = useState(!reduce);
  useEffect(() => {
    if (!playing) return;
    const t = window.setInterval(() => setFlow(f => (f + 1) % (ARCHITECTURE.length + 1)), 1000);
    return () => window.clearInterval(t);
  }, [playing]);
  const node = ARCHITECTURE.find(n => n.id === sel) ?? ARCHITECTURE[0];
  return (
    <SimFrame title="Solution architecture explorer" testId="sim-arch" flag={<SimFlag tone="plain">Illustrative reference design</SimFlag>}
      actions={
        <div className="depot-mode is-light" role="group" aria-label="Architecture view">
          {(["business", "technical"] as const).map(v => <button key={v} type="button" aria-pressed={view === v} className={view === v ? "is-on" : ""} onClick={() => setView(v)} data-testid={`button-arch-${v}`}>{v === "business" ? "Business View" : "Technical View"}</button>)}
        </div>
      }>
      <div className="mb-3 flex items-center gap-2">
        <button type="button" onClick={() => setPlaying(p => !p)} className="depot-btn depot-btn-ghost !px-3 !py-1.5 !text-xs" aria-pressed={playing} data-testid="button-arch-flow">{playing ? <Pause className="h-3.5 w-3.5" aria-hidden /> : <Play className="h-3.5 w-3.5" aria-hidden />}{playing ? "Pause data flow" : "Animate data flow"}</button>
        <span className="text-xs text-[#11110D]/55">Select a component to see its role.</span>
      </div>
      <ol className="n2-arch" data-testid="list-arch">
        {ARCHITECTURE.map((n, i) => (
          <li key={n.id} className="min-w-0">
            <button type="button" onClick={() => setSel(n.id)} aria-pressed={sel === n.id} className={`n2-arch-node h-full w-full ${sel === n.id ? "is-on" : ""} ${flow === i && sel !== n.id ? "is-flow" : ""}`} data-testid={`button-arch-node-${n.id}`}>
              <div className="flex items-center justify-between gap-2"><span className="n2-kind">{n.kind}</span><span className="mono text-[0.65rem] opacity-50">{String(i + 1).padStart(2, "0")}</span></div>
              <div className="mt-1 text-sm font-semibold leading-tight">{n.label}</div>
              <div className={`mt-2 h-0.5 overflow-hidden rounded ${sel === n.id ? "bg-[#F5F5F2]/15" : "bg-[#11110D]/8"}`}><span className="block h-full origin-left bg-[#D1F470] transition-transform duration-700 motion-reduce:transition-none" style={{ transform: `scaleX(${flow >= i ? 1 : 0})` }} /></div>
            </button>
          </li>
        ))}
      </ol>
      {node && (
        <div key={`${node.id}-${view}`} className="n2-enter mt-4 rounded-2xl bg-[#11110D] p-5 text-[#F5F5F2]" aria-live="polite" data-testid="panel-arch-detail">
          <div className="eyebrow text-[#D1F470]">{view === "business" ? "Business view" : "Technical view"} · {node.kind}</div>
          <h4 className="mt-1 text-xl font-semibold">{node.label}</h4>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#F5F5F2]/80">{view === "business" ? node.business : node.technical}</p>
        </div>
      )}
      <p className="mt-3 text-xs text-[#11110D]/55">No credentials, customer data or private infrastructure are shown. Component boundaries are a reference pattern; actual integrations depend on the deployed configuration and require technical validation.</p>
    </SimFrame>
  );
}

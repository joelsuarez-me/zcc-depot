import { useEffect, useReducer, useRef } from "react";
import { ArrowRightLeft, Pause, Phone, PhoneOff, Play, Save, Users } from "lucide-react";
import { createWorkspace, workspaceReducer } from "./model";
import { Caveat, EventLog, ResetBtn, SimFlag, SimFrame } from "./shared";

const DISPOSITIONS = ["Showing scheduled", "Callback requested", "Qualified, nurture", "Not interested", "Wrong number"];

export function Workspace({ onNotesChange }: { onNotesChange?: (hasNotes: boolean) => void }) {
  const [s, dispatch] = useReducer(workspaceReducer, undefined, createWorkspace);
  const cb = useRef(onNotesChange); cb.current = onNotesChange;
  useEffect(() => { cb.current?.(s.notes.trim().length > 0); }, [s.notes]);
  const st = s.status;
  const active = st === "connected" || st === "held" || st === "consulting";
  const btns = [
    { t: "answer" as const, label: "Answer Call", Icon: Phone, ok: st === "ringing", cls: "is-go" },
    { t: "hold" as const, label: "Hold", Icon: Pause, ok: st === "connected", cls: "" },
    { t: "resume" as const, label: "Resume", Icon: Play, ok: st === "held", cls: "" },
    { t: "consult" as const, label: "Consult Agent", Icon: Users, ok: st === "connected", cls: "" },
    { t: "transfer" as const, label: "Warm Transfer", Icon: ArrowRightLeft, ok: st === "consulting", cls: "" },
    { t: "end" as const, label: "End Call", Icon: PhoneOff, ok: active, cls: "is-stop" },
  ];
  const ctx = [["Customer", "Jessica Miller"], ["Lead source", "Zillow"], ["Property ZIP", "28211"], ["Property value", "$950,000"], ["Intent", "Schedule showing"], ["Lead priority", "High"], ["Routing reason", "Charlotte Luxury Buyers"]];
  return (
    <SimFrame title="Agent workspace" testId="sim-workspace" flag={<SimFlag>Simulation · no real calls</SimFlag>} actions={<ResetBtn onClick={() => dispatch({ type: "reset" })} testId="button-ws-reset" />}>
      <div className="overflow-hidden rounded-2xl border border-[#11110D]/12">
        <div className="flex flex-wrap items-center gap-3 bg-[#203524] px-4 py-2.5 text-[#F5F5F2]">
          <span className="text-xs font-semibold text-[#D1F470]">Zendesk-style workspace mock</span>
          <span className={`n2-ws-status s-${st} ml-auto`} data-testid="status-ws"><span className={`n2-dot ${st === "ringing" ? "is-amber" : st === "connected" ? "is-on" : ""}`} aria-hidden />{st[0].toUpperCase() + st.slice(1)}</span>
        </div>
        <div className="grid gap-0 md:grid-cols-[16rem_minmax(0,1fr)]">
          <aside className="border-b border-[#11110D]/10 bg-[#F0F0EA] p-4 md:border-b-0 md:border-r">
            <div className="eyebrow mb-2 text-[#11110D]/55">Customer context</div>
            <dl className="space-y-1.5 text-sm" data-testid="list-ws-context">{ctx.map(([k, v]) => <div key={k}><dt className="text-[0.68rem] text-[#11110D]/55">{k}</dt><dd className="font-semibold">{v}</dd></div>)}</dl>
          </aside>
          <div className="min-w-0 p-4">
            <div className="flex flex-wrap gap-2">
              {btns.map(b => <button key={b.t} type="button" disabled={!b.ok} onClick={() => dispatch({ type: b.t })} className={`n2-wsbtn ${b.ok ? b.cls : ""}`} data-testid={`button-ws-${b.t}`}><b.Icon className="h-3.5 w-3.5" aria-hidden />{b.label}</button>)}
            </div>
            {s.error && <p role="alert" className="mt-2 text-xs text-[#a2361f]" data-testid="text-ws-error">{s.error}</p>}
            <div className="mt-4 grid gap-3 lg:grid-cols-2">
              <div className="min-w-0">
                <label className="n2-label" htmlFor="n2-ws-notes">Follow-up notes (kept in this page only)</label>
                <textarea id="n2-ws-notes" className="n2-input min-h-24" value={s.notes} onChange={e => dispatch({ type: "notes", value: e.target.value })} placeholder="Buyer prefers Saturday showings..." data-testid="input-ws-notes" />
                <label className="n2-label mt-2" htmlFor="n2-ws-disp">Disposition</label>
                <select id="n2-ws-disp" className="n2-input" value={s.disposition} onChange={e => dispatch({ type: "disposition", value: e.target.value })} data-testid="select-ws-disposition"><option value="">Select disposition</option>{DISPOSITIONS.map(d => <option key={d}>{d}</option>)}</select>
                <button type="button" onClick={() => dispatch({ type: "save" })} disabled={st !== "ended"} className="depot-btn depot-btn-ink mt-2 w-full justify-center" data-testid="button-ws-save"><Save className="h-4 w-4" aria-hidden />Save Disposition</button>
                {s.saved && <p role="status" className="n2-enter mt-2 rounded-lg bg-[#D1F470] px-3 py-1.5 text-xs font-semibold" data-testid="text-ws-saved">Disposition saved locally: {s.disposition}</p>}
                {st !== "ended" && <p className="mt-1 text-xs text-[#11110D]/55">Save becomes available after the call ends.</p>}
              </div>
              <EventLog events={s.events} testId="log-ws" empty="Incoming call is ringing." />
            </div>
          </div>
        </div>
      </div>
      <Caveat>Simulated workspace. These controls change local page state only; they do not execute telephony actions or write to any CRM. Visual styling is illustrative and is not a live production workspace.</Caveat>
    </SimFrame>
  );
}

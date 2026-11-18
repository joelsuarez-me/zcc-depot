import { useState } from "react";
import { CheckCircle2, PhoneCall, PhoneOff, Radio } from "lucide-react";
import { AGENTS, answerBroadcast, createBroadcast, startBroadcast } from "./model";
import { Caveat, EventLog, ResetBtn, SimFlag, SimFrame, initials } from "./shared";

export function Broadcast() {
  const [s, setS] = useState(createBroadcast);
  const status = (id: string) => s.phase === "ringing" ? "Ringing" : s.phase === "connected" ? (s.winnerId === id ? "Connected" : "Offer canceled") : "Available";
  return (
    <SimFrame title="First-answer-wins broadcast" testId="sim-broadcast" flag={<SimFlag>Conceptual custom orchestration</SimFlag>}
      actions={<ResetBtn label="Reset Simulation" onClick={() => setS(createBroadcast())} testId="button-bc-reset" />}>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className="depot-btn depot-btn-ink" onClick={() => setS(startBroadcast())} disabled={s.phase === "ringing"} data-testid="button-bc-start"><Radio className="h-4 w-4" aria-hidden />Start Broadcast</button>
        <button type="button" className="depot-btn depot-btn-lime" onClick={() => setS(answerBroadcast(s))} disabled={s.phase !== "ringing"} data-testid="button-bc-answer"><PhoneCall className="h-4 w-4" aria-hidden />Simulate First Answer</button>
        <span className="ml-auto mono text-xs uppercase tracking-wider text-[#11110D]/55" data-testid="text-bc-phase">Phase: {s.phase}</span>
      </div>
      <div className={`mt-4 flex items-center gap-3 rounded-2xl border px-4 py-3 transition-colors ${s.phase === "idle" ? "border-dashed border-[#11110D]/25" : "border-[#11110D] bg-[#11110D] text-[#F5F5F2]"}`}>
        <span className={`grid h-9 w-9 place-items-center rounded-xl ${s.phase === "idle" ? "bg-[#11110D]/8" : "bg-[#D1F470] text-[#11110D]"} ${s.phase === "ringing" ? "n2-pulse" : ""}`}><PhoneCall className="h-4 w-4" aria-hidden /></span>
        <div className="min-w-0 text-sm"><b>Buyer inquiry</b> · Jessica Miller (fictional) · 28211</div>
        <span className="ml-auto text-xs opacity-70">{s.phase === "idle" ? "Waiting" : s.phase === "ringing" ? "Offering to 5 agents" : "Routed"}</span>
      </div>
      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {AGENTS.map(a => {
          const st = status(a.id);
          const cls = st === "Ringing" ? "is-ringing" : st === "Connected" ? "is-won" : st === "Offer canceled" ? "is-cancel" : "";
          return (
            <div key={a.id} className={`n2-agent ${cls}`} data-testid={`card-bc-${a.id}`}>
              <div className="flex items-center gap-2.5"><span className="n2-avatar">{initials(a.name)}</span><div className="min-w-0"><div className="font-semibold">{a.name}</div><div className="n2-muted text-xs">{a.city}</div></div></div>
              <div className="mt-3 flex items-center gap-1.5 text-xs font-semibold" data-testid={`status-bc-${a.id}`}>
                {st === "Connected" ? <CheckCircle2 className="h-3.5 w-3.5 text-[#D1F470]" aria-hidden /> : st === "Offer canceled" ? <PhoneOff className="h-3.5 w-3.5" aria-hidden /> : <span className={`n2-dot ${st === "Ringing" ? "is-amber" : "is-on"}`} aria-hidden />}{st}
              </div>
            </div>
          );
        })}
      </div>
      {s.phase === "connected" && <p role="status" className="n2-enter mt-3 flex items-center gap-2 rounded-xl bg-[#D1F470] px-4 py-2.5 text-sm font-semibold" data-testid="text-bc-success"><CheckCircle2 className="h-4 w-4" aria-hidden />Lead connected successfully</p>}
      <div className="mt-4"><EventLog events={s.events} testId="log-bc" empty="Start a broadcast to see offer events." /></div>
      <Caveat>Conceptual custom orchestration. Amazon Connect standard queue routing delivers a contact to one available agent; it is not native simultaneous multi-agent broadcasting. First-answer-wins behavior would require custom design (for example APIs, AWS Lambda and supporting state management) and technical validation.</Caveat>
    </SimFrame>
  );
}

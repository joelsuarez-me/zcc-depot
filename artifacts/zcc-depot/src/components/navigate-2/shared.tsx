import { useEffect, useRef, useState, type ReactNode } from "react";
import { useReducedMotion } from "framer-motion";
import { AlertTriangle, FlaskConical, LockKeyhole, RotateCcw } from "lucide-react";
import { PresenterOnly } from "@/components/presenter";
import { usePresenterContent } from "@/hooks/use-presenter-content";

export function SimFrame({ title, flag, actions, children, testId }: { title: ReactNode; flag?: ReactNode; actions?: ReactNode; children: ReactNode; testId?: string }) {
  return (
    <div className="n2-sim" data-testid={testId}>
      <div className="n2-sim-head">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex gap-1" aria-hidden><span className="h-2 w-2 rounded-full bg-[#11110D]/15" /><span className="h-2 w-2 rounded-full bg-[#11110D]/15" /><span className="h-2 w-2 rounded-full bg-[#11110D]/15" /></span>
          <span className="truncate text-sm font-semibold">{title}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">{flag ?? <SimFlag />}{actions}</div>
      </div>
      <div className="n2-sim-body">{children}</div>
    </div>
  );
}

export function SimFlag({ children = "Illustrative simulation", tone = "lime" }: { children?: ReactNode; tone?: "lime" | "plain" | "warn" }) {
  return <span className={`n2-flag ${tone === "plain" ? "is-plain" : tone === "warn" ? "is-warn" : ""}`}><FlaskConical className="h-3 w-3" aria-hidden />{children}</span>;
}

export function EventLog({ events, empty = "Waiting for the first event.", testId }: { events: string[]; empty?: string; testId: string }) {
  return (
    <div>
      <div className="eyebrow mb-1.5 text-[#11110D]/55">Event log</div>
      <ol className="n2-log" aria-live="polite" data-testid={testId}>
        {events.length === 0 ? <li className="!text-[#F5F5F2]/45">{empty}</li> : events.map((e, i) => (
          <li key={`${events.length - i}-${e}`} className={i === 0 ? "n2-enter" : ""}><span className="n2-log-n">{String(events.length - i).padStart(2, "0")}</span><span className="min-w-0 break-words">{e}</span></li>
        ))}
      </ol>
    </div>
  );
}

export function Caveat({ children, testId }: { children: ReactNode; testId?: string }) {
  return (
    <p className="mt-4 flex gap-2.5 rounded-xl border border-dashed border-[#11110D]/25 bg-[#F5F5F2] px-3.5 py-2.5 text-xs leading-relaxed text-[#11110D]/70" data-testid={testId}>
      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#a2361f]" aria-hidden /><span>{children}</span>
    </p>
  );
}

export function ResetBtn({ onClick, label = "Reset", testId }: { onClick: () => void; label?: string; testId: string }) {
  return <button type="button" onClick={onClick} className="depot-btn depot-btn-ghost !px-3 !py-1.5 !text-xs" data-testid={testId}><RotateCcw className="h-3.5 w-3.5" aria-hidden />{label}</button>;
}

/** Counts up to a value; static under reduced motion. */
export function useCountUp(target: number, ms = 900) {
  const reduce = useReducedMotion();
  const [v, setV] = useState(reduce ? target : 0);
  const from = useRef(0);
  useEffect(() => {
    if (reduce) { setV(target); return; }
    const start = performance.now(); const a = from.current;
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / ms); const e = 1 - Math.pow(1 - p, 3);
      const nv = a + (target - a) * e; setV(nv); from.current = nv;
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms, reduce]);
  return v;
}

export function initials(name: string) { return name.split(/\s+/).map(p => p[0]).join("").slice(0, 2).toUpperCase(); }

/** Protected per-scene presenter guidance. Content arrives only from the server for signed-in presenters. */
export function SceneNotes({ roomId, label }: { roomId: string; label: string }) {
  return (
    <PresenterOnly title={`${label} presenter guidance`}>
      <SceneNotesBody roomId={roomId} />
    </PresenterOnly>
  );
}

function SceneNotesBody({ roomId }: { roomId: string }) {
  const { data, isLoading, isError, refetch } = usePresenterContent();
  const room = data?.rooms?.find(r => r.id === roomId);
  return (
    <details open className="mt-4 rounded-2xl border border-[#203524]/25 bg-[#203524] p-4 text-[#F5F5F2] on-dark" data-testid={`notes-${roomId}`}>
      <summary className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-[#D1F470]"><LockKeyhole className="h-4 w-4" aria-hidden />Presenter cue (signed-in only)</summary>
      <div className="mt-3 text-sm">
        {isLoading ? <div className="space-y-2" aria-busy="true">{[80, 60, 70].map(w => <div key={w} className="h-3 rounded-full bg-[#F5F5F2]/10" style={{ width: `${w}%` }} />)}</div>
          : isError ? <div><p className="text-[#F5F5F2]/75">Presenter guidance could not be loaded. Your account may not have access.</p><button type="button" className="depot-btn depot-btn-lime mt-2" onClick={() => void refetch()} data-testid={`button-retry-${roomId}`}>Retry</button></div>
          : !room ? <p className="text-[#F5F5F2]/60">No guidance has been published for this scene yet.</p>
          : (
            <div className="space-y-3">
              <p className="max-w-3xl leading-relaxed" data-testid={`cue-${roomId}`}>{room.speakerNotes[0]}</p>
              {room.speakerNotes[1] && <p className="max-w-3xl border-l-2 border-[#D1F470] pl-3 leading-relaxed text-[#D1F470]" data-testid={`transition-${roomId}`}><strong>Transition: </strong>{room.speakerNotes[1]}</p>}
              <details>
                <summary className="cursor-pointer text-xs text-[#F5F5F2]/70">Technical notes and discovery</summary>
                <div className="mt-3 grid gap-4 md:grid-cols-2">
              <NoteList title="Technical notes" items={room.technicalPoints} />
              {room.discoveryQuestions?.length > 0 && <NoteList title="Discovery" items={room.discoveryQuestions} />}
              {room.objections?.length > 0 && (
                <div><div className="eyebrow mb-1.5 text-[#D1F470]">Objections</div>
                  <dl className="space-y-2">{room.objections.map((o, i) => <div key={i} className="rounded-xl bg-[#F5F5F2]/6 p-2.5"><dt className="font-semibold text-[#D1F470]">{o.question}</dt><dd className="mt-1 text-[#F5F5F2]/80">{o.answer}</dd></div>)}</dl>
                </div>
              )}
                </div>
              </details>
            </div>
          )}
      </div>
    </details>
  );
}

export function NoteList({ title, items }: { title: string; items?: string[] }) {
  if (!items?.length) return null;
  return (
    <div><div className="eyebrow mb-1.5 text-[#D1F470]">{title}</div>
      <ul className="space-y-1.5">{items.map((x, i) => <li key={i} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D1F470]" aria-hidden />{x}</li>)}</ul>
    </div>
  );
}

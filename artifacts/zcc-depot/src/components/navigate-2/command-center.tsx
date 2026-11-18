import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2, Minimize2, Pause, Play, RotateCcw, RefreshCw, Square } from "lucide-react";
import { useDepot } from "@/lib/depot-mode";
import { SCENES } from "./model";

function fmt(ms: number) {
  const neg = ms < 0; const s = Math.floor(Math.abs(ms) / 1000);
  return `${neg ? "+" : ""}${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}
const TYPING = /^(INPUT|TEXTAREA|SELECT|BUTTON)$/;

/** Deadline-based countdown. Refs are updated synchronously; the interval only reads the deadline. */
export function useSceneTimer(initialMs: number) {
  const [remaining, setRemaining] = useState(initialMs);
  const [total, setTotal] = useState(initialMs);
  const [running, setRunningState] = useState(false);
  const runningRef = useRef(false);
  const deadline = useRef(0);
  const rem = useRef(initialMs);
  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => { if (runningRef.current) setRemaining(deadline.current - performance.now()); }, 250);
    return () => window.clearInterval(t);
  }, [running]);
  const setRunning = useCallback((run: boolean) => {
    if (run === runningRef.current) return;
    if (run) deadline.current = performance.now() + rem.current;
    else { rem.current = deadline.current - performance.now(); setRemaining(rem.current); }
    runningRef.current = run; setRunningState(run);
  }, []);
  const toggle = useCallback(() => setRunning(!runningRef.current), [setRunning]);
  const reset = useCallback((ms: number, run: boolean) => {
    rem.current = ms; deadline.current = performance.now() + ms;
    runningRef.current = run; setRunningState(run); setRemaining(ms); setTotal(ms);
  }, []);
  return { remaining, running, total, setRunning, toggle, reset };
}

export function CommandCenter({ active, setActive, scene, setScene, presenting, setPresenting, onResetAll }: {
  active: boolean; setActive: (a: boolean) => void; scene: number; setScene: (n: number) => void;
  presenting: boolean; setPresenting: (p: boolean) => void; onResetAll: () => boolean;
}) {
  const { isPresenter, auth } = useDepot();
  const authorized = isPresenter && auth.isAuthenticated;
  const cur = SCENES[scene];
  const timer = useSceneTimer((cur?.minutes ?? 3) * 60_000);
  const { reset: resetTimer } = timer;
  const totalMin = SCENES.reduce((a, s) => a + s.minutes, 0);

  // Any scene change (strip, progress bar, hero launch, keyboard) or mode change resets the scene timer.
  useEffect(() => { resetTimer(SCENES[scene].minutes * 60_000, active && authorized); }, [scene, active, authorized, resetTimer]);
  useEffect(() => { if (!authorized && presenting) setPresenting(false); }, [authorized, presenting, setPresenting]);

  const go = useCallback((n: number, scroll = true) => {
    const i = Math.max(0, Math.min(SCENES.length - 1, n));
    setScene(i);
    if (scroll) document.getElementById(SCENES[i].target)?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  }, [setScene]);

  const start = () => { setActive(true); go(0); };
  const stop = () => { setActive(false); setPresenting(false); };
  const resetAll = () => { if (onResetAll()) resetTimer(SCENES[0].minutes * 60_000, active && authorized); };

  const keys = useRef({ go, scene, toggle: timer.toggle, exit: () => setPresenting(false), presenting, authorized });
  keys.current = { go, scene, toggle: timer.toggle, exit: () => setPresenting(false), presenting, authorized };

  useEffect(() => {
    if (!active) return;
    const k = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
      const t = e.target as HTMLElement | null;
      if (e.key === "Escape") { if (keys.current.presenting) { keys.current.exit(); e.preventDefault(); } return; }
      if (t && (t.isContentEditable || TYPING.test(t.tagName) || t.closest("[role=dialog]"))) return;
      if (e.key === "ArrowRight") { keys.current.go(keys.current.scene + 1); e.preventDefault(); }
      else if (e.key === "ArrowLeft") { keys.current.go(keys.current.scene - 1); e.preventDefault(); }
      else if (e.key === " " && keys.current.authorized) { keys.current.toggle(); e.preventDefault(); }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [active]);

  const pct = timer.total > 0 ? Math.min(1, Math.max(0, 1 - timer.remaining / timer.total)) : 0;
  return (
    <div className="n2-cc on-dark" data-testid="command-center">
      <div className="relative flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="eyebrow text-[#D1F470]">Guided demo command center</div>
          <h3 className="mt-1 break-words text-xl font-semibold md:text-2xl">{active ? <>Scene {scene + 1} of {SCENES.length}: <span className="text-[#D1F470]" data-testid="text-cc-scene">{cur.title}</span></> : `${SCENES.length} scenes · ${totalMin} minutes`}</h3>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!active ? <button type="button" className="n2-ccbtn is-lime" onClick={start} data-testid="button-cc-start"><Play className="h-3.5 w-3.5" aria-hidden />Start Demo</button>
            : <button type="button" className="n2-ccbtn" onClick={stop} data-testid="button-cc-stop"><Square className="h-3.5 w-3.5" aria-hidden />End guided demo</button>}
          <button type="button" className="n2-ccbtn" onClick={() => go(scene - 1)} disabled={!active || scene === 0} data-testid="button-cc-prev"><ChevronLeft className="h-3.5 w-3.5" aria-hidden />Previous Scene</button>
          <button type="button" className="n2-ccbtn" onClick={() => go(scene + 1)} disabled={!active || scene === SCENES.length - 1} data-testid="button-cc-next">Next Scene<ChevronRight className="h-3.5 w-3.5" aria-hidden /></button>
        </div>
      </div>
      <ol className="n2-scenes relative mt-4">
        {SCENES.map((s, i) => (
          <li key={s.id} className="min-w-0"><button type="button" onClick={() => { if (!active) setActive(true); go(i); }} aria-current={active && i === scene ? "step" : undefined}
            className={`n2-scene w-full ${active && i === scene ? "is-on" : active && i < scene ? "is-past" : ""}`} data-testid={`button-cc-scene-${i + 1}`}>
            <span className="mono block text-[0.62rem] opacity-60">{i + 1} · {s.minutes} min</span><span className="block break-words font-semibold">{s.title}</span>
            <span className="mt-2 block text-sm font-normal leading-relaxed opacity-80" data-testid={`scene-description-${s.id}`}>{s.description}</span>
          </button></li>
        ))}
      </ol>
      {authorized ? (
        <div className="relative mt-4 grid gap-3 rounded-2xl border border-[#F5F5F2]/10 p-3 md:grid-cols-[auto_minmax(0,1fr)] md:items-center" data-testid="panel-cc-presenter">
          <div className="flex items-center gap-3">
            <span className={`mono text-3xl tabular-nums ${timer.remaining < 0 ? "text-[#E9A23B]" : ""}`} data-testid="text-cc-timer">{fmt(timer.remaining)}</span>
            <span className="text-xs text-[#F5F5F2]/55">{!active ? "starts with the demo" : timer.remaining < 0 ? "over time" : timer.running ? "remaining" : "paused"}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2 md:justify-end">
            <button type="button" className="n2-ccbtn" onClick={() => { if (!active) { setActive(true); return; } timer.toggle(); }} data-testid="button-cc-timer">{timer.running ? <><Pause className="h-3.5 w-3.5" aria-hidden />Pause Timer</> : <><Play className="h-3.5 w-3.5" aria-hidden />{active ? "Resume Timer" : "Start Timer"}</>}</button>
            <button type="button" className="n2-ccbtn" onClick={() => resetTimer(cur.minutes * 60_000, active)} data-testid="button-cc-restart"><RotateCcw className="h-3.5 w-3.5" aria-hidden />Restart Scene</button>
            <button type="button" className="n2-ccbtn" onClick={resetAll} data-testid="button-cc-reset-all"><RefreshCw className="h-3.5 w-3.5" aria-hidden />Reset Entire Demo</button>
            <button type="button" className="n2-ccbtn is-lime" onClick={() => { if (!active) setActive(true); setPresenting(!presenting); }} aria-pressed={presenting} data-testid="button-cc-present">{presenting ? <><Minimize2 className="h-3.5 w-3.5" aria-hidden />Exit Presentation Mode</> : <><Maximize2 className="h-3.5 w-3.5" aria-hidden />Enter Presentation Mode</>}</button>
          </div>
          <div className="n2-track md:col-span-2"><span style={{ transform: `scaleX(${pct})` }} /></div>
        </div>
      ) : (
        <p className="relative mt-3 text-xs text-[#F5F5F2]/55">Scene navigation is available to everyone. Timer, presentation mode and reset controls appear for signed-in presenters in Presenter Mode.</p>
      )}
      <p className="relative mt-3 mono text-[0.65rem] text-[#F5F5F2]/40">While the guided demo is active: Left/Right arrows change scene{authorized ? " · Space pauses timer · Esc exits presentation mode" : ""}. Keys are ignored while typing or on focused controls.</p>
    </div>
  );
}

export function ProgressBar({ scene, onJump }: { scene: number; onJump: (i: number) => void }) {
  return (
    <div className="n2-progress on-dark" role="navigation" aria-label="Guided demo progress" data-testid="bar-cc-progress">
      <span className="mono shrink-0 text-[#D1F470]">{scene + 1}/{SCENES.length}</span>
      <span className="hidden min-w-0 shrink truncate sm:block" style={{ maxWidth: "14rem" }}>{SCENES[scene].title}</span>
      <div className="n2-progress-seg">{SCENES.map((s, i) => <span key={s.id} style={{ flex: s.minutes }} className={i === scene ? "is-on" : i < scene ? "is-past" : ""} />)}</div>
      <button type="button" className="depot-icon-btn !h-7 !w-7" onClick={() => onJump(scene - 1)} disabled={scene === 0} aria-label="Previous scene" data-testid="button-progress-prev"><ChevronLeft className="h-4 w-4" /></button>
      <button type="button" className="depot-icon-btn !h-7 !w-7" onClick={() => onJump(scene + 1)} disabled={scene === SCENES.length - 1} aria-label="Next scene" data-testid="button-progress-next"><ChevronRight className="h-4 w-4" /></button>
    </div>
  );
}

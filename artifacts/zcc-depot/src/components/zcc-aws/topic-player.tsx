import { createContext, useContext, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from "lucide-react";
import type { ZccTopic } from "@/data/zcc-aws";
import { SimStage } from "./sim-stage";
import { ARTIFACTS } from "./artifacts";
import { useArtCopy } from "./review-copy";
import { useSimulationVoice } from "@/hooks/use-simulation-voice";
import { SimulationVoiceControls } from "@/components/simulation-voice-controls";

export const ActivePlayerCtx = createContext<{ active: string | null; setActive: (id: string | null) => void }>({ active: null, setActive: () => {} });

const BASE_MS = 3400;
const SPEEDS = [0.5, 1, 1.5] as const;

export function TopicPlayer({ topic }: { topic: ZccTopic }) {
  const { active, setActive } = useContext(ActivePlayerCtx);
  const [rawStep, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<number>(1);
  const [playKey, setPlayKey] = useState(0);
  const [resetKey, setResetKey] = useState(0);
  const [scenario, setScenario] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const Art = ARTIFACTS[topic.id];
  const copy = useArtCopy(topic.id);
  const displayTopic: ZccTopic = topic.id === "agentic-ai" && scenario === "fail" ? {
    ...topic, steps: topic.steps.map((s, i) => i < 2 ? s : {
      t: i === 2 ? copy("scenario.unverified.step3.title") : copy("scenario.unverified.laterTitle"),
      c: copy("scenario.unverified.caption"),
      on: ["gr", "hand"], edge: "gr>hand",
    }),
  } : topic.id === "knowledge-assist" && scenario === "cp" ? {
    ...topic, steps: [
      { t: copy("scenario.copilot.step1.title"), c: copy("scenario.copilot.step1.caption"), on: ["hc"] },
      { t: copy("scenario.copilot.step2.title"), c: copy("scenario.copilot.step2.caption"), on: ["tr"] },
      { t: copy("scenario.copilot.step3.title"), c: copy("scenario.copilot.step3.caption"), on: ["tr", "cp"], edge: "tr>cp" },
      { t: copy("scenario.copilot.step4.title"), c: copy("scenario.copilot.step4.caption"), on: ["cp", "ag"], edge: "cp>ag" },
    ].map((x) => ({ ...x, on: x.on.filter((id) => topic.nodes.some((n) => n.id === id)), edge: x.edge && topic.edges.some((e) => e.id === x.edge) ? x.edge : undefined })),
  } : topic;
  const last = Math.max(0, displayTopic.steps.length - 1);
  // A shrinking step list during review editing must never leave the player out of range.
  const step = Math.min(rawStep, last);

  // Only one player runs at a time.
  useEffect(() => { if (active !== topic.id) setPlaying(false); }, [active, topic.id]);

  // Stop when scrolled offscreen.
  useEffect(() => {
    const el = rootRef.current; if (!el || !playing) return;
    const io = new IntersectionObserver(([en]) => { if (!en.isIntersecting) setPlaying(false); }, { threshold: 0.05 });
    io.observe(el); return () => io.disconnect();
  }, [playing]);

  const go = (i: number) => { setStep(Math.max(0, Math.min(last, i))); setPlayKey((k) => k + 1); };
  const toggle = () => {
    if (playing) { setPlaying(false); return; }
    if (step >= last) { go(0); setResetKey(k => k + 1); voice.reset(); }
    setActive(topic.id); setPlaying(true); setPlayKey((k) => k + 1);
  };
  const reset = () => { setPlaying(false); go(0); setResetKey(k => k + 1); setScenario(""); voice.reset(); };
  const s = displayTopic.steps[step];
  const tid = topic.id;
  const voice = useSimulationVoice({
    text: `${s.t}. ${s.c}`, playing, speed, segmentKey: `${topic.id}-${scenario}-${step}-${resetKey}`,
    onEnded: () => { if (step >= last) setPlaying(false); else go(step + 1); },
    onPause: () => setPlaying(false),
  });

  // Review edits change the topic: stop playback (and any narration) and let the reviewer press play explicitly.
  const signature = JSON.stringify(displayTopic);
  const lastSignature = useRef(signature);
  const voiceRef = useRef(voice); voiceRef.current = voice;
  useEffect(() => {
    if (lastSignature.current === signature) return;
    lastSignature.current = signature;
    setPlaying(false); voiceRef.current.reset(); setStep((x) => Math.min(x, last)); setPlayKey((k) => k + 1);
  }, [signature, last]);

  // With narration enabled, audio completion advances the diagram, including the last step.
  useEffect(() => {
    if (!playing || voice.enabled) return;
    const t = window.setTimeout(() => {
      if (step >= last) setPlaying(false); else go(step + 1);
    }, BASE_MS / speed);
    return () => window.clearTimeout(t);
  }, [playing, step, speed, last, voice.enabled]);

  return (
    <div ref={rootRef} className="zx-player" style={{ ["--zx-c" as string]: topic.color }} onKeyDown={(e) => {
      if ((e.target as HTMLElement).closest("button,a,input,select")) return;
      if (e.key === "ArrowRight") { e.preventDefault(); setPlaying(false); go(step + 1); } else if (e.key === "ArrowLeft") { e.preventDefault(); setPlaying(false); go(step - 1); }
    }}>
      <div className="zx-grid">
        <div className="zx-stage">
          <div className="zx-stage-scroll" tabIndex={0} aria-label={`${topic.title} diagram. Use left and right arrow keys to change steps.`} data-testid={`diagram-${tid}`}>
            <SimStage topic={displayTopic} step={step} playKey={playKey} />
          </div>
          <p className="zx-pan-hint">Swipe or scroll sideways to explore the diagram. Use the numbered steps below to follow the flow.</p>
        </div>
        <div className="zx-side"><Art key={resetKey} step={step} scenario={scenario} onScenarioChange={value => { setScenario(value); setPlaying(false); setPlayKey(k => k + 1); }} /></div>
      </div>

      <div className="zx-caption" aria-live="polite" data-testid={`text-caption-${tid}`}>
        <span className="zx-cnum">{String(step + 1).padStart(2, "0")}<small>/{String(last + 1).padStart(2, "0")}</small></span>
        <div><p className="zx-ct">{s.t}</p><p className="zx-cc-text">{s.c}</p></div>
      </div>

      <ol className="zx-steps" aria-label="Simulation steps">
        {displayTopic.steps.map((x, i) => <li key={`${tid}-${i}`}><button type="button" aria-current={i === step ? "step" : undefined} className={i === step ? "on" : i < step ? "past" : ""} onClick={() => { setPlaying(false); go(i); }} data-testid={`button-step-${tid}-${i}`}><span>{i + 1}</span>{x.t}</button></li>)}
      </ol>

      <div className="zx-ctrl" role="group" aria-label={`${topic.title} playback controls`}>
        <button type="button" className="zx-btn main" onClick={toggle} aria-pressed={playing} data-testid={`button-play-${tid}`}>{playing ? <Pause aria-hidden /> : <Play aria-hidden />}{playing ? "Pause" : step >= last ? "Replay" : step > 0 ? "Resume" : "Play"}</button>
        <button type="button" className="zx-btn" onClick={() => { setPlaying(false); go(step - 1); }} disabled={step === 0} aria-label="Previous step" data-testid={`button-prev-${tid}`}><ChevronLeft aria-hidden /></button>
        <button type="button" className="zx-btn" onClick={() => { setPlaying(false); go(step + 1); }} disabled={step === last} aria-label="Next step" data-testid={`button-next-${tid}`}><ChevronRight aria-hidden /></button>
        <button type="button" className="zx-btn" onClick={reset} aria-label="Reset" data-testid={`button-reset-${tid}`}><RotateCcw aria-hidden /></button>
        <div className="zx-speed" role="group" aria-label="Speed">{SPEEDS.map((v) => <button key={v} type="button" aria-pressed={speed === v} className={speed === v ? "on" : ""} onClick={() => setSpeed(v)} data-testid={`button-speed-${tid}-${v}`}>{v}x</button>)}</div>
        <div className="zx-prog" aria-hidden><i style={{ transform: `scaleX(${(step + 1) / (last + 1)})` }} /></div>
      </div>
      <SimulationVoiceControls voice={voice} />
    </div>
  );
}

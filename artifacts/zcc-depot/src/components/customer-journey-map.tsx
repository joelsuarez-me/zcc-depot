import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { animate, motion, useReducedMotion } from "framer-motion";
import {
  ChevronLeft, ChevronRight, Compass, Flag, Gauge, LayoutDashboard, MessageSquare, Mic, Network,
  Pause, PhoneIncoming, Play, RotateCcw, Sparkles, Target, TrendingUp, type LucideIcon,
} from "lucide-react";
import { STAGE_DESCRIPTIONS, journeyGeometry, type JourneyStage } from "@/lib/conversation-journey";

const ICONS: Record<string, LucideIcon> = {
  outcomes: Target, entry: PhoneIncoming, workspace: LayoutDashboard, copilot: Mic,
  qa: Gauge, architecture: Network, value: TrendingUp,
};
const FALLBACK: LucideIcon[] = [Flag, Compass, Sparkles, MessageSquare];

export function stageIcon(stage: JourneyStage): LucideIcon {
  return (stage.kind && ICONS[stage.kind]) || FALLBACK[(stage.number - 1) % FALLBACK.length];
}
export function stageDescription(stage: JourneyStage): string {
  return stage.detail || (stage.kind ? STAGE_DESCRIPTIONS[stage.kind] : "");
}

type Props = {
  stages: JourneyStage[];
  active: number;
  onSelect: (index: number) => void;
  onPrev: () => void;
  onNext: () => void;
  onReset: () => void;
};

export function CustomerJourneyMap({ stages, active, onSelect, onPrev, onNext, onReset }: Props) {
  const reduced = useReducedMotion() ?? false;
  const [paused, setPaused] = useState(false);
  const still = reduced || paused;
  const id = useId().replace(/:/g, "");
  const geo = useMemo(() => journeyGeometry(stages.length), [stages.length]);
  const segRefs = useRef<Array<SVGPathElement | null>>([]);
  const fullRef = useRef<SVGPathElement | null>(null);
  const [lengths, setLengths] = useState<number[]>([]);

  useLayoutEffect(() => {
    // Measure real path geometry; fall back to chord lengths where SVG measurement is unavailable.
    setLengths(geo.segments.map((_, i) => {
      const el = segRefs.current[i];
      if (el && typeof el.getTotalLength === "function") return el.getTotalLength();
      const a = geo.points[i], b = geo.points[i + 1];
      return Math.hypot(b.x - a.x, b.y - a.y);
    }));
  }, [geo]);

  const total = lengths.reduce((s, l) => s + l, 0) || 1;
  const target = lengths.slice(0, active).reduce((s, l) => s + l, 0);
  const [dot, setDot] = useState(geo.points[0] ?? { x: 0, y: 0 });
  const [travel, setTravel] = useState(0);
  const travelRef = useRef(0);

  useEffect(() => {
    const place = (len: number) => {
      travelRef.current = len;
      setTravel(len);
      const el = fullRef.current;
      if (geo.points.length > 1 && el && typeof el.getPointAtLength === "function") {
        const p = el.getPointAtLength(len);
        setDot({ x: p.x, y: p.y });
      } else setDot(geo.points[active] ?? { x: 0, y: 0 });
    };
    if (still) { place(target); return; }
    // Hide later route segments immediately when stepping back; animate only newly revealed progress.
    const controls = animate(Math.min(travelRef.current, target), target, { duration: 0.9, ease: [0.45, 0, 0.2, 1], onUpdate: place });
    return () => controls.stop();
  }, [target, still, geo, active]);

  const current = stages[active];
  const Icon = current ? stageIcon(current) : Flag;
  const progress = stages.length > 1 ? active / (stages.length - 1) : 1;

  return (
    <div className={`cjm ${still ? "is-still" : ""}`} data-testid="journey-map" aria-label="Customer journey map">
      <div className="cjm-head">
        <div>
          <div className="eyebrow text-[#4d6b57]">Customer journey</div>
          <p className="cjm-progress-label mono" data-testid="text-journey-progress">Stage {active + 1} of {stages.length}</p>
        </div>
        <div className="cjm-controls" role="group" aria-label="Journey controls">
          <button type="button" onClick={onPrev} disabled={active === 0} aria-label="Previous stage" data-testid="button-journey-prev"><ChevronLeft className="h-4 w-4" aria-hidden /></button>
          <button type="button" onClick={onNext} disabled={active >= stages.length - 1} aria-label="Next stage" data-testid="button-journey-next"><ChevronRight className="h-4 w-4" aria-hidden /></button>
          <button type="button" onClick={onReset} aria-label="Reset journey" data-testid="button-journey-reset"><RotateCcw className="h-4 w-4" aria-hidden /></button>
          <button type="button" onClick={() => setPaused(p => !p)} aria-pressed={paused} aria-label={paused ? "Resume animation" : "Pause animation"} data-testid="button-journey-pause">
            {paused ? <Play className="h-4 w-4" aria-hidden /> : <Pause className="h-4 w-4" aria-hidden />}
          </button>
        </div>
      </div>
      <div className="cjm-bar" aria-hidden><motion.span initial={false} animate={{ scaleX: progress }} transition={{ duration: still ? 0 : 0.7 }} /></div>

      <div className="cjm-stage" style={{ aspectRatio: `${geo.width} / ${geo.height}`, ["--cjm-count" as string]: stages.length }}>
        <div className="cjm-brand" data-testid="journey-zendesk-logo">
          <span className="cjm-brand-orbit" aria-hidden />
          <img src={`${import.meta.env.BASE_URL}brand/zendesk-logo.svg`} alt="Zendesk" draggable={false} />
        </div>
        <svg viewBox={`0 0 ${geo.width} ${geo.height}`} preserveAspectRatio="none" className="cjm-svg" aria-hidden focusable="false">
          <defs>
            <linearGradient id={`${id}-done`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#D1F470" /><stop offset="1" stopColor="#9fcf3a" /></linearGradient>
            <radialGradient id={`${id}-dot`}><stop offset="0" stopColor="#f4ffd6" /><stop offset=".45" stopColor="#D1F470" /><stop offset="1" stopColor="#D1F470" stopOpacity="0" /></radialGradient>
            <mask id={`${id}-reveal`} maskUnits="userSpaceOnUse" x={-60} y={-60} width={geo.width + 120} height={geo.height + 120}>
              <path d={geo.full} fill="none" stroke="#fff" strokeWidth="26" strokeLinecap="round" strokeDasharray={`${travel} ${total + 10}`} />
            </mask>
          </defs>
          {geo.segments.map((d, i) => <path key={i} ref={el => { segRefs.current[i] = el; }} d={d} fill="none" stroke="none" />)}
          <path ref={fullRef} d={geo.full} fill="none" stroke="none" />
          <g mask={`url(#${id}-reveal)`} data-testid="path-journey-revealed">
            <path d={geo.full} className="cjm-route-base" />
            <path d={geo.full} pathLength={1} className="cjm-route" />
            <path d={geo.full} className="cjm-flow" />
          </g>
          <path d={geo.full} className="cjm-done" stroke={`url(#${id}-done)`} strokeDasharray={`${travel} ${total + 10}`} data-testid="path-journey-complete" />
          <circle cx={dot.x} cy={dot.y} r="22" fill={`url(#${id}-dot)`} className="cjm-halo" />
          <circle cx={dot.x} cy={dot.y} r="6" className="cjm-traveler" data-testid="journey-traveler" />
        </svg>
        {stages.map((stage, i) => {
          if (i > active) return null;
          const p = geo.points[i];
          const StageIcon = stageIcon(stage);
          const state = i === active ? "is-active" : i < active ? "is-done" : "is-future";
          const left = p.x < geo.width / 2;
          return (
            <button key={`${i}-${stage.title}`} type="button" onClick={() => onSelect(i)} aria-current={i === active ? "step" : undefined}
              aria-label={`Stage ${stage.number}: ${stage.title}${stage.minutes !== null ? `, ${stage.minutes} minutes` : ""}`}
              className={`cjm-node ${state} ${left ? "is-left" : "is-right"}`}
              style={{ left: `${(p.x / geo.width) * 100}%`, top: `${(p.y / geo.height) * 100}%` }} data-testid={`button-journey-stage-${i + 1}`}>
              <span className="cjm-marker"><span className="mono">{stage.number}</span>{i === active && <span className="cjm-pulse" aria-hidden />}</span>
              <span className="cjm-label">
                <StageIcon className="cjm-label-icon" aria-hidden />
                <span className="min-w-0">
                  <span className="cjm-label-title">{stage.title}</span>
                  {stage.minutes !== null && <span className="cjm-label-min mono">{stage.minutes} min</span>}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {current && (
        <motion.div key={active} className="cjm-detail" initial={still ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: still ? 0 : 0.35 }} aria-live="polite" data-testid="journey-detail">
          <span className="cjm-detail-icon"><Icon className="h-5 w-5" aria-hidden /></span>
          <div className="min-w-0">
            <p className="font-semibold text-[#f6f5ec]">{current.number}. {current.title}{current.minutes !== null && <span className="mono ml-2 text-xs text-[#D1F470]">{current.minutes} min</span>}</p>
            {stageDescription(current) && <p className="mt-0.5 text-sm text-[#f6f5ec]/70">{stageDescription(current)}</p>}
          </div>
        </motion.div>
      )}
    </div>
  );
}

export default CustomerJourneyMap;

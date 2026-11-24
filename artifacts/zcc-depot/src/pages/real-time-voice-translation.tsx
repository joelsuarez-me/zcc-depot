import { useEffect, useRef, useState } from "react";
import { ArrowLeftRight, ArrowRight, ChevronLeft, ChevronRight, Expand, Globe2, Headphones, Languages, Minimize, Pause, Phone, Play, RotateCcw, Settings2, ShieldCheck, Volume2 } from "lucide-react";
import { PageHero } from "@/components/kit";
import { useSimulationVoice } from "@/hooks/use-simulation-voice";
import { SimulationVoiceControls } from "@/components/simulation-voice-controls";
import { useDepot } from "@/lib/depot-mode";
import { TRANSLATION_LANGUAGES, TRANSLATION_LIMITS, TRANSLATION_LINES, TRANSLATION_SOURCES } from "@/data/voice-translation";
import "./real-time-voice-translation.css";

const TABS = [["explore", "Explore Feature"], ["demo", "Launch Demo"], ["architecture", "Architecture"], ["requirements", "Requirements"], ["sources", "Sources"]] as const;
type Tab = typeof TABS[number][0];
const validTab = (value: string): value is Tab => TABS.some(([id]) => id === value);
function initialTab(): Tab {
  const hash = window.location.hash.slice(1);
  return validTab(hash) ? hash : "explore";
}

export default function RealTimeVoiceTranslation() {
  const [tab, setTab] = useState<Tab>(initialTab);
  const [language, setLanguage] = useState("Spanish");
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [expanded, setExpanded] = useState(false);
  const [notice, setNotice] = useState("");
  const demo = useRef<HTMLDivElement>(null);
  const { isPresenter } = useDepot();
  const active = TRANSLATION_LINES[step];
  const last = step === TRANSLATION_LINES.length - 1;
  const voice = useSimulationVoice({
    text: `${active.who}. ${enabled || active.who === "Agent" ? active.en : active.es}`,
    segmentKey: `${step}-${enabled}`, playing: playing && tab === "demo", speed,
    onEnded: () => { if (last) setPlaying(false); else setStep(current => current + 1); },
    onPause: () => setPlaying(false),
  });
  function selectTab(next: Tab) {
    setTab(next);
    if (next !== "demo") setPlaying(false);
    window.history.replaceState(null, "", `#${next}`);
  }
  useEffect(() => {
    const onHash = () => { setTab(initialTab()); setPlaying(false); };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  useEffect(() => {
    if (!playing || voice.enabled || last || tab !== "demo") return;
    const timer = window.setTimeout(() => setStep(current => current + 1), 2300 / speed);
    return () => window.clearTimeout(timer);
  }, [playing, step, speed, tab, last, voice.enabled]);
  useEffect(() => { if (last && !voice.enabled) setPlaying(false); }, [last, voice.enabled]);
  useEffect(() => {
    demo.current?.querySelectorAll(".vt-dialogue").forEach(panel => { panel.scrollTop = panel.scrollHeight; });
  }, [step]);
  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Real-Time Voice Translation | ZCC Depot";
    return () => { document.title = previousTitle; };
  }, []);
  useEffect(() => {
    const onFullscreen = () => { if (!document.fullscreenElement) setExpanded(false); };
    document.addEventListener("fullscreenchange", onFullscreen);
    return () => document.removeEventListener("fullscreenchange", onFullscreen);
  }, []);
  useEffect(() => {
    if (!expanded) return;
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement;
    document.body.style.overflow = "hidden";
    demo.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setExpanded(false);
      if (event.key !== "Tab" || !demo.current) return;
      const controls = Array.from(demo.current.querySelectorAll<HTMLElement>("button:not(:disabled), select, [href]"));
      const first = controls[0], end = controls[controls.length - 1];
      if (!first || !end) return;
      if (event.shiftKey && (document.activeElement === first || document.activeElement === demo.current)) { event.preventDefault(); end.focus(); }
      else if (!event.shiftKey && document.activeElement === end) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus();
    };
  }, [expanded]);
  async function toggleFullscreen() {
    if (expanded) {
      if (document.fullscreenElement === demo.current) await document.exitFullscreen().catch(() => {});
      setExpanded(false); return;
    }
    setExpanded(true);
    try { await demo.current?.requestFullscreen?.(); }
    catch { setNotice("Using expanded view. Press Escape or Exit fullscreen to close."); }
  }
  function move(next: number) { voice.pause(); setPlaying(false); setStep(Math.max(0, Math.min(TRANSLATION_LINES.length - 1, next))); }
  function reset() { voice.reset(); move(0); setEnabled(true); }
  return <main className="vt-page">
    <PageHero eyebrow="Features · Voice translation" title={<>One conversation. <span className="serif italic text-[#D1F470]">Two languages.</span></>}
      lede="Explore two-way voice translation in Zendesk Contact Center. A guided, fictional call—not a live translation service.">
      <div className="vt-actions"><button className="depot-btn depot-btn-lime" onClick={() => selectTab("explore")}>Explore feature <Languages size={16} /></button><button className="depot-btn depot-btn-outline" onClick={() => selectTab("demo")}>Launch demo <ArrowRight size={16} /></button></div>
    </PageHero>
    <div className="vt-content">
      <div className="vt-disclosure"><ShieldCheck size={19} aria-hidden /><span><strong>Early access · Verify eligibility.</strong> Native Contact Center accounts, supported languages and EAP limitations apply. Illustrative simulation; no microphone or live translation. Optional ElevenLabs narration reads the prepared script and may use account credits.</span></div>
      <nav className="vt-tabs" aria-label="Voice translation sections" role="tablist">
        {TABS.map(([id, label], index) => <button key={id} id={`vt-tab-${id}`} role="tab" aria-selected={tab === id} aria-controls={id} tabIndex={tab === id ? 0 : -1} onClick={() => selectTab(id)}
          onKeyDown={event => { if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) { event.preventDefault(); const next = event.key === "Home" ? 0 : event.key === "End" ? TABS.length - 1 : (index + (event.key === "ArrowRight" ? 1 : -1) + TABS.length) % TABS.length; selectTab(TABS[next][0]); document.getElementById(`vt-tab-${TABS[next][0]}`)?.focus(); } }}>{label}</button>)}
      </nav>
      <section id="explore" role="tabpanel" aria-labelledby="vt-tab-explore" hidden={tab !== "explore"}>
        <h2>Translation without a language-specific queue</h2>
        <div className="vt-cards">{[
          [ArrowLeftRight, "Two-way translation", "Each participant speaks in their preferred language and hears translated speech, with a brief processing delay."],
          [Settings2, "Agent controls", "Start or stop translation and choose the customer’s language within the supported call experience."],
          [Globe2, "Multilingual coverage", "Evaluate 15 documented EAP languages. Availability, quality and eligibility must be confirmed for your account."],
        ].map(([Icon, title, text]) => { const Glyph = Icon as typeof Globe2; return <article className="vt-card" key={String(title)}><Glyph aria-hidden /><h3>{String(title)}</h3><p>{String(text)}</p></article>; })}</div>
        <div className="vt-language vt-card"><label htmlFor="vt-language">Explore documented EAP languages</label><select id="vt-language" value={language} onChange={event => setLanguage(event.target.value)}>{TRANSLATION_LANGUAGES.map(item => <option key={item}>{item}</option>)}</select>
          <p aria-live="polite">Selected: {language}. This is a reference selector; the scripted demo remains Spanish ↔ English. It does not change a live call.</p></div>
        <h2>Why it matters</h2><div className="vt-cards">{[
          ["Staffing flexibility", "Potentially reduce reliance on language-specific staffing while retaining your service expertise."],
          ["Customer accessibility", "Give customers another supported way to speak in their preferred language."],
          ["Agent expertise", "Route for the issue and agent skills, while validating language and EAP requirements."],
        ].map(([title, text]) => <article className="vt-card" key={title}><h3>{title}</h3><p>{text}</p></article>)}</div>
      </section>
      <section id="demo" role="tabpanel" aria-labelledby="vt-tab-demo" hidden={tab !== "demo"}>
        <div ref={demo} tabIndex={-1} className={`vt-demo ${expanded ? "is-expanded" : ""}`} role={expanded ? "dialog" : undefined} aria-modal={expanded || undefined} aria-label="Voice translation simulation">
          <div className="vt-demo-heading"><div><span className="eyebrow">Simulated call · Spanish ↔ English</span><h2>One call. Two perspectives.</h2></div><div className={`vt-wave ${playing ? "is-playing" : ""}`} aria-hidden>{[0,1,2,3,4].map(i => <i key={i} />)}</div></div>
          <div className="vt-controls">
            <button onClick={() => { if (last && (!voice.enabled || voice.complete)) setStep(0); setPlaying(!playing); }} aria-pressed={playing}>{playing ? <Pause size={16}/> : <Play size={16}/>} {playing ? "Pause" : "Play"}</button>
            <button onClick={() => move(step - 1)} disabled={step === 0}><ChevronLeft size={16}/> Previous</button><button onClick={() => move(step + 1)} disabled={last}>Next <ChevronRight size={16}/></button>
            <button onClick={reset}><RotateCcw size={16}/> Restart</button><button aria-pressed={enabled} onClick={() => setEnabled(value => !value)}><Languages size={16}/> Translation: {enabled ? "ON" : "OFF"}</button>
            <label>Speed <select aria-label="Playback speed" value={speed} onChange={event => setSpeed(Number(event.target.value))}>{[0.5,1,1.5,2].map(rate => <option key={rate} value={rate}>{rate}×</option>)}</select></label>
            <button onClick={toggleFullscreen} aria-pressed={expanded}>{expanded ? <Minimize size={16}/> : <Expand size={16}/>} {expanded ? "Exit fullscreen" : "Fullscreen"}</button>
          </div>
          <SimulationVoiceControls voice={voice} />
          <p className="vt-status" role="status">Step {step + 1} of {TRANSLATION_LINES.length} · {playing ? "Playing" : last ? "Completed" : "Paused"} · Translation {enabled ? "enabled" : "disabled"}</p>
          <div className="vt-conversations">{["customer", "agent"].map(side => <article className="vt-card" key={side}><h3>{side === "customer" ? <Phone size={18}/> : <Headphones size={18}/>} {side === "customer" ? "Customer experience · ES" : "Agent experience · EN"}</h3><div className="vt-dialogue">{TRANSLATION_LINES.slice(0, step + 1).map((line, i) => {
            const original = (side === "customer" && line.who === "Customer") || (side === "agent" && line.who === "Agent");
            return <div key={i} className={`vt-bubble ${line.who === "Agent" ? "is-agent" : ""}`}><small>{original ? line.who : enabled ? `Translated ${line.who.toLowerCase()} speech` : `${line.who} · original speech`}</small><span lang={enabled ? side === "customer" ? "es" : "en" : line.who === "Customer" ? "es" : "en"}>{enabled ? side === "customer" ? line.es : line.en : line.who === "Customer" ? line.es : line.en}</span></div>;
          })}</div></article>)}</div>
          <p className="vt-caption" aria-live="polite"><Volume2 size={18} aria-hidden /><span>{active.who}: {enabled || active.who === "Agent" ? active.en : active.es} <small>{enabled ? active.es : "Translation is off: both participants hear original speech only."}</small></span></p>
          <div className="vt-steps" aria-label="Call steps">{TRANSLATION_LINES.map((line, i) => <button key={i} onClick={() => move(i)} aria-current={step === i ? "step" : undefined}><b>{String(i + 1).padStart(2, "0")}</b>{line.who}</button>)}</div>
          {isPresenter && <aside className="vt-presenter"><strong>Presenter cue</strong><p>{active.note}</p></aside>}
          {notice && <p role="status">{notice}</p>}
          <p className="vt-fine">Illustrative educational simulation. Narration reads the displayed script; it does not capture a microphone or translate a live conversation.</p>
        </div>
      </section>
      <section id="architecture" role="tabpanel" aria-labelledby="vt-tab-architecture" hidden={tab !== "architecture"}>
        <h2>How the voice experience flows</h2><p>This conceptual diagram does not assert a specific internal speech model, AWS translation service or production deployment.</p>
        <div className="vt-flow">{[[Phone, "Customer", "Original speech"], [Languages, "Zendesk Contact Center", "Configured translation experience"], [Headphones, "Agent", "Translated speech"]].map(([Icon, title, sub], i) => { const Glyph = Icon as typeof Phone; return <div className="vt-flow-part" key={String(title)}>{i > 0 && <ArrowLeftRight className="vt-flow-arrow" aria-hidden/>}<div className="vt-card"><Glyph size={30} aria-hidden/><h3>{String(title)}</h3><p>{String(sub)}</p></div></div>; })}</div>
        <div className="vt-cards">{[["1. Establish language", "Set the customer’s language before agent connection, or select it in the supported call controls. The agent’s language comes from their profile."], ["2. Enable translation", "When configured before connection, translation starts as the agent accepts. Agents can also start or stop it during a supported call."], ["3. Converse and confirm", "Use clear turns, allow processing time, confirm critical details and validate recording requirements."]].map(([title, text]) => <article className="vt-card" key={title}><h3>{title}</h3><p>{text}</p></article>)}</div>
      </section>
      <section id="requirements" role="tabpanel" aria-labelledby="vt-tab-requirements" hidden={tab !== "requirements"}><h2>Requirements & limitations</h2><p>Feature-specific documentation reviewed November 22, 2026. EAP terms can change; confirm eligibility and behavior before customer commitments.</p>{TRANSLATION_LIMITS.map(([title, text]) => <details className="vt-requirement" key={title}><summary>{title}</summary><p>{text}</p></details>)}</section>
      <section id="sources" role="tabpanel" aria-labelledby="vt-tab-sources" hidden={tab !== "sources"}><h2>Official documentation & sources</h2><p>The EAP Help Center and launch announcement were checked November 22, 2026. The feature-specific Help Center takes priority for operational limitations; recording differences are flagged under Requirements. Sources are not continuously monitored.</p><div className="vt-card">{TRANSLATION_SOURCES.map(source => <a className="vt-source" key={source.href} href={source.href} target="_blank" rel="noopener noreferrer">{source.label}<ArrowRight size={16}/><span className="sr-only"> (opens in a new tab)</span></a>)}</div></section>
    </div>
  </main>;
}

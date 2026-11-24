import { useEffect, useState } from "react";
import { ArrowRight, BarChart3, BookOpen, Boxes, CheckCircle2, Database, Pause, Play, Radio, RotateCcw, ShieldCheck, SkipForward, Workflow } from "lucide-react";
import { PageHero } from "@/components/kit";
import { RoomSection } from "@/components/room-kit";
import { useSimulationVoice } from "@/hooks/use-simulation-voice";
import { SimulationVoiceControls } from "@/components/simulation-voice-controls";
import { ANALYTICS_PATH, ANALYTICS_SOURCES, ANALYTICS_STAGES, BI_DESTINATIONS, CURATED_DESTINATIONS, DATA_DOMAINS, DELIVERY_PATTERNS, GOVERNANCE_CHECKS, PIPELINE_EVENTS, SOURCE_DATASETS, type BiDestination } from "@/data/data-analytics-integration";
import "./feature-data-analytics-integration.css";

const ICONS = [Radio, Workflow, ShieldCheck, Database, Boxes, BarChart3];
type Tab = "explore" | "demo";
const initialTab = (): Tab => ["#demo", "#pipeline-simulation"].includes(window.location.hash) ? "demo" : "explore";
const initialConfig = { source: "Contact records", pattern: "Streaming / near real-time", warehouse: "Amazon S3 data lake", bi: "Power BI" };

export default function FeatureDataAnalyticsIntegration() {
  const [tab, setTab] = useState<Tab>(initialTab);
  const [selected, setSelected] = useState(0);
  const [destination, setDestination] = useState<BiDestination>("Power BI");
  const [config, setConfig] = useState(initialConfig);
  const [count, setCount] = useState(0);
  const [running, setRunning] = useState(false);
  const [speed, setSpeed] = useState(1);
  const completed = count === PIPELINE_EVENTS.length;
  const voice = useSimulationVoice({
    text: PIPELINE_EVENTS[Math.max(0, count - 1)], segmentKey: count,
    playing: running && tab === "demo", speed,
    onEnded: () => { if (completed) setRunning(false); else setCount(current => current + 1); },
    onPause: () => setRunning(false),
  });
  const SelectedIcon = ICONS[selected];
  function selectTab(next: Tab) {
    setTab(next); setRunning(false);
    window.history.replaceState(null, "", `#${next}`);
  }
  function reset() { voice.reset(); setRunning(false); setCount(0); }
  function updateConfig(key: keyof typeof initialConfig, value: string) {
    reset();
    setConfig(previous => {
      const next = { ...previous, [key]: value };
      if (next.source === "Historical queue metrics") next.pattern = "Scheduled batch / API";
      return next;
    });
  }
  function run() {
    if (running) { setRunning(false); return; }
    if (completed || count === 0) setCount(1);
    setRunning(true);
  }
  function nextEvent() { setRunning(false); setCount(current => Math.min(PIPELINE_EVENTS.length, current + 1)); }
  useEffect(() => {
    if (!running || voice.enabled || completed || tab !== "demo") return;
    const timer = window.setTimeout(() => setCount(current => current + 1), 950 / speed);
    return () => window.clearTimeout(timer);
  }, [running, count, speed, completed, tab, voice.enabled]);
  useEffect(() => { if (completed && !voice.enabled) setRunning(false); }, [completed, voice.enabled]);
  useEffect(() => {
    const onHash = () => { setTab(initialTab()); setRunning(false); };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  useEffect(() => {
    if (window.location.pathname.endsWith("/")) {
      window.history.replaceState(window.history.state, "", `${ANALYTICS_PATH}${window.location.search}${window.location.hash}`);
    }
    const previousTitle = document.title;
    document.title = "Data & Analytics Integration | ZCC Depot";
    const description = "Explore governed contact center data pipelines, BI destinations and a local educational simulation of Amazon Connect data integration.";
    const cleanups: Array<() => void> = [];
    if (document.head) {
      for (const [attribute, key, value] of [["name", "description", description], ["property", "og:title", document.title], ["property", "og:description", description]]) {
        const existing = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
        const meta = existing ?? document.createElement("meta"), previous = meta.getAttribute("content");
        meta.setAttribute(attribute, key); meta.setAttribute("content", value);
        if (!existing) document.head.appendChild(meta);
        cleanups.push(() => { if (!existing) meta.remove(); else if (previous === null) meta.removeAttribute("content"); else meta.setAttribute("content", previous); });
      }
    }
    return () => { document.title = previousTitle; cleanups.forEach(cleanup => cleanup()); };
  }, []);
  const summary = `${config.source} → ${config.pattern} → ${config.warehouse} → ${config.bi}`;
  return <main className="dai-page" data-testid="feature-data-analytics-integration">
    <PageHero eyebrow="Features · Data & Analytics Integration" title={<>From contact center events to <span className="text-[#D1F470]">enterprise intelligence.</span></>} lede="Explore how Zendesk Contact Center and Amazon Connect data can feed governed data lakes, warehouses and business intelligence platforms. Choose a pipeline, inspect its architecture, and run a simulated data journey.">
      <a className="room-chip" href="#explore" onClick={() => selectTab("explore")}>Explore Feature <Workflow size={16} /></a>
      <a className="room-chip" href="#demo" onClick={() => selectTab("demo")}>Launch Demo <Play size={16} /></a>
    </PageHero>
    <div className="dai-content">
      <aside className="dai-disclosure"><ShieldCheck size={20} aria-hidden /><span><strong>Illustrative, local simulation.</strong> No AWS resources are provisioned, no customer data is exported and no live BI connector is established. Patterns are not evidence of a prebuilt Zendesk-to-BI integration.</span></aside>
      <nav className="dai-tabs" role="tablist" aria-label="Data and analytics sections">
        {(["explore", "demo"] as const).map(id => <button key={id} id={`dai-tab-${id}`} role="tab" aria-selected={tab === id} aria-controls={id} tabIndex={tab === id ? 0 : -1} onClick={() => selectTab(id)} onKeyDown={event => {
          if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) {
            event.preventDefault(); const next = event.key === "Home" ? "explore" : event.key === "End" ? "demo" : id === "explore" ? "demo" : "explore";
            selectTab(next); document.getElementById(`dai-tab-${next}`)?.focus();
          }
        }}>{id === "explore" ? "Explore Feature" : "Launch Demo"}</button>)}
      </nav>
      <section id="explore" role="tabpanel" aria-labelledby="dai-tab-explore" hidden={tab !== "explore"}>
        <RoomSection id="architecture" eyebrow="Interactive architecture" title="Follow the data" lede="Select any stage to inspect the integration considerations. Stages describe a conceptual pipeline, not a deployed connection.">
          <div className="dai-architecture"><div className="dai-nodes">{ANALYTICS_STAGES.map((stage, index) => {
            const Icon = ICONS[index];
            return <button key={stage.title} className="dai-node" aria-pressed={selected === index} onClick={() => setSelected(index)}><span className="dai-node-top"><span>{String(index + 1).padStart(2, "0")}</span><Icon size={22} aria-hidden /></span><strong>{stage.title}</strong><small>{stage.summary}</small></button>;
          })}</div><aside className="dai-card dai-detail" aria-live="polite"><SelectedIcon size={34} aria-hidden /><h3>{String(selected + 1).padStart(2, "0")} · {ANALYTICS_STAGES[selected].title}</h3><p>{ANALYTICS_STAGES[selected].detail}</p><span className="dai-flow" aria-hidden /></aside></div>
        </RoomSection>
        <RoomSection id="destinations" eyebrow="BI destinations" title="Choose where the insight lives" lede="Use a supported connection to curated data. Licensing, refresh, identity and access controls depend on the destination.">
          <div className="dai-destinations" aria-label="BI destination">{(Object.keys(BI_DESTINATIONS) as BiDestination[]).map(item => <button key={item} aria-pressed={destination === item} onClick={() => setDestination(item)}>{item}</button>)}</div>
          <div className="dai-two"><article className="dai-card" aria-live="polite"><BarChart3 size={28} aria-hidden /><h3>{destination}</h3><p>{BI_DESTINATIONS[destination]}</p><div className="dai-bars" aria-hidden>{[55, 82, 65, 93, 74, 87, 62, 96].map((height, index) => <i key={index} style={{ height: `${height}%` }} />)}</div><p className="dai-fine">Decorative dashboard preview — not measured customer data.</p></article><article className="dai-card"><h3>Example customer questions</h3><ul><li>How do queue performance and agent activity trend over time?</li><li>Which contact journeys produce repeat calls?</li><li>Can our BI team combine contact center metrics with operational data?</li></ul><p className="dai-fine">Metric definitions, availability and freshness depend on the selected AWS and Zendesk data sources.</p></article></div>
        </RoomSection>
        <RoomSection id="data-domains" eyebrow="Data domains" title="Know the source. Respect the boundary." lede="Different datasets need different delivery mechanisms, policies and validation."><div className="dai-three">{DATA_DOMAINS.map(([title, description]) => <article className="dai-card" key={title}><Database size={24} aria-hidden /><h3>{title}</h3><p>{description}</p></article>)}</div></RoomSection>
        <RoomSection id="governance" eyebrow="Governance checkpoints" title="Design for trust and operations" lede="Validate the complete data path, not just the connection."><div className="dai-three">{GOVERNANCE_CHECKS.map(([title, description]) => <article className="dai-card" key={title}><ShieldCheck size={24} aria-hidden /><h3>{title}</h3><p>{description}</p></article>)}</div></RoomSection>
      </section>
      <section id="demo" role="tabpanel" aria-labelledby="dai-tab-demo" hidden={tab !== "demo"}>
        <RoomSection id="pipeline-simulation" eyebrow="Guided simulation" title="Build a contact center data pipeline" lede="Choose a sample configuration and follow its illustrative events. These are simulated outcomes, not checks against your environment.">
          <SimulationVoiceControls voice={voice} />
          <div className="dai-two"><div className="dai-card">
            <div className="dai-fields">{([
              ["source", "Source dataset", SOURCE_DATASETS],
              ["pattern", "Delivery pattern", DELIVERY_PATTERNS],
              ["warehouse", "Curated destination", CURATED_DESTINATIONS],
              ["bi", "BI destination", Object.keys(BI_DESTINATIONS)],
            ] as const).map(([key, label, options]) => <label key={key} htmlFor={`dai-${key}`}>{label}<select id={`dai-${key}`} value={config[key]} onChange={event => updateConfig(key, event.target.value)}>{options.map(option => <option key={option} disabled={key === "pattern" && option === DELIVERY_PATTERNS[0] && config.source === "Historical queue metrics"}>{option}</option>)}</select></label>)}</div>
            <p className="dai-fine">{config.source === "Historical queue metrics" ? "Historical queue metrics use scheduled/API extraction in this illustration, not a native real-time event stream." : "The selected path is illustrative, not a validated connector configuration. Confirm the supported delivery mechanism for your dataset."} Changing configuration resets the simulation.</p>
            <div className="dai-controls"><button className="dai-primary" onClick={run} aria-pressed={running}>{running ? <Pause size={16} /> : <Play size={16} />}{running ? "Pause pipeline" : completed ? "Run again" : count > 0 ? "Resume pipeline" : "Run pipeline"}</button><button onClick={nextEvent} disabled={completed}><SkipForward size={16} />Next event</button><button onClick={reset}><RotateCcw size={16} />Reset</button><label>Speed<select aria-label="Playback speed" value={speed} onChange={event => setSpeed(Number(event.target.value))}>{[0.5, 1, 1.5, 2].map(rate => <option key={rate} value={rate}>{rate}×</option>)}</select></label></div>
          </div><div className="dai-card"><div className="dai-run-status" role="status"><strong>{completed ? "Simulation complete" : count === 0 ? "Ready to simulate" : `${running ? "Processing" : "Paused at"} event ${count} of ${PIPELINE_EVENTS.length}`}</strong><p>{count > 0 ? summary : "Select a configuration and run the pipeline."}</p></div><div className={`dai-flow ${running ? "is-running" : ""}`} aria-hidden /><progress aria-label="Pipeline simulation progress" max={PIPELINE_EVENTS.length} value={count} /><h3>Event timeline</h3><ol className="dai-events" aria-label="Simulated event timeline">{PIPELINE_EVENTS.slice(0, count).map((message, index) => <li key={message}><span>{String(index + 1).padStart(2, "0")}</span><div>{message}<small>Simulated event · no external action</small></div>{index === count - 1 && <CheckCircle2 size={17} aria-hidden />}</li>)}</ol>{count === 0 && <p className="dai-fine">Events will appear here as the pipeline advances.</p>}</div></div>
        </RoomSection>
      </section>
      <RoomSection id="sources" eyebrow="Source library" title="Technical documentation" lede="Implementation starting points—not proof of a prebuilt connector or validation of a customer environment.">
        <div className="dai-source-grid">{ANALYTICS_SOURCES.map(([label, url]) => <a className="dai-card dai-source" key={url} href={url} target="_blank" rel="noopener noreferrer"><BookOpen size={20} aria-hidden /><span>{label}<span className="sr-only"> (opens in a new tab)</span></span><ArrowRight size={16} aria-hidden /></a>)}</div>
        <p className="dai-fine">Validate licensing, API permissions, data availability, latency and supported configurations before customer commitments. These patterns are illustrative. <a href={`${ANALYTICS_PATH}#demo`} onClick={() => selectTab("demo")}>Open the local simulation</a>.</p>
      </RoomSection>
    </div>
  </main>;
}

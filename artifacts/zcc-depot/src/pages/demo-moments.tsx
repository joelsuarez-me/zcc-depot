import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Maximize2, Minus, Pause, Play, Plus, Printer, RotateCcw, SlidersHorizontal, Sparkles, X } from "lucide-react";
import { PageHero } from "@/components/kit";
import "./demo-moments.css";
import "./demo-moments-layout.css";

type Moment = { title: string; detail: string; tag: string };
type Journey = { queue: string; intent: string; tasks: string; destination: string; agent: string; moments: Moment[] };
const starter: Journey = {
  queue: "Customer Care", intent: "Create a purchase order bill", tasks: "Verify the order, create the bill, and confirm next steps", destination: "Billing Support", agent: "Alex Morgan",
  moments: [
    { tag: "01 · ARRIVAL", title: "The customer enters the Customer Care queue", detail: "A customer calls the published service number and enters the configured Customer Care experience." },
    { tag: "02 · GREETING", title: "The AI agent welcomes the caller", detail: "A conversational greeting invites the customer to explain what they need help with." },
    { tag: "03 · CUSTOMER INTENT", title: "The caller asks to create a purchase order bill", detail: "The customer describes the request in their own words, without needing to navigate a rigid menu." },
    { tag: "04 · UNDERSTANDING", title: "The AI agent recognizes the request", detail: "The conversation is interpreted as the intent: Create a purchase order bill." },
    { tag: "05 · AI RESOLUTION", title: "The AI agent completes the configured tasks", detail: "The assistant can guide the configured workflow: Verify the order, create the bill, and confirm next steps." },
    { tag: "06 · ESCALATION", title: "The customer asks to speak with a person", detail: "When the customer wants more help, the conversation can move to a live agent." },
    { tag: "07 · INTELLIGENT ROUTING", title: "The interaction is matched to the right team", detail: "Available context and configured routing determine the next destination: Billing Support." },
    { tag: "08 · CONTEXTUAL HANDOFF", title: "The call and conversation context transfer", detail: "The handoff carries the available interaction context forward so the customer can continue the conversation." },
    { tag: "09 · AGENT EXPERIENCE", title: "Alex Morgan receives the call in Zendesk", detail: "The live agent answers in the Zendesk workspace with the available conversation details at hand." },
  ],
};
const storageKey = "zcc-demo-moments-v1";

export default function DemoMoments() {
  const [journey, setJourney] = useState<Journey>(starter);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [editing, setEditing] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [saved, setSaved] = useState(false);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  useEffect(() => { try { const raw = localStorage.getItem(storageKey); if (raw) setJourney({ ...starter, ...JSON.parse(raw) }); } catch { /* Use the sample journey when saved data is unavailable. */ } }, []);
  useEffect(() => { if (!playing) return; const timer = window.setInterval(() => setStep(current => { if (current >= journey.moments.length - 1) { setPlaying(false); return current; } return current + 1; }), 3600 / speed); return () => window.clearInterval(timer); }, [playing, speed, journey.moments.length]);
  useEffect(() => { if (!zoomOpen) return; const prior = document.body.style.overflow; document.body.style.overflow = "hidden"; const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setZoomOpen(false); }; window.addEventListener("keydown", closeOnEscape); return () => { document.body.style.overflow = prior; window.removeEventListener("keydown", closeOnEscape); }; }, [zoomOpen]);
  const active = journey.moments[step];
  const save = () => { localStorage.setItem(storageKey, JSON.stringify(journey)); setSaved(true); window.setTimeout(() => setSaved(false), 2200); };
  const update = (key: keyof Journey, value: string) => setJourney(old => ({ ...old, [key]: value }));
  const updateMoment = (index: number, key: keyof Moment, value: string) => setJourney(old => ({ ...old, moments: old.moments.map((moment, i) => i === index ? { ...moment, [key]: value } : moment) }));
  const replaceTokens = (value: string) => value.replaceAll("Customer Care", journey.queue).replaceAll("purchase order bill", journey.intent.toLowerCase()).replaceAll("Create a purchase order bill", journey.intent).replaceAll("Verify the order, create the bill, and confirm next steps", journey.tasks).replaceAll("Billing Support", journey.destination).replaceAll("Alex Morgan", journey.agent);
  const progress = useMemo(() => `${Math.round((step / (journey.moments.length - 1)) * 100)}%`, [step, journey.moments.length]);
  return <main className="demo-moments-page">
    <PageHero eyebrow="Demo · Customer journey" title={<>Demo <span className="serif italic text-[#D1F470]">Moments.</span></>} lede="A guided, editable story of how AI can understand a customer, take action, and bring a live agent in with context.">
      <button className="dm-hero-button" onClick={() => window.print()}><Printer size={16}/> Print / Save PDF</button>
      <a className="dm-hero-link" href="/demos">Back to Demo</a>
    </PageHero>

    <section id="journey" className="dm-stage" aria-label="Interactive call journey">
      <div className="dm-stage-backdrop" aria-hidden="true" />
      <div className="dm-stage-top"><span><Sparkles size={15}/> THE CONNECTED CALL JOURNEY</span><button onClick={() => setEditing(v => !v)} aria-expanded={editing} aria-controls="editor"><SlidersHorizontal size={15}/>{editing ? "Close editor" : "Customize journey"}</button></div>
      <div className="dm-stage-intro"><h2>One conversation. <em>Every moment connected.</em></h2><div className="dm-stage-index"><b>{String(step + 1).padStart(2,"0")}</b><span>/ {String(journey.moments.length).padStart(2,"0")}</span></div></div>
      <div className="dm-controls" aria-label="Journey playback controls"><div className="dm-transport"><button aria-label="Previous moment" disabled={step === 0} onClick={() => {setPlaying(false);setStep(s => Math.max(0,s-1));}}><ArrowLeft/><span>Previous</span></button><button className="dm-play" aria-label={playing ? "Pause journey" : "Play journey"} onClick={() => { if (step === journey.moments.length - 1) setStep(0); setPlaying(v => !v); }}>{playing ? <Pause fill="currentColor"/> : <Play fill="currentColor"/>}<span>{playing ? "Pause" : "Play journey"}</span></button><button aria-label="Next moment" disabled={step === journey.moments.length - 1} onClick={() => {setPlaying(false);setStep(s => Math.min(journey.moments.length-1,s+1));}}><span>Next</span><ArrowRight/></button><button aria-label="Restart journey" title="Restart" onClick={() => {setPlaying(false);setStep(0);}}><RotateCcw/></button></div><label className="dm-speed">Speed <select value={speed} onChange={e=>setSpeed(Number(e.target.value))}><option value="0.7">0.7×</option><option value="1">1×</option><option value="1.4">1.4×</option></select></label></div>
      <div className="dm-visual">
        <img src={`${import.meta.env.BASE_URL}brand/zcc-connected-service-journey.webp`} alt="Abstract connected service journey with customer, AI, routing and agent symbols" />
        <div className="dm-visual-shade" />
        <svg className="dm-route" viewBox="0 0 1000 250" role="img" aria-label="Animated path connecting the nine customer journey moments" preserveAspectRatio="none">
          <path className="dm-path-base" d="M20 170 C80 170 60 70 140 70 S205 170 260 170 S330 80 380 80 S455 170 500 170 S580 90 630 90 S700 170 750 170 S830 90 870 90 S940 170 980 170" />
          <path className="dm-path-progress" pathLength="100" style={{ strokeDasharray: "100", strokeDashoffset: 100 - (step / (journey.moments.length - 1)) * 100 }} d="M20 170 C80 170 60 70 140 70 S205 170 260 170 S330 80 380 80 S455 170 500 170 S580 90 630 90 S700 170 750 170 S830 90 870 90 S940 170 980 170" />
        </svg>
        {journey.moments.map((moment, i) => <button key={i} aria-label={`Go to moment ${i+1}: ${replaceTokens(moment.title)}`} aria-current={i === step ? "step" : undefined} className={`dm-node dm-node-${i} ${i <= step ? "is-past" : ""} ${i === step ? "is-active" : ""}`} style={{ left: `${2 + i * 12}%`, top: ["68%","28%","68%","30%","68%","32%","68%","32%","68%"][i] }} onClick={() => { setStep(i); setPlaying(false); }}><span>{String(i+1).padStart(2,"0")}</span></button>)}
        <div className="dm-image-caption"><span>LIVE JOURNEY MAP</span><b>AI-powered service · human when it matters</b></div>
        <button className="dm-zoom-launch" onClick={() => { setZoom(1); setZoomOpen(true); }} aria-label="Open and zoom the journey map"><Maximize2 size={17}/><span>Expand journey</span></button>
      </div>
      <div className="dm-story-card" aria-live={zoomOpen ? "off" : "polite"}><div className="dm-story-copy"><span className="dm-callout-number" aria-hidden="true">{String(step+1).padStart(2,"0")}</span><div><span className="dm-story-tag">{active?.tag}</span><h3>{replaceTokens(active?.title ?? "")}</h3><p>{replaceTokens(active?.detail ?? "")}</p></div></div><div className="dm-story-meta"><span>JOURNEY PROGRESS</span><b>{progress}</b><div className="dm-progress"><i style={{ width: progress }} /></div></div></div>
      <ol className="dm-print-moments">{journey.moments.map((moment,i)=><li key={i}><span>{String(i+1).padStart(2,"0")} · {replaceTokens(moment.tag.replace(/^\d+\s*·\s*/,""))}</span><h3>{replaceTokens(moment.title)}</h3><p>{replaceTokens(moment.detail)}</p></li>)}</ol>
    </section>

    {editing && <section id="editor" className="dm-editor" aria-label="Edit demo journey"><div className="dm-editor-head"><div><span className="dm-kicker">PRESENTER WORKSPACE</span><h2>Make this story yours.</h2><p>Personalize the scenario for the audience. Changes are saved in this browser.</p></div><div className="dm-editor-actions"><button onClick={save} className="dm-save">{saved ? "Saved" : "Save changes"}</button><button onClick={() => {setJourney(starter);setStep(0);localStorage.removeItem(storageKey);}}>Restore sample</button></div></div><div className="dm-fields">{([["queue","Entry queue"],["intent","Customer intent"],["tasks","AI agent tasks"],["destination","Agent destination"],["agent","Example agent name"]] as const).map(([key,label])=><label key={key}>{label}<input value={journey[key]} onChange={e=>update(key,e.target.value)}/></label>)}</div><details className="dm-moment-editor"><summary>Edit the nine moment captions</summary><div className="dm-moment-fields">{journey.moments.map((moment,i)=><fieldset key={i}><legend>Moment {String(i+1).padStart(2,"0")}</legend><label>Label<input value={moment.tag} onChange={e=>updateMoment(i,"tag",e.target.value)}/></label><label>Headline<input value={moment.title} onChange={e=>updateMoment(i,"title",e.target.value)}/></label><label>Description<textarea rows={2} value={moment.detail} onChange={e=>updateMoment(i,"detail",e.target.value)}/></label></fieldset>)}</div><button className="dm-save" onClick={save}>{saved ? "Saved" : "Save captions"}</button></details></section>}
    <footer className="dm-footnote">Illustrative customer journey. Capabilities, routing behavior, and available context depend on product configuration and customer environment.</footer>
    {zoomOpen && <div className="dm-zoom-overlay" role="dialog" aria-modal="true" aria-label="Expanded Demo Moments journey map" onMouseDown={event => { if (event.target === event.currentTarget) setZoomOpen(false); }}>
      <div className="dm-zoom-toolbar">
        <div><span className="dm-kicker">DEMO MOMENTS · EXPANDED VIEW</span><strong>{String(step+1).padStart(2,"0")} / {String(journey.moments.length).padStart(2,"0")} · {replaceTokens(active?.title ?? "")}</strong></div>
        <div className="dm-zoom-actions">
          <button aria-label="Zoom out" onClick={()=>setZoom(v=>Math.max(.8,v-.2))}><Minus/></button><span>{Math.round(zoom*100)}%</span>
          <button aria-label="Zoom in" onClick={()=>setZoom(v=>Math.min(2.4,v+.2))}><Plus/></button><button onClick={()=>setZoom(1)}>Reset</button>
          <button aria-label="Close expanded journey" onClick={()=>setZoomOpen(false)}><X/></button>
        </div>
      </div>
      <div className="dm-zoom-viewport">
        <div className="dm-zoom-canvas" style={{width:`${zoom*100}%`, height:`${zoom*100}%`}}>
          <img src={`${import.meta.env.BASE_URL}brand/zcc-connected-service-journey.webp`} alt="Connected service journey visual"/>
          <div className="dm-zoom-shade"/>
          <svg viewBox="0 0 1000 250" preserveAspectRatio="none" aria-hidden="true">
            <path className="dm-path-base" d="M20 170 C80 170 60 70 140 70 S205 170 260 170 S330 80 380 80 S455 170 500 170 S580 90 630 90 S700 170 750 170 S830 90 870 90 S940 170 980 170"/>
            <path className="dm-path-progress" pathLength="100" style={{strokeDasharray:"100",strokeDashoffset:100-(step/(journey.moments.length-1))*100}} d="M20 170 C80 170 60 70 140 70 S205 170 260 170 S330 80 380 80 S455 170 500 170 S580 90 630 90 S700 170 750 170 S830 90 870 90 S940 170 980 170"/>
          </svg>
          {journey.moments.map((moment,i)=><button key={i} className={`dm-zoom-node ${i<=step?"is-past":""} ${i===step?"is-active":""}`} style={{left:`${2+i*12}%`,top:["68%","28%","68%","30%","68%","32%","68%","32%","68%"][i]}} onClick={()=>{setStep(i);setPlaying(false);}} aria-current={i===step?"step":undefined} aria-label={`Moment ${i+1}: ${replaceTokens(moment.title)}`}><b>{String(i+1).padStart(2,"0")}</b></button>)}
        </div>
      </div>
      <div className="dm-expanded-callout" aria-live="polite">
        <span className="dm-callout-number" aria-hidden="true">{String(step+1).padStart(2,"0")}</span>
        <div><small>{active?.tag}</small><strong>{replaceTokens(active?.title ?? "")}</strong></div>
      </div>
      <div className="dm-zoom-footer"><span>Select any moment · Zoom in for detail</span><div>
        <button disabled={step===0} onClick={()=>{setStep(s=>Math.max(0,s-1));setPlaying(false);}} aria-label="Previous moment"><ArrowLeft/>Previous</button>
        <button className="dm-zoom-play" onClick={()=>{if(step===journey.moments.length-1)setStep(0);setPlaying(v=>!v);}}>{playing?<Pause/>:<Play/>}{playing?"Pause":"Play journey"}</button>
        <button disabled={step===journey.moments.length-1} onClick={()=>{setStep(s=>Math.min(journey.moments.length-1,s+1));setPlaying(false);}} aria-label="Next moment">Next<ArrowRight/></button>
      </div></div>
    </div>}
  </main>;
}

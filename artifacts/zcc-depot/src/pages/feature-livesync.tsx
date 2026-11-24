import { useEffect, useRef, useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, ChevronLeft, ChevronRight, CirclePause, CirclePlay, RotateCcw, Maximize2, Minimize2, MonitorSmartphone, MessageCircle, ShieldCheck, Workflow } from 'lucide-react';
import { PageHero } from '@/components/kit';
import { RoomSection } from '@/components/room-kit';
import { useSimulationVoice } from '@/hooks/use-simulation-voice';
import { SimulationVoiceControls } from '@/components/simulation-voice-controls';
import './feature-livesync.css';

const docs = [
  ['AWS Administrator Guide — Live Sync agent node','https://docs.aws.amazon.com/connect/latest/adminguide/acxd-live-sync.html'],
  ['Amazon Connect Customer — Features','https://aws.amazon.com/products/connect/customer/features/'],
  ['AWS launch announcement — Live Sync and Touchpoint','https://aws.amazon.com/about-aws/whats-new/2026/09/live-sync-touchpoint/'],
  ['AWS Blog — Business user as CX architect','https://aws.amazon.com/blogs/contact-center/business-user-is-the-new-architect-of-customer-experience/'],
] as const;
const stages = [
  { title:'Customer requests a change', speech:'Can you extend my stay until Saturday and find an ocean-view room?', activity:'Customer intent received', detail:'The customer expresses a goal using a conversational interface.' },
  { title:'Read page context', speech:'I can help. Let me review your current reservation.', activity:'Read approved reservation context', detail:'The frontend shares explicitly permitted page state through a context integration.' },
  { title:'Update checkout date', speech:'I found your reservation. I’ll show Saturday as the new checkout date.', activity:'modify_checkout_date → Saturday', detail:'A registered command handler updates the local checkout-date field.' },
  { title:'Select room option', speech:'An ocean-view room is available in this example.', activity:'select_room → Ocean View', detail:'The frontend selects a permitted room option; this is mock availability.' },
  { title:'Review and confirm', speech:'Please review the changes before I finalize anything.', activity:'open_confirmation_modal', detail:'Consequential actions require explicit customer confirmation and backend authorization.' },
  { title:'Complete simulated booking', speech:'Your updated reservation is confirmed in this demo.', activity:'Mock confirmation generated', detail:'This simulation does not modify a real reservation or call a booking API.' },
];
const nodes = [
  ['Customer touchpoint','Voice or chat interface that captures the customer request.'],
  ['Touchpoint SDK','Embedded customer experience and integration surface.'],
  ['Agentic CX Designer','Agent instructions and orchestrated conversation flow.'],
  ['Live Sync node','Coordinates agent-guided frontend interactions.'],
  ['Context API','Provides explicitly shared UI state to the experience.'],
  ['Registered command handlers','Validate and apply allowlisted frontend actions.'],
  ['Customer application','Displays UI changes and confirmation steps.'],
];
const cls = 'ls-card rounded-2xl border border-[#203524]/15 bg-white p-5 shadow-sm';

export default function FeatureLiveSync() {
  const [step,setStep]=useState(0), [playing,setPlaying]=useState(false), [speed,setSpeed]=useState(1), [detail,setDetail]=useState(false), [selected,setSelected]=useState(0), [approved,setApproved]=useState(false), [room,setRoom]=useState('Standard'), [date,setDate]=useState('Friday');
  const [expanded,setExpanded]=useState(false);
  const simulation=useRef<HTMLDivElement>(null);
  const voice=useSimulationVoice({
    text:`${stages[step].title}. ${stages[step].speech} ${stages[step].detail}`,
    segmentKey:step, playing, speed,
    onEnded:()=>{if(step>=4)setPlaying(false);else setStep(current=>current+1);},
    onPause:()=>setPlaying(false),
  });
  const reset=()=>{voice.reset();setStep(0);setPlaying(false);setApproved(false);setRoom('Standard');setDate('Friday');};
  const move=(n:number)=>{voice.pause();setStep(Math.max(0,Math.min(4,n)));setPlaying(false);setApproved(false);};
  useEffect(()=>{
    if(!playing || voice.enabled || step>=4)return;
    const timer=window.setTimeout(()=>setStep(current=>current+1),1800/speed);
    return()=>window.clearTimeout(timer);
  },[playing,step,speed,voice.enabled]);
  useEffect(()=>{if(step>=4 && !voice.enabled)setPlaying(false);},[step,voice.enabled]);
  const shownDate=step>=2?'Saturday':date, shownRoom=step>=3?'Ocean View':room;
  useEffect(()=>{
    const oldTitle=document.title;
    document.title='LiveSync | ZCC Depot';
    const description='Explore an illustrative AWS Live Sync hotel-booking simulation, architecture components, approved UI actions and customer confirmation guardrails.';
    const cleanups:Array<()=>void>=[];
    if(document.head) {
      for(const [attribute,key,value] of [['name','description',description],['property','og:title','LiveSync | ZCC Depot'],['property','og:description',description]]) {
        const existing=document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
        const meta=existing??document.createElement('meta');
        const previous=meta.getAttribute('content');
        meta.setAttribute(attribute,key);meta.setAttribute('content',value);
        if(!existing)document.head.appendChild(meta);
        cleanups.push(()=>{if(!existing)meta.remove();else if(previous===null)meta.removeAttribute('content');else meta.setAttribute('content',previous);});
      }
    }
    return()=>{document.title=oldTitle;cleanups.forEach(cleanup=>cleanup());};
  },[]);
  useEffect(()=>{
    const onFullscreen=()=>{if(!document.fullscreenElement)setExpanded(false);};
    document.addEventListener('fullscreenchange',onFullscreen);
    return()=>document.removeEventListener('fullscreenchange',onFullscreen);
  },[]);
  useEffect(()=>{
    if(!expanded)return;
    const overflow=document.body.style.overflow, previous=document.activeElement;
    document.body.style.overflow='hidden';simulation.current?.focus();
    const onKey=(event:KeyboardEvent)=>{
      if(event.key==='Escape')setExpanded(false);
      if(event.key!=='Tab'||!simulation.current)return;
      const controls=Array.from(simulation.current.querySelectorAll<HTMLElement>('button:not(:disabled),select,a[href]'));
      const first=controls[0],last=controls[controls.length-1];
      if(!first||!last)return;
      if(event.shiftKey&&(document.activeElement===first||document.activeElement===simulation.current)){event.preventDefault();last.focus();}
      else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
    };
    document.addEventListener('keydown',onKey);
    return()=>{document.body.style.overflow=overflow;document.removeEventListener('keydown',onKey);if(previous instanceof HTMLElement&&previous.isConnected)previous.focus();};
  },[expanded]);
  async function toggleFullscreen() {
    if(expanded) {
      if(document.fullscreenElement && document.fullscreenElement===simulation.current && document.exitFullscreen)await document.exitFullscreen().catch(()=>{});
      setExpanded(false);return;
    }
    setExpanded(true);
    try {await simulation.current?.requestFullscreen?.();} catch {/* Expanded view remains available when native fullscreen is blocked. */}
  }
  function play() {
    if(step>=5 || (step===4 && (!voice.enabled || voice.complete))){setStep(0);setApproved(false);}
    setPlaying(value=>!value);
  }
  return <main className="livesync-page" data-testid="feature-livesync">
    <PageHero eyebrow="Features · Amazon Connect Customer" title="LiveSync — conversations that move the experience forward." lede="Explore how an AI-guided conversation can coordinate approved changes in a customer's digital journey. This is an illustrative AWS capability demo, not a confirmed native Zendesk Contact Center integration.">
      <a href="#explore-feature" className="room-chip">Explore Feature <ArrowRight className="h-4 w-4"/></a>
      <a href="#launch-demo" className="room-chip">Launch Demo <CirclePlay className="h-4 w-4"/></a>
    </PageHero>
    <div className="mx-auto max-w-7xl space-y-10 px-5 pb-12 md:px-8">
      <RoomSection id="explore-feature" eyebrow="Explore Feature" title="One conversation. One connected digital journey." lede="Select an architecture component to understand its role. Connections are conceptual; refer to AWS for exact setup and supported APIs.">
        <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
          <div className={cls}><div className="grid gap-3 sm:grid-cols-2">{nodes.map(([name],i)=><button type="button" key={name} onClick={()=>setSelected(i)} aria-pressed={selected===i} className={`rounded-xl border p-4 text-left transition-all hover:-translate-y-0.5 ${selected===i?'border-[#203524] bg-[#D1F470] shadow-lg':'border-[#203524]/15 bg-[#F5F5F2]'}`}><span className="mb-2 block text-xs font-semibold opacity-50">0{i+1} · {i===0?'ENTRY':i===6?'OUTPUT':'FLOW'}</span><span className="font-semibold">{name}</span></button>)}</div></div>
          <div className={`${cls} flex flex-col justify-center`} aria-live="polite"><Workflow className="mb-4 h-9 w-9 text-[#2D4C33]"/><h3 className="text-xl font-bold">{nodes[selected][0]}</h3><p className="mt-3 text-sm leading-relaxed text-[#203524]/75">{nodes[selected][1]}</p><a className="mt-5 inline-flex items-center gap-2 text-sm font-semibold underline" href={docs[0][1]} target="_blank" rel="noopener noreferrer">Read AWS technical documentation <ArrowRight className="h-4 w-4"/><span className="sr-only"> (opens in a new tab)</span></a></div>
        </div>
      </RoomSection>
      <RoomSection id="launch-demo" eyebrow="Launch Demo · interactive simulation" title="Watch the website respond to the conversation" lede="A fictional hotel booking. Step through the AI request, frontend actions, customer approval and simulated confirmation.">
        <div ref={simulation} tabIndex={-1} className={`ls-simulation ${expanded?'is-expanded':''}`} role={expanded?'dialog':undefined} aria-modal={expanded||undefined} aria-label="LiveSync simulation">
        <div className="ls-controls mb-4 flex flex-wrap items-center gap-2 rounded-2xl border border-[#203524]/15 bg-[#F5F5F2] p-3">
          <button className="rounded-lg bg-[#203524] px-4 py-2 text-sm font-semibold text-white" onClick={play} aria-label={playing?'Pause demo':'Play demo'} aria-pressed={playing}>{playing?<CirclePause className="inline h-4 w-4"/>:<CirclePlay className="inline h-4 w-4"/>} {playing?'Pause':step>=4?'Replay':'Play'}</button>
          <button className="rounded-lg border px-3 py-2" onClick={()=>move(step-1)} disabled={step===0} aria-label="Previous step"><ChevronLeft className="h-4 w-4"/></button>
          <button className="rounded-lg border px-3 py-2" onClick={()=>move(step+1)} disabled={step>=4} aria-label="Next step"><ChevronRight className="h-4 w-4"/></button>
          <button className="rounded-lg border px-3 py-2" onClick={reset} aria-label="Restart demo"><RotateCcw className="h-4 w-4"/></button>
          <label className="text-sm">Speed <select aria-label="Playback speed" value={speed} onChange={e=>setSpeed(Number(e.target.value))} className="ml-1 rounded-lg border bg-white p-2">{[0.5,1,1.5,2].map(n=><option key={n} value={n}>{n}×</option>)}</select></label>
          <button className="rounded-lg border px-3 py-2 text-sm" aria-expanded={detail} onClick={()=>setDetail(v=>!v)}>{detail?'Hide':'Show'} technical details</button>
          <button className="ml-auto rounded-lg border px-3 py-2" onClick={toggleFullscreen} aria-label={expanded?'Exit fullscreen':'Fullscreen demo'}>{expanded?<Minimize2 className="h-4 w-4"/>:<Maximize2 className="h-4 w-4"/>}</button>
          <SimulationVoiceControls voice={voice} />
          <span className="w-full text-xs text-[#203524]/65" role="status">Step {step+1} / {stages.length} · {playing?'Playing':step===4?'Awaiting customer confirmation':step===5?'Completed':'Paused'} · Simulated only · No external booking actions</span>
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          <div className={cls}><div className="mb-5 flex items-center gap-2 font-semibold"><MessageCircle className="h-5 w-5"/> Customer conversation</div><div className="rounded-2xl bg-[#F5F5F2] p-4 text-sm">{stages[0].speech}</div>{step>0&&<div className="mt-4 ml-6 rounded-2xl bg-[#D1F470] p-4 text-sm" aria-live="polite">{stages[step].speech}</div>}<div className="mt-6 flex items-center gap-2 text-xs text-[#203524]/60"><span className="h-2 w-2 animate-pulse rounded-full bg-green-600"/> AI-guided conversation · mock messages</div></div>
          <div className={cls}><div className="mb-5 flex items-center gap-2 font-semibold"><MonitorSmartphone className="h-5 w-5"/> Customer website</div><div className="ls-reservation rounded-xl bg-[#203524] p-4 text-white"><div className="text-xs uppercase tracking-widest text-[#D1F470]">Seabreeze Hotel</div><div className="mt-2 text-xl font-semibold">Your reservation</div><div className="mt-1 text-xs opacity-70">Reservation #DEMO-1042</div></div><label className="mt-5 block text-xs font-semibold">Checkout date<select className="mt-2 w-full rounded-lg border p-3 text-sm" value={shownDate} onChange={e=>{reset();setDate(e.target.value);}}><option>Friday</option><option>Saturday</option></select></label><div className="mt-4 text-xs font-semibold">Room type</div><div className="mt-2 grid grid-cols-2 gap-2">{['Standard','Ocean View'].map(r=><button key={r} onClick={()=>{reset();setRoom(r);}} aria-pressed={shownRoom===r} className={`rounded-xl border p-3 text-sm ${shownRoom===r?'border-[#203524] bg-[#D1F470] font-bold':'bg-white'}`}>{r}</button>)}</div>{step>=4&&<div className="mt-4 rounded-xl border border-green-700/20 bg-[#F5F5F2] p-3"><p className="text-sm font-semibold">Review: {shownDate} · {shownRoom}</p>{step===4?<button className="mt-3 rounded-lg bg-[#203524] px-4 py-2 text-sm text-white" onClick={()=>{voice.pause();setApproved(true);setStep(5);setPlaying(voice.enabled);}}>Confirm changes</button>:<p className="mt-2 flex items-center gap-2 text-sm" role="status"><CheckCircle2 className="h-4 w-4 text-green-700"/>{approved?'Customer confirmed (simulation)':'Not confirmed'}</p>}</div>}</div>
          <div className={cls}><div className="mb-5 flex items-center gap-2 font-semibold"><Workflow className="h-5 w-5"/> LiveSync activity</div><div className="space-y-2">{stages.map((s,i)=><button key={s.title} onClick={()=>move(i)} disabled={i===5} aria-current={i===step?'step':undefined} className={`flex w-full items-center gap-3 rounded-xl p-3 text-left text-sm ${i===step?'bg-[#D1F470] font-semibold':i<step?'bg-[#F5F5F2]':'opacity-55'}`}><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-[#203524]/30">{i+1}</span>{s.activity}</button>)}</div>{detail&&<div className="ls-technical mt-4 rounded-xl bg-[#203524] p-4 text-xs leading-relaxed text-white"><strong>{stages[step].title}</strong><p className="mt-2 opacity-80">{stages[step].detail}</p></div>}</div>
        </div>
        </div>
      </RoomSection>
      <RoomSection id="safety" eyebrow="Guardrails" title="Controlled actions, not unrestricted browser control" lede="A production implementation needs approved handlers, input validation, scoped permissions, backend authorization, customer confirmation, and escalation paths."><div className="grid gap-4 md:grid-cols-3">{[['Allowlisted actions','Register only the frontend commands the experience should execute.'],['Human confirmation','Review sensitive or consequential changes before committing.'],['Integration boundary','AWS Live Sync is not automatically a native Zendesk Contact Center capability.']].map(([a,b])=><div className={cls} key={a}><ShieldCheck className="mb-3 h-6 w-6 text-[#2D4C33]"/><h3 className="font-bold">{a}</h3><p className="mt-2 text-sm opacity-70">{b}</p></div>)}</div></RoomSection>
      <RoomSection id="sources" eyebrow="Official references" title="Sources & documentation" lede="AWS sources for architecture, release context, features and business positioning."><div className="grid gap-3 md:grid-cols-2">{docs.map(([label,url])=><a key={url} href={url} target="_blank" rel="noopener noreferrer" className={`${cls} flex items-center gap-3 hover:border-[#203524]`}><BookOpen className="h-5 w-5 shrink-0"/><span className="flex-1 text-sm font-semibold">{label}</span><ArrowRight className="h-4 w-4"/><span className="sr-only"> (opens in a new tab)</span></a>)}</div></RoomSection>
    </div>
  </main>;
}

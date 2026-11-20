import { useEffect, useMemo, useState } from "react";
import { ArrowDownRight, ArrowRight, ArrowUpRight, BarChart3, Bot, Building2, ChevronLeft, ChevronRight, Layers3, MessageCircle, Pause, Play, RotateCcw, Sparkles, Workflow } from "lucide-react";
import { PageHero } from "@/components/kit";
import "./resource-evolution-zendesk.css";

type EraId = "saas" | "suite" | "ai";
type Milestone = { id: string; year: string; era: EraId; kind: string; title: string; detail: string; signal: string; icon: typeof Bot; sources: { label: string; href: string }[] };

const ERA_META: Record<EraId, { label: string; range: string; title: string; summary: string; number: string }> = {
  saas: { label: "SaaS foundation", range: "2007–2017", title: "Make service simple.", summary: "A focused service platform grows into chat, knowledge, and analytics.", number: "01" },
  suite: { label: "Connected suite", range: "2018–2022", title: "Bring the experience together.", summary: "Zendesk connects customer channels, CRM data, and conversations across products.", number: "02" },
  ai: { label: "AI & resolution", range: "2023–today", title: "Move from answer to outcome.", summary: "AI, voice, workforce tools, and governance converge around resolving service needs.", number: "03" },
};

const MILESTONES: Milestone[] = [
  { id: "founded", year: "2007", era: "saas", kind: "Company beginnings", title: "A new idea for customer service", detail: "Zendesk begins in Copenhagen with a simple premise: make customer service software easier for people to use.", signal: "Service software, built for people", icon: Building2, sources: [{ label: "Zendesk company milestones", href: "https://web-assets.zendesk.com/images/p-newsroom-media/Zendesk-Media-Kit.pdf" }] },
  { id: "zopim", year: "2014", era: "saas", kind: "Acquisition", title: "Chat becomes part of the service story", detail: "Zendesk acquires Zopim, adding a real-time web-chat product and expanding how businesses can meet customers online.", signal: "Zopim → Zendesk Chat", icon: MessageCircle, sources: [{ label: "Welcome Zopim", href: "https://www.zendesk.com/blog/product-news/welcome-zopim/" }] },
  { id: "bime", year: "2015", era: "saas", kind: "Acquisition", title: "Analytics enters the platform", detail: "The BIME Analytics acquisition gives Zendesk a foundation for bringing customer-service analytics into its product portfolio.", signal: "BIME → analytics foundation", icon: BarChart3, sources: [{ label: "Zendesk acquires BIME Analytics", href: "https://www.zendesk.com/newsroom/press-releases/zendesk-acquires-company-behind-bime-analytics/" }] },
  { id: "guide", year: "2017", era: "saas", kind: "Product launch", title: "Knowledge helps customers help themselves", detail: "Zendesk Guide brings together a knowledge base and machine-learning-powered self-service, extending service beyond the agent conversation.", signal: "Guide · Knowledge Capture · Answer Bot", icon: Layers3, sources: [{ label: "Zendesk launches Guide", href: "https://www.zendesk.com/newsroom/press-releases/zendesk-launches-guide-next-generation-knowledge-solution-provide-smarter-customer-service/" }] },
  { id: "suite", year: "2018", era: "suite", kind: "Platform launch · acquisition", title: "A connected suite takes shape", detail: "Zendesk launches its omnichannel Suite and Sunshine platform, introduces Sell and Explore, and acquires Base to extend sales force automation.", signal: "Suite · Sunshine · Sell · Explore", icon: Layers3, sources: [{ label: "Zendesk launches the Suite and Sunshine", href: "https://www.zendesk.com/newsroom/press-releases/zendesk-launches-sunshine-open-flexible-crm-platform/" }, { label: "Zendesk launches the omnichannel Suite", href: "https://www.zendesk.com/newsroom/press-releases/zendesk-launches-omnichannel-suite-integrated-customer-experience/" }, { label: "Zendesk acquires Base", href: "https://www.zendesk.com/newsroom/press-releases/zendesk-acquires-company-behind-base-deliver-software-designed-salespeople/" }] },
  { id: "smooch", year: "2019", era: "suite", kind: "Acquisition · product expansion", title: "Messaging connects across conversations", detail: "Zendesk acquires Smooch and introduces Sunshine Conversations, strengthening the platform’s conversational messaging and channel connections.", signal: "Smooch → Sunshine Conversations", icon: MessageCircle, sources: [{ label: "Zendesk acquires Smooch", href: "https://www.zendesk.com/newsroom/press-releases/zendesk-unveils-next-generation-conversational-messaging-experiences/" }, { label: "Sunshine Conversations launches", href: "https://www.zendesk.com/newsroom/press-releases/zendesk-delivers-future-conversational-business-sunshine-conversations/" }] },
  { id: "ai-tymeshift", year: "2023", era: "ai", kind: "AI launch · acquisition", title: "AI and workforce intelligence accelerate", detail: "Zendesk AI is introduced, while the completed Tymeshift acquisition adds workforce-management capabilities to the Zendesk ecosystem.", signal: "Zendesk AI · Tymeshift WFM", icon: Bot, sources: [{ label: "Zendesk AI launches", href: "https://www.zendesk.com/newsroom/articles/zendesk-ai/" }, { label: "Zendesk completes Tymeshift acquisition", href: "https://www.zendesk.com/newsroom/articles/tymeshift-acquisition23/" }] },
  { id: "ai-portfolio", year: "2024", era: "ai", kind: "Product expansion · announced acquisitions", title: "AI agents, Copilot, WFM, and QA join the roadmap", detail: "Zendesk announces a broader AI-era service portfolio spanning autonomous AI agents, Agent Copilot, Workforce Management, and Quality Assurance. It also announces agreements to acquire Klaus for quality management and Ultimate for AI-powered service automation; the announcements mark strategic intent at that time.", signal: "Klaus · Quality Management  /  Ultimate · AI agents", icon: Workflow, sources: [{ label: "AI-era service capabilities", href: "https://www.zendesk.com/newsroom/press-releases/zendesk-unveils-the-industrys-most-complete-service-solution-for-the-ai-era/" }, { label: "Klaus acquisition agreement", href: "https://www.zendesk.com/newsroom/articles/klaus-acquisition24/" }, { label: "Ultimate acquisition announcement", href: "https://www.zendesk.com/newsroom/press-releases/zendesk-to-acquire-ultimate/" }] },
  { id: "resolution-platform", year: "2025", era: "ai", kind: "Platform launch", title: "The Resolution Platform sets a broader direction", detail: "Zendesk frames the platform around AI agents, knowledge, actions and integrations, governance, measurement, and human expertise—bringing the pieces together around resolution.", signal: "Zendesk Resolution Platform", icon: Sparkles, sources: [{ label: "Resolution Platform launch", href: "https://www.zendesk.com/au/newsroom/articles/relate-2025-resolution-platform/" }] },
  { id: "local-measure", year: "2025", era: "ai", kind: "Acquisition completed", title: "Voice and contact center capabilities expand", detail: "Zendesk completes its acquisition of Local Measure. Its Amazon Connect-based contact-center technology becomes part of the Zendesk Contact Center story for complex voice operations.", signal: "Local Measure + Amazon Connect", icon: MessageCircle, sources: [{ label: "Zendesk completes Local Measure acquisition", href: "https://www.zendesk.com/newsroom/press-releases/zendesk-completes-acquisition-of-local-measure/" }] },
  { id: "hyperarc", year: "2025", era: "ai", kind: "Acquisition", title: "Analytics evolves toward AI-powered insight", detail: "Zendesk announces the acquisition of HyperArc, describing a next-generation analytics direction built on its existing reporting foundation.", signal: "HyperArc → GenAI-powered analytics direction", icon: BarChart3, sources: [{ label: "HyperArc acquisition announcement", href: "https://www.zendesk.com/newsroom/articles/hyperarc-acquisition/" }] },
  { id: "unleash", year: "2025", era: "ai", kind: "Acquisition", title: "Enterprise knowledge extends employee service", detail: "Zendesk acquires Unleash, adding enterprise search and permission-aware knowledge capabilities aimed at AI-powered employee service.", signal: "Unleash → employee service knowledge", icon: Layers3, sources: [{ label: "Unleash acquisition announcement", href: "https://www.zendesk.com/newsroom/articles/zendesk-acquires-unleash/" }] },
  { id: "autonomous-service", year: "2026", era: "ai", kind: "Strategic direction · product announcements", title: "The autonomous service workforce emerges", detail: "Zendesk introduces a vision centered on AI agents, Agent Builder, Copilots, and connected customer and employee service. Product availability varies by capability; the announcement describes a mix of generally available, early-access, and upcoming features.", signal: "AI agents + people, working as one service system", icon: Bot, sources: [{ label: "Autonomous Service Workforce announcement and availability notes", href: "https://www.zendesk.com/newsroom/press-releases/relate-2026/" }] },
];

const ERA_ORDER: EraId[] = ["saas", "suite", "ai"];
const Y_POINTS = [232, 220, 207, 192, 174, 158, 142, 127, 111, 96, 78, 62, 43];
function smoothPath(points: [number, number][]) {
  if (!points.length) return "";
  let d = `M ${points[0][0]} ${points[0][1]}`;
  for (let i = 1; i < points.length; i++) {
    const prior = points[i - 1], current = points[i];
    const midX = (prior[0] + current[0]) / 2, midY = (prior[1] + current[1]) / 2;
    d += ` Q ${prior[0]} ${prior[1]} ${midX} ${midY}`;
    if (i === points.length - 1) d += ` T ${current[0]} ${current[1]}`;
  }
  return d;
}

export default function ResourceEvolutionZendesk() {
  const [era, setEra] = useState<EraId | "all">("all");
  const events = useMemo(() => era === "all" ? MILESTONES : MILESTONES.filter(item => item.era === era), [era]);
  const [activeId, setActiveId] = useState(MILESTONES[0].id);
  const [playing, setPlaying] = useState(false);
  const activeIndex = Math.max(0, events.findIndex(event => event.id === activeId));
  const active = events[activeIndex] ?? events[0];
  const points: [number, number][] = events.map((_, i) => [42 + i * (1116 / Math.max(1, events.length - 1)), Y_POINTS[MILESTONES.findIndex(item => item.id === events[i].id)] ?? 40]);
  const path = smoothPath(points);

  useEffect(() => { setActiveId(events[0]?.id ?? MILESTONES[0].id); setPlaying(false); }, [era]);
  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setActiveId(current => {
      const index = events.findIndex(event => event.id === current);
      if (index >= events.length - 1) { setPlaying(false); return current; }
      return events[index + 1].id;
    }), 3200);
    return () => window.clearInterval(timer);
  }, [playing, events]);
  useEffect(() => {
    const onArrow = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLElement && ["INPUT", "TEXTAREA", "SELECT"].includes(event.target.tagName)) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault(); setPlaying(false);
      const next = Math.min(events.length - 1, Math.max(0, activeIndex + (event.key === "ArrowRight" ? 1 : -1)));
      setActiveId(events[next].id);
    };
    window.addEventListener("keydown", onArrow);
    return () => window.removeEventListener("keydown", onArrow);
  }, [events, activeIndex]);
  const changeStep = (delta: number) => { setPlaying(false); const index = Math.min(events.length - 1, Math.max(0, activeIndex + delta)); setActiveId(events[index].id); };
  const reset = () => { setPlaying(false); setActiveId(events[0].id); };

  return <main className="evolution-page">
    <PageHero eyebrow="Resources · Company story" title={<>Evolution of <span className="serif italic text-[#D1F470]">Zendesk.</span></>} lede="From simpler service software to a connected, AI-powered resolution platform. Explore the strategic shifts, product milestones, and acquisitions behind the evolution.">
      <a href="#timeline" className="evo-hero-cta">Explore the timeline <ArrowRight size={16}/></a>
    </PageHero>

    <section id="eras" className="evo-era-section">
      <div className="evo-section-heading"><span className="evo-eyebrow">THREE ERAS · ONE EVOLVING PLATFORM</span><h2>Built in chapters.<br/><em>Designed for what’s next.</em></h2><p>Choose an era to focus the story. Select any milestone below to explore its significance and original announcement.</p></div>
      <div className="evo-era-grid">
        {ERA_ORDER.map((id, index) => { const meta = ERA_META[id]; const count = MILESTONES.filter(item => item.era === id).length; return <button key={id} className={`evo-era-card evo-era-${id} ${era === id ? "is-selected" : ""}`} onClick={() => setEra(era === id ? "all" : id)} aria-pressed={era === id}>
          <span className="evo-era-num">{meta.number} <span>{meta.range}</span></span><span className="evo-era-icon">{index === 0 ? <MessageCircle/> : index === 1 ? <Layers3/> : <Sparkles/>}</span><b>{meta.label}</b><strong>{meta.title}</strong><small>{meta.summary}</small><span className="evo-era-count">{count} milestones <ArrowUpRight size={14}/></span>
        </button>; })}
      </div>
    </section>

    <section id="timeline" className="evo-timeline-section">
      <div className="evo-glow evo-glow-a"/><div className="evo-glow evo-glow-b"/>
      <div className="evo-timeline-head"><div><span className="evo-eyebrow">THE EVOLUTION ARC</span><h2>Follow the <em>inflection points.</em></h2><p>Acquisitions, product launches, and strategic shifts that reshaped the platform.</p></div><div className="evo-current-badge"><i/><span>THE STORY SO FAR</span><b>2007—2026</b></div></div>
      <div className="evo-filter-row"><div className="evo-filters" role="group" aria-label="Filter milestones by era"><button className={era === "all" ? "selected" : ""} onClick={() => setEra("all")}>All milestones</button>{ERA_ORDER.map(id => <button key={id} className={era === id ? "selected" : ""} onClick={() => setEra(era === id ? "all" : id)}>{ERA_META[id].label}</button>)}</div><span className="evo-source-promise">Every milestone links to a source <ArrowDownRight size={14}/></span></div>
      <div className="evo-track-scroll" aria-label="Interactive Zendesk timeline">
        <div className="evo-track-inner">
          <div className="evo-era-ribbons" aria-hidden="true">{ERA_ORDER.filter(id => era === "all" || era === id).map(id => <div className={`evo-ribbon evo-ribbon-${id}`} key={id}><b>{ERA_META[id].range}</b><span>{ERA_META[id].label}</span></div>)}</div>
          <div className="evo-chart">
            <svg className="evo-curve" viewBox="0 0 1200 270" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="evo-line-gradient" x1="0" x2="1"><stop offset="0" stopColor="#78a86e"/><stop offset=".55" stopColor="#c6f05a"/><stop offset="1" stopColor="#c6f05a"/></linearGradient><filter id="evo-line-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><path className="evo-curve-ghost" d={path}/><path className="evo-curve-line" d={path}/><path className="evo-curve-progress" pathLength="100" style={{strokeDasharray:"100",strokeDashoffset:`${100-(activeIndex/Math.max(1,events.length-1))*100}%`}} d={path}/></svg>
            {events.map((event, i) => { const point = points[i]; const Icon = event.icon; const position = Math.round(point[0] / 1200 * 100); const top = Math.round(point[1] / 270 * 100); return <button key={event.id} className={`evo-node ${i <= activeIndex ? "is-past" : ""} ${active?.id === event.id ? "is-active" : ""} ${i % 2 ? "evo-node-up" : "evo-node-down"}`} style={{left:`${position}%`,top:`${top}%`}} onClick={() => { setPlaying(false); setActiveId(event.id); }} aria-label={`${event.year}: ${event.title}`} aria-pressed={active?.id === event.id}><span className="evo-node-year">{event.year}</span><i><Icon size={17}/></i><span className="evo-node-dot"/></button>; })}
          </div>
          <div className="evo-track-end-labels"><span>THE FIRST CHAPTER</span><span>THE NEXT CHAPTER IS UNFOLDING <i/></span></div>
        </div>
      </div>

      <article className="evo-milestone-card" aria-live="polite" key={active?.id}>
        <div className="evo-card-orbit"><div className="evo-orbit-ring evo-orbit-ring-one"/><div className="evo-orbit-ring evo-orbit-ring-two"/><span>{active?.year}</span></div>
        <div className="evo-milestone-copy"><div className="evo-milestone-meta"><span>{active?.kind}</span><i/> <span>{ERA_META[active?.era ?? "saas"].label}</span></div><h3>{active?.title}</h3><p>{active?.detail}</p><div className="evo-signal"><Sparkles size={15}/><b>{active?.signal}</b></div><div className="evo-source-links">{active?.sources.map(source => <a key={source.href} href={source.href} target="_blank" rel="noreferrer">{source.label}<ArrowUpRight size={14}/></a>)}</div></div>
        <div className="evo-card-index"><span>MILESTONE</span><b>{String(activeIndex+1).padStart(2,"0")}<small> / {String(events.length).padStart(2,"0")}</small></b><div className="evo-card-progress"><i style={{width:`${((activeIndex+1)/events.length)*100}%`}}/></div></div>
      </article>
      <div className="evo-playbar"><div className="evo-play-controls"><button aria-label="Previous milestone" onClick={()=>changeStep(-1)}><ChevronLeft/></button><button className="evo-play-main" onClick={()=>{if(activeIndex===events.length-1)reset();setPlaying(v=>!v);}} aria-label={playing?"Pause timeline":"Play timeline"}>{playing?<Pause fill="currentColor"/>:<Play fill="currentColor"/>}<span>{playing?"Pause":"Play story"}</span></button><button aria-label="Next milestone" onClick={()=>changeStep(1)}><ChevronRight/></button><button aria-label="Restart timeline" onClick={reset}><RotateCcw/></button></div><div className="evo-play-hint"><span className={playing?"evo-playing-dot":""}/>{playing?"Timeline playing":"Select a glow point or step through the story"}</div><span className="evo-key-hint">← / → <small>CHANGE MILESTONE</small></span></div>
    </section>

    <section id="sources" className="evo-source-note"><span className="evo-eyebrow">HOW TO READ THIS STORY</span><p>This is a curated view of publicly announced Zendesk milestones, organized into broad eras for presentation. Acquisition announcements, completed transactions, product launches, and strategic directions are labeled separately. Product names and availability can change; open the linked source for its original context and date.</p><a href="https://www.zendesk.com/newsroom/press-releases/" target="_blank" rel="noreferrer">Browse Zendesk newsroom <ArrowUpRight size={15}/></a></section>
  </main>;
}

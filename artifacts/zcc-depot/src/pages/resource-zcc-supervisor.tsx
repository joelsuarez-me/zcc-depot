import { useEffect } from "react";
import { Activity, ArrowDown, ArrowUpRight, AudioLines, BellRing, BookOpenCheck, CalendarClock, Check, ChevronRight, ClipboardCheck, Clock3, Headphones, Network, PanelTop, Radio, Route, ShieldCheck, Sparkles, Users, Workflow } from "lucide-react";
import { Ext, PageHero, Section, SectionHead } from "@/components/kit";
import { SupervisorFeatureMockups } from "@/components/supervisor/feature-mockups";

const TITLE = "ZCC Supervisor | Zendesk Contact Center";
const DESCRIPTION = "An executive guide to the Zendesk Contact Center and Amazon Connect supervisor toolkit: operating controls, queue and agent visibility, live coaching, Contact Lens intelligence, alerts and governance.";

const SOURCES = [
  { title: "Zendesk: Native call monitoring in Contact Center", url: "https://support.zendesk.com/hc/en-us/articles/10945509706778-Announcing-native-call-monitoring-in-Contact-Center", note: "Zendesk workflow for listening to and joining calls." },
  { title: "AWS: Real-time metrics reports", url: "https://docs.aws.amazon.com/connect/latest/adminguide/real-time-metrics-reports.html", note: "Live queue and agent operational views." },
  { title: "AWS: Queues, routing profiles and flows", url: "https://docs.aws.amazon.com/connect/latest/adminguide/connect-queues.html", note: "How queue configuration, channels, routing priorities and agents fit together." },
  { title: "AWS: Hours of operation and time zones", url: "https://docs.aws.amazon.com/connect/latest/adminguide/set-hours-operation.html", note: "Define operating hours and let flows branch for open or closed periods." },
  { title: "AWS: Monitor live and recorded conversations", url: "https://docs.aws.amazon.com/connect/latest/adminguide/monitoring-amazon-connect.html", note: "Live monitoring, recordings and conversation review." },
  { title: "AWS: Conversational analytics rules", url: "https://docs.aws.amazon.com/connect/latest/adminguide/build-rules-for-contact-lens.html", note: "Contact Lens conditions and rule actions." },
  { title: "AWS: In-app notifications from rules", url: "https://docs.aws.amazon.com/connect/latest/adminguide/contact-lens-rules-in-app-notification.html", note: "Route a rule-triggered notification to agents or supervisors." },
  { title: "AWS: Forecasting and agent scheduling", url: "https://docs.aws.amazon.com/connect/latest/adminguide/forecasting-capacity-planning-scheduling.html", note: "Forecasting, schedules, capacity planning and adherence." },
  { title: "AWS: Routing profiles", url: "https://docs.aws.amazon.com/connect/latest/adminguide/routing-profiles.html", note: "Queues, channels, priorities and agent routing configuration." },
  { title: "AWS: Agent proficiency routing", url: "https://docs.aws.amazon.com/connect/latest/adminguide/proficiency-routing.html", note: "Proficiency attributes and routing behavior." },
];

const capabilities = [
  { icon: Workflow, label: "01 · Shape the operation", title: "Design the service day", text: "Keep the customer path and operating model aligned: contact flows, business hours, holidays, queue definitions, routing profiles, team structure and agent proficiencies.", tags: ["Contact flows", "Hours & holidays", "Queues", "Teams & profiles", "Proficiencies"] },
  { icon: Activity, label: "02 · Run the floor", title: "See pressure while it builds", text: "Read live queue and agent conditions together. Watch contacts waiting, oldest wait, service level, agent availability, channel load and state transitions, then focus attention where customer impact is rising.", tags: ["Queue health", "Agent state", "Service level", "Channel load", "Live metrics"] },
  { icon: Headphones, label: "03 · Coach in the moment", title: "Support the conversation", text: "Listen to a live voice interaction, review live chat where enabled, or join a call when intervention is warranted. After the interaction, use recordings, transcripts and screen recordings where configured to coach with context.", tags: ["Listen", "Barge", "Recordings", "Transcripts", "Screen review"] },
  { icon: Sparkles, label: "04 · Turn signals into action", title: "Move from insight to follow-through", text: "Use Contact Lens conversational analytics to identify sentiment shifts, keywords, interruptions, silence, compliance language and emerging themes. Rules can categorize contacts and route alerts, notifications, tasks or events to the right people and systems.", tags: ["Sentiment", "Categories", "Rules", "Alerts", "Tasks & events"] },
];

function SupervisorIllustration() {
  return <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-[#172A1E] p-5 text-[#F5F5F2] shadow-2xl md:p-7" aria-label="Illustration of the supervisor operating model">
    <div className="absolute inset-0 opacity-30" style={{ backgroundImage: "radial-gradient(circle at 75% 16%, #D1F470 0, transparent 26%), linear-gradient(135deg, transparent 40%, rgba(255,255,255,.05) 40.2%, transparent 40.6%)" }} aria-hidden />
    <div className="relative flex items-center justify-between gap-4"><div><div className="eyebrow text-[#D1F470]">The supervisor vantage point</div><p className="mt-2 max-w-sm text-sm leading-relaxed text-white/65">One operating rhythm, connected across customer intent, routing, people and outcomes.</p></div><div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#D1F470] text-[#203524]"><Radio className="h-6 w-6" /></div></div>
    <div className="relative mt-8 grid gap-3 sm:grid-cols-3">
      {[{ n: "01", title: "Customer signal", sub: "Intent · sentiment · urgency", icon: AudioLines }, { n: "02", title: "Service orchestration", sub: "Flows · hours · queues", icon: Route }, { n: "03", title: "Human response", sub: "Teams · skills · coaching", icon: Users }].map(({ n, title, sub, icon: Icon }, i) => <div key={n} className="relative rounded-2xl border border-white/10 bg-white/[.055] p-4 backdrop-blur-sm">
        <div className="flex items-center justify-between"><span className="mono text-xs text-[#D1F470]/70">{n}</span><Icon className="h-4 w-4 text-[#D1F470]" /></div><p className="mt-8 font-semibold">{title}</p><p className="mt-1 text-xs text-white/50">{sub}</p>{i < 2 && <ChevronRight className="absolute -right-[1.05rem] top-1/2 z-10 hidden h-5 w-5 -translate-y-1/2 text-[#D1F470] sm:block" aria-hidden />}
      </div>)}
    </div>
    <div className="relative mt-3 flex flex-wrap items-center gap-2 rounded-2xl border border-[#D1F470]/20 bg-[#D1F470]/[.08] px-4 py-3 text-xs text-white/70"><BellRing className="h-4 w-4 text-[#D1F470]" /><span>Rules and operational signals</span><span className="text-[#D1F470]">→</span><span>Supervisor attention</span><span className="text-[#D1F470]">→</span><span>Coaching, recovery, learning</span></div>
  </div>;
}

function CapabilityCard({ item }: { item: typeof capabilities[number] }) {
  const Icon = item.icon;
  return <article className="group rounded-[1.75rem] border border-[#203524]/10 bg-[#FBFBF8] p-6 transition duration-300 hover:-translate-y-1 hover:border-[#203524]/30 hover:shadow-[0_22px_55px_-30px_rgba(32,53,36,.5)] md:p-7">
    <div className="flex items-start justify-between gap-4"><div><div className="eyebrow text-[#203524]/55">{item.label}</div><h3 className="mt-3 text-2xl font-semibold tracking-tight text-[#11110D]">{item.title}</h3></div><span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#EAF2DB] text-[#203524]"><Icon className="h-5 w-5" /></span></div>
    <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#11110D]/65">{item.text}</p>
    <div className="mt-6 flex flex-wrap gap-2">{item.tags.map(tag => <span key={tag} className="rounded-full border border-[#203524]/10 bg-white px-3 py-1.5 text-xs text-[#203524]/75">{tag}</span>)}</div>
  </article>;
}

export default function ResourceZccSupervisor() {
  useEffect(() => {
    const previous = document.title;
    document.title = TITLE;
    const restore = [
      ["name", "description", DESCRIPTION],
      ["property", "og:title", TITLE],
      ["property", "og:description", DESCRIPTION],
    ].map(([attribute, key, content]) => {
      const existing = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
      const previousContent = existing?.getAttribute("content") ?? null;
      const meta = existing ?? document.createElement("meta");
      meta.setAttribute(attribute, key);
      meta.content = content;
      if (!existing) document.head.appendChild(meta);
      return () => {
        if (!existing) meta.remove();
        else if (previousContent === null) meta.removeAttribute("content");
        else meta.content = previousContent;
      };
    });
    return () => { document.title = previous; restore.forEach(undo => undo()); };
  }, []);

  return <>
    <PageHero eyebrow="Resources · Supervisor operating model" title={<>Lead the moment.<br /><span className="serif italic text-[#D1F470]">Shape every outcome.</span></>} lede="A clear view of the supervisor toolkit across Zendesk Contact Center and Amazon Connect—from day-to-day service configuration to live coaching and intelligence-led action.">
      <a href="#operating-model" className="room-chip">Explore the operating model<ArrowDown className="h-3.5 w-3.5" aria-hidden /></a>
      <a href="#sources" className="room-chip">Review official references<ArrowUpRight className="h-3.5 w-3.5" aria-hidden /></a>
    </PageHero>

    <Section id="overview" tone="ink" className="relative overflow-hidden">
      <p className="mb-6 rounded-2xl border border-[#D1F470]/20 bg-[#D1F470]/[.07] p-4 text-sm leading-relaxed text-white/75">This guide distinguishes Zendesk workflows from Amazon Connect capabilities. AWS features described here are not automatically included in Zendesk Contact Center; confirm entitlements, configuration, permissions and integration support for your environment.</p>
      <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-5"><div className="eyebrow text-[#D1F470]">Supervisor command, clearly framed</div><h2 className="mt-4 max-w-xl text-4xl font-semibold leading-[1.02] tracking-tight md:text-6xl">Four disciplines.<br /><span className="serif italic text-[#D1F470]">One better day.</span></h2><p className="mt-5 max-w-lg text-base leading-relaxed text-white/65">The supervisor role connects service design with the reality of the floor. The strongest operating model gives leaders the right signal, at the right moment, with an appropriate next action.</p><div className="mt-7 grid grid-cols-2 gap-3">{[{ icon: CalendarClock, title: "Prepare", sub: "Configure the conditions" }, { icon: PanelTop, title: "Observe", sub: "Read the live operation" }, { icon: AudioLines, title: "Intervene", sub: "Coach with context" }, { icon: ClipboardCheck, title: "Improve", sub: "Turn evidence into learning" }].map(({ icon: Icon, title, sub }) => <div key={title} className="rounded-2xl border border-white/10 bg-white/[.045] p-4"><Icon className="h-4 w-4 text-[#D1F470]" /><p className="mt-4 text-sm font-semibold">{title}</p><p className="mt-1 text-xs text-white/50">{sub}</p></div>)}</div></div>
        <div className="lg:col-span-7"><SupervisorIllustration /></div>
      </div>
    </Section>

    <Section id="feature-previews" tone="white">
      <SupervisorFeatureMockups />
    </Section>

    <Section id="operating-model" tone="white">
      <SectionHead eyebrow="The supervisor toolkit" title="Manage the day. Coach the moment. Improve the system." lede="Four complementary layers make supervisor work actionable: configure the operation, see live conditions, support active interactions and learn from conversation intelligence." />
      <div className="grid gap-4 md:grid-cols-2">{capabilities.map(item => <CapabilityCard key={item.label} item={item} />)}</div>
    </Section>

    <Section id="day-to-day" tone="paper">
      <SectionHead eyebrow="Day-to-day management" title="Set the conditions for a smooth shift" lede="The operating foundation spans the customer journey and the people who deliver it. Keep these controls in view as service volumes, schedules and business priorities change." />
      <div className="grid gap-4 lg:grid-cols-3">
        {[{ icon: Workflow, name: "Customer path", lead: "Flows · hours · exceptions", body: "Maintain entry points, IVR and contact flows, business hours, holiday schedules, queue selection, callback options, overflow and after-hours handling." }, { icon: Network, name: "Routing model", lead: "Queues · teams · proficiencies", body: "Align queues and routing profiles to service lines. Use agent hierarchy and proficiency attributes where configured to match work with the right expertise and priority." }, { icon: Users, name: "People & readiness", lead: "Agents · schedules · adherence", body: "Review agent availability and state, team coverage, schedule adherence and channel readiness. Workforce management capabilities can connect forecasts, schedules and operational execution." }].map(({ icon: Icon, name, lead, body }) => <article key={name} className="relative overflow-hidden rounded-[1.75rem] bg-[#203524] p-6 text-[#F5F5F2] md:p-7"><div className="absolute -right-7 -top-7 h-28 w-28 rounded-full border border-[#D1F470]/15" aria-hidden /><Icon className="h-5 w-5 text-[#D1F470]" /><div className="eyebrow mt-6 text-[#D1F470]/70">{lead}</div><h3 className="mt-2 text-2xl font-semibold">{name}</h3><p className="mt-3 text-sm leading-relaxed text-white/65">{body}</p></article>)}
      </div>
      <div className="mt-5 flex flex-col gap-4 rounded-3xl border border-[#203524]/10 bg-white p-6 md:flex-row md:items-center md:p-7"><div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#EAF2DB] text-[#203524]"><Clock3 className="h-5 w-5" /></div><p className="max-w-4xl text-sm leading-relaxed text-[#11110D]/70"><strong className="text-[#11110D]">A useful supervisor rhythm:</strong> check staffing and schedule exceptions before demand peaks; scan service-level risk and queue age during the shift; review escalations, recordings and unresolved work at handoff; bring recurring patterns into coaching and planning.</p></div>
    </Section>

    <Section id="live-coaching" tone="white">
      <SectionHead eyebrow="Live support & quality" title="Stay close to the customer experience" lede="Supervisor visibility spans the live interaction and its follow-up record. Product availability depends on the enabled capabilities, permissions, channel and account configuration." />
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7"><div className="relative h-full overflow-hidden rounded-[2rem] bg-[#EAF2DB] p-6 md:p-8"><div className="absolute right-4 top-3 h-48 w-48 rounded-full border border-[#203524]/10 md:right-10 md:top-8" aria-hidden /><div className="absolute right-12 top-11 h-32 w-32 rounded-full border border-[#203524]/10 md:right-16 md:top-14" aria-hidden /><div className="relative"><div className="eyebrow text-[#203524]/60">A considered intervention ladder</div><h3 className="mt-3 max-w-lg text-3xl font-semibold leading-tight tracking-tight text-[#11110D]">Notice → understand → support → learn</h3><div className="mt-8 space-y-3">{[{ label: "Listen", text: "Monitor a live voice contact silently to understand the interaction." }, { label: "Join", text: "Barge when active participation or immediate support is appropriate." }, { label: "Review", text: "Use configured recordings, transcripts and screen recordings to revisit context." }, { label: "Coach", text: "Connect the interaction to evaluations, coaching conversations and follow-up." }].map((row, i) => <div key={row.label} className="flex items-start gap-4 rounded-2xl border border-[#203524]/10 bg-white/75 p-4"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#203524] text-xs font-semibold text-[#D1F470]">0{i + 1}</span><div><p className="font-semibold text-[#203524]">{row.label}</p><p className="mt-1 text-sm leading-relaxed text-[#11110D]/60">{row.text}</p></div><Check className="ml-auto mt-1 h-4 w-4 shrink-0 text-[#527533]" /></div>)}</div></div></div></div>
        <aside className="flex flex-col gap-4 lg:col-span-5"><div className="rounded-[1.75rem] border border-[#203524]/10 bg-[#FBFBF8] p-6"><div className="eyebrow text-[#203524]/55">Where Zendesk adds context</div><h3 className="mt-3 text-2xl font-semibold">The customer record stays in view</h3><p className="mt-3 text-sm leading-relaxed text-[#11110D]/65">Zendesk Contact Center brings native call monitoring and barge into the Zendesk workflow. Supervisors can move from the Amazon Connect agent view into the related Zendesk ticket while monitoring the conversation.</p><Ext href={SOURCES[0].url} className="mt-5 text-sm font-semibold text-[#203524]">Read Zendesk’s feature note</Ext></div><div className="rounded-[1.75rem] border border-[#203524]/10 bg-[#11110D] p-6 text-[#F5F5F2]"><ShieldCheck className="h-5 w-5 text-[#D1F470]" /><h3 className="mt-4 text-xl font-semibold">Govern access by intent</h3><p className="mt-2 text-sm leading-relaxed text-white/60">Grant monitoring, barge, recording and analytics access through explicit roles and least-privilege permissions. Align use with customer notice, consent, retention and quality policies.</p></div></aside>
      </div>
    </Section>

    <Section id="intelligence" tone="forest">
      <SectionHead dark eyebrow="Contact Lens intelligence" title="Turn conversation signals into a response system" lede="Contact Lens can surface context during and after interactions. Rules turn selected signals into categories, notifications, tasks or events—so leaders can focus, respond and learn at scale." />
      <div className="grid gap-3 md:grid-cols-4">{[{ icon: AudioLines, title: "Hear the signal", copy: "Sentiment trend, key phrases, issue detection, silence and interruptions." }, { icon: BellRing, title: "Set the rule", copy: "Combine conditions such as queue, agent, phrase, sentiment or interaction attributes." }, { icon: Users, title: "Reach the owner", copy: "Push an in-app notification to an agent or supervisor, create a task, or emit an event for a downstream workflow." }, { icon: BookOpenCheck, title: "Close the loop", copy: "Review the contact, coach the behavior, and improve process or knowledge." }].map(({ icon: Icon, title, copy }, i) => <article key={title} className="relative rounded-3xl border border-white/10 bg-white/[.055] p-5"><div className="flex items-center justify-between"><span className="mono text-xs text-[#D1F470]/60">0{i + 1}</span><Icon className="h-5 w-5 text-[#D1F470]" /></div><h3 className="mt-7 text-lg font-semibold">{title}</h3><p className="mt-2 text-sm leading-relaxed text-white/55">{copy}</p>{i < 3 && <ChevronRight className="absolute -right-3 top-1/2 z-10 hidden h-5 w-5 -translate-y-1/2 text-[#D1F470] md:block" aria-hidden />}</article>)}</div>
      <div className="mt-5 rounded-3xl border border-[#D1F470]/20 bg-[#D1F470]/[.07] p-5 md:p-6"><p className="text-sm leading-relaxed text-white/75"><strong className="text-[#D1F470]">The signal set extends beyond sentiment.</strong> Useful rule conditions may include phrases, issue categories, hold and response time, agent or queue, contact attributes, interruptions, non-talk time and disconnect reason. Actions and eligible conditions depend on the rule type and enabled Contact Lens configuration.</p></div>
    </Section>

    <Section id="governance" tone="paper">
      <SectionHead eyebrow="Beyond the daily queue" title="Capabilities leaders often overlook" lede="The supervisor toolkit is also a quality, workforce and change-management system. These adjacent capabilities help move from short-term recovery to durable operating improvements." />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{[{ title: "Quality & coaching", text: "Evaluation forms, calibration, coaching workflows and trend-based learning." }, { title: "Workforce management", text: "Forecasting, schedules, adherence and coverage planning where licensed and enabled." }, { title: "Historical insight", text: "Trend analysis for volume, service level, handle time, transfer, repeat contact and quality outcomes." }, { title: "Change governance", text: "Role-based permissions, auditability, recording controls and disciplined updates to flows and routing." }].map((x, i) => <div key={x.title} className="rounded-3xl border border-[#203524]/10 bg-white p-5"><div className="mono text-xs text-[#203524]/45">ADDITIONAL LENS · 0{i + 1}</div><h3 className="mt-5 text-lg font-semibold text-[#203524]">{x.title}</h3><p className="mt-2 text-sm leading-relaxed text-[#11110D]/60">{x.text}</p></div>)}</div>
      <div className="mt-6 grid gap-5 rounded-[2rem] bg-[#D1F470] p-6 md:grid-cols-12 md:items-center md:p-8"><div className="md:col-span-8"><div className="eyebrow text-[#203524]/60">The executive takeaway</div><p className="mt-3 max-w-3xl text-2xl font-semibold leading-snug tracking-tight text-[#11110D] md:text-3xl">A supervisor console is most valuable when it connects configuration, live conditions, interaction quality and a clear path to act.</p></div><div className="md:col-span-4 md:justify-self-end"><a href="#sources" className="inline-flex items-center gap-2 rounded-full bg-[#203524] px-5 py-3 text-sm font-semibold text-[#D1F470]">Explore the source notes<ArrowUpRight className="h-4 w-4" /></a></div></div>
    </Section>

    <Section id="sources" tone="white">
      <SectionHead eyebrow="Official references" title="Grounded in product documentation" lede="Use these sources to validate current availability, configuration and permissions for a specific Zendesk and Amazon Connect environment." />
      <div className="grid gap-3 md:grid-cols-2">{SOURCES.map((source, i) => <Ext key={source.url} href={source.url} className="rounded-2xl border border-[#203524]/10 bg-[#FBFBF8] p-5 transition hover:border-[#203524]/30 hover:bg-[#EAF2DB]/45"><span className="mono text-[10px] text-[#203524]/45">REFERENCE 0{i + 1}</span><span className="mt-2 block font-semibold text-[#203524]">{source.title}</span><span className="mt-1 block text-sm leading-relaxed text-[#11110D]/55">{source.note}</span></Ext>)}</div>
      <p className="mt-6 max-w-4xl text-xs leading-relaxed text-[#11110D]/50">Availability and workflow can vary by product release, account entitlement, channel, enabled Amazon Connect capabilities, Zendesk configuration and security profile. This page is an executive capability map; it does not represent a live connection to customer systems.</p>
    </Section>
  </>;
}

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Activity, ArrowDownRight, ArrowUpRight, BarChart3, ChevronDown, Clock3, Headset, PhoneCall, Search, Users } from "lucide-react";
import { Note, PageHero, Section, SectionHead } from "@/components/kit";

type DashboardView = "Overview" | "Agents" | "Live calls" | "Queues";
type Presence = "Available" | "On call" | "Wrap-up";

const NAV: { label: DashboardView; icon: typeof Activity }[] = [
  { label: "Overview", icon: BarChart3 },
  { label: "Agents", icon: Users },
  { label: "Live calls", icon: PhoneCall },
  { label: "Queues", icon: Headset },
];

const AGENTS: { name: string; initials: string; team: string; presence: Presence; contacts: number; duration: string }[] = [
  { name: "Maya Chen", initials: "MC", team: "Customer care", presence: "Available", contacts: 8, duration: "—" },
  { name: "Jordan Lee", initials: "JL", team: "Customer care", presence: "On call", contacts: 11, duration: "08:42" },
  { name: "Sam Rivera", initials: "SR", team: "Billing", presence: "Wrap-up", contacts: 7, duration: "02:16" },
  { name: "Avery Brooks", initials: "AB", team: "Technical support", presence: "On call", contacts: 10, duration: "04:35" },
];

const CALLS = [
  { id: "C-10482", customer: "Taylor Morgan", agent: "Jordan Lee", queue: "Customer care", time: "08:42", state: "Connected", tone: "green" },
  { id: "C-10481", customer: "Casey Parker", agent: "Avery Brooks", queue: "Technical support", time: "04:35", state: "Connected", tone: "green" },
  { id: "C-10480", customer: "Jamie Quinn", agent: "—", queue: "Billing", time: "01:18", state: "Waiting", tone: "amber" },
  { id: "C-10479", customer: "Riley James", agent: "—", queue: "Customer care", time: "00:46", state: "Waiting", tone: "amber" },
];

const QUEUES = [
  { name: "Customer care", agents: "12 / 14", contacts: 18, wait: "00:38", service: 94, tint: "#C8F36B" },
  { name: "Technical support", agents: "8 / 10", contacts: 11, wait: "01:12", service: 89, tint: "#69D1DF" },
  { name: "Billing", agents: "6 / 8", contacts: 7, wait: "00:54", service: 92, tint: "#B8A2F7" },
  { name: "Returns", agents: "4 / 6", contacts: 5, wait: "00:27", service: 97, tint: "#E8B75D" },
];

const presenceClass: Record<Presence, string> = {
  Available: "bg-[#E8F6D5] text-[#355B3A]",
  "On call": "bg-[#E1F3F5] text-[#24616B]",
  "Wrap-up": "bg-[#F3ECFF] text-[#644D9B]",
};

export default function ResourceRealtimeDashboards() {
  const [view, setView] = useState<DashboardView>("Overview");
  const [query, setQuery] = useState("");
  const [showWaitingOnly, setShowWaitingOnly] = useState(false);

  useEffect(() => {
    const previous = document.title;
    document.title = "Real-time Dashboards (Coming Soon) | ZCC Depot";
    return () => { document.title = previous; };
  }, []);

  const matchingAgents = useMemo(() => AGENTS.filter(agent =>
    `${agent.name} ${agent.team} ${agent.presence}`.toLowerCase().includes(query.trim().toLowerCase())), [query]);
  const matchingCalls = useMemo(() => CALLS.filter(call =>
    (!showWaitingOnly || call.state === "Waiting") &&
    `${call.customer} ${call.agent} ${call.queue} ${call.id}`.toLowerCase().includes(query.trim().toLowerCase())), [query, showWaitingOnly]);

  return <>
    <PageHero eyebrow="Resources · Coming soon" title={<>Real-time <span className="serif italic text-[#D1F470]">Dashboards</span></>}
      lede="A clearer view of agent activity, live calls, and queue health—designed to help teams spot pressure and decide where to focus.">
      <a href="#preview" className="rounded-full bg-[#D1F470] px-5 py-3 text-sm font-semibold text-[#11110D]">Explore the preview<ArrowDownRight className="ml-2 inline h-4 w-4" aria-hidden /></a>
      <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white/85"><span className="h-2 w-2 rounded-full bg-[#D1F470]" />Coming soon</span>
    </PageHero>

    <Section tone="ink" id="preview">
      <SectionHead dark permalinkId="preview" eyebrow="Interactive concept preview" title={<>The shift at a glance.<br /><span className="text-[#D1F470]">The next action in focus.</span></>}
        lede="Move between the dashboard views to explore a refined concept based on the Realtime dashboard board. The figures and people shown are sample data." />
      <DashboardPreview view={view} setView={setView} query={query} setQuery={setQuery}
        showWaitingOnly={showWaitingOnly} setShowWaitingOnly={setShowWaitingOnly}
        agents={matchingAgents} calls={matchingCalls} />
      <p className="mt-3 text-xs leading-relaxed text-white/55">Concept mockup · Sample data only · Not connected to Zendesk, Amazon Connect, or a live contact center.</p>
    </Section>

    <Section tone="white" id="dashboard-views">
      <SectionHead permalinkId="dashboard-views" eyebrow="Designed around three operational questions" title="See where attention is needed" lede="The board’s top-level health snapshot expands into focused views for people, conversations, and queues." />
      <div className="grid gap-4 md:grid-cols-3">
        <ViewCard icon={<Users className="h-5 w-5" />} number="01" title="Agents" tint="bg-[#E8F6D5] text-[#355B3A]" description="Review availability, current activity, and team coverage in one roster." />
        <ViewCard icon={<PhoneCall className="h-5 w-5" />} number="02" title="Live calls" tint="bg-[#E1F3F5] text-[#24616B]" description="Scan waiting and connected calls, their assigned teams, and elapsed time." />
        <ViewCard icon={<Headset className="h-5 w-5" />} number="03" title="Queues" tint="bg-[#F3ECFF] text-[#644D9B]" description="Compare demand, wait time, staffing, and service indicators across queues." />
      </div>
      <Note>This is a design preview of a future dashboard experience. Availability, metrics, refresh behavior, and product scope have not been announced.</Note>
    </Section>
  </>;
}

function DashboardPreview({ view, setView, query, setQuery, showWaitingOnly, setShowWaitingOnly, agents, calls }: {
  view: DashboardView;
  setView: (view: DashboardView) => void;
  query: string;
  setQuery: (query: string) => void;
  showWaitingOnly: boolean;
  setShowWaitingOnly: (value: boolean) => void;
  agents: typeof AGENTS;
  calls: typeof CALLS;
}) {
  return <div className="overflow-hidden rounded-[1.7rem] border border-white/10 bg-[#101A15] p-2 shadow-[0_28px_80px_rgba(0,0,0,.35)] sm:p-3" data-testid="realtime-dashboard-preview">
    <div className="grid min-h-[700px] overflow-hidden rounded-[1.2rem] bg-[#F5F7F3] lg:grid-cols-[194px_minmax(0,1fr)]">
      <aside className="flex flex-col border-b border-[#17251A]/10 bg-[#182920] p-4 text-white lg:border-b-0 lg:border-r lg:border-white/10">
        <div className="flex items-center gap-2 px-2 py-2">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#D1F470] text-[#1B2C21]"><Activity className="h-4 w-4" /></span>
          <span><span className="block text-xs font-bold tracking-wide">OPERATIONS</span><span className="mt-0.5 block text-[10px] text-white/45">Dashboard preview</span></span>
        </div>
        <p className="mb-2 mt-7 px-3 text-[9px] font-bold uppercase tracking-[.18em] text-white/35">Workspace</p>
        <nav className="flex gap-1 overflow-x-auto lg:flex-col" aria-label="Dashboard preview views">
          {NAV.map(({ label, icon: Icon }) => <button key={label} type="button" onClick={() => setView(label)} aria-pressed={view === label}
            className={`flex min-h-10 shrink-0 items-center gap-2.5 rounded-xl px-3 text-left text-xs font-semibold transition ${view === label ? "bg-white/10 text-[#D1F470] shadow-inner" : "text-white/60 hover:bg-white/5 hover:text-white"}`}>
            <Icon className="h-4 w-4" aria-hidden />{label}{label === "Live calls" && <span className="ml-auto rounded-md bg-white/10 px-1.5 py-0.5 text-[9px] text-white/70">126</span>}
          </button>)}
        </nav>
        <div className="mt-auto hidden rounded-2xl border border-white/10 bg-white/[.04] p-3 lg:block">
          <p className="text-[10px] font-semibold text-white/75">Preview environment</p><p className="mt-1 text-[10px] leading-relaxed text-white/45">Illustrative values only. No live metrics are shown.</p>
        </div>
      </aside>

      <div className="min-w-0 p-4 sm:p-6 lg:p-7" role="region" aria-label={`${view} dashboard preview`}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#17251A]/10 pb-4">
          <div><p className="text-[10px] font-semibold uppercase tracking-[.15em] text-[#607166]">Operations overview <span className="mx-1 text-[#9AA79B]">/</span> {view}</p><h3 className="mt-1 text-xl font-semibold tracking-tight text-[#17251A]">{view === "Overview" ? "Contact center health" : view}</h3></div>
          <div className="flex items-center gap-2"><span className="hidden items-center gap-1.5 rounded-full border border-[#17251A]/10 bg-white px-3 py-2 text-[10px] font-semibold text-[#45564A] sm:inline-flex"><span className="h-1.5 w-1.5 rounded-full bg-[#90C65B]" />Sample data</span><button type="button" className="inline-flex items-center gap-1.5 rounded-full border border-[#17251A]/10 bg-white px-3 py-2 text-[10px] font-semibold text-[#45564A]">Last 60 minutes<ChevronDown className="h-3 w-3" /></button></div>
        </div>

        <div className="my-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2" aria-label="Current operating period"><span className="rounded-full bg-[#1E3528] px-3 py-1.5 text-[10px] font-semibold text-white">Today · 9:00 AM–5:00 PM</span><span className="rounded-full bg-[#E8EEE6] px-3 py-1.5 text-[10px] font-medium text-[#536457]">All teams</span></div>
          {view !== "Overview" && <label className="relative min-w-[180px]"><span className="sr-only">Search {view.toLowerCase()}</span><Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#738176]" aria-hidden /><input value={query} onChange={event => setQuery(event.target.value)} placeholder={`Search ${view.toLowerCase()}`} className="w-full rounded-full border border-[#17251A]/10 bg-white py-2 pl-9 pr-3 text-xs outline-none focus:border-[#527654]" /></label>}
        </div>

        {view === "Overview" && <Overview setView={setView} />}
        {view === "Agents" && <AgentsView agents={agents} />}
        {view === "Live calls" && <CallsView calls={calls} waitingOnly={showWaitingOnly} setWaitingOnly={setShowWaitingOnly} />}
        {view === "Queues" && <QueuesView />}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#17251A]/10 pt-3 text-[9px] text-[#6E7A70]"><span>Illustrative dashboard · fictional sample values</span><span>Sample view <span className="mx-1">·</span> Preview only</span></div>
      </div>
    </div>
  </div>;
}

function Overview({ setView }: { setView: (view: DashboardView) => void }) {
  const metrics = [
    { label: "Agents available", value: "42 / 48", change: "+3 today", icon: Users, color: "#4D7952", data: "0,21 12,18 24,20 36,12 48,14 60,8 72,11 84,4" },
    { label: "Active calls", value: "126", change: "+8.2%", icon: PhoneCall, color: "#287B87", data: "0,18 12,15 24,18 36,7 48,11 60,4 72,8 84,2" },
    { label: "Avg. wait", value: "00:42", change: "−12 sec", icon: Clock3, color: "#9B712D", data: "0,4 12,9 24,7 36,15 48,11 60,18 72,14 84,21" },
    { label: "Service level", value: "91.4%", change: "On target", icon: Activity, color: "#6C58A5", data: "0,18 12,14 24,15 36,9 48,10 60,5 72,8 84,3" },
  ];
  return <>
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {metrics.map(({ label, value, change, icon: Icon, color, data }) => <article key={label} className="min-w-0 rounded-2xl border border-[#17251A]/8 bg-white p-4 shadow-[0_3px_14px_rgba(24,42,29,.035)]">
        <div className="flex items-center justify-between"><p className="text-[10px] font-semibold text-[#647166]">{label}</p><span className="grid h-7 w-7 place-items-center rounded-lg" style={{ backgroundColor: `${color}16`, color }}><Icon className="h-3.5 w-3.5" /></span></div>
        <div className="mt-3 flex items-end justify-between gap-2"><div><p className="text-[1.7rem] font-semibold leading-none tracking-tight text-[#17251A]">{value}</p><p className="mt-2 flex items-center gap-1 text-[9px] font-semibold" style={{ color }}><ArrowUpRight className="h-3 w-3" />{change}</p></div><svg viewBox="0 0 86 25" role="img" aria-label={`${label} trend`} className="h-8 w-[86px] overflow-visible"><polyline points={data} transform="translate(0 2)" fill="none" stroke={color} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
      </article>)}
    </div>
    <div className="mt-3 grid gap-3 xl:grid-cols-[1.45fr_1fr]">
      <article className="rounded-2xl border border-[#17251A]/8 bg-white p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-2"><div><h4 className="text-sm font-semibold text-[#17251A]">Contact activity</h4><p className="mt-1 text-[10px] text-[#758176]">Incoming volume and answered contacts</p></div><div className="flex gap-3 text-[9px] text-[#536457]"><span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-[#6E9E63]" />Incoming</span><span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-[#6EC9D1]" />Answered</span></div></div>
        <svg viewBox="0 0 640 210" role="img" aria-label="Illustrative contact activity chart" className="mt-3 h-[190px] w-full">
          {[32, 72, 112, 152, 192].map(y => <g key={y}><path d={`M38 ${y}H630`} stroke="#E9EEE8" strokeDasharray="3 5"/><text x="0" y={y + 4} fill="#869287" fontSize="9">{220 - y}</text></g>)}
          <path d="M40 156 C76 146 92 118 126 131 S181 92 213 105 S266 122 300 90 S349 62 383 81 S438 116 470 73 S523 61 556 69 S601 38 628 47 L628 192 L40 192Z" fill="url(#activity-fill)" />
          <defs><linearGradient id="activity-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#91BD77" stopOpacity=".28"/><stop offset="1" stopColor="#91BD77" stopOpacity=".01"/></linearGradient></defs>
          <path d="M40 156 C76 146 92 118 126 131 S181 92 213 105 S266 122 300 90 S349 62 383 81 S438 116 470 73 S523 61 556 69 S601 38 628 47" fill="none" stroke="#6E9E63" strokeWidth="3" strokeLinecap="round"/>
          <path d="M40 174 C78 162 93 153 126 157 S178 128 213 137 S264 144 300 126 S347 101 383 116 S437 138 470 110 S523 94 556 106 S600 76 628 84" fill="none" stroke="#6EC9D1" strokeWidth="2.5" strokeLinecap="round"/>
          {["9 AM", "10 AM", "11 AM", "12 PM", "1 PM", "2 PM", "3 PM", "4 PM"].map((label, i) => <text key={label} x={40 + i * 83} y="207" fill="#869287" fontSize="9">{label}</text>)}
        </svg>
      </article>
      <article className="rounded-2xl border border-[#17251A]/8 bg-white p-4 sm:p-5">
        <div className="flex items-start justify-between"><div><h4 className="text-sm font-semibold text-[#17251A]">Queue health</h4><p className="mt-1 text-[10px] text-[#758176]">Waiting contacts · sample service level</p></div><button type="button" onClick={() => setView("Queues")} className="rounded-full bg-[#EAF2E6] px-2.5 py-1 text-[9px] font-semibold text-[#355B3A] hover:bg-[#DDEBD5]">View queues</button></div>
        <div className="mt-3 space-y-3">{QUEUES.slice(0, 4).map(queue => <div key={queue.name}><div className="mb-1.5 flex items-center justify-between gap-2"><span className="truncate text-[10px] font-semibold text-[#35443A]">{queue.name}</span><span className="text-[9px] text-[#6B786E]">{queue.contacts} waiting · {queue.wait}</span></div><div className="h-2 overflow-hidden rounded-full bg-[#EEF1EC]"><div className="h-full rounded-full" style={{ width: `${queue.service}%`, backgroundColor: queue.tint }} /></div><p className="mt-1 text-right text-[8px] text-[#718075]">{queue.service}% service level</p></div>)}</div>
        <div className="mt-4 flex items-center justify-between rounded-xl bg-[#F4F7F1] px-3 py-2.5"><span className="text-[10px] font-semibold text-[#45564A]">Most calls waiting</span><span className="text-[10px] font-bold text-[#355B3A]">Technical support</span></div>
      </article>
    </div>
    <div className="mt-3 grid gap-3 lg:grid-cols-2">
      <article className="rounded-2xl border border-[#17251A]/8 bg-white p-4"><div className="mb-3 flex items-center justify-between"><div><h4 className="text-sm font-semibold text-[#17251A]">Agent activity</h4><p className="mt-1 text-[10px] text-[#758176]">A sample of the current team</p></div><span className="text-[9px] font-semibold text-[#6A7A6B]">48 total</span></div><AgentRows agents={AGENTS.slice(0, 3)} /></article>
      <article className="rounded-2xl border border-[#17251A]/8 bg-white p-4"><div className="mb-3 flex items-center justify-between"><div><h4 className="text-sm font-semibold text-[#17251A]">Calls that may need attention</h4><p className="mt-1 text-[10px] text-[#758176]">Waiting longer than the sample threshold</p></div><span className="rounded-full bg-[#FFF1D9] px-2 py-1 text-[9px] font-semibold text-[#8A6220]">4 waiting</span></div><div className="grid grid-cols-[1fr_auto_auto] gap-x-3 border-b border-[#17251A]/8 pb-2 text-[9px] font-semibold uppercase tracking-wide text-[#859187]"><span>Queue</span><span>Waiting</span><span>Oldest</span></div>{QUEUES.slice(0, 3).map((q, i) => <div key={q.name} className="grid grid-cols-[1fr_auto_auto] items-center gap-x-3 border-b border-[#17251A]/6 py-2.5 text-[10px]"><span className="font-semibold text-[#34453A]">{q.name}</span><span className="text-[#536457]">{[3, 2, 1][i]}</span><span className="font-semibold text-[#6E7A70]">{q.wait}</span></div>)}</article>
    </div>
  </>;
}

function AgentsView({ agents }: { agents: typeof AGENTS }) {
  return <article className="overflow-hidden rounded-2xl border border-[#17251A]/8 bg-white">
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#17251A]/8 px-4 py-3"><div><h4 className="text-sm font-semibold text-[#17251A]">Agent roster</h4><p className="mt-1 text-[10px] text-[#758176]">A sample of 48 agents across four teams</p></div><span className="rounded-full bg-[#E8F6D5] px-2.5 py-1 text-[9px] font-semibold text-[#355B3A]">42 available</span></div>
    <AgentRows agents={agents} showTeam />
    <p className="px-4 py-3 text-[9px] text-[#78847A]">Showing {agents.length} sample agents</p>
  </article>;
}

function AgentRows({ agents, showTeam = false }: { agents: typeof AGENTS; showTeam?: boolean }) {
  return <div className="divide-y divide-[#17251A]/6">
    {agents.map(agent => <div key={agent.name} className="grid grid-cols-[minmax(130px,1.4fr)_minmax(92px,1fr)_72px_70px] items-center gap-2 py-2.5 text-[10px]">
      <div className="flex min-w-0 items-center gap-2"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#E9F0E6] text-[9px] font-bold text-[#355B3A]">{agent.initials}</span><span className="min-w-0"><span className="block truncate font-semibold text-[#34453A]">{agent.name}</span>{showTeam && <span className="mt-0.5 block truncate text-[9px] text-[#7C897F]">{agent.team}</span>}</span></div>
      <span className={`w-fit rounded-full px-2 py-1 text-[9px] font-semibold ${presenceClass[agent.presence]}`}>{agent.presence}</span><span className="text-right text-[#536457]">{agent.contacts} calls</span><span className="text-right font-semibold text-[#536457]">{agent.duration}</span>
    </div>)}
    {!agents.length && <p className="px-4 py-8 text-center text-xs text-[#758176]">No sample agents match that search.</p>}
  </div>;
}

function CallsView({ calls, waitingOnly, setWaitingOnly }: { calls: typeof CALLS; waitingOnly: boolean; setWaitingOnly: (value: boolean) => void }) {
  return <article className="overflow-hidden rounded-2xl border border-[#17251A]/8 bg-white">
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#17251A]/8 px-4 py-3"><div><h4 className="text-sm font-semibold text-[#17251A]">Call monitoring</h4><p className="mt-1 text-[10px] text-[#758176]">Sample waiting and connected interactions</p></div><button type="button" onClick={() => setWaitingOnly(!waitingOnly)} aria-pressed={waitingOnly} className={`rounded-full px-3 py-1.5 text-[9px] font-semibold ${waitingOnly ? "bg-[#1E3528] text-white" : "bg-[#EEF2EC] text-[#4C5D50]"}`}>{waitingOnly ? "Waiting only" : "All calls"}</button></div>
    <div className="overflow-x-auto"><table className="w-full min-w-[640px] text-left text-[10px]"><thead className="bg-[#F7F9F6] text-[9px] uppercase tracking-wide text-[#839085]"><tr>{["Call", "Customer", "Agent", "Queue", "Duration", "Status"].map(label => <th key={label} className="px-3 py-2.5 font-semibold">{label}</th>)}</tr></thead><tbody>{calls.map(call => <tr key={call.id} className="border-t border-[#17251A]/6"><td className="px-3 py-3 font-mono text-[#657268]">{call.id}</td><td className="px-3 py-3 font-semibold text-[#34453A]">{call.customer}</td><td className="px-3 py-3 text-[#536457]">{call.agent}</td><td className="px-3 py-3 text-[#536457]">{call.queue}</td><td className="px-3 py-3 font-mono text-[#536457]">{call.time}</td><td className="px-3 py-3"><span className={`rounded-full px-2 py-1 text-[9px] font-semibold ${call.tone === "amber" ? "bg-[#FFF1D9] text-[#8A6220]" : "bg-[#E7F4E2] text-[#355B3A]"}`}>{call.state}</span></td></tr>)}</tbody></table></div>
    {!calls.length && <p className="px-4 py-8 text-center text-xs text-[#758176]">No sample calls match those filters.</p>}
  </article>;
}

function QueuesView() {
  return <div className="grid gap-3 md:grid-cols-2">{QUEUES.map((queue, index) => <article key={queue.name} className="rounded-2xl border border-[#17251A]/8 bg-white p-4">
    <div className="flex items-start justify-between gap-2"><div className="flex items-center gap-2.5"><span className="h-9 w-1 rounded-full" style={{ backgroundColor: queue.tint }} /><div><h4 className="text-sm font-semibold text-[#17251A]">{queue.name}</h4><p className="mt-1 text-[10px] text-[#758176]">Queue {String(index + 1).padStart(2, "0")} · Sample data</p></div></div><span className="rounded-full bg-[#E8F6D5] px-2 py-1 text-[9px] font-semibold text-[#355B3A]">Healthy</span></div>
    <div className="mt-4 grid grid-cols-3 gap-2"><MiniMetric label="Waiting" value={String(queue.contacts)} /><MiniMetric label="Avg. wait" value={queue.wait} /><MiniMetric label="Service level" value={`${queue.service}%`} /></div>
    <div className="mt-4 flex items-center justify-between rounded-xl bg-[#F4F7F1] px-3 py-2.5 text-[10px]"><span className="text-[#738075]">Agents available</span><span className="font-semibold text-[#34453A]">{queue.agents}</span></div>
  </article>)}</div>;
}

function MiniMetric({ label, value }: { label: string; value: string }) {
  return <div className="rounded-xl bg-[#F7F9F6] px-2.5 py-2.5"><p className="text-[9px] text-[#758176]">{label}</p><p className="mt-1 text-sm font-semibold tracking-tight text-[#34453A]">{value}</p></div>;
}

function ViewCard({ icon, number, title, description, tint }: { icon: ReactNode; number: string; title: string; description: string; tint: string }) {
  return <article className="rounded-3xl border border-[#203524]/10 bg-[#FBFBF8] p-6 transition hover:-translate-y-0.5 hover:shadow-lg">
    <div className="flex items-center justify-between"><span className={`grid h-10 w-10 place-items-center rounded-2xl ${tint}`}>{icon}</span><span className="font-mono text-xs text-[#203524]/40">{number}</span></div>
    <h3 className="mt-5 text-xl font-semibold tracking-tight text-[#17251A]">{title}</h3><p className="mt-2 text-sm leading-relaxed text-[#11110D]/65">{description}</p>
  </article>;
}

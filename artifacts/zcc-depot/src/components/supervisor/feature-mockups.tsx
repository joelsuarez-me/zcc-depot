import { useRef, useState } from "react";
import {
  Activity, ArrowDownRight, ArrowUpRight, Bell, CalendarClock, Check, ChevronDown,
  Clock3, Headphones, LayoutDashboard, Network, Plus, Search, Settings2, ShieldCheck,
  Users, X,
} from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import "@/components/supervisor/feature-mockups.css";

type FeatureId = "queues" | "agents" | "metrics" | "flows" | "hours" | "quick-connects" | "alerts" | "analytics";
type Feature = { id: FeatureId; title: string; eyebrow: string; summary: string; icon: typeof Users };

const FEATURES: Feature[] = [
  { id: "queues", title: "Queues", eyebrow: "Routing", summary: "Create and configure the work destinations behind customer routing.", icon: Network },
  { id: "agents", title: "Agents", eyebrow: "People", summary: "Review team presence, channel readiness, and active workload.", icon: Users },
  { id: "metrics", title: "Live metrics", eyebrow: "Operations", summary: "See service health and queue pressure in one operational view.", icon: Activity },
  { id: "flows", title: "Contact flows", eyebrow: "Experience design", summary: "Follow how an inbound customer journey is assembled.", icon: LayoutDashboard },
  { id: "hours", title: "Hours of operation", eyebrow: "Service schedule", summary: "Set the hours and time zone used by customer entry points.", icon: CalendarClock },
  { id: "quick-connects", title: "Quick connects", eyebrow: "Agent tools", summary: "Give agents fast access to people, queues, and external destinations.", icon: Headphones },
  { id: "alerts", title: "Alerts", eyebrow: "Supervisor actions", summary: "Surface operational conditions that need a supervisor’s attention.", icon: Bell },
  { id: "analytics", title: "Analytics", eyebrow: "Performance", summary: "Explore interaction trends and outcomes for continuous improvement.", icon: LayoutDashboard },
];

const SAMPLE_QUEUES = [
  ["Billing & Payments", "Customer Care · 8 agents", "12", "1m 42s", "92%", "Healthy"],
  ["Order Support", "Customer Care · 6 agents", "7", "2m 18s", "89%", "Healthy"],
  ["Priority Services", "Priority · 4 agents", "4", "3m 06s", "81%", "Watch"],
  ["Returns & Exchanges", "Customer Care · 5 agents", "18", "5m 31s", "74%", "At risk"],
];

const QUEUE_FORM = {
  name: "Billing & Payments",
  description: "Questions about invoices, payment methods, and account balances.",
};

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return <button type="button" className={`sm-toggle ${checked ? "is-on" : ""}`} aria-pressed={checked} aria-label={label} onClick={onChange}><span /></button>;
}

export function SupervisorFeatureMockups() {
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const [active, setActive] = useState<Feature | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const [restrictContacts, setRestrictContacts] = useState(true);
  const [tag, setTag] = useState("");
  const [tags, setTags] = useState(["billing", "customer-care"]);
  const [notice, setNotice] = useState("");

  const openFeature = (feature: Feature) => {
    setActive(feature);
    setShowCreate(feature.id === "queues");
    setNotice("");
  };
  const addTag = () => {
    const clean = tag.trim();
    if (clean && !tags.includes(clean)) setTags((current) => [...current, clean]);
    setTag("");
  };

  return <section className="sm-launcher" aria-labelledby="sm-launcher-title">
    <div className="sm-launcher-head">
      <div><p className="sm-overline">SUPERVISOR TOOLKIT · INTERACTIVE PREVIEWS</p><h2 id="sm-launcher-title">Explore the workspace</h2><p>Choose a feature to open a product concept. Illustrative controls only; no AWS or Zendesk changes are made and edits are not permanently saved.</p></div>
      <span className="sm-demo-badge"><span /> Fictional demo data</span>
    </div>
    <div className="sm-feature-grid">
      {FEATURES.map((feature, index) => {
        const Icon = feature.icon;
        return <button key={feature.id} type="button" className="sm-feature" onClick={(event) => { triggerRef.current = event.currentTarget; openFeature(feature); }}>
          <span className="sm-feature-icon"><Icon aria-hidden /></span>
          <span className="sm-feature-copy"><span className="sm-feature-kicker">{feature.eyebrow} · {String(index + 1).padStart(2, "0")}</span><strong>{feature.title}</strong><span>{feature.summary}</span></span>
          <ArrowUpRight className="sm-feature-arrow" aria-hidden />
        </button>;
      })}
    </div>

    <Dialog open={!!active} onOpenChange={(open) => { if (!open) setActive(null); }}>
      <DialogContent className="sm-dialog" onCloseAutoFocus={(event) => { event.preventDefault(); triggerRef.current?.focus(); }}>
        {active && <>
          <DialogHeader className="sm-dialog-head">
            <div className="sm-dialog-brand"><div className="sm-amazon-mark">a</div><span>Amazon Connect <i>Customer</i></span><span className="sm-workspace-pill">CX workspace <ChevronDown aria-hidden /></span></div>
            <div className="sm-dialog-title-row"><div><p className="sm-overline">{active.eyebrow} · FEATURE PREVIEW</p><DialogTitle className="sm-dialog-title">{showCreate ? "Add queue" : active.title}</DialogTitle><DialogDescription className="sm-dialog-desc">{showCreate ? "Configure a destination for contacts and the agents who handle them." : active.summary}</DialogDescription></div><div className="sm-window-tools"><button type="button" aria-label="Preview settings"><Settings2 /></button><button type="button" aria-label="Close preview" onClick={() => setActive(null)}><X /></button></div></div>
          </DialogHeader>
          <div className="sm-app-frame">
            <aside className="sm-sidebar" aria-label="Amazon Connect navigation">
              <div className="sm-side-brand"><span className="sm-side-logo">a</span><div><b>connect</b><small>CUSTOMER</small></div><button type="button" aria-label="Collapse navigation">‹</button></div>
              <div className="sm-side-label">WORKSPACE</div><div className="sm-side-workspace">◈ <span>Customer Care</span><ChevronDown /></div>
              <div className="sm-side-label">ROUTE</div><div className="sm-nav-item">⌁ <span>Contact flows</span></div><div className="sm-nav-item is-current">▦ <span>Queues</span></div><div className="sm-nav-item">◷ <span>Hours of operation</span></div><div className="sm-nav-item">⊞ <span>Quick connects</span></div>
              <div className="sm-side-label">MANAGE</div><div className="sm-nav-item">♙ <span>Users</span></div><div className="sm-nav-item">▤ <span>Analytics</span></div>
              <div className="sm-sidebar-bottom"><ShieldCheck /> Demo workspace · no live connection</div>
            </aside>
            <main className="sm-app-main">
              <div className="sm-app-top"><div className="sm-breadcrumb">Routing <span>/</span> <b>{showCreate ? "Queues / Add queue" : active.title}</b></div><div className="sm-top-right"><button type="button" aria-label="Search"><Search /></button><span className="sm-avatar">JD</span></div></div>
              {showCreate ? <div className="sm-create-layout">
                <div className="sm-create-main">
                  <div className="sm-form-heading"><div><p className="sm-overline">ROUTING CONFIGURATION</p><h3>Queue details</h3><p>Set up a destination for a defined type of customer work.</p></div><span className="sm-required">* Required</span></div>
                  <section className="sm-form-card"><header><div><h4>Queue details</h4><p>Give the queue a clear identity and operating schedule.</p></div><span className="sm-section-number">01</span></header>
                    <div className="sm-form-grid"><label className="sm-input-wrap sm-full">Name <em>*</em><input defaultValue={QUEUE_FORM.name} maxLength={127} /><small>Choose a name agents and administrators can recognize.</small></label><label className="sm-input-wrap sm-full">Description<input defaultValue={QUEUE_FORM.description} maxLength={250} /><small>Optional · describe the contacts routed to this queue.</small></label>
                      <div className="sm-input-wrap"><span>Status</span><div className="sm-status-line"><span><i className={enabled ? "is-enabled" : ""} />{enabled ? "Enabled" : "Disabled"}</span><Toggle checked={enabled} onChange={() => setEnabled((value) => !value)} label="Toggle queue status" /></div></div>
                      <label className="sm-input-wrap">Hours of operation <em>*</em><select defaultValue="us-east"><option value="us-east">US East · Customer Care</option><option>US West · Support</option><option>24/7 Global Coverage</option></select><small>Eastern Time (UTC−05:00)</small></label>
                    </div>
                  </section>
                  <section className="sm-form-card"><header><div><h4>Outbound caller configuration</h4><p>Choose the caller details used for outbound contacts.</p></div><span className="sm-section-number">02</span></header><div className="sm-form-grid"><label className="sm-input-wrap">Default caller ID name<input defaultValue="Zendesk Support" /></label><label className="sm-input-wrap">Outbound caller ID number<select defaultValue="main"><option value="main">+1 (888) 555-0147 · Main support</option><option>+1 (800) 555-0182 · Billing</option></select></label><label className="sm-input-wrap sm-full">Outbound caller flow<select defaultValue="billing"><option value="billing">Billing · Outbound flow</option><option>Customer Care · Main flow</option></select></label></div></section>
                  <section className="sm-form-card"><header><div><h4>Capacity & quick connects</h4><p>Set an optional contact limit and agent shortcuts.</p></div><span className="sm-section-number">03</span></header><div className="sm-form-grid"><div className="sm-input-wrap sm-full"><span className="sm-flex-label">Limit contacts in queue<Toggle checked={restrictContacts} onChange={() => setRestrictContacts((value) => !value)} label="Set a maximum queue capacity" /></span>{restrictContacts && <div className="sm-capacity-row"><input aria-label="Maximum contacts" defaultValue="50" type="number" min="1" /><span>Maximum contacts across channels</span></div>}</div><label className="sm-input-wrap sm-full">Quick connects<select defaultValue="billing-specialist"><option value="billing-specialist">Billing specialist · Transfer</option><option>Supervisor desk · Transfer</option><option>Returns team · Transfer</option></select></label></div></section>
                  <section className="sm-form-card"><header><div><h4>Tags</h4><p>Use tags to organize and identify this queue.</p></div><span className="sm-section-number">04</span></header><div className="sm-tag-list">{tags.map((item) => <span key={item}>{item}<button type="button" aria-label={`Remove ${item} tag`} onClick={() => setTags((current) => current.filter((value) => value !== item))}>×</button></span>)}<label><input value={tag} onChange={(event) => setTag(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); addTag(); } }} placeholder="Add a tag" /><button type="button" onClick={addTag}><Plus /> Add</button></label></div></section>
                </div>
                <aside className="sm-preview-rail"><div className="sm-rail-card sm-rail-lime"><div className="sm-rail-icon"><Check /></div><p className="sm-overline">CONFIGURATION PREVIEW</p><h4>Ready for your service model</h4><p>This example queue routes billing contacts during the selected operating hours.</p><div className="sm-rail-stat"><span>Queue status</span><b>{enabled ? "Enabled" : "Paused"}</b></div><div className="sm-rail-stat"><span>Max contacts</span><b>{restrictContacts ? "50" : "No limit"}</b></div><div className="sm-rail-stat"><span>Routing mode</span><b>Agent queue</b></div></div><div className="sm-rail-card"><p className="sm-overline">DESIGN NOTE</p><p>Queue behavior also depends on the contact flow, routing profile, staffing, and access policies configured for an environment.</p><span className="sm-source-link"><ShieldCheck /> Preview only · no AWS changes</span></div></aside>
              </div> : <FeatureView feature={active} />}
              <footer className="sm-app-footer"><span>Concept preview · fictional values for presentation</span><div>{notice && <span className="sm-saved-note"><Check /> {notice}</span>}<button type="button" className="sm-cancel" onClick={() => setActive(null)}>Close preview</button>{showCreate && <button type="button" className="sm-save" onClick={() => setNotice("Preview saved locally")}><Check /> Save preview</button>}</div></footer>
            </main>
          </div>
        </>}
      </DialogContent>
    </Dialog>
  </section>;
}

function FeatureView({ feature }: { feature: Feature }) {
  if (feature.id === "queues") return <div className="sm-view-content"><div className="sm-view-title"><div><p className="sm-overline">ROUTING · QUEUES</p><h3>Queues</h3><p>Organize customer work and monitor how it is flowing.</p></div><button className="sm-save" type="button"><Plus /> Add queue</button></div><div className="sm-mini-kpis"><div><span>Active queues</span><b>12</b><small>Across 4 service teams</small></div><div><span>Contacts waiting</span><b>41</b><small><ArrowDownRight /> 8% vs. previous interval</small></div><div><span>Longest wait</span><b>05:31</b><small>Returns & Exchanges</small></div><div><span>Service level</span><b>87.4%</b><small><ArrowUpRight /> 2.1 pts today</small></div></div><div className="sm-list-toolbar"><label><Search /><input placeholder="Search queues" /></label><button type="button">All queues <ChevronDown /></button><button type="button">Filter <Settings2 /></button></div><div className="sm-table-wrap"><table className="sm-data-table"><thead><tr><th>Queue</th><th>Contacts waiting</th><th>Oldest wait</th><th>Service level</th><th>Health</th><th /></tr></thead><tbody>{SAMPLE_QUEUES.map(([name, team, contacts, wait, level, health]) => <tr key={name}><td><b>{name}</b><small>{team}</small></td><td><strong>{contacts}</strong></td><td>{wait}</td><td>{level}</td><td><span className={`sm-health ${health === "At risk" ? "risk" : health === "Watch" ? "watch" : ""}`}><i />{health}</span></td><td><button type="button" className="sm-row-more" aria-label={`Open ${name} queue details`}>···</button></td></tr>)}</tbody></table></div><p className="sm-preview-footnote"><ShieldCheck /> Illustrative values · no live customer data or Amazon Connect connection</p></div>;

  const metrics = {
    agents: { title: "Agent workspace", subtitle: "Current team availability and contact handling", cards: [["Ready", "18", "Available for new work"], ["On contact", "14", "Voice, chat, and tasks"], ["After contact work", "3", "Wrap-up in progress"], ["Offline", "5", "Not scheduled or signed out"]], rows: [["Morgan Lee", "Billing & Payments", "Available", "Voice · Chat"], ["Jordan Patel", "Order Support", "On contact", "Voice"], ["Casey Brooks", "Priority Services", "After contact work", "Voice · Chat"]] },
    metrics: { title: "Live operations", subtitle: "Service health across customer queues", cards: [["Contacts waiting", "41", "Across 12 active queues"], ["Service level", "87.4%", "Target 85%"], ["Average speed of answer", "01:54", "Today · voice"], ["Abandonment", "3.2%", "Today · voice"]], rows: [["Billing & Payments", "12", "1m 42s", "92%"], ["Order Support", "7", "2m 18s", "89%"], ["Priority Services", "4", "3m 06s", "81%"]] },
    flows: { title: "Contact flow designer", subtitle: "A visual path from greeting to the right service team", cards: [["Entry", "Inbound", "Customer reaches the support number"], ["Welcome", "Play prompt", "Greeting and language selection"], ["Intent", "Get input", "Identify the reason for contact"], ["Route", "Set queue", "Send billing intent to the right team"]], rows: [["Main Support Entry", "Published", "Voice", "Updated today"], ["After-hours Support", "Published", "Voice", "Updated 2 days ago"], ["Billing Callback", "Draft", "Voice", "Updated Oct 22"]] },
    hours: { title: "Hours of operation", subtitle: "Schedules help determine when service teams are open", cards: [["Customer Care", "Mon–Fri", "8:00 AM – 8:00 PM ET"], ["Priority Services", "Every day", "24-hour coverage"], ["Order Support", "Mon–Sat", "9:00 AM – 7:00 PM ET"], ["Holiday schedule", "Next event", "Thanksgiving · Closed"]], rows: [["Customer Care", "Eastern Time", "Open", "8:00 AM – 8:00 PM"], ["Priority Services", "Eastern Time", "Open 24 hours", "All week"], ["Order Support", "Pacific Time", "Opens at 9 AM", "Mon–Sat"]] },
    "quick-connects": { title: "Quick connects", subtitle: "Shortcuts help agents route a customer to the right destination", cards: [["Billing specialist", "Queue", "Transfer with context"], ["Supervisor desk", "Queue", "Request live support"], ["Returns team", "Queue", "Warm transfer"], ["Account services", "External", "Configured destination"]], rows: [["Billing specialist", "Queue", "Billing & Payments", "Voice"], ["Supervisor desk", "Queue", "Priority Services", "Voice"], ["Returns team", "Queue", "Returns & Exchanges", "Voice"]] },
    alerts: { title: "Supervisor alerts", subtitle: "Prioritize emerging service risks and follow-through", cards: [["Critical", "2", "Immediate review"], ["Needs attention", "5", "Monitor service health"], ["Acknowledged", "8", "Owner assigned"], ["Resolved today", "14", "Closed with follow-up"]], rows: [["Returns wait above target", "Returns & Exchanges", "Critical", "Just now"], ["Service level trending down", "Priority Services", "Needs attention", "4 min ago"], ["Staffing gap approaching", "Order Support", "Acknowledged", "12 min ago"]] },
    analytics: { title: "Performance insights", subtitle: "Review patterns across volume, wait, and service outcomes", cards: [["Handled", "1,284", "Today · all channels"], ["Avg. handle time", "06:42", "Down 4% this week"], ["Customer sentiment", "82", "Positive trend"], ["Repeat contacts", "8.6%", "Down 1.2 pts"]], rows: [["Billing & Payments", "412", "06:18", "91% resolved"], ["Order Support", "358", "07:02", "88% resolved"], ["Returns & Exchanges", "284", "08:11", "84% resolved"]] },
  } satisfies Record<Exclude<FeatureId, "queues">, { title: string; subtitle: string; cards: string[][]; rows: string[][] }>;
  const data = metrics[feature.id as Exclude<FeatureId, "queues">];
  return <div className="sm-view-content"><div className="sm-view-title"><div><p className="sm-overline">WORKSPACE · {feature.eyebrow.toUpperCase()}</p><h3>{data.title}</h3><p>{data.subtitle}</p></div><button className="sm-outline-action" type="button"><Clock3 /> Today <ChevronDown /></button></div><div className="sm-mini-kpis">{data.cards.map(([label, value, note]) => <div key={label}><span>{label}</span><b>{value}</b><small>{note}</small></div>)}</div>{feature.id === "flows" && <div className="sm-flow-line">{data.cards.map(([label, value, note], index) => <div key={label} className="sm-flow-node"><span>0{index + 1}</span><b>{label}</b><small>{value}</small><p>{note}</p></div>)}</div>}<div className="sm-list-toolbar"><label><Search /><input placeholder={`Search ${feature.title.toLowerCase()}`} /></label><button type="button">Filter <Settings2 /></button><button type="button"><Plus /> Create</button></div><div className="sm-table-wrap"><table className="sm-data-table"><thead><tr>{(feature.id === "agents" ? ["Agent", "Team", "Status", "Channels"] : feature.id === "hours" ? ["Schedule", "Time zone", "Status", "Hours"] : feature.id === "quick-connects" ? ["Quick connect", "Type", "Destination", "Channel"] : feature.id === "alerts" ? ["Alert", "Area", "Priority", "Updated"] : feature.id === "flows" ? ["Flow", "Status", "Channel", "Updated"] : feature.id === "metrics" ? ["Queue", "Waiting", "Oldest wait", "Service level"] : ["Queue", "Interactions", "Handle time", "Resolution"]).map((name) => <th key={name}>{name}</th>)}</tr></thead><tbody>{data.rows.map((row, index) => <tr key={`${row[0]}-${index}`}>{row.map((value, cell) => <td key={`${value}-${cell}`}>{cell === 0 ? <b>{value}</b> : cell === row.length - 1 ? <span className="sm-health"><i />{value}</span> : value}</td>)}</tr>)}</tbody></table></div><p className="sm-preview-footnote"><ShieldCheck /> Illustrative values · fictional demonstration workspace</p></div>;
}

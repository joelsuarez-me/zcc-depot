/**
 * Realtime dashboard concept inventory.
 * Source: Realtime dashboard Figma board (design concept). Every value below is
 * fictional sample data, kept internally consistent across reports:
 *  - 37 human agents = 12 available + 18 on call + 5 in wrap-up + 2 unavailable
 *  - 24 active calls = 18 handled by human agents + 6 handled by AI agents
 *  - 7 waiting calls = sum of "calls in queue" across the queue report
 *  - 9 alerts = 4 agent + 3 call + 2 queue scoped alerts
 */

export type DashboardId = "call-center-overview" | "agent-call-activity" | "call-monitoring" | "call-queue-performance" | "supporting";

export type Metric = { label: string; value: string; detail?: string; tone?: "warn" | "ok" };
export type Column = { key: string; label: string; numeric?: boolean; mono?: boolean };
export type Row = Record<string, string | number>;
export type Series = { name: string; color: string; values: number[]; dashed?: boolean };
export type ChartPanel = { title: string; unit: "%" | "s" | "count"; max: number; series: Series[] };

export type ReportBody =
  | { kind: "kpis"; metrics: Metric[] }
  | { kind: "table"; columns: Column[]; rows: Row[]; footnote?: string; actions?: string[] }
  | { kind: "chart"; times: string[]; panels: ChartPanel[] }
  | { kind: "journey" }
  | { kind: "status-history" }
  | { kind: "feed" }
  | { kind: "doc"; points: { title: string; text: string }[] };

export type Report = {
  id: string;
  dashboard: DashboardId;
  title: string;
  type: "KPI group" | "Chart" | "List" | "Report" | "Workflow concept" | "Governance summary";
  window?: string;
  summary: string;
  keywords: string;
  body: ReportBody;
};

export const DASHBOARDS: { id: DashboardId; title: string; short: string; question: string }[] = [
  { id: "call-center-overview", title: "Call center overview", short: "Overview", question: "Is the floor healthy right now, and where should I drill in?" },
  { id: "agent-call-activity", title: "Agent call activity", short: "Agents", question: "Who is available, on calls, stuck in a status, or missing calls?" },
  { id: "call-monitoring", title: "Call monitoring", short: "Calls", question: "Which waiting, active, missed, or wrap-up calls need attention?" },
  { id: "call-queue-performance", title: "Call queue performance", short: "Queues", question: "Which queues are building pressure or slipping on SLA?" },
  { id: "supporting", title: "Alerts, sharing and governance", short: "Supporting", question: "How the concept handles alerts, embedded team reports and access." },
];

const TIMES = ["14:05", "14:10", "14:15", "14:20", "14:25", "14:30", "14:35", "14:40", "14:45", "14:50", "14:55", "15:00"];

const agentKpis: Metric[] = [
  { label: "Agents available", value: "12", detail: "of 37" },
  { label: "AI agents", value: "3", detail: "voice AI agents" },
  { label: "Agents on call", value: "18", detail: "of 37" },
  { label: "Agents in wrap-up", value: "5", detail: "of 37" },
];

const callCols: Record<string, Column> = {
  alerts: { key: "alerts", label: "Alerts", numeric: true },
  caller: { key: "caller", label: "Caller" },
  recipient: { key: "recipient", label: "Recipient" },
  intent: { key: "intent", label: "Intent" },
  ticket: { key: "ticket", label: "Ticket ID", mono: true },
  wait: { key: "wait", label: "Wait time", mono: true },
  talk: { key: "talk", label: "Talk time", mono: true },
  duration: { key: "duration", label: "Duration", mono: true },
  sentiment: { key: "sentiment", label: "Sentiment" },
};
const MONITOR_ACTIONS = ["Listen / monitor", "Whisper", "Join / barge", "Disconnect"];

export const HUMAN_AGENT_ROWS: Row[] = [
  { agent: "Niamh Gallagher", alerts: 1, status: "On call", time: "05:45", total: 11, answered: 9, missed: 1, declined: 1, available: "21:10", oncalls: "41:25", wrap: "06:40" },
  { agent: "Tomás Ibarra", alerts: 0, status: "Available", time: "02:16", total: 8, answered: 8, missed: 0, declined: 0, available: "34:02", oncalls: "29:48", wrap: "04:55" },
  { agent: "Priya Raman", alerts: 1, status: "On lunch", time: "1:04:12", total: 6, answered: 5, missed: 1, declined: 0, available: "12:30", oncalls: "22:14", wrap: "03:20" },
  { agent: "Dele Okafor", alerts: 0, status: "In wrap-up", time: "01:52", total: 10, answered: 10, missed: 0, declined: 0, available: "15:44", oncalls: "48:06", wrap: "08:12" },
  { agent: "Hana Sato", alerts: 0, status: "On call", time: "12:08", total: 9, answered: 8, missed: 0, declined: 1, available: "18:20", oncalls: "44:51", wrap: "05:02" },
  { agent: "Marcus Bell", alerts: 1, status: "Available", time: "00:34", total: 7, answered: 4, missed: 2, declined: 1, available: "39:16", oncalls: "19:30", wrap: "02:44" },
  { agent: "Elif Demir", alerts: 0, status: "On call", time: "03:27", total: 12, answered: 12, missed: 0, declined: 0, available: "09:58", oncalls: "52:40", wrap: "07:31" },
  { agent: "Rory Fitzpatrick", alerts: 0, status: "Available", time: "08:40", total: 5, answered: 4, missed: 1, declined: 0, available: "26:12", oncalls: "17:09", wrap: "02:15" },
  { agent: "Ana Lucía Vega", alerts: 0, status: "Available", time: "04:03", total: 9, answered: 9, missed: 0, declined: 0, available: "22:47", oncalls: "38:33", wrap: "05:48" },
  { agent: "Jonah Weiss", alerts: 0, status: "In a meeting", time: "22:15", total: 3, answered: 3, missed: 0, declined: 0, available: "08:05", oncalls: "11:42", wrap: "01:30" },
];

export const HUMAN_AGENT_COLUMNS: Column[] = [
  { key: "agent", label: "Agent" }, { key: "alerts", label: "Alerts", numeric: true },
  { key: "status", label: "Call activity" }, { key: "time", label: "Time in status", mono: true },
  { key: "total", label: "Total conversations", numeric: true }, { key: "answered", label: "Answered calls", numeric: true },
  { key: "missed", label: "Missed calls", numeric: true }, { key: "declined", label: "Declined calls", numeric: true },
  { key: "available", label: "Time available", mono: true }, { key: "oncalls", label: "Time on calls", mono: true },
  { key: "wrap", label: "Time in wrap-up", mono: true },
];

export const STATUS_HISTORY = [
  { status: "On lunch", at: "13:21:48", duration: "1:04:12 (current)" },
  { status: "Online", at: "12:02:10", duration: "1:19:38" },
  { status: "In a meeting", at: "11:30:00", duration: "32:10" },
  { status: "Transfers only", at: "10:48:22", duration: "41:38" },
  { status: "Away", at: "10:36:05", duration: "12:17" },
  { status: "Online", at: "09:00:41", duration: "1:35:24" },
  { status: "Offline", at: "08:12:00", duration: "48:41" },
];

export const JOURNEY = {
  inbound: 1284,
  inboundSplit: [
    { label: "AI resolved", value: 156 },
    { label: "Sent to queue", value: 1040 },
    { label: "Callback", value: 42 },
    { label: "Voicemail", value: 19 },
    { label: "Abandoned", value: 27 },
  ],
  queued: [
    { label: "Answered live", value: 948 },
    { label: "Abandoned in queue", value: 22 },
    { label: "Callback scheduled", value: 42 },
    { label: "Voicemail left", value: 28 },
  ],
  outbound: 400,
  outboundSplit: [
    { label: "Outbound connected", value: 290 },
    { label: "No answer", value: 110 },
  ],
};

export const ALERT_FEED = [
  { time: "10:24", type: "Excessive handle time", ticket: "#48213", summary: "Call with Niamh Gallagher passed the 15 min handle-time threshold.", scope: "Call" },
  { time: "10:21", type: "Sentiment drop", ticket: "#48207", summary: "Caller sentiment moved from neutral to negative during a billing dispute.", scope: "Call" },
  { time: "10:18", type: "Dead air", ticket: "#48199", summary: "42 seconds of silence detected on a fraud and security call.", scope: "Call" },
  { time: "10:12", type: "Keyword", ticket: "#48190", summary: "Keyword \"cancel my account\" detected in a cancellations call.", scope: "Update" },
];

export const REPORTS: Report[] = [
  // Call center overview
  { id: "call-center-health", dashboard: "call-center-overview", title: "Call center health", type: "KPI group", window: "Trailing 1 hour",
    summary: "Command-center snapshot. If something turns red, the supervisor drills into agents, calls or queues.",
    keywords: "alerts average service level SLA occupancy rate waiting calls health snapshot wallboard",
    body: { kind: "kpis", metrics: [
      { label: "Alerts", value: "9", detail: "4 agent · 3 call · 2 queue", tone: "warn" },
      { label: "Avg. service level", value: "72.1%", detail: "target 80% (sample)", tone: "warn" },
      { label: "Occupancy rate", value: "83.1%" },
      { label: "Waiting calls", value: "7", detail: "across 10 queues" },
    ] } },
  { id: "call-center-performance-timeline", dashboard: "call-center-overview", title: "Call center performance timeline", type: "Chart", window: "Trailing 1 hour",
    summary: "Average SLA, average wait time and abandon rate in five-minute intervals.",
    keywords: "timeline average SLA service level average wait time abandon abandonment rate trend",
    body: { kind: "chart", times: TIMES, panels: [
      { title: "Average SLA and abandon rate", unit: "%", max: 100, series: [
        { name: "Average SLA", color: "#4D7952", values: [81.2, 80.4, 79.8, 78.1, 77.5, 76.0, 75.2, 74.8, 73.9, 73.1, 72.6, 72.1] },
        { name: "Abandon rate", color: "#B5582F", values: [1.2, 1.3, 1.3, 1.5, 1.6, 1.7, 1.8, 1.8, 1.9, 2.0, 2.0, 2.1], dashed: true },
      ] },
      { title: "Average wait time", unit: "s", max: 240, series: [
        { name: "Average wait time", color: "#287B87", values: [38, 41, 44, 52, 58, 63, 70, 74, 79, 84, 88, 92] },
      ] },
    ] } },
  { id: "calls-overview", dashboard: "call-center-overview", title: "Calls overview", type: "KPI group", window: "Trailing 30 min",
    summary: "Current call workload split between people and AI agents.",
    keywords: "active calls AI agent calls calls in wrap-up missed calls",
    body: { kind: "kpis", metrics: [
      { label: "Active calls", value: "24", detail: "18 human · 6 AI" },
      { label: "AI agent calls", value: "6", detail: "of 24" },
      { label: "Calls in wrap-up", value: "5" },
      { label: "Missed calls", value: "5", tone: "warn" },
    ] } },
  { id: "call-journey", dashboard: "call-center-overview", title: "Call journey", type: "Chart", window: "Today",
    summary: "Where inbound and outbound calls ended up, from AI self-service through queue outcomes.",
    keywords: "call journey inbound outbound AI resolved self-served sent to queue callback voicemail abandoned answered live abandoned in queue callback scheduled voicemail left outbound connected no answer flow",
    body: { kind: "journey" } },
  { id: "agents-overview", dashboard: "call-center-overview", title: "Agents overview", type: "KPI group", window: "Trailing 1 hour",
    summary: "Routable vs non-routable agent states, plus AI agents.",
    keywords: "agents available AI agents on call wrap-up routable non-routable",
    body: { kind: "kpis", metrics: agentKpis } },
  { id: "agent-availability-vs-inbound", dashboard: "call-center-overview", title: "Agent availability vs inbound calls", type: "Chart", window: "Trailing 1 hour",
    summary: "Answered and abandoned calls per interval against available agents.",
    keywords: "agent availability inbound calls answered calls abandoned calls available agents staffing",
    body: { kind: "chart", times: TIMES, panels: [
      { title: "Calls per 5 minutes", unit: "count", max: 100, series: [
        { name: "Answered calls", color: "#4D7952", values: [74, 78, 81, 85, 83, 88, 90, 86, 84, 82, 80, 79] },
        { name: "Abandoned calls", color: "#B5582F", values: [1, 1, 2, 1, 2, 2, 3, 2, 3, 3, 3, 4], dashed: true },
      ] },
      { title: "Available agents", unit: "count", max: 40, series: [
        { name: "Available agents", color: "#287B87", values: [22, 21, 19, 18, 17, 16, 15, 15, 14, 13, 13, 12] },
      ] },
    ] } },
  { id: "queues-overview", dashboard: "call-center-overview", title: "Queues overview", type: "KPI group", window: "Trailing 1 hour",
    summary: "Queue pressure in four numbers, linking to the queue report.",
    keywords: "calls in queue longest wait time average service level abandonment rate",
    body: { kind: "kpis", metrics: [
      { label: "Calls in queue", value: "7" },
      { label: "Longest wait time", value: "03:14", tone: "warn" },
      { label: "Avg. service level", value: "72.1%" },
      { label: "Abandonment rate", value: "2.1%" },
    ] } },

  // Agent call activity
  { id: "agent-activity-overview", dashboard: "agent-call-activity", title: "Agent activity overview", type: "KPI group", window: "Trailing 30 min",
    summary: "Agent-scoped alerts with the same agent state counts as the overview.",
    keywords: "overview KPIs alerts agents available AI agents on call wrap-up",
    body: { kind: "kpis", metrics: [{ label: "Alerts", value: "4", detail: "agent scoped", tone: "warn" }, ...agentKpis] } },
  { id: "ai-agents", dashboard: "agent-call-activity", title: "AI agents report", type: "Report", window: "Trailing 30 min",
    summary: "Voice AI agents sit above human agents because they are measured on different scales.",
    keywords: "AI agent alerts active calls handled calls unassisted assisted automated resolution refund bot internal HR systems support bot",
    body: { kind: "table", columns: [
      { key: "agent", label: "AI agent" }, { key: "alerts", label: "Alerts", numeric: true }, { key: "active", label: "Active calls", numeric: true },
      { key: "handled", label: "Handled calls", numeric: true }, { key: "unassisted", label: "Unassisted calls", numeric: true },
      { key: "assisted", label: "Assisted calls", numeric: true }, { key: "resolution", label: "Automated resolution" },
    ], rows: [
      { agent: "Refund bot", alerts: 0, active: 4, handled: 28, unassisted: 21, assisted: 7, resolution: "75%" },
      { agent: "Internal HR systems", alerts: 0, active: 0, handled: 0, unassisted: 0, assisted: 0, resolution: "No calls" },
      { agent: "Support bot", alerts: 1, active: 2, handled: 25, unassisted: 7, assisted: 18, resolution: "28%" },
    ], footnote: "Automated resolution = unassisted calls / handled calls." } },
  { id: "human-agents", dashboard: "agent-call-activity", title: "Human agents report", type: "Report", window: "Trailing 30 min",
    summary: "Per-agent activity, status time and call outcomes. Sortable on every column.",
    keywords: "agent alerts call activity current status time in status total conversations answered missed declined time available time on calls time in wrap-up roster",
    body: { kind: "table", columns: HUMAN_AGENT_COLUMNS, rows: HUMAN_AGENT_ROWS,
      footnote: "Showing 10 of 37 sample agents. Total conversations = answered + missed + declined.",
      actions: ["Change status", "Manage queues"] } },
  { id: "agent-status-history", dashboard: "agent-call-activity", title: "Agent detail and status history", type: "Report", window: "Today",
    summary: "Drill-in from an agent row: status timeline with timestamps and durations, plus Tickets and Alerts tabs.",
    keywords: "status history detail online away on lunch in a meeting offline transfers only timestamp duration tickets alerts tabs",
    body: { kind: "status-history" } },

  // Call monitoring
  { id: "call-monitoring-overview", dashboard: "call-monitoring", title: "Call monitoring overview", type: "KPI group", window: "Trailing 30 min",
    summary: "Voice-only workload KPIs that frame the four call lists.",
    keywords: "alerts waiting calls active calls AI agent calls missed calls",
    body: { kind: "kpis", metrics: [
      { label: "Alerts", value: "3", detail: "call scoped", tone: "warn" },
      { label: "Waiting calls", value: "7" }, { label: "Active calls", value: "24" },
      { label: "AI agent calls", value: "6", detail: "of 24" }, { label: "Missed calls", value: "5" },
    ] } },
  { id: "waiting-calls", dashboard: "call-monitoring", title: "Waiting calls list", type: "List", window: "Live (sample)",
    summary: "Callers in queue, longest wait first.",
    keywords: "waiting calls list caller recipient queue intent ticket wait time sentiment",
    body: { kind: "table", columns: [callCols.alerts, callCols.caller, callCols.recipient, callCols.intent, callCols.ticket, callCols.wait, callCols.sentiment], rows: [
      { alerts: 0, caller: "+1 415 555 0142", recipient: "Billing and invoicing", intent: "Dispute charge", ticket: "#48231", wait: "03:14", sentiment: "Negative" },
      { alerts: 0, caller: "+44 20 7946 0811", recipient: "Cancellations", intent: "Cancel plan", ticket: "#48229", wait: "02:40", sentiment: "Neutral" },
      { alerts: 0, caller: "+61 2 9374 4410", recipient: "APAC support", intent: "Login issue", ticket: "#48228", wait: "01:58", sentiment: "Neutral" },
      { alerts: 0, caller: "+1 312 555 0187", recipient: "Fraud and Security", intent: "Card stolen", ticket: "#48226", wait: "01:22", sentiment: "Negative" },
      { alerts: 0, caller: "+1 646 555 0119", recipient: "Billing and invoicing", intent: "Invoice copy", ticket: "#48225", wait: "00:51", sentiment: "Positive" },
      { alerts: 0, caller: "+353 1 555 0163", recipient: "Order management", intent: "Where is my order", ticket: "#48224", wait: "00:37", sentiment: "Neutral" },
      { alerts: 0, caller: "+1 206 555 0175", recipient: "Inbound sales T1", intent: "Upgrade pricing", ticket: "#48223", wait: "00:12", sentiment: "Positive" },
    ], actions: MONITOR_ACTIONS } },
  { id: "active-calls", dashboard: "call-monitoring", title: "Active calls list", type: "List", window: "Live (sample)",
    summary: "Connected calls with talk time and sentiment, where monitoring concepts would apply.",
    keywords: "active calls list connected caller recipient agent intent ticket wait talk time duration sentiment listen whisper barge disconnect",
    body: { kind: "table", columns: Object.values(callCols), rows: [
      { alerts: 1, caller: "+1 503 555 0134", recipient: "Niamh Gallagher", intent: "Refund request", ticket: "#48213", wait: "01:05", talk: "15:42", duration: "16:47", sentiment: "Negative" },
      { alerts: 1, caller: "+44 161 555 0190", recipient: "Hana Sato", intent: "Billing dispute", ticket: "#48207", wait: "00:48", talk: "12:08", duration: "12:56", sentiment: "Negative" },
      { alerts: 1, caller: "+1 718 555 0158", recipient: "Elif Demir", intent: "Fraud report", ticket: "#48199", wait: "00:22", talk: "03:27", duration: "03:49", sentiment: "Neutral" },
      { alerts: 0, caller: "+1 917 555 0126", recipient: "Refund bot", intent: "Refund status", ticket: "#48217", wait: "00:00", talk: "02:10", duration: "02:10", sentiment: "Positive" },
      { alerts: 0, caller: "+61 3 9015 2280", recipient: "Support bot", intent: "Password reset", ticket: "#48219", wait: "00:00", talk: "01:34", duration: "01:34", sentiment: "Neutral" },
      { alerts: 0, caller: "+1 617 555 0171", recipient: "Tomás Ibarra (outbound)", intent: "Callback", ticket: "#48202", wait: "00:00", talk: "06:51", duration: "06:51", sentiment: "Positive" },
    ], footnote: "Showing 6 of 24 sample active calls.", actions: MONITOR_ACTIONS } },
  { id: "missed-calls", dashboard: "call-monitoring", title: "Missed calls list", type: "List", window: "Trailing 30 min",
    summary: "Calls offered to an agent but not answered.",
    keywords: "missed calls list caller recipient intent ticket wait time duration",
    body: { kind: "table", columns: [callCols.caller, callCols.recipient, callCols.intent, callCols.ticket, callCols.wait, callCols.duration], rows: [
      { caller: "+1 415 555 0102", recipient: "Marcus Bell", intent: "Shipping delay", ticket: "#48188", wait: "01:12", duration: "01:32" },
      { caller: "+1 214 555 0144", recipient: "Marcus Bell", intent: "Account access", ticket: "#48181", wait: "00:40", duration: "01:00" },
      { caller: "+44 113 555 0193", recipient: "Niamh Gallagher", intent: "Refund status", ticket: "#48176", wait: "02:05", duration: "02:25" },
      { caller: "+1 305 555 0161", recipient: "Priya Raman", intent: "Partner onboarding", ticket: "#48170", wait: "00:58", duration: "01:18" },
      { caller: "+1 480 555 0115", recipient: "Rory Fitzpatrick", intent: "App crash", ticket: "#48166", wait: "01:31", duration: "01:51" },
    ] } },
  { id: "calls-in-wrap-up", dashboard: "call-monitoring", title: "Calls in wrap-up list", type: "List", window: "Live (sample)",
    summary: "Finished conversations where the agent is still completing after-call work.",
    keywords: "calls in wrap-up list after call work ACW recipient agent caller intent ticket talk time duration",
    body: { kind: "table", columns: [callCols.recipient, callCols.caller, callCols.intent, callCols.ticket, callCols.talk, { key: "duration", label: "Wrap-up duration", mono: true }], rows: [
      { recipient: "Dele Okafor", caller: "+1 702 555 0148", intent: "Plan change", ticket: "#48210", talk: "07:12", duration: "01:52" },
      { recipient: "Sofia Lindqvist", caller: "+46 8 555 0122", intent: "Invoice query", ticket: "#48208", talk: "04:40", duration: "01:15" },
      { recipient: "Kwame Mensah", caller: "+1 404 555 0137", intent: "Order cancel", ticket: "#48205", talk: "09:03", duration: "00:58" },
      { recipient: "Isabel Moreau", caller: "+33 1 55 50 01 66", intent: "Fraud follow-up", ticket: "#48201", talk: "11:26", duration: "00:44" },
      { recipient: "Arjun Mehta", caller: "+1 832 555 0129", intent: "Mobile login", ticket: "#48198", talk: "03:18", duration: "00:21" },
    ] } },

  // Queues
  { id: "queue-overview", dashboard: "call-queue-performance", title: "Queue performance overview", type: "KPI group", window: "Trailing 1 hour",
    summary: "Queue-scoped alerts and pressure indicators.",
    keywords: "alerts calls in queue longest wait time average service level abandonment rate",
    body: { kind: "kpis", metrics: [
      { label: "Alerts", value: "2", detail: "queue scoped", tone: "warn" }, { label: "Calls in queue", value: "7" },
      { label: "Longest wait time", value: "03:14" }, { label: "Avg. service level", value: "72.1%" }, { label: "Abandonment rate", value: "2.1%" },
    ] } },
  { id: "queue-report", dashboard: "call-queue-performance", title: "Queue report", type: "Report", window: "Trailing 1 hour",
    summary: "Per-queue backlog, wait, SLA, abandonment and staffing. Sort to find the failing queue.",
    keywords: "queue report alerts calls in queue oldest in queue estimated wait EWT SLA abandon rate agents available on call in wrap staffing APAC support billing invoicing cancellations finance fraud security general support inbound sales mobile app order management partners",
    body: { kind: "table", columns: [
      { key: "queue", label: "Queue" }, { key: "alerts", label: "Alerts", numeric: true }, { key: "inqueue", label: "Calls in queue", numeric: true },
      { key: "oldest", label: "Oldest in queue", mono: true }, { key: "ewt", label: "Estimated wait", mono: true },
      { key: "sla", label: "SLA %", numeric: true }, { key: "abandon", label: "Abandon rate %", numeric: true },
      { key: "avail", label: "Agents available", numeric: true }, { key: "oncall", label: "Agents on call", numeric: true }, { key: "wrap", label: "Agents in wrap", numeric: true },
    ], rows: [
      { queue: "APAC support", alerts: 0, inqueue: 1, oldest: "01:58", ewt: "01:10", sla: 76.4, abandon: 1.8, avail: 2, oncall: 2, wrap: 0 },
      { queue: "Billing and invoicing", alerts: 1, inqueue: 2, oldest: "03:14", ewt: "02:35", sla: 61.2, abandon: 3.9, avail: 1, oncall: 4, wrap: 1 },
      { queue: "Cancellations", alerts: 1, inqueue: 1, oldest: "02:40", ewt: "02:05", sla: 64.8, abandon: 3.1, avail: 0, oncall: 2, wrap: 1 },
      { queue: "Finance", alerts: 0, inqueue: 0, oldest: "00:00", ewt: "00:00", sla: 88.0, abandon: 0.6, avail: 1, oncall: 1, wrap: 0 },
      { queue: "Fraud and Security", alerts: 0, inqueue: 1, oldest: "01:22", ewt: "01:00", sla: 79.5, abandon: 1.4, avail: 1, oncall: 2, wrap: 1 },
      { queue: "General support", alerts: 0, inqueue: 0, oldest: "00:00", ewt: "00:20", sla: 83.7, abandon: 1.1, avail: 3, oncall: 3, wrap: 1 },
      { queue: "Inbound sales T1", alerts: 0, inqueue: 1, oldest: "00:12", ewt: "00:30", sla: 81.9, abandon: 1.6, avail: 1, oncall: 2, wrap: 0 },
      { queue: "Mobile app", alerts: 0, inqueue: 0, oldest: "00:00", ewt: "00:15", sla: 85.2, abandon: 0.9, avail: 1, oncall: 1, wrap: 0 },
      { queue: "Order management", alerts: 0, inqueue: 1, oldest: "00:37", ewt: "00:45", sla: 77.3, abandon: 2.0, avail: 1, oncall: 1, wrap: 1 },
      { queue: "Partners", alerts: 0, inqueue: 0, oldest: "00:00", ewt: "00:10", sla: 90.4, abandon: 0.4, avail: 1, oncall: 0, wrap: 0 },
    ], footnote: "Calls in queue sum to the 7 waiting calls. Agent columns also sum to 12 available, 18 on call and 5 in wrap-up because each sample agent is primary on one queue.", actions: ["Bulk-move agents between queues"] } },

  // Supporting
  { id: "alerts-activity", dashboard: "supporting", title: "Alerts and activity feed", type: "Report", window: "Today",
    summary: "Alerts and Updates tabs: keyword, excessive handle time, sentiment drop and dead air events with linked tickets.",
    keywords: "alerts activity feed updates keyword excessive handle time sentiment drop dead air time linked ticket summary dismiss listen",
    body: { kind: "feed" } },
  { id: "alert-history", dashboard: "supporting", title: "Alert management and history", type: "Report", window: "Last 7 days",
    summary: "Configured alerts with how often they triggered. Only the agent status alert applies to voice dashboards; the rest are cross-channel examples from the board.",
    keywords: "alert management history alert name metric triggered count 7 days updated status on lunch messaging email queue response backlog",
    body: { kind: "table", columns: [
      { key: "name", label: "Alert name" }, { key: "metric", label: "Metric" }, { key: "channel", label: "Scope" },
      { key: "count", label: "Triggered (7d)", numeric: true }, { key: "updated", label: "Updated", mono: true }, { key: "status", label: "Status" },
    ], rows: [
      { name: "Agent On lunch > 1h", metric: "Agent status duration", channel: "Voice dashboards", count: 4, updated: "2 days ago", status: "Active" },
      { name: "Messaging queue backlog", metric: "Messaging queue size", channel: "Cross-channel example", count: 11, updated: "5 days ago", status: "Active" },
      { name: "Email first response", metric: "Email first response time", channel: "Cross-channel example", count: 3, updated: "1 week ago", status: "Paused" },
      { name: "Email backlog growth", metric: "Email backlog", channel: "Cross-channel example", count: 0, updated: "1 week ago", status: "Draft" },
    ] } },
  { id: "alert-configuration", dashboard: "supporting", title: "Alert configuration", type: "Workflow concept",
    summary: "How an alert would be defined in the concept. Described only; nothing here sends notifications.",
    keywords: "alert configuration metric filter group status threshold duration email Slack recipients target dashboard notification",
    body: { kind: "doc", points: [
      { title: "Condition", text: "Pick a metric, optional filter and group, and a status, for example agent status is On lunch." },
      { title: "Threshold and duration", text: "Trigger when the value crosses a threshold for a set duration, for example longer than 1 hour." },
      { title: "Recipients", text: "Proposed email and Slack recipients. Shown on the board as configuration fields, not as a working integration." },
      { title: "Target dashboard", text: "Choose which real-time dashboard shows the alert count and feed." },
      { title: "Display thresholds", text: "Reviewer feedback asked for row highlighting, e.g. turn red when talk time exceeds X minutes, and filters like handle time over 90 seconds." },
    ] } },
  { id: "team-scoreboard", dashboard: "supporting", title: "T1 Support agents scoreboard", type: "Report", window: "Trailing 30 min",
    summary: "Custom team report built from human-agent activity columns, with a draft, publish and embed workflow.",
    keywords: "custom team report scoreboard T1 support embeddable embed draft publish human agent columns",
    body: { kind: "table", columns: [
      { key: "agent", label: "Agent" }, { key: "status", label: "Call activity" }, { key: "answered", label: "Answered calls", numeric: true },
      { key: "missed", label: "Missed calls", numeric: true }, { key: "oncalls", label: "Time on calls", mono: true }, { key: "wrap", label: "Time in wrap-up", mono: true },
    ], rows: HUMAN_AGENT_ROWS.slice(0, 6).map(r => ({ agent: r.agent, status: r.status, answered: r.answered, missed: r.missed, oncalls: r.oncalls, wrap: r.wrap })),
      footnote: "Team of 6 sample agents, filtered from the human agents report. Workflow concept: Draft, Publish, Embed.", actions: ["Publish", "Copy embed code"] } },
  { id: "dashboard-customization", dashboard: "supporting", title: "Layout and column customization", type: "Workflow concept",
    summary: "Configuration shown on the agent dashboard, applicable to all four dashboards.",
    keywords: "customise layout show hide order columns trailing time window filters title background drop shadow border multi-select change status manage queues",
    body: { kind: "doc", points: [
      { title: "Customize layout", text: "Edit mode with pending change count, Cancel and Save. Sections can be added, reordered, collapsed or expanded for wallboards." },
      { title: "Widget settings", text: "Title, background, drop shadow, border type and trailing time window (e.g. 30 min, 1 hour, 2 hours)." },
      { title: "Columns", text: "Hide, show and order columns. Reviewer feedback: every column sortable across the full data set." },
      { title: "Multi-select actions", text: "Select agents to change status or manage queues. Concept only; this page performs no changes." },
      { title: "Drill-downs", text: "Overview tiles link into dashboards with filters applied, including all calls holding in a given queue." },
    ] } },
  { id: "permissions", dashboard: "supporting", title: "Permissions", type: "Governance summary",
    summary: "Who can see which data and who can act. Governance documentation, not a report.",
    keywords: "permissions roles role-based access analytics data scope visibility monitoring routing actions governance",
    body: { kind: "doc", points: [
      { title: "Report data scope", text: "Analytics permissions decide which agents, queues and teams a viewer can see in real-time reports." },
      { title: "Monitoring actions", text: "Listen, whisper, barge and disconnect are separate permissions from viewing data." },
      { title: "Routing actions", text: "Changing agent status or queue membership is gated separately from analytics access." },
      { title: "Visibility boundaries", text: "Role-based access keeps team leads within their teams; this page does not change any role." },
    ] } },
  { id: "admin-copilot", dashboard: "supporting", title: "Admin Copilot panel", type: "Workflow concept",
    summary: "An assistant panel with suggested prompts. Not a separate report.",
    keywords: "admin copilot AI assistant suggestions top agents to coach lowest performing queues at-risk tickets",
    body: { kind: "doc", points: [
      { title: "Suggested prompts", text: "Show top agents to coach. Open lowest performing queues. View most at-risk tickets." },
      { title: "Disclaimer", text: "The board labels output as AI-generated content that can be inaccurate and should be reviewed." },
    ] } },
];

export const NAV_ONLY_LABELS = ["Q1 usage report", "AI agents", "Agents", "Realtime metrics", "Incoming tickets", "Tickets in standard queue", "Tickets in custom queue", "Standard queue wait time", "Ticket progress", "Ticket status", "Customer wait times", "Ticket progress by brand", "Agent productivity", "Agent availability", "Agent efficiency", "Agent productivity by brand", "Calls in progress", "Agents on calls", "Call queues", "Omnichannel monitoring", "SLA achievement", "My performance", "Conversations"];

export function findReport(id: string | null) {
  return REPORTS.find(r => r.id === id);
}

export function searchReports(query: string) {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return REPORTS;
  return REPORTS.filter(r => {
    const dash = DASHBOARDS.find(d => d.id === r.dashboard)?.title ?? "";
    const cols = r.body.kind === "table" ? r.body.columns.map(c => c.label).join(" ") : r.body.kind === "kpis" ? r.body.metrics.map(m => m.label).join(" ") : "";
    const hay = `${r.title} ${dash} ${r.type} ${r.summary} ${r.keywords} ${cols}`.toLowerCase();
    return terms.every(t => hay.includes(t));
  });
}

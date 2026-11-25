export type RoomId = "executive-overview" | "architecture-integrations" | "ai-automation" | "agent-experience";

export type DepotRoom = {
  id: RoomId;
  n: string;
  title: string;
  short: string;
  href: string;
  summary: string;
  audience: string;
  sections: { id: string; label: string }[];
};

export const ROOMS: DepotRoom[] = [
  {
    id: "executive-overview", n: "01", title: "Executive Overview", short: "Executive", href: "/rooms/executive-overview",
    summary: "Explore connected service scenarios and customer-reported results.",
    audience: "CX leaders, executive sponsors",
    sections: [
      { id: "before-after", label: "Before and after" },
      { id: "customer-proof", label: "Customer proof" },
    ],
  },
  {
    id: "architecture-integrations", n: "02", title: "Architecture & Integrations", short: "Architecture", href: "/rooms/architecture-integrations",
    summary: "Explore the Amazon Connect foundation, Zendesk integration points, identity, data flow, and deployment boundaries.",
    audience: "Platform architects, IT, security",
    sections: [
      { id: "zendesk-architecture-overview", label: "Zendesk Architecture Overview" },
      { id: "explorer", label: "Architecture explorer" },
      { id: "call-to-ticket", label: "Call to ticket" },
      { id: "identity", label: "Identity and access" },
      { id: "deployment", label: "CloudFormation" },
      { id: "integration-lambdas", label: "Integration functions" },
      { id: "live-flow", label: "Live data flow" },
    ],
  },
  {
    id: "ai-automation", n: "03", title: "AI & Automation", short: "AI", href: "/rooms/ai-automation",
    summary: "Walk the AI layers across a call: self-service, escalation, agent assist, wrap-up, and quality.",
    audience: "Operations, AI program owners",
    sections: [
      { id: "ai-walkthrough", label: "Call-length walkthrough" },
      { id: "capability-status", label: "Capability status" },
      { id: "quality-paths", label: "QA and Contact Lens" },
      { id: "orchestration", label: "Orchestration concepts" },
    ],
  },
  {
    id: "agent-experience", n: "04", title: "Agent Experience", short: "Agent", href: "/rooms/agent-experience",
    summary: "A guided Agent Workspace simulation: ring, context, conversation, wrap-up, and supervisor view.",
    audience: "Agents, team leads, supervisors",
    sections: [
      { id: "workspace-sim", label: "Workspace simulation" },
      { id: "ticket-lifecycle", label: "Ticket lifecycle" },
      { id: "supervisor", label: "Supervisor workflows" },
      { id: "demo-assets", label: "Demo assets" },
    ],
  },

];

export const roomById = (id: RoomId) => ROOMS.find((r) => r.id === id)!;
export const roomByPath = (path: string) => ROOMS.find((r) => r.href === path);

/** Non-room routes, labeled for breadcrumbs and recents. */
export const ROUTE_LABELS: Record<string, { label: string; parent?: string }> = {
  "/": { label: "Home" },
  "/site-map": { label: "Site Map" },
  "/demos": { label: "Demos" },
  "/navigate-2": { label: "Demo Now", parent: "/demos" },
  "/demos/journey": { label: "Demo Journey", parent: "/demos" },
  "/demos/moments": { label: "Demo Moments", parent: "/demos" },
  "/demos/instance-details": { label: "Instance details", parent: "/demos" },
  "/demos/brief": { label: "Demo Research", parent: "/demos" },
  "/demos/nuggets": { label: "Demo Nuggets", parent: "/demos" },
  "/architecture": { label: "Architecture" },
  "/architecture/amazon-connect-iac": { label: "Amazon Connect Infrastructure as Code", parent: "/architecture" },
  "/architecture/components": { label: "Components", parent: "/architecture" },
  "/architecture/workload-layers": { label: "Capabilities · Amazon Connect Workload Layers", parent: "/" },
  "/architecture/system-overview": { label: "Detailed System Overview & Data Flow", parent: "/architecture" },
  "/sales": { label: "Sales" },
  "/sales/contact-center-vs-voice": { label: "Contact Center vs. Voice", parent: "/sales" },
  "/pricing": { label: "Pricing", parent: "/sales" },
  "/sell-sheet": { label: "Sell Sheet", parent: "/sales" },
  "/sales/use-cases-by-vertical": { label: "Use Cases", parent: "/sales" },
  "/resources": { label: "Resources" },
  "/resources/evolution-of-zendesk": { label: "Evolution of Zendesk", parent: "/resources" },
  "/features/real-time-voice-translation": { label: "Real-Time Voice Translation", parent: "/#features" },
  "/features/livesync": { label: "LiveSync", parent: "/#features" },
  "/features/data-analytics-integration": { label: "Data & Analytics Integration", parent: "/#features" },
  "/resources/zcc-aws": { label: "ZCC-AWS", parent: "/resources" },
  "/resources/zcc-supervisor": { label: "ZCC Supervisor", parent: "/resources" },
  "/resources/aws-permissions-summary": { label: "AWS Permissions Summary", parent: "/resources" },
  "/resources/whats-new": { label: "What's New?", parent: "/resources" },
  "/resources/contact-flow-agentic-cx-designer": { label: "Contact Flow to Agentic CX Designer", parent: "/resources" },
  "/resources/agentic-cx-designer-nodes": { label: "Agentic CX Designer Nodes", parent: "/resources" },
  "/resources/compliance": { label: "Compliance Hub", parent: "/resources" },
  "/resources/community-monitor": { label: "Community Monitor", parent: "/resources" },
  "/resources/tools/amazon-connect-endpoint-test": { label: "Amazon Connect Endpoint Test Utility", parent: "/resources" },
  "/resources/amazon-connect-coverage": { label: "Amazon Connect Telecom Country Coverage", parent: "/resources" },
  "/resources/resporg-number-porting": { label: "RespOrg & Number Porting", parent: "/resources" },
  "/resources/stir-shaken": { label: "Capabilities · STIR/SHAKEN", parent: "/" },
  "/resources/ai-agent-voices": { label: "AI Agent Voices", parent: "/resources" },
  "/resources/real-time-dashboards": { label: "Real-time Dashboards (Coming Soon)", parent: "/resources" },
  "/resources/tools/feature-matrix-asset-catalog": { label: "Feature Matrix & Asset Catalog", parent: "/resources" },
  "/resources/objection-handling": { label: "Objection Handling", parent: "/resources" },
  "/resources/compete": { label: "Compete", parent: "/resources" },
  "/resources/compete/five9": { label: "Five9", parent: "/resources/compete" },
  "/resources/how-it-works": { label: "How it works (Detailed)", parent: "/" },
  "/resources/routing": { label: "Routing", parent: "/resources" },
  "/resources/callback": { label: "Callback", parent: "/resources" },
  "/resources/outbound-dialers": { label: "Outbound Dialers", parent: "/resources" },
  "/resources/supervisor-command-center": { label: "Supervisor Command Center", parent: "/resources" },
  "/agenda": { label: "Demo Agenda", parent: "/demos" },
  ...Object.fromEntries(ROOMS.map((r) => [r.href, { label: r.title, parent: "/rooms" }])),
  "/rooms": { label: "Rooms" },
};

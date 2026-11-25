import { DEMO_URL, FAQ, RESOURCES, USE_CASES } from "@/data/content";
import { FEATURE_REGISTRY } from "@/data/feature-registry";
import { VIDEO_HIGHLIGHTS, WALKTHROUGH_URL } from "@/data/video-highlights";
import { BLUEPRINT_DESCRIPTION } from "@/data/demo-blueprint";
import { ROOMS } from "@/data/depot-rooms";
import { COMPARISON_PATH, COMPARISON_TITLE } from "@/data/voice-comparison";
import { navigationLabel } from "./navigation";
import { destinationAccess, maySearchDestination } from "./access-policy";
import { REPORTS as REALTIME_REPORTS } from "@/lib/realtime-reports";
import { ZCC_AWS_TOPICS } from "@/data/zcc-aws";

export type SearchGroup = "Pages" | "Sections" | "Features" | "Use cases" | "FAQ" | "Video highlights" | "Resources";
export type SearchEntry = { id: string; group: SearchGroup; title: string; description: string; keywords?: string; href: string; external?: boolean; access?: "public" | "presenter" };

const page = (id: string, title: string, href: string, description: string, keywords = ""): SearchEntry => ({ id: `page-${id}`, group: "Pages", title, href, description, keywords });
const sec = (id: string, title: string, href: string, description: string, keywords = ""): SearchEntry => ({ id: `section-${id}`, group: "Sections", title, href, description, keywords });

const PAGES: SearchEntry[] = [
  page("amazon-connect-iac", "Amazon Connect Infrastructure as Code", "/architecture/amazon-connect-iac", "Terraform, GitHub Actions and governed CI/CD for repeatable Amazon Connect changes.", "HCL infrastructure code OIDC IAM import state drift approval plan CloudFormation"),
  ...["architecture", "delivery", "examples", "adoption", "positioning", "sources"].map(section => sec(`connect-iac-${section}`, `Amazon Connect IaC · ${section}`, `/architecture/amazon-connect-iac#${section}`, "Explore governed infrastructure delivery, illustrative Terraform examples and implementation boundaries.")),
  page("data-analytics-integration", "Data & Analytics Integration", "/features/data-analytics-integration", "Explore governed contact center data pipelines, BI destinations and a local Amazon Connect data simulation.", "Power BI Tableau QuickSight Snowflake Databricks Redshift S3 metrics agent events streaming data lake"),
  ...["architecture", "destinations", "data-domains", "governance", "demo", "sources"].map(section => sec(`data-analytics-${section}`, `Data & Analytics · ${section.replace(/-/g, " ")}`, `/features/data-analytics-integration#${section}`, "Explore illustrative contact center data delivery, governance and BI integration patterns.")),
  page("livesync", "LiveSync", "/features/livesync", "Explore a fictional hotel-booking simulation, AWS Live Sync architecture and customer-approved frontend actions. Not a confirmed native Zendesk integration.", "live sync touchpoint agentic CX designer context command handlers"),
  ...["explore-feature", "launch-demo", "safety", "sources"].map(section => sec(`livesync-${section}`, `LiveSync · ${{ "explore-feature": "Explore Feature", "launch-demo": "Launch Demo", safety: "Guardrails", sources: "Sources" }[section]}`, `/features/livesync#${section}`, "Explore LiveSync's illustrative architecture, local demonstration and implementation boundaries.")),
  page("real-time-voice-translation", "Real-Time Voice Translation", "/features/real-time-voice-translation", "Explore the Zendesk Contact Center EAP with a two-way Spanish and English call simulation, language reference, architecture and verified limitations.", "multilingual translation languages voice EAP"),
  ...["explore", "demo", "architecture", "requirements", "sources"].map(section => sec(`voice-translation-${section}`, `Voice Translation · ${section === "demo" ? "Launch Demo" : section[0].toUpperCase() + section.slice(1)}`, `/features/real-time-voice-translation#${section}`, "Explore the voice translation simulation and feature-specific EAP documentation.")),
  page("evolution-zendesk", "Evolution of Zendesk", "/resources/evolution-of-zendesk", "Explore Zendesk's evolution from its early SaaS service products through the connected suite and today's AI-powered resolution platform, with interactive milestones and source links.", "history timeline acquisitions product evolution SaaS Zendesk Suite AI agentic resolution platform Zopim BIME Base Smooch Tymeshift Klaus Ultimate Local Measure HyperArc Unleash"),
  sec("evolution-timeline", "Zendesk evolution timeline", "/resources/evolution-of-zendesk#timeline", "Step through company milestones, product launches and acquisitions from 2007 to 2026."),
  sec("evolution-eras", "Zendesk platform eras", "/resources/evolution-of-zendesk#eras", "Explore the SaaS foundation, connected suite and AI & resolution eras."),
  sec("evolution-sources", "Zendesk historical sources", "/resources/evolution-of-zendesk#sources", "Read the source context and original Zendesk announcements."),
  page("compliance", "Compliance Hub", "/resources/compliance", "Explore compliance considerations, shared responsibility, and educational PCI DSS, HIPAA and TCPA scenarios.", "security governance privacy GDPR CCPA CPRA SOC 2 consent recording encryption audit data residency"),
  sec("compliance-frameworks", "Compliance framework explorer", "/resources/compliance#frameworks", "Search twelve compliance and governance topics, safeguards and implementation responsibilities.", "PCI DSS HIPAA TCPA GDPR SOC 2 privacy"),
  sec("compliance-journey", "Compliance journey", "/resources/compliance#journey", "Explore five control checkpoints from caller entry through storage and reporting.", "customer IVR AI agent audit"),
  sec("compliance-lab", "Compliance demo lab", "/resources/compliance#lab", "Evaluate illustrative payment, healthcare and outbound readiness checklists. No real enforcement or regulatory decision.", "PCI HIPAA TCPA simulation"),
  sec("compliance-matrix", "Compliance responsibility matrix", "/resources/compliance#matrix", "Separate Zendesk, AWS and customer responsibilities and required verification.", "contracts scope BAA shared responsibility"),
  sec("compliance-sources", "Official compliance resources", "/resources/compliance#sources", "Official Zendesk, AWS and regulatory sources for current validation.", "Trust Center FCC HHS PCI EU"),
  page("zcc-aws", "ZCC-AWS", "/resources/zcc-aws", "Interactive Zendesk and Amazon Connect integration diagrams: Contact Lens, streams, rules, ticket writeback, AI, knowledge, reporting and governance.", "AWS Lambda Kinesis EventBridge SAML Cognito CloudFormation simulations architecture"),
  page("zcc-supervisor", "ZCC Supervisor", "/resources/zcc-supervisor", "Executive guide to Zendesk Contact Center and Amazon Connect supervisor capabilities: operating controls, queue visibility, live coaching, Contact Lens intelligence and governance.", "supervisor flows hours queues agents teams proficiencies routing monitoring barge recordings transcripts sentiment rules alerts workforce schedules adherence coaching"),
  page("aws-permissions-summary", "AWS Permissions Summary", "/resources/aws-permissions-summary", "Explore the supplied AWS service permission inventory, listed restrictions, and source-linked IAM guidance. A document snapshot, not a verified live policy export.", "AWS IAM permissions service actions wildcard explicit deny boundaries policies Zendesk Contact Center AWS role access analyzer simulator Service Authorization Reference"),
  page("contact-flow-agentic-cx", "Contact Flow to Agentic CX Designer", "/resources/contact-flow-agentic-cx-designer", "Interactive map of how the Amazon Connect Agentic CX block connects a parent contact flow to Designer application flows and returns outcomes. Separate illustrative examples, not a connected deployment.", "Amazon Connect Customer Agentic CX Designer application flow handoff Default Escalation Error Idle timeout context variables contact flow integration"),
  page("agentic-cx-designer-nodes", "Agentic CX Designer Nodes", "/resources/agentic-cx-designer-nodes", "Browse 15 Amazon Connect Agentic CX Designer nodes with examples, configuration guidance, and AWS documentation.", "basic user choice user input generative journey generative text knowledge base live sync define loop split data request transform escalate exit application redirect"),
  page("whats-new", "What's New?", "/resources/whats-new", "Browse recent Amazon Connect updates from the official AWS feed and open the LinkedIn community group.", "amazon connect release notes changelog documentation updates AWS RSS LinkedIn community"),
  page("site-map", "Site Map", "/site-map", "Search a visual directory of every page, demo room and detailed guide section.", "navigation sitemap map find browse directory all pages content"),
  page("contact-center-vs-voice", COMPARISON_TITLE, COMPARISON_PATH, "Compare solution fit, routing, AI, operations, costs and migration considerations. Includes an interactive discovery guide.", "Zendesk Talk Voice versus vs CCaaS comparison qualification migration summary"),
  page("home", "Overview", "/", "Zendesk Contact Center platform story, how it works, and features.", "home start platform section summary"),
  page("demos", "Demos", "/demos", "Demo Blueprint and guided click-through.", "demo approach storyline stages"),
  page("navigate-2", "Navigate 2.0", "/navigate-2", "Explore fictional real-estate lead routing, follow-up, agent workspace and sample analytics in an eight-scene guided demonstration.", "Zillow Follow Up Boss CRM broadcast round robin weighted ZIP territory luxury real estate leads agent routing simulation pilot"),
  page("demo-journey", "Demo Journey", "/demos/journey", "Build an editable customer journey, choose its resolution path, preview browser narration, and play a simulated contact center experience. Save or import the journey as JSON.", "journey studio industry templates branches dialogue voice design simulation JSON import export"),
  page("demo-moments", "Demo Moments", "/demos/moments", "Present and customize a nine-moment customer call journey from AI assistance through a contextual handoff to a live agent.", "call journey demo moments AI agent intent routing handoff live agent playback print PDF editable"),
  page("demo-nuggets", "Demo Nuggets", "/demos/nuggets", "Play Voice Copilot, Voice QA, Voice AI Agents, and video calling and screen sharing simulations with optional ElevenLabs narration.", "animated capabilities play pause replay nuggets voice copilot quality assurance agents video screen share narration"),
  page("instance", "Demo Instance Details", "/demos/instance-details", "Details for the shared demo instance.", "environment sandbox login setup"),
  page("demo-brief", "Demo Research", "/demos/brief", "Research a company using current public sources and download a cited demo-preparation report as a PDF. Sign-in required.", "company research logo website region audience role demo brief PDF report"),
  page("pitch-deck", "Pitch Deck", "/resources#pitch-deck", "View and download the uploaded product deep-dive slides. Sign-in required.", "pitch deck presentation product deep dive slides resources"),
  page("architecture", "Architecture", "/architecture", "Amazon Connect, Lambda, system data flow, and core components.", "aws technical"),
  page("contact-center-components", "Understanding Contact Center components", "/architecture/components", "Interactive component map, customer AWS data boundary and corporate-to-Zendesk SAML sign-in sequence.", "Amazon Connect Cognito AWS SSO SAML identity IdP MFA Okta Entra Google Workspace privacy"),
  page("sales", "Sales", "/sales", "Use cases, customer examples and go-to-market guidance.", "gtm business value"),
  page("use-cases-by-vertical", "Use Cases", "/sales/use-cases-by-vertical", "Explore five cross-industry starting scenarios plus 45 curated use cases across nine industries, with workflows, architecture, demo steps and discovery questions.", "top use cases cross industry industry vertical financial healthcare government travel telecommunications utilities nonprofit pharma electronics scenario demo discovery"),
  page("sell-sheet", "Sell Sheet", "/sell-sheet", "Signed-in access to the internal Zendesk Contact Center sales guide.", "sales guide enablement internal"),
  page("pricing", "Pricing", "/pricing", "Signed-in pricing and packaging guidance for the three Contact Center buying paths.", "commercial contract Amazon AWS sign in"),
  page("resources", "Resources", "/resources", "Official documentation, agent knowledge, news, pitch deck, FAQ and the confidential roadmap.", "docs documentation help center"),
  page("feature-matrix-asset-catalog", "Feature Matrix & Asset Catalog", "/resources/tools/feature-matrix-asset-catalog", "Internal workbook clone with six searchable sections, source synchronization and link-check status. Presenter Mode and sign-in required.", "resources tools feature matrix asset catalog demo society workbook sheets sync"),
  page("amazon-connect-endpoint-test", "Amazon Connect Endpoint Test Utility", "/resources/tools/amazon-connect-endpoint-test", "Run the official AWS endpoint utility and learn to check browser media access, regional latency and network connectivity from an agent workstation.", "resources tools WebRTC microphone speaker headset firewall proxy VPN latency connectivity test troubleshooting remote agent manager JSON"),
  page("ai-agent-voices", "AI Agent Voices", "/resources/ai-agent-voices", "Compare and preview AI voice catalogs from Amazon Nova Sonic, ElevenLabs, Deepgram, and OpenAI, including documented languages and accents.", "AI agent voices AI voice voice talent preview sample accent language Amazon Nova Sonic ElevenLabs Deepgram OpenAI"),
  page("real-time-dashboards", "Real-time Dashboards (Coming Soon)", "/resources/real-time-dashboards", "Explore every report in the real-time dashboard concept: call center overview, agent call activity, call monitoring and call queue performance. Sample data only; availability has not been announced.", "real time realtime dashboards agents AI agents live calls queues call journey service level SLA occupancy wrap-up missed calls waiting calls alerts status history scoreboard permissions operational monitoring coming soon concept preview"),
  page("amazon-connect-coverage", "Amazon Connect Telecom Country Coverage", "/resources/amazon-connect-coverage", "View the live AWS Amazon Connect telecoms country coverage guide for DID, toll-free, porting, outbound and multi-carrier availability.", "AWS Amazon Connect telephony country coverage DID direct inward dial toll free carrier multi-carrier porting phone numbers PDF"),
  page("compete", "Compete", "/resources/compete", "Signed-in competitor enablement library for presenters.", "competition competitors battle cards sales"),
  page("compete-five9", "Five9 battle card", "/resources/compete/five9", "Signed-in Five9 competitive guidance and source notes.", "compete competitor battlecard Five9"),
  page("objection-handling", "Objection Handling", "/resources/objection-handling", "Internal conversation guidance for signed-in presenters.", "objection handling"),
  page("agenda", "Demo Agenda", "/agenda", "Signed-in area for preparing and presenting customer agendas.", "today’s agenda sign in presentation meeting"),
];

const SECTIONS: SearchEntry[] = [
  ...ZCC_AWS_TOPICS.map(topic => sec(`zcc-aws-${topic.id}`, `ZCC-AWS · ${topic.title}`, `/resources/zcc-aws#${topic.id}`, topic.summary, "Zendesk AWS integration simulation")),
  sec("catalog-feature-availability", "Feature Availability", "/resources/tools/feature-matrix-asset-catalog#feature-availability", "Internal workbook section. Presenter Mode and sign-in required.", "feature matrix readiness"),
  sec("catalog-asset-catalog", "Asset Catalog", "/resources/tools/feature-matrix-asset-catalog#asset-catalog", "Internal workbook section. Presenter Mode and sign-in required.", "assets library"),
  sec("catalog-external-logins", "External Logins · credentials excluded", "/resources/tools/feature-matrix-asset-catalog#external-logins", "Internal system directory. Presenter Mode and sign-in required; no credentials are served.", "external systems access"),
  sec("catalog-storylane-library", "Storylane Library", "/resources/tools/feature-matrix-asset-catalog#storylane-library", "Internal workbook section. Presenter Mode and sign-in required.", "storylane guided demos"),
  sec("catalog-reprise-library", "Reprise Library · Deprecated", "/resources/tools/feature-matrix-asset-catalog#reprise-library", "Historical internal workbook section. Presenter Mode and sign-in required.", "reprise deprecated migration"),
  sec("catalog-maintenance-tracker", "Maintenance & Upkeep Tracker", "/resources/tools/feature-matrix-asset-catalog#maintenance-tracker", "Internal workbook section. Presenter Mode and sign-in required.", "maintenance upkeep"),
  sec("catalog-link-results", "Catalog Link Validation", "/resources/tools/feature-matrix-asset-catalog#link-results", "Protected link-check results for signed-in Presenters.", "links broken validation"),
  sec("pricing-bundle", "Contact Center bundle", "/pricing#bundle", "Protected pricing guidance. Presenter Mode and sign-in required.", "pricing bundle"),
  sec("pricing-byoa", "Bring your own Amazon", "/pricing#byoa", "Protected pricing guidance. Presenter Mode and sign-in required.", "pricing BYOA"),
  sec("pricing-team", "Contact Center Team", "/pricing#team", "Protected pricing guidance. Presenter Mode and sign-in required.", "pricing team"),
  sec("platform", "Platform", "/#platform", "Pillars of the unified contact center platform.", "pillars overview"),
  sec("how-it-works", "How it works", "/#how-it-works", "Call journey from customer to Agent Workspace.", "journey voice"),
  sec("features", "Explore the power of Zendesk Contact Center", "/#features", "Search voice, AI, agent experience, operations, architecture and security capabilities.", "features capabilities explorer"),
  sec("demo-agenda", "Demo Blueprint", "/demos#agenda", BLUEPRINT_DESCRIPTION, "demo approach stages storyline methodology blueprint 30 45 60 minutes copilot QA"),
  sec("demo-click-through", "Demo Click-Through", "/demos#guided-demo", "Play the embedded Zendesk Contact Center walkthrough.", "storylane interactive guided demo"),
  sec("nugget-copilot", "Voice Copilot simulation", "/demos/nuggets#voice-copilot", "Simulate a returns call, recognized intent and in-call knowledge guidance.", "demo nuggets refund transcript returns neutral sentiment quick answer"),
  sec("nugget-library", "Demo Nuggets library", "/demos/nuggets#library", "Browse Voice Copilot, Voice QA, Voice AI Agents, and video calling and screen sharing demos.", "feature simulations library"),
  sec("nugget-voice-qa", "Voice QA simulation", "/demos/nuggets#voice-qa", "Illustrate a quality review with churn-risk, product-issue and exceptional-service spotlights.", "demo nuggets quality assurance spotlight call recording review"),
  sec("nugget-voice-ai", "Voice AI Agents simulation", "/demos/nuggets#voice-ai-agents", "Simulate a replacement conversation with staged pickup and notification actions.", "demo nuggets customer confirmation automation animated voice agent"),
  sec("nugget-video", "Video calling & screen sharing simulation", "/demos/nuggets#video-screen-sharing", "Invite a customer to video, preview audio and camera, and share a prepared setup window while retaining ticket context.", "demo nuggets video call window sharing customer agent ElevenLabs narration"),
  sec("journey", "Call journey", "/#how-it-works", "From Amazon Connect to the Zendesk agent experience.", "flow"),
  sec("data-flow", "Architecture & data flow", "/architecture#data-flow", "Agent controls, customer context, and call records flows.", "lambda api gateway cognito ctr"),
  sec("components", "Core components", "/architecture#components", "Amazon Connect, app, identity, CloudFormation.", "cognito saml lambdas"),
  sec("component-connect", "Amazon Connect · Architecture panel", "/architecture#component-connect", "Core component panel: telephony, contact routing, and the customer's AWS Connect instance.", "voice chat queues contact flows routing"),
  sec("component-app", "Contact Center app · Architecture panel", "/architecture#component-app", "Core component panel: the Zendesk-built agent interface for calls, messages, and dashboards.", "agent interface omnichannel AI tools supervisor dashboard call controls"),
  sec("component-identity", "Identity and sign-in · Architecture panel", "/architecture#component-identity", "Core component panel: Cognito user accounts, Zendesk SAML sign-in, and the corporate identity provider.", "Cognito user pool SAML 2.0 SSO corporate MFA policies IdP Okta Entra Google Workspace"),
  sec("component-cloudformation", "CloudFormation · Architecture panel", "/architecture#component-cloudformation", "Core component panel: automated AWS resource deployment, permissions, and stack lifecycle.", "automated setup AWS permissions stack lifecycle IAM roles Lambda functions streaming connections infrastructure template"),
  sec("use-cases", "Use cases", "/sales#use-cases", "Customer scenarios and outcomes.", "scenarios value"),
  sec("outcomes", "Customer outcomes", "/sales#outcomes", "Proof points from customers.", "stats TELUS SupportZebra Good Meal"),
  sec("faq", "FAQ", "/resources#faq", "Common customer questions.", "questions"),
  sec("library", "Resource library", "/resources#library", "Browse and filter the official documentation collection.", "documentation articles"),
  sec("quick-connects", "Quick Connects · Amazon Connect", "/#quick-connects", "Configure reusable destinations for phone number, user, queue and chat flow transfers, then associate them with queues so agents can use them.", "Amazon Connect routing transfer quick connect phone number user agent queue flow CCP Contact Control Panel transfer flow chat destination"),
  sec("screen-recording", "Agent screen recording · Amazon Connect", "/#screen-recording", "Enable agent desktop recordings for contact flows, review completed contacts alongside voice and transcripts, and configure rule-based redaction for sensitive windows.", "Amazon Connect screen recording desktop agent quality management coaching compliance S3 KMS contact flow redaction URL window title security profile transcript voice recording completed contact"),
];

const SEARCH_ENTRIES: SearchEntry[] = [
  ...ROOMS.map((r) => page(`room-${r.id}`, `Room ${r.n} · ${r.title}`, r.href, r.summary, `room ${r.audience}`)),
  ...ROOMS.flatMap((r) => r.sections.map((x) => sec(`room-${r.id}-${x.id}`, `${x.label} · ${r.title}`, `${r.href}#${x.id}`, r.summary, "room"))),
  ...PAGES,
  ...SECTIONS,
  ...REALTIME_REPORTS.map(report => sec(`realtime-${report.id}`, `${report.title} · Dashboard concept`,
    `/resources/real-time-dashboards?report=${report.id}`,
    `${report.summary} Design concept with fictional sample data.`, report.keywords)),
  ...FEATURE_REGISTRY.map((f) => ({ id: `feature-${f.id}`, group: "Features" as const, title: f.title, description: f.description, keywords: [...f.aliases, ...f.keywords, f.outcome, f.customerProblem, ...f.industries].join(" "), href: `/?feature=${encodeURIComponent(f.id)}#features` })),
  ...USE_CASES.map((u, i) => ({ id: `usecase-${i}`, group: "Use cases" as const, title: u.t, description: u.scenario, keywords: [...u.outcome, ...u.enables].join(" "), href: "/sales#use-cases" })),
  ...FAQ.map(([q, a], i) => ({ id: `faq-${i}`, group: "FAQ" as const, title: q, description: a, href: "/resources#faq" })),
  ...VIDEO_HIGHLIGHTS.map((v, i) => ({ id: `video-${i}`, group: "Video highlights" as const, title: v.title, description: `${v.time} · ${v.highlight}`, keywords: v.transcript, href: `${WALKTHROUGH_URL}&t=${v.start}s`, external: true })),
  { id: "guided-demo", group: "Resources", title: "Launch guided demo", description: "Interactive Storylane click-through of Zendesk Contact Center.", keywords: "storylane", href: DEMO_URL, external: true },
  ...RESOURCES.filter((r) => r.url !== DEMO_URL).map((r) => ({ id: `res-${r.id}`, group: "Resources" as const, title: r.title, description: `${r.category} · ${r.kind}`, href: r.url, external: true, access: r.kind === "Internal" ? "presenter" as const : "public" as const })),
];

// Keep former names searchable while showing the approved navigation labels.
export const SEARCH_INDEX: SearchEntry[] = SEARCH_ENTRIES.map(entry => {
  const label = navigationLabel(entry.href);
  const labeled = label ? { ...entry, title: label, keywords: `${entry.keywords ?? ""} ${entry.title}` } : entry;
  return entry.access === "presenter" || destinationAccess(entry.href) === "presenter"
    ? { ...labeled, description: "Presenter Mode and sign-in required.", keywords: `${labeled.title} ${entry.title} internal presenter` }
    : labeled;
});

export type SearchScope = "accessible" | "public" | "presenter";
export function accessibleSearchEntries(authenticated: boolean, presenter: boolean, scope: SearchScope = "accessible") {
  return SEARCH_INDEX.filter(entry => maySearchDestination(entry.href, authenticated, presenter)
    && (entry.access !== "presenter" || (authenticated && presenter))
    && (scope === "accessible" || (entry.access ?? destinationAccess(entry.href)) === scope));
}

export const SEARCH_GROUPS: SearchGroup[] = ["Pages", "Sections", "Features", "Use cases", "FAQ", "Video highlights", "Resources"];

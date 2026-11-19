export const DEMO_URL = "https://zendesk.storylane.io/share/contactcenter-feb2026-en-us";
const HC = "https://support.zendesk.com/hc/en-us/";
export const LINKS = {
  contactCenterHub: "https://zendesk.seismic.com/apps/doccenter/7539bb8b-0524-4a3d-8d95-ac543d21e4d0/doc/%25252Fdd75de31f7-c9a0-f233-6a1e-9d7fc11fa278%25252FdfOTE0MzE2NTctOTE3Yy00NmQ2LTkwMjItNjA3OWZiZGI4YmNi%25252CPT0%25253D%25252CWmVuZGVzayBmb3IgQ29udGFjdCBDZW50ZXI%25253D%25252FdfNzU1OTBmOWMtNzk3NC00ZTg0LTlhOWEtZTRjYzAwNjI3NmZi%25252CPT0%25253D%25252CUHJvZHVjdCB8IFNvbHV0aW9uIGxldmVs%25252Flf076b0e11-5737-4ea6-98c4-450a57427dea//",
  product: "https://www.zendesk.com/service/contact-center/",
  resolution: "https://www.zendesk.com/au/blog/zendesk-insights/innovation/advancing-resolution-platform/",
  marketplace: "https://www.zendesk.com/marketplace/apps/support/1162892/zendesk-for-contact-center-dashboards/",
  aiSuggestions: HC + "articles/10143999626394-Using-real-time-AI-suggestions-in-Contact-Center",
  components: HC + "articles/9829206009242-Understanding-Contact-Center-components",
  awsServices: HC + "articles/10342463822746-About-AWS-services-in-Contact-Center",
  gettingStarted: HC + "articles/10512753593370-Getting-started-with-Zendesk-Contact-Center-app",
  usingSection: HC + "sections/9248688983706-Using-Zendesk-Contact-Center",
  dashboardsApp: HC + "articles/9696160145818-Using-the-Contact-Center-dashboards-app",
  dashboardsGuide: HC + "articles/9459010766362-Understanding-Contact-Center-dashboards",
  install: HC + "articles/9824150119450-Implementing-Zendesk-Contact-Center-app",
  voiceAiAvailability: HC + "articles/11183058023450",
  translation: HC + "articles/11202642705434",
  managedAws: HC + "articles/11183955900442",
  customerAws: HC + "articles/11141761467802",
  writeback: HC + "articles/9696142065306",
  qa: HC + "articles/9475134529050",
  compliance: HC + "articles/4408832117786",
  trust: "https://www.zendesk.com/trust-center/",
  residency: HC + "articles/4408883599130",
};

export const ACCURACY_NOTES = {
  voiceAi: "Zendesk's Voice AI GA announcement still lists Contact Center support as planned for a future release. This is an illustrative workflow, not confirmation of native Contact Center availability. Confirm the deployment and current release with Zendesk.",
  awsOwnership: "AWS ownership is deployment-specific: Zendesk documents both Zendesk-managed and customer-managed (BYOA) accounts. Customer-account diagrams illustrate BYOA; they are not the only supported deployment model.",
  copilot: "Real-time knowledge suggestions require the Copilot add-on and enabled live voice transcripts. Agents request suggestions; external actions and form automation require their own supported configuration.",
} as const;

export type Resource = { id: string; title: string; url: string; category: string; kind: "Article" | "Section" | "Product page" | "Internal" };
const a = (id: string, title: string, slug: string, category: string): Resource => ({ id, title, url: HC + "articles/" + slug, category, kind: "Article" });
const s = (id: string, title: string, slug: string, category: string): Resource => ({ id, title, url: HC + "sections/" + slug, category, kind: "Section" });

export const RESOURCE_CATEGORIES = ["Basics", "Using Contact Center", "Setting up", "Marketplace app", "AI & analytics", "Platform & product"] as const;

export const RESOURCES: Resource[] = [
  { id: "contact-center-hub", title: "Zendesk Contact Center Hub", url: LINKS.contactCenterHub, category: "Basics", kind: "Internal" },
  a("about", "About Zendesk Contact Center", "9459059241626-About-Zendesk-Contact-Center", "Basics"),
  a("managing-calls", "Managing calls in Contact Center", "10946560449050-Managing-calls-in-Contact-Center", "Basics"),
  a("accept-decline", "Accepting and declining calls in Contact Center", "10937641189786-Accepting-and-declining-calls-in-Contact-Center", "Basics"),
  a("calls-tickets", "Understanding how Contact Center calls become tickets", "10912570849050-Understanding-how-Contact-Center-calls-become-tickets", "Basics"),
  a("outbound", "Making outbound calls in Contact Center", "10904751873690-Making-outbound-calls-in-Contact-Center", "Basics"),
  a("components", "Understanding Contact Center components", "9829206009242-Understanding-Contact-Center-components", "Basics"),
  a("aws-services", "About AWS services in Contact Center", "10342463822746-About-AWS-services-in-Contact-Center", "Basics"),
  s("basics-all", "Contact Center basics", "9641939356698-Contact-Center-basics", "Basics"),
  a("translation", "About real-time voice translation in Contact Center (EAP)", "11202642705434-About-real-time-voice-translation-in-Contact-Center-EAP", "Using Contact Center"),
  a("offline", "Setting agent status to offline and signing out of Contact Center", "10879356124314-Setting-agent-status-to-offline-and-signing-out-of-Contact-Center", "Using Contact Center"),
  a("agent-interface", "Using the Contact Center agent interface and configuring voice preferences", "10879034148890-Using-the-Contact-Center-agent-interface-and-configuring-voice-preferences", "Using Contact Center"),
  a("engage-legacy", "Documentation for Engage legacy", "10542506275226-Documentation-for-Engage-legacy", "Using Contact Center"),
  a("billing", "Understanding Contact Center billing", "10263112119066-Understanding-Contact-Center-billing", "Using Contact Center"),
  a("attributes-call-info", "Adding call information to Zendesk using Amazon Connect attributes", "10880620037914-Adding-call-information-to-Zendesk-using-Amazon-Connect-attributes", "Using Contact Center"),
  { id: "article-10879422998554", title: "Contact Center Help Center article 10879422998554", url: HC + "articles/10879422998554", category: "Using Contact Center", kind: "Article" },
  s("using-all", "Using Contact Center", "9641951759770-Using-Contact-Center", "Using Contact Center"),
  s("using-zcc", "Using Zendesk Contact Center (section hub)", "9248688983706-Using-Zendesk-Contact-Center", "Using Contact Center"),
  a("ivr-recipe", "Workflow recipe: Recording a Contact Center IVR selection on a ticket", "11433279888026-Workflow-recipe-Recording-a-Contact-Center-IVR-selection-on-a-ticket", "Setting up"),
  a("console-access", "Configuring call console access in Contact Center", "11358781997210-Configuring-call-console-access-in-Contact-Center", "Setting up"),
  a("summaries", "Configuring summaries in Contact Center call notifications", "11334283055514-Configuring-summaries-in-Contact-Center-call-notifications", "Setting up"),
  a("outbound-queue", "Configuring outbound queue selection in Contact Center", "11304607715994-Configuring-outbound-queue-selection-in-Contact-Center", "Setting up"),
  a("routing-profiles-update", "Updating Amazon Connect routing profiles for Contact Center", "11304595034266-Updating-Amazon-Connect-routing-profiles-for-Contact-Center", "Setting up"),
  s("setup-all", "Setting up Contact Center", "9641975750554-Setting-up-Contact-Center", "Setting up"),
  a("getting-started", "Getting started with Zendesk Contact Center (app)", "10512753593370-Getting-started-with-Zendesk-Contact-Center-app", "Marketplace app"),
  a("implementing", "Implementing Zendesk Contact Center (app)", "9824150119450-Implementing-Zendesk-Contact-Center-app", "Marketplace app"),
  a("direct-routing", "Configuring number assignments and voicemail for direct agent routing (app)", "10255377209498-Configuring-number-assignments-and-voicemail-for-direct-agent-routing-app", "Marketplace app"),
  a("voicemail", "Configuring voicemail in Contact Center (app)", "10255333454490-Configuring-voicemail-in-Contact-Center-app", "Marketplace app"),
  a("routing-profiles", "Managing routing profiles in Contact Center (app)", "9791029507738-Managing-routing-profiles-in-Contact-Center-app", "Marketplace app"),
  a("display-attributes", "Displaying attributes to agents (app)", "9790998800410-Displaying-attributes-to-agents-app", "Marketplace app"),
  s("app-all", "Documentation for Contact Center marketplace app", "10880055043226-Documentation-for-Contact-Center-marketplace-app", "Marketplace app"),
  a("ai-suggestions", "Using real-time AI suggestions in Contact Center", "10143999626394-Using-real-time-AI-suggestions-in-Contact-Center", "AI & analytics"),
  a("qa-transcriptions", "Using Zendesk QA for call transcriptions in Contact Center", "9475134529050-Using-Zendesk-QA-for-call-transcriptions-in-Contact-Center", "AI & analytics"),
  a("dashboards-understand", "Understanding Contact Center dashboards", "9459010766362-Understanding-Contact-Center-dashboards", "AI & analytics"),
  a("dashboards-app", "Using the Contact Center dashboards app", "9696160145818-Using-the-Contact-Center-dashboards-app", "AI & analytics"),
  { id: "marketplace", title: "Zendesk for Contact Center Dashboards (Marketplace)", url: LINKS.marketplace, category: "AI & analytics", kind: "Product page" },
  { id: "product", title: "Zendesk Contact Center product page", url: LINKS.product, category: "Platform & product", kind: "Product page" },
  { id: "resolution", title: "Zendesk: Advancing the Resolution Platform", url: LINKS.resolution, category: "Platform & product", kind: "Product page" },
  { id: "storylane", title: "Guided click-through demo (Storylane)", url: DEMO_URL, category: "Platform & product", kind: "Product page" },
];

export const PILLARS = [
  { t: "One platform for every conversation", d: "Bring agentic AI, voice, email, chat, SMS, and WEM together on one platform for more consistent support across channels." },
  { t: "Voice AI that delivers better outcomes", d: "Use AI throughout the call to help customers resolve issues, support agents, and give supervisors clearer insight." },
  { t: "Improve service with every call", d: "Use insights from customer calls to improve AI performance, service quality, and operational efficiency." },
];

export type Feature = { tag: string; t: string; d: string; sources?: { label: string; href: string }[] };
export const FEATURES: Feature[] = [
  { tag: "Confirm release availability", t: "Voice AI agents", d: "Explore automated voice conversations and human handoff as an illustrative capability. Zendesk's Voice AI GA announcement currently says Contact Center support is planned for a future release, while its product page describes the broader vision. Confirm deployment-specific availability; do not assume native Voice AI is included or enabled, or promise a resolution-rate percentage.", sources: [{ label: "Voice AI availability and exclusions", href: LINKS.voiceAiAvailability }, { label: "Contact Center product positioning", href: LINKS.product }] },
  { tag: "Agent assist", t: "Voice copilots", d: "With live transcripts enabled and the Copilot add-on, agents can request context-aware suggestions from Zendesk help center content during a call. Form filling, external-system actions and other automation require separately supported and configured workflows; they are not implied by knowledge suggestions.", sources: [{ label: "Real-time AI suggestions: requirements and workflow", href: LINKS.aiSuggestions }] },
  { tag: "Early access", t: "Real-time voice translation", d: "Real-time voice translation is documented as an early access program (EAP), not a generally included capability. Eligible customers can explore translated calls in supported languages, subject to EAP limits, configuration and recording behavior. Confirm eligibility with Zendesk.", sources: [{ label: "Voice translation EAP and limitations", href: LINKS.translation }] },
  { tag: "Workforce engagement", t: "AI-powered WEM", d: "Workforce management and quality tools can support forecasting, scheduling and review. Confirm the selected WFM/QA products, add-on licenses, supported data integrations and setup; Contact Center does not automatically include every workforce engagement feature.", sources: [{ label: "Zendesk Workforce Management", href: "https://www.zendesk.com/service/workforce-management/" }, { label: "Contact Center pricing and add-ons", href: "https://www.zendesk.com/pricing/contact-center/" }] },
  { tag: "Privacy controls", t: "Transcription with redaction", d: "Contact Lens can redact transcripts and recordings when configured. Zendesk QA can redact post-call transcripts with the Advanced Data Privacy and Protection add-on; transcript redaction does not redact attached call audio. Detection is not perfect and does not establish compliance.", sources: [{ label: "Zendesk QA versus Contact Lens: transcription and redaction", href: LINKS.qa }] },
  { tag: "Compliance review", t: "PHI and HIPAA considerations", d: "Review Advanced Compliance, a signed Zendesk BAA, eligible services and the recommended configuration before handling PHI. For separately integrated AWS services, confirm the applicable AWS agreement and account-ownership model. Product features alone do not make a deployment HIPAA-compliant.", sources: [{ label: "Advanced Compliance and eligible services", href: LINKS.compliance }, { label: "Zendesk Trust Center", href: LINKS.trust }] },
  { tag: "Follow-up automation", t: "Proactive outbound calling", d: "Make outbound calls and explore configured Amazon Connect campaign workflows. Automated campaigns require the appropriate setup, regional availability, permissions and consent/suppression controls; individual click-to-dial calls are not the same as a campaign.", sources: [{ label: "Making outbound calls in Contact Center", href: HC + "articles/10904751873690" }, { label: "AWS outbound campaign guidance", href: "https://docs.aws.amazon.com/connect/latest/adminguide/outbound-campaign-best-practices.html" }] },
  { tag: "Call quality", t: "Real-time call monitoring", d: "Authorized supervisors can monitor eligible calls where permissions and monitoring are configured. Sentiment signals require the relevant analytics or AI setup and are indicators for human review, not a certain assessment of a customer's emotions.", sources: [{ label: "Contact Center dashboards", href: LINKS.dashboardsGuide }, { label: "AWS call monitoring", href: "https://docs.aws.amazon.com/connect/latest/adminguide/monitor-barge.html" }] },
  { tag: "Connected channels", t: "Connected digital, voice, and visual channels", d: "Bring supported channels into the agent workflow. Channel transitions, video and screen sharing depend on the enabled products, plans and integrations. A unified workspace does not mean one universal routing engine or that every channel transition is automatic.", sources: [{ label: "Contact Center product capabilities", href: LINKS.product }, { label: "Contact Center components", href: LINKS.components }] },
  {
    tag: "Work distribution", t: "Omnichannel routing",
    d: "Route voice, messaging, and email work to eligible agents using availability, capacity, skills, priority, and queue rules where supported. Contact Center voice uses Amazon Connect routing; Zendesk digital routing is configured separately. Rules and channel coverage depend on your plan and setup.",
    sources: [
      { label: "Zendesk omnichannel routing", href: HC + "articles/4409149119514" },
      { label: "Zendesk Contact Center", href: LINKS.product },
    ],
  },
  {
    tag: "Caller self-service", t: "IVR and intelligent call routing",
    d: "Guide callers through phone menus to the right team, play recorded answers, or offer a switch to text through a configured flow or integration. Available options depend on your plan, enabled channels, and Amazon Connect contact-flow configuration; they are not enabled by default.",
    sources: [
      { label: "Zendesk Contact Center", href: LINKS.product },
      { label: "Intelligent call routing", href: "https://www.zendesk.com/blog/customer-service/support/intelligent-call-routing/" },
    ],
  },
  {
    tag: "Less time on hold", t: "Customer callbacks",
    d: "When queued callbacks are configured in Amazon Connect, callers can leave the hold line, retain their queue priority, and receive a call when an eligible agent is available. Queue rules, callback settings, and agent capacity affect when they are called; this is not a guaranteed callback time.",
    sources: [
      { label: "Contact Center callback reporting", href: HC + "articles/9696127106330-Contact-Center-performance-dashboards" },
      { label: "Zendesk Contact Center", href: LINKS.product },
    ],
  },
  {
    tag: "Agent productivity", t: "AI-powered after-call work",
    d: "Use AI-generated call summaries to help document the conversation and reduce repetitive wrap-up work. Agents should review the summary before relying on it. Availability depends on the applicable AI entitlement, supported transcription, and enabled summary settings; not every field or follow-up is automated.",
    sources: [
      { label: "Custom summaries for tickets and calls", href: HC + "articles/11401036085914-Creating-custom-summaries-for-tickets-and-calls" },
      { label: "Zendesk Contact Center", href: LINKS.product },
    ],
  },
  {
    tag: "Conversation insights", t: "Real-time sentiment analysis",
    d: "Surface customer-sentiment signals during a call to help agents decide how to respond. These are AI estimates, not a definitive reading of emotion. Live signals depend on enabled conversation analytics, supported languages, licensing, and workspace configuration; post-call analysis is a separate experience.",
    sources: [
      { label: "Zendesk Contact Center", href: LINKS.product },
      { label: "Contact Center app and sentiment insights", href: "https://www.zendesk.com/marketplace/apps/support/1162894/zendesk-for-contact-center/" },
    ],
  },
];

export const JOURNEY = [
  { k: "01", label: "Customer", t: "Voice", d: "Customer calls the service line.", detail: "Voice entry: Amazon Connect receives the customer call and begins the configured contact flow.", chips: [] as string[] },
  { k: "02", label: "Voice + routing", t: "Amazon Connect", d: "Contact flows handle IVR, routing, and configured AWS integrations.", detail: "Contact flows orchestrate IVR (Amazon Lex), Lambda integrations, and Contact Lens analytics before routing to the right queue.", chips: ["Lex · IVR", "Lambda", "Contact Lens"] },
  { k: "03", label: "Call context", t: "Call context", d: "Attributes can populate tickets. Recordings and transcripts depend on enabled features and writeback settings.", detail: "Mapped attributes, transcripts when enabled, and recordings when enabled travel toward the Zendesk ticket.", chips: ["Mapped attributes", "Transcripts, when enabled", "Recordings, when enabled"] },
  { k: "04", label: "Agent experience", t: "Zendesk Contact Center", d: "Agents manage calls and tickets together in Zendesk Agent Workspace.", detail: "Call controls, ticket, and customer context sit together in Agent Workspace.", chips: ["Call controls", "Ticket", "Customer context"] },
];

export const FLOW_NODES = [
  { id: "zcc", side: "Zendesk AWS Cloud", t: "Zendesk Contact Center", sub: "Agent Workspace", d: "Call controls run in Zendesk Agent Workspace. The experience can read Amazon Connect Customer Profiles and custom contact attributes using the logged-in agent's permissions.", chips: ["Ticket search", "Agent status sync", "Call analysis", "Reporting + usage"] },
  { id: "connect", side: "Customer AWS Cloud", t: "Amazon Connect", sub: "Voice + contact flows", d: "Amazon Connect hosts the voice experience, contact flows, and routing foundation.", chips: ["Voice", "Contact flows", "Routing"] },
  { id: "lambda", side: "Customer AWS Cloud", t: "API Gateway + Lambda", sub: "Integration helpers", d: "Lambda functions and API Gateway carry call events, transcripts, recordings, and agent UI requests between Connect and Zendesk.", chips: ["Event handling", "API proxy"] },
  { id: "cognito", side: "Customer AWS Cloud", t: "AWS Cognito", sub: "Template component", d: "Cognito holds Contact Center user accounts for agents, supervisors, and admins, deployed by the CloudFormation template.", chips: ["User pool", "SAML 2.0"] },
  { id: "internal", side: "Customer AWS Cloud", t: "Internal systems", sub: "Data lake · CRM · other", d: "Customer-owned systems that contact flows and Lambda helpers can reach for lookups or data distribution, depending on configuration.", chips: ["Data lake", "CRM"] },
  { id: "records", side: "Customer AWS Cloud", t: "Call records", sub: "Logs · transcripts · CTRs", d: "Contact attributes, transcripts, and Contact Trace Records produced in the customer's AWS account.", chips: ["Contact attributes", "Transcripts", "Contact Trace Records"] },
];
export const FLOWS = [
  { id: "controls", t: "Agent controls", path: ["zcc", "lambda", "connect"], d: "Agent actions in Workspace are proxied through API Gateway and Lambda to Amazon Connect." },
  { id: "context", t: "Customer context", path: ["connect", "lambda", "zcc"], d: "Caller lookup (ticket or contact search) and mapped attributes flow into the agent experience during the live call." },
  { id: "records", t: "Call records", path: ["connect", "records", "lambda", "zcc"], d: "After the call, Contact Trace Records, recordings, and transcripts are processed and sent to Zendesk where configured." },
];

export const CORE_COMPONENTS = [
  { n: "01", t: "Amazon Connect", d: "The telephony and contact-routing foundation. The AWS account can be Zendesk-provisioned or customer-managed, depending on the offer. One Contact Center environment links to one Connect instance.", chips: ["Voice", "Chat", "Queues", "Contact flows"] },
  { n: "02", t: "Contact Center app", d: "A Zendesk-built web app that works with Connect. Agents use it for calls and messages, omnichannel workflows, AI-powered tools, and dashboards.", chips: ["Agent interface", "Omnichannel", "AI tools"] },
  { n: "03", t: "Identity and sign-in", d: "Amazon Cognito holds Contact Center user accounts for agents, supervisors, and admins. Zendesk acts as a SAML 2.0 identity provider for sign-in to Connect, Cognito, and the AWS console after users authenticate through their corporate identity provider.", chips: ["Cognito user pool", "SAML 2.0 SSO", "Corporate MFA policies"] },
  { n: "04", t: "CloudFormation", d: "Automates deployment of the AWS resources and permissions that connect the app and Connect, including Cognito, IAM roles, Lambda functions, and streaming connections.", chips: ["Automated setup", "AWS permissions", "Stack lifecycle"] },
] as const;

export type ComponentTerm = (typeof CORE_COMPONENTS)[number]["chips"][number];
/** Official, public destinations verified against the relevant documentation. */
export const COMPONENT_DOCUMENTATION = {
  Voice: "https://docs.aws.amazon.com/connect/latest/adminguide/concepts-telephony.html",
  Chat: "https://docs.aws.amazon.com/connect/latest/adminguide/enable-chat-in-app.html",
  Queues: "https://docs.aws.amazon.com/connect/latest/adminguide/concepts-queues-standard-and-agent.html",
  "Contact flows": "https://docs.aws.amazon.com/connect/latest/adminguide/create-contact-flow.html",
  "Agent interface": "https://support.zendesk.com/hc/en-us/articles/9696121449114",
  Omnichannel: `${LINKS.components}#cc-app`,
  "AI tools": LINKS.aiSuggestions,
  "Cognito user pool": "https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-user-identity-pools.html",
  "SAML 2.0 SSO": "https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-user-pools-saml-idp.html",
  "Corporate MFA policies": `${LINKS.components}#zd-id-service`,
  "Automated setup": "https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/Welcome.html",
  "AWS permissions": "https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/using-iam-servicerole.html",
  "Stack lifecycle": "https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/stacks.html",
} as const satisfies Readonly<Record<ComponentTerm, string>>;

export const LAMBDAS = {
  deployment: [
    { n: "FetchConnectDetails", d: "Reads Connect configuration such as storage settings, bucket names, KMS keys, Kinesis streams, and the Customer Profiles domain to supply stack parameters." },
    { n: "SubscribeRecordingBucket", d: "Enables EventBridge notifications on the call-recording S3 bucket." },
    { n: "ContactLensStreamsLambda", d: "Associates the Contact Lens Kinesis stream with Connect storage when a stream is not already configured." },
  ],
  runtime: [
    { n: "ZendeskVoicePostCall", d: "After a call, processes Contact Trace Records, reads the recording from S3, and sends call data to the Zendesk Voice API." },
    { n: "ZendeskVoiceSearch", d: "Searches for the caller's Zendesk ticket or contact record during a live call." },
    { n: "ContactLensEventsLambda", d: "Forwards real-time Contact Lens conversation-analysis events to Zendesk." },
    { n: "CTRIngestLambda", d: "Forwards Contact Trace Record analytics to Zendesk, including data used by the Resolution Code dashboard." },
    { n: "TranscriptIngestLambda", d: "Uploads chat transcript JSON from S3 after EventBridge detects a new transcript file." },
    { n: "RecordingIngestLambda", d: "Notifies Zendesk when EventBridge detects a completed voice recording in S3." },
    { n: "ZendeskAPI", d: "Acts as an API Gateway proxy for the Zendesk admin UI and reads or writes AWS Systems Manager Parameter Store and Secrets Manager values." },
    { n: "VoiceAIBrokerRegisterContext", d: "Registers Voice AI context and returns the transfer number and DTMF tones used to continue a contact flow." },
    { n: "MainHandler", d: "Serves agent UI requests, proxies calls to Connect, Customer Profiles, and Wisdom, creates presigned S3 URLs for transcripts and attachments, and manages Cognito sessions." },
  ],
};

export const REGIONS = [
  { r: "Americas", pts: [{ n: "Oregon", x: 16, y: 36 }, { n: "Ohio", x: 25, y: 35 }, { n: "N. Virginia", x: 28, y: 39 }] },
  { r: "Europe", pts: [{ n: "London", x: 48, y: 28 }, { n: "Ireland", x: 45.5, y: 27 }, { n: "Frankfurt", x: 51.5, y: 30 }] },
  { r: "Asia Pacific", pts: [{ n: "Tokyo", x: 87, y: 38 }, { n: "Osaka", x: 85.5, y: 40 }, { n: "Sydney", x: 89, y: 76 }] },
];

export const USE_CASES = [
  { t: "Stop making customers repeat themselves", scenario: "A customer tried self-service, then chat, and now they call, frustrated. They're asked to repeat their account details, explain the issue again, and then they get transferred.", broken: ["Channels are siloed (voice over here, digital over there)", "Agent doesn't have the full context", "Transfers and re-explaining drive up handle time and customer frustration"], enables: ["Voice and digital interactions can be part of a more unified service experience", "Agents can work in one place with better context", "Routing can reduce unnecessary transfers"], outcome: ["Faster resolutions", "Better customer experience (less friction, fewer repeats)", "Less time wasted per interaction"] },
  { t: "Route calls to the right expert the first time", scenario: "A customer calls with a billing dispute. The first agent is polite but isn't a billing expert. They transfer the call. The customer waits again. Now they're annoyed and the clock is ticking.", broken: ["Calls are routed based on availability, not best fit", "Transfers are disruptive in voice (more so than digital)", "First Contact Resolution suffers (solved only after multiple handoffs)"], enables: ["Skill/proficiency-based routing patterns can get the call to the right person sooner", "Handle real-time voice journeys with fewer costly transfers"], outcome: ["Higher First Contact Resolution", "Lower Average Handle Time (less bouncing around)", "Lower customer frustration"] },
  { t: "Let AI handle the simple stuff so humans can handle the hard stuff", scenario: "A contact center is overwhelmed with repetitive calls: \u201cWhere's my order?\u201d \u201cCan you reset my password?\u201d \u201cWhat's my account status?\u201d Meanwhile complex calls pile up, and customers who really need a human wait longer than they should.", broken: ["Humans are doing work that could be automated", "High-cost voice agents get tied up in low-complexity tasks", "Customers with complex needs experience long wait times"], enables: ["A more modern model where automation and humans work together", "AI supports deflection (resolving without a live agent) and triage, while humans focus on complex, emotional, or high-stakes calls"], outcome: ["Reduced volume to agents", "Faster service for complex calls", "Better cost-to-serve over time"] },
  { t: "Cut after-call work and reduce agent burnout", scenario: "An agent finishes a call and then spends a long time on notes, summaries, tagging, and updating other systems. Multiply that by hundreds of calls and dozens of agents. It's exhausting, and it reduces capacity.", broken: ["After-call work eats up time and attention", "Documentation is inconsistent (or rushed)", "It contributes to burnout and churn"], enables: ["Real-time transcription and summaries can reduce manual note-taking when enabled", "More consistent records help the next agent and the broader team"], outcome: ["More available agent time", "Better consistency and continuity across interactions", "Improved agent experience (lower cognitive load)"] },
  { t: "Consolidate the tech stack: one platform, fewer vendors", scenario: "A company uses Zendesk for digital support, but voice is handled elsewhere. IT is pushing to consolidate. Procurement is tired of vendor sprawl. Support leadership is tired of disconnected reporting.", broken: ["Separate systems create duplicated effort and fragmented insights", "Multiple vendors mean multiple renewals, security reviews, and support motions", "Disconnected data limits the ability to improve service with AI across channels"], enables: ["A path to consolidate onto Zendesk as the service platform", "Voice becomes part of the same overall service ecosystem and improvement loop"], outcome: ["Simpler operations", "Lower tool sprawl and less integration maintenance", "A more unified foundation for AI and service optimization"] },
];

export const OUTCOMES = [
  { co: "The Good Meal Co", theme: "Voice and web service", stats: [["5 weeks", "implementation time"], ["60 / 40", "orders via voice / web"]] },
  { co: "SupportZebra", theme: "Less after-call work", stats: [["30\u201350%", "lower average handle time"], ["<5 min", "after-call work"]] },
  { co: "TELUS", theme: "More efficient follow-up", stats: [["50%+", "less after-work time vs voice"], ["+5 p.p.", "first-contact resolution vs voice"]] },
];

export const FAQ_CALL_ALERT = {
  question: "Do agents hear an audio alert before connecting to a call in Zendesk Contact Center?",
  answer: "Incoming calls: A ringtone can alert agents when a call is offered for manual acceptance, alongside the incoming-call notification. The sound must be audible through the agent's selected audio device; muted volume or browser restrictions can prevent it from being heard.\n\nAudio settings: Available controls depend on the Contact Center experience in use. In the Contact Center marketplace app, Agent settings > Audio lets agents select and preview a ringtone and adjust its volume, microphone, and speaker. Check the settings available in your deployed interface rather than assuming every version uses the same profile menu.\n\nAutomatic acceptance: Admins can enable auto-accept per agent. Zendesk describes calls being accepted shortly after the notification appears, without requiring an Accept click. Do not assume a fixed two-second ringtone. Amazon Connect documents that its voice auto-accept does not play a separate auto-accept notification sound; the agent whisper is the relevant connection audio, depending on the flow configuration.\n\nWhisper messages: A ringtone and an agent whisper are different. A whisper plays after acceptance and before the agent and caller can talk, and can provide call context or instructions. Amazon Connect provides default whisper flows that can be replaced or disabled; custom messages require flow configuration. Confirm the actual ringtone, auto-accept, and whisper behavior with a test call in your environment.",
  sources: [
    { label: "Zendesk: agent audio and ringtone settings (app)", href: "https://support.zendesk.com/hc/en-us/articles/9459094228250-Opening-and-viewing-agent-settings-in-Contact-Center-app" },
    { label: "Zendesk: automatic call acceptance", href: "https://support.zendesk.com/hc/en-us/articles/11012162614298-Configuring-automatic-call-acceptance-for-agents-in-Contact-Center" },
    { label: "AWS: auto-accept audio behavior", href: "https://docs.aws.amazon.com/connect/latest/adminguide/enable-auto-accept.html" },
    { label: "AWS: agent whisper flows", href: "https://docs.aws.amazon.com/connect/latest/adminguide/set-whisper-flow.html" },
  ],
};

export const FAQ = [
  ["Should I use DynamoDB or Amazon Connect data tables for holidays and hours of operation?", "Start with native Hours of operation and date overrides for standard weekly schedules, holidays, reduced hours, and temporary closures. Use the Check hours of operation flow block to branch on open or closed status. Consider Connect data tables when administrators need editable, structured configuration such as location-to-queue mappings or business-hour references without editing flows. Choose DynamoDB with Lambda when you need custom scheduling logic, more complex data models, or a shared configuration store used by systems beyond Connect. DynamoDB is not automatically the best choice; confirm feature availability, quotas, permissions, and operational ownership for your environment."],
  ["How should I design custom holiday and emergency-closure routing?", "Keep rules outside the call flow where practical, keyed by location or business unit. Store the time zone, normal schedule, effective start and end times, and explicit holiday or emergency overrides. A Lambda-based design can look up the relevant DynamoDB item and return open/closed status and the destination queue. Prefer key-based reads or queries over full-table scans. Define rule precedence, validate changes, use least-privilege access, and configure a safe fallback when a lookup fails or times out. An emergency override is only effective when the flow is configured to check it."],
  ["Can DynamoDB TTL automatically end a temporary routing override at an exact time?", "No. TTL is asynchronous cleanup: expired items can remain for a few days. Check the effective start and end timestamps in the routing logic on every lookup, using the correct time zone; do not rely on deletion to reopen a queue. TTL can remove old override records later, but it must not control time-critical holiday or closure behavior."],
  ["Is DynamoDB on-demand free when idle, and do call flows need DAX?", "On-demand mode charges for read and write requests rather than provisioned throughput, but storage and optional services can still incur charges while request traffic is idle. Include Lambda and other integration costs in the design. DynamoDB is designed for low-latency access, but end-to-end call-flow latency also includes integration overhead. DAX is an optional cache, not a default requirement; measure first and consider how stale cached values could delay an emergency closure or schedule change."],
  [FAQ_CALL_ALERT.question, FAQ_CALL_ALERT.answer],
  ["What is contact center software?", "Software for managing customer conversations across channels, especially voice. It brings together tools such as routing, call controls, AI automation, and workforce management."],
  ["What is Zendesk Contact Center?", "An AI-powered contact center built on the Zendesk Resolution Platform. It combines voice, digital, and self-service workflows in the Zendesk agent experience, where AI and human agents can work together."],
  ["How is Zendesk Contact Center different from Zendesk Voice?", "Zendesk Voice is positioned for smaller teams with simpler inbound needs. Contact Center is designed for more complex operations, with capabilities such as advanced IVR orchestration, predictive dialing, and deeper AI automation."],
  ["What makes Zendesk Contact Center truly enterprise-grade?", "Evaluate the Amazon Connect foundation, supported integrations, operational tooling, security controls and scoped service commitments. Country coverage, carrier availability and uptime commitments depend on the service and contract; platform-wide marketing statistics are not a deployment-specific guarantee."],
  ["How does Zendesk Contact Center impact my agents' productivity?", "Voice is integrated into Agent Workspace. Voice Copilot can help with notes, summaries, and sentiment during calls, while workforce management and QA tools support coaching and operations."],
  ["How does Zendesk support compliance in regulated industries?", "Zendesk's product page lists GDPR, HIPAA, SOC 2 Type II, and data-residency controls for voice recordings. Confirm certification scope, region, and configuration with current trust documentation."],
  ["What makes Zendesk Contact Center different from other CCaaS voice solutions?", "Zendesk positions Contact Center as an AI-enabled service platform that brings voice together with digital, self-service, and the Zendesk agent workflow. The page emphasizes integrated AI and a unified vendor experience; purchasing options can vary."],
];

export const FAQ_ROUTING_SOURCES = [
  { label: "Amazon Connect data tables", href: "https://docs.aws.amazon.com/connect/latest/adminguide/data-tables.html" },
  { label: "Hours-of-operation overrides", href: "https://docs.aws.amazon.com/connect/latest/adminguide/hours-of-operation-overrides.html" },
  { label: "Check hours of operation", href: "https://docs.aws.amazon.com/connect/latest/adminguide/check-hours-of-operation.html" },
  { label: "DynamoDB TTL timing", href: "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/TTL.html" },
  { label: "DynamoDB on-demand pricing", href: "https://aws.amazon.com/dynamodb/pricing/on-demand/" },
];

import type { BlueprintStage } from "./demo-blueprint";

export const NAVIGATE_PRIORITIES = {
  painPoints: [
    "Inconsistent speed-to-lead and missed opportunities when agents are unavailable",
    "Limited flexibility across broadcast, round-robin, percentage-based, and territory routing",
    "Difficulty matching high-value leads with qualified, available agents",
    "Disconnected lead context between Zillow, CRM, telephony, and agent workflows",
    "Manual follow-up and limited visibility into lead-to-appointment conversion",
  ].join("\n"),
  businessOutcomes: [
    "Reduce time between lead creation and first meaningful customer contact",
    "Improve lead-to-agent matching using availability, ZIP code, experience, and priority",
    "Increase live connections and qualified showing appointments",
    "Automate lead qualification, language routing, callbacks, and follow-up",
    "Connect customer context across CRM, Amazon Connect, and Zendesk",
    "Measure routing performance, agent productivity, and lead conversion",
  ].join("\n"),
  useCases: [
    "Buyer showing request and Spanish-language AI-to-agent handoff",
    "Round Robin, weighted allocation, ZIP code, and experience-based lead routing",
    "Conceptual first-answer-wins broadcast for time-sensitive leads",
    "Agent context, Voice Copilot where enabled, and lead disposition",
    "Outbound follow-up and customer callbacks",
    "Supervisor reporting and a measurable technical pilot",
  ].join("\n"),
};

export const NAVIGATE_BLUEPRINT_NOTICE = "Proposed discovery priorities and desired outcomes—not verified Zillow operational problems. Navigate 2.0 is an illustrative simulation: no live calls, AI voice services, emails, or CRM updates are executed. Validate integrations, licensing, and enabled capabilities before presenting them as working functionality.";

type StageContent = Pick<BlueprintStage, "title" | "value" | "presenterCue" | "proof" | "transition" | "links"> & Pick<BlueprintStage, "beats">;
export const NAVIGATE_STAGE_CONTENT: Record<string, StageContent> = {
  outcomes: {
    title: "Align on outcomes",
    value: "Establish how faster lead engagement, intelligent routing, and automated follow-up could improve customer connections and showing appointments.",
    presenterCue: "Before we jump into the technology, I'd like to understand how you're managing lead distribution today. What happens when a new lead arrives, multiple agents are eligible, or no one is immediately available? Our goal is to explore how Zendesk Contact Center can help connect each lead with the right agent at the right time. Treat these as discovery questions, not verified customer problems.",
    proof: "Navigate 2.0 architecture overview, lead journey, and proposed business outcome measures. Distinguish pilot targets from measured results.",
    transition: "Let's follow a new buyer inquiry from the moment the lead enters the contact center.",
    links: [{ label: "Navigate 2.0 — Overview", href: "/navigate-2#overview" }],
  },
  entry: {
    title: "Customer entry & AI handoff",
    value: "Demonstrate how AI could capture buyer intent, identify language preferences, and initiate an intelligent transfer to a qualified real estate specialist.",
    presenterCue: "Our buyer is interested in scheduling a showing for a property in Charlotte. In this proposed scenario, the AI concierge captures the property information, identifies a preference for Spanish-speaking assistance, and initiates a transfer to the appropriate team. Show this in a separately configured AI demo if available; Navigate 2.0 itself simulates routing attributes, not a live AI conversation. Caller recognition is not authentication.",
    proof: "A prepared Agentic CX Designer showing-request scenario, Spanish-language preference, contact attributes, and transfer to a Spanish-speaking agent queue, only where configured. Otherwise use the Navigate 2.0 language-routing simulation and clearly label the proposed AI handoff.",
    transition: "Now that we've captured the customer's intent, let's see how routing determines which agent should receive the opportunity.",
    links: [
      { label: "Navigate 2.0 — Lead routing and language", href: "/navigate-2#zip-routing" },
      { label: "Amazon Connect documentation", href: "https://docs.aws.amazon.com/connect/latest/adminguide/what-is-amazon-connect.html" },
    ],
  },
  workspace: {
    title: "Intelligent lead routing & agent context",
    value: "Show how routing can align with business priorities, including equitable lead distribution, territory assignments, agent experience, and high-value opportunities.",
    presenterCue: "Not every lead should be handled the same way. Let's compare four approaches: Round Robin for fair distribution, weighted routing for business priorities, ZIP code routing for territory alignment, and a broadcast-style experience for time-sensitive leads. Clearly identify broadcast and strict allocation logic as conceptual custom implementations rather than native Zendesk Contact Center routing modes.",
    proof: "Navigate 2.0 simulations: Round Robin assignment; percentage-based allocation; ZIP code and experience-based routing; conceptual first-answer-wins broadcast; and a mock Zendesk agent workspace with lead details.",
    transition: "Getting the lead to the right agent is only part of the journey. Let's look at how we reduce manual work and ensure opportunities receive timely follow-up.",
    links: [
      { label: "Round Robin and weighted allocation", href: "/navigate-2#allocation" },
      { label: "ZIP code routing", href: "/navigate-2#zip-routing" },
      { label: "Conceptual broadcast", href: "/navigate-2#broadcast" },
      { label: "Agent workspace", href: "/navigate-2#workspace" },
    ],
  },
  copilot: {
    title: "Voice Copilot & lead follow-up",
    value: "Reduce repetitive agent work, improve continuity, and support timely follow-up when a customer cannot immediately connect with an agent.",
    presenterCue: "Once the call reaches an agent, the opportunity is to keep the conversation moving. We'll show how customer context, AI-assisted workflows, and automated follow-up could help agents spend more time engaging buyers and less time on administrative tasks. Demonstrate Voice Copilot and summarization only in an enabled environment; distinguish those from Navigate 2.0's local follow-up and workspace simulations.",
    proof: "Mock agent workspace, lead disposition, and Navigate 2.0 outbound follow-up or callback simulation. Separately show available Voice Copilot functionality and AI-assisted summarization where enabled, with the agent reviewing AI output.",
    transition: "We've now followed the lead through qualification, routing, and agent engagement. Let's look at how supervisors measure the effectiveness of that journey.",
    links: [
      { label: "Navigate 2.0 — Follow-up", href: "/navigate-2#follow-up" },
      { label: "Navigate 2.0 — Agent experience", href: "/navigate-2#workspace" },
      { label: "Voice Copilot demo", href: "/demos/nuggets#voice-copilot" },
    ],
    beats: [
      { label: "Agent context and Copilot", description: "Show lead context; separately demonstrate enabled Copilot assistance and agent review.", weight: 3 },
      { label: "Lead disposition and follow-up", description: "Record the simulated outcome and explore follow-up or callback paths with safeguard checks.", weight: 4 },
    ],
  },
  quality: {
    title: "Supervisor analytics & operational control",
    value: "Give supervisors visibility into agent performance, routing outcomes, missed opportunities, and customer engagement quality.",
    presenterCue: "The opportunity is to connect contact center performance to business results. Agree on how speed-to-lead, routing accuracy, connection rates, agent performance, and qualified appointments would be measured. The current Navigate dashboards illustrate call timelines, call journeys, and queue performance using fictional data; they do not measure lead-to-appointment conversion. For quality review, open a prepared, previously completed call only where recording and evaluation evidence are available. Do not depend on the current demo call's post-call processing finishing immediately.",
    proof: "Three coming-soon dashboard design concepts: call center performance timeline, call journey, and queue performance. Use a separately prepared, labeled example for agent performance or Voice QA where available; proposed lead-conversion metrics require validated CRM integration.",
    transition: "Now that we've seen the business experience, let's look at the architecture that makes these workflows possible.",
    links: [
      { label: "Navigate 2.0 — analytics", href: "/navigate-2#analytics" },
      { label: "Real-time dashboards design concepts", href: "/resources/real-time-dashboards#preview" },
    ],
    beats: [
      { label: "Supervisor dashboard concepts", description: "Inspect call performance, journey, and queue samples; distinguish fictional figures from live reporting.", weight: 1 },
      { label: "Quality and measurement plan", description: "Show prepared quality evidence where enabled; agree on definitions and integration needs for lead-conversion metrics.", weight: 1 },
    ],
  },
  architecture: {
    title: "Architecture & technical confidence",
    value: "Demonstrate a modernization approach that can preserve existing lead-generation and CRM investments while introducing advanced contact center capabilities.",
    presenterCue: "This proposed architecture doesn't require replacing every system in your environment. Zillow Premier Agent could remain a lead source, Follow Up Boss could remain the CRM, and Zendesk Contact Center could provide the communications layer using Amazon Connect and AWS integrations. Explain native, configurable, custom, and third-party elements. Supported APIs, permissions, orchestration, and CRM writeback require technical validation; this diagram does not establish Zillow's actual infrastructure.",
    proof: "Interactive architecture explorer showing Zillow, Follow Up Boss, APIs, AWS Lambda, Amazon Connect, Zendesk Agent Workspace, and reporting. Explain which elements are native, configurable, or require integration, including ownership and implementation boundaries.",
    transition: "Let's bring this together around measurable business outcomes and identify the best starting point for a technical pilot.",
    links: [{ label: "Navigate 2.0 — Architecture explorer", href: "/navigate-2#architecture" }],
  },
  value: {
    title: "Business value & next steps",
    value: "Align on a practical technical pilot focused on routing improvements, faster lead engagement, agent productivity, and measurable conversion outcomes.",
    presenterCue: "We've explored how Zendesk Contact Center could help connect the lead engagement journey—from the first inquiry through routing, agent engagement, and follow-up. The next step is to validate these capabilities against your actual workflows and measure the business impact. Agree on a pilot owner, target date, baseline, and acceptance criteria; do not present proposed improvements as achieved results.",
    proof: "Navigate 2.0 Deal Closer, replacement strategy, and three-phase modernization approach. Propose measuring median speed-to-lead, live lead connection rate, routing accuracy, qualified appointments per 100 leads, and CRM synchronization reliability.",
    transition: "Which of these workflows would deliver the greatest immediate value if we proved it in a focused pilot?",
    links: [
      { label: "Navigate 2.0 — Business value", href: "/navigate-2#deal-closer" },
      { label: "Navigate 2.0 — Modernization approach", href: "/navigate-2#modernize" },
    ],
    beats: [
      { label: "Business value", description: "Connect proposed outcomes to customer-provided baselines and measurable pilot targets.", weight: 3 },
      { label: "Questions", description: "Capture open questions, integration dependencies, and follow-up owners.", weight: 3 },
      { label: "Pilot commitment", description: "Agree on an owner, target date, and acceptance criteria for the selected workflows.", weight: 2 },
    ],
  },
};

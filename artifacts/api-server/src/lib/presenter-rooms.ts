// Presenter guidance is intentionally server-only, not a public JavaScript import.
import { callbackPresenterRooms } from "./callback-presenter";
import { outboundPresenterRooms } from "./outbound-presenter";
import { supervisorPresenterRooms } from "./supervisor-presenter";
import { navigatePresenterRooms } from "./navigate-presenter";
const entry = (
  id: string, title: string, speakerNotes: string[], technicalPoints: string[],
  discoveryQuestions: string[], objections: { question: string; answer: string }[],
  progression: string[],
) => ({ id, title, speakerNotes, technicalPoints, discoveryQuestions, objections, progression });

export const presenterRooms = [
  ...navigatePresenterRooms,
  ...callbackPresenterRooms,
  ...outboundPresenterRooms,
  ...supervisorPresenterRooms,
  entry("executive-overview", "Executive Overview",
    ["Start with the customer's service priorities, not a product feature checklist.", "Agree on evaluation criteria before claiming an outcome. Simulations are illustrative, not proof of deployment readiness."],
    ["A unified agent experience does not establish one routing engine across every channel.", "Separate platform fit, configured demonstration scope, and future roadmap discussion."],
    ["Which customer journey is most important to improve?", "What baseline would make this evaluation measurable?"],
    [{ question: "Will this reduce cost?", answer: "Establish current volume, handling effort, licensing and migration cost first. Agree on a pilot and measure against that baseline; do not promise a percentage." }],
    ["Confirm priorities", "Show a service journey", "Agree on measurable next steps"]),
  entry("architecture-integrations", "Architecture & Integrations",
    ["Trace the customer interaction through the configured flow and into the agent's work.", "Distinguish Zendesk-operated and customer-managed boundaries and identify each configuration owner."],
    ["Validate the Connect-to-Contact-Center instance pairing against current documentation.", "Confirm contact attribute mapping, record retention, recording permissions and required AWS resources.", "Corporate identity authenticates to Zendesk; Zendesk's SAML IdP supports specified Contact Center AWS services."],
    ["Who owns the AWS account and Connect configuration?", "Which systems supply customer context, and what may be written back?"],
    [{ question: "Can we keep the existing contact center?", answer: "Explore coexistence and migration requirements with the implementation team. Validate integrations and commercial fit rather than promising a drop-in replacement." }],
    ["Select a boundary", "Trace a configured interaction", "Review identity and records", "Record integration decisions"]),
  entry("ai-automation", "AI & Automation",
    ["Name the product supplying each capability and label every prepared example.", "Pause to explain where a human takes ownership and how the relevant context is transferred."],
    ["Contact Lens analytics and optional Zendesk QA are distinct products and configurations.", "Do not present AI-agent collaboration concepts as a verified out-of-the-box Zendesk integration.", "Prepared ElevenLabs dialogue illustrates the demo; it is not production Zendesk voice AI."],
    ["Which tasks are safe to automate?", "What triggers human escalation?", "Which knowledge sources are approved?"],
    [{ question: "Is all AI included?", answer: "Check the selected package, add-ons, region, usage charges and account configuration. Never infer entitlement from this simulation." }],
    ["Confirm scope", "Play one relevant example", "Show human escalation", "Capture safety and licensing questions"]),
  entry("agent-experience", "Agent Experience",
    ["Follow one customer need end-to-end: recognize context, work the interaction, and capture the result.", "Describe recognition separately from identity verification."],
    ["Ticket fields and call context depend on configured mapping and permissions.", "Transcripts, summaries and recordings depend on enabled features; processing may not be immediate."],
    ["Where do agents switch tools?", "Which information is missing at answer time?", "What must be recorded after the call?"],
    [{ question: "Will our agents need a new workflow?", answer: "Map existing roles and workflows, then validate the proposed experience in a pilot. Training and change requirements still apply." }],
    ["Review context", "Handle the interaction", "Show configured assistance", "Capture follow-through"]),
  entry("use-cases", "Top Five Use Cases",
    ["Choose the use case matching the customer's stated problem.", "Connect the architecture and demo steps to a proposed outcome, not a guaranteed result."],
    ["Confirm channels, routing, integration and AI availability for the selected scenario.", "For voice-to-digital continuity, validate identity, context handoff and channel configuration."],
    ["Which use case has the strongest business sponsor?", "How will we test success?", "What is the smallest safe pilot?"],
    [{ question: "Can we demonstrate every scenario today?", answer: "Use the prepared simulations for explanation and clearly identify what still requires validation in a configured environment." }],
    ["Choose a scenario", "Confirm the challenge", "Trace the solution", "Demonstrate", "Agree on an outcome and owner"]),
  entry("technical-resources", "Technical Resources",
    ["Use current public documentation to support customer-facing claims.", "Keep historical roadmap materials internal and confirm approved wording before any external discussion."],
    ["Article redirects do not guarantee that a referenced fragment or product claim is still current.", "Review entitlements and technical scope with authoritative documentation."],
    ["Which implementation question remains unresolved?", "Who owns the next validation step?"],
    [{ question: "Can we share this roadmap?", answer: "Do not distribute confidential roadmap content without the applicable authorization and confidentiality terms. Plans and dates are not commitments." }],
    ["Locate the source", "Confirm currency", "Capture unanswered questions", "Assign follow-up"]),
];

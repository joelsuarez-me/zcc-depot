export type FlowNode = { id: string; title: string; kind: string; summary: string; detail: string; tone?: "green" | "amber" | "red" };

export const contactFlowNodes: FlowNode[] = [
  { id: "entry", title: "Entry", kind: "Start", summary: "Inbound contact starts", detail: "The supplied Amazon Connect contact-flow export begins at Entry and follows the published native flow configuration." },
  { id: "voice", title: "Set voice", kind: "Voice configuration", summary: "KATIE · connect:agentic", detail: "The export selects the KATIE voice with the connect:agentic engine for subsequent prompts." },
  { id: "recording", title: "Set recording, analytics & processing", kind: "Contact configuration", summary: "Recording and analytics enabled", detail: "The export enables IVR recording, agent and customer recording, analytics, real-time analysis, and sentiment. Its redaction setting is disabled; treat that as a source-example configuration that requires review, not as a recommendation." },
  { id: "welcome", title: "Play welcome prompt", kind: "Message", summary: "VRS greeting", detail: "The flow plays a Virginia Retirement System welcome message. Personal profile details from the source prompt are intentionally omitted from this public visualization." },
  { id: "verify", title: "Play verification prompt", kind: "Message", summary: "Two identity checks", detail: "The source contains two identity verification questions, including sensitive example wording. That wording is redacted here; review the source and approved authentication policy before reuse." },
  { id: "attributes", title: "Set contact attributes", kind: "Context", summary: "6 attributes", detail: "The flow sets six contact attributes for downstream context. The visual uses only field count and generic descriptions; it excludes personal example values." },
  { id: "queue", title: "Set working queue", kind: "Routing", summary: "BasicQueue", detail: "The flow sets BasicQueue as the working queue. Cloud resource identifiers are omitted." },
  { id: "transfer", title: "Transfer to queue", kind: "Handoff", summary: "Queue transfer", detail: "The flow transfers the contact to the selected queue. Capacity and error outcomes follow the exported disconnect path." },
  { id: "disconnect", title: "Disconnect", kind: "End", summary: "Termination event", detail: "The native flow ends the contact after its configured terminal path." },
  { id: "language", title: "Set language", kind: "JSON-only action", summary: "en-US", detail: "The JSON export also sets the contact language to en-US. This action is not visible in the supplied PDF diagram." },
];

export const avisContactFlowNodes: FlowNode[] = [
  { id: "entry", title: "Entry", kind: "Start", summary: "Inbound contact starts", detail: "The Avis native flow begins at Entry and proceeds to logging configuration." },
  { id: "logging", title: "Set logging behavior", kind: "Contact configuration", summary: "Logging enabled", detail: "The Avis diagram shows contact flow logging enabled before voice configuration." },
  { id: "voice", title: "Set voice", kind: "Voice configuration", summary: "KATIE", detail: "The Avis diagram shows the KATIE voice before recording and analytics configuration." },
  { id: "recording", title: "Set recording, analytics & processing", kind: "Contact configuration", summary: "Configure before Agentic CX", detail: "The diagram places the recording, analytics, and processing block directly before Agentic CX. It does not show the detailed settings." },
  { id: "agentic-cx", title: "Agentic CX", kind: "Application handoff", summary: "Open the Designer entry flow", detail: "This is the Agentic CX block shown in the Avis native flow. The glowing line illustrates entry into the supplied WelcomeFlow Designer example; the PDF does not verify the deployed app or alias." },
  { id: "attributes", title: "Set contact attributes", kind: "Return to Connect", summary: "6 attributes · parent flow resumes", detail: "The PDF routes Agentic CX outcomes to a block that sets six contact attributes before queue selection. The glowing return line illustrates AvisAgentHandoff escalating through Agentic CX back to this parent-flow block." },
  { id: "queue", title: "Set working queue", kind: "Routing", summary: "BasicQueue", detail: "The native flow selects BasicQueue after the contact attributes block." },
  { id: "transfer", title: "Transfer to queue", kind: "Handoff", summary: "Queue transfer", detail: "The flow attempts the queue transfer. Its At capacity and Error paths lead to Disconnect." },
  { id: "disconnect", title: "Disconnect", kind: "End", summary: "Termination event", detail: "The native flow ends the contact on its configured terminal path." },
];

export const designerFlows: { name: string; customer: string; nodes: FlowNode[]; note: string }[] = [
  { name: "WelcomeFlow", customer: "Avis example", note: "Entry flow recognizes the request and redirects to the accounting handoff or a fallback path.", nodes: [
    { id: "start", title: "Start", kind: "Entry", summary: "Conversation begins", detail: "The Designer canvas has a built-in Start node, connected to the first conversational node." },
    { id: "greeting", title: "Basic · welcome", kind: "Message", summary: "Avis internal-team greeting", detail: "The provided flow welcomes callers to the Avis Car Rental Internal Team." },
    { id: "intent", title: "User input", kind: "Intent recognition", summary: "How can I help you today?", detail: "Captures a natural-language request and uses flow routing data to recognize an attached flow." },
    { id: "redirect-handoff", title: "Redirect · handoff", kind: "Flow routing", summary: "Accounting request → AvisAgentHandoff", detail: "The export redirects to AvisAgentHandoff when captured_flow is present." },
    { id: "redirect-fallback", title: "Redirect · fallback", kind: "Flow routing", summary: "No match → AvisFallback", detail: "The export redirects to AvisFallback when captured_flow is absent." },
  ] },
  { name: "AvisAgentHandoff", customer: "Avis example", note: "Generative Journey handles accounting questions and can escalate a caller to a person.", nodes: [
    { id: "journey", title: "Generative Journey", kind: "AI conversation", summary: "Invoice and accounting questions", detail: "The flow description targets invoice or accounting questions. It can collect request type, issue summary, employee name, and location or department." },
    { id: "escalate", title: "Escalate", kind: "Human handoff", summary: "Transfer to a live agent", detail: "The exit condition requests a transfer to Accounting, including when a caller explicitly asks for a human. The JSON declares an exit condition while marking exitEnabled false; validate the actual Designer build before relying on this path." },
    { id: "timeout", title: "Timeout / failure", kind: "Recovery", summary: "Redirect to AvisFallback", detail: "The export routes journey timeout or failure to the fallback flow." },
  ] },
  { name: "AvisFallback", customer: "Avis example", note: "A short recovery message followed by human escalation.", nodes: [
    { id: "apology", title: "Basic · recovery message", kind: "Message", summary: "Sorry, I didn’t catch that", detail: "The flow apologizes and tells the caller it will connect them with a specialist." },
    { id: "fallback-escalate", title: "Escalate", kind: "Human handoff", summary: "Connect to a specialist", detail: "The fallback flow escalates after its message." },
  ] },
];

export const blockBranches: FlowNode[] = [
  { id: "default", title: "Default", kind: "Exit outcome", summary: "Application completed", detail: "The Agentic CX application reached a successful exit condition. The parent Connect flow continues on Default." },
  { id: "escalation", title: "Escalation", kind: "Exit outcome", summary: "Designer escalated", detail: "The Designer's Escalate node returns control through the Agentic CX block's Escalation output. The parent Connect flow then performs queue or agent routing." },
  { id: "error", title: "Error", kind: "Exception path", summary: "Application error", detail: "The parent flow should connect this output to an approved recovery prompt, queue, or safe termination path." },
  { id: "idle", title: "Idle timeout", kind: "Chat-only outcome", summary: "Chat idle timeout", detail: "The Agentic CX block's Idle chat timeout branch applies to chat only. It is not the voice silence or end-of-turn timeout." },
];

export const awsSources = [
  ["Agentic CX block in Connect Customer", "https://docs.aws.amazon.com/connect/latest/adminguide/agentic-cx-block.html"],
  ["Working with Agentic CX flows", "https://docs.aws.amazon.com/connect/latest/adminguide/acxd-flows.html"],
  ["Working with Agentic CX nodes", "https://docs.aws.amazon.com/connect/latest/adminguide/acxd-nodes.html"],
] as const;

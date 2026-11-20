import { useMemo, useState, type LucideIcon } from "react";
import { AlertTriangle, ArrowDown, ArrowRight, ArrowUpRight, BadgeCheck, Bot, Check, ChevronRight, CircleDot, CloudCog, Database, GitBranch, Layers3, MessageCircle, Pause, Play, ShieldCheck, Sparkles, Users, Workflow, Wrench } from "lucide-react";
import { PageHero } from "@/components/kit";
import "./feature-agentic-cx-designer.css";

type Channel = "voice" | "chat";
type NodeId = "connect-flow" | "acxd-block" | "application" | "tools" | "guardrails" | "outcomes";
const AWS_GUIDE = "https://docs.aws.amazon.com/connect/latest/adminguide/acxd.html";
const FLOW_BLOCK = "https://docs.aws.amazon.com/connect/latest/adminguide/agentic-cx-block.html";
const WORKSPACE_GUIDE = "https://docs.aws.amazon.com/connect/latest/adminguide/acxd-accessing-workspace.html";
const APP_GUIDE = "https://docs.aws.amazon.com/connect/latest/adminguide/acxd-applications.html";
const TEST_GUIDE = "https://docs.aws.amazon.com/connect/latest/adminguide/acxd-testing.html";

const NODE_INFO: Record<NodeId, { label: string; eyebrow: string; title: string; description: string; details: string[]; icon: LucideIcon }> = {
  "connect-flow": { label: "Connect Customer flow", eyebrow: "ENTRY + ROUTING", title: "The contact flow owns the entry point.", description: "Amazon Connect Customer flows set up channels, routing, queues, and customer entry. The flow decides when to invoke the conversational application and what to do when it returns an outcome.", details: ["Voice and chat entry points", "Queues and transfer destinations", "Fallback and escalation branches"], icon: GitBranch },
  "acxd-block": { label: "Agentic CX block", eyebrow: "APPLICATION HANDOFF", title: "The block connects a contact to an app build.", description: "A flow uses the Agentic CX block to select a workspace, application, and alias. It can pass context variables into the app and route onward based on the exit condition returned.", details: ["Select workspace · application · alias", "Pass context variables (up to 50)", "Handle Default, Error, Escalation, or chat Idle timeout"], icon: ArrowRight },
  application: { label: "Agentic CX Designer app", eyebrow: "CONVERSATION RUNTIME", title: "The app orchestrates the conversation.", description: "The selected application runs its designed flows, nodes, prompts, slots, variables, and model behavior. Deterministic paths can work alongside generative and agentic steps.", details: ["Conversation state and user inputs", "Deterministic flows + generative nodes", "Task completion or handoff decisions"], icon: Bot },
  tools: { label: "Knowledge + tools", eyebrow: "CONTEXT + ACTION", title: "Ground answers and connect work to systems.", description: "Applications can retrieve from configured knowledge bases and connect to managed integrations, custom APIs, and external systems. Data requests can also invoke published Connect Customer flow modules.", details: ["Trusted knowledge retrieval", "Managed integrations and custom APIs", "Reusable published flow modules"], icon: Wrench },
  guardrails: { label: "Guardrails + governance", eyebrow: "CONTROL + TRUST", title: "Set boundaries around AI behavior.", description: "Workspace guardrails can shape safety, brand, compliance, and policy controls for inputs and outputs. Workspace users and roles define who can view, create, edit, or manage resources.", details: ["Input and output guardrails", "Workspace-specific roles and permissions", "Build and deployment controls"], icon: ShieldCheck },
  outcomes: { label: "Response or escalation", eyebrow: "RETURN TO THE FLOW", title: "The application returns an outcome to Connect Customer.", description: "The app can return a response or action, complete the task, or request escalation. The contact flow then continues through its configured branch, such as transfer to a live-agent queue.", details: ["Default: application completed", "Escalation: continue to a human-agent path", "Error: route to a designed recovery path"], icon: ArrowRight },
};

const LIFECYCLE = [
  { title: "Design", detail: "Create applications, flows, nodes, prompts, slots, variables, integrations, knowledge bases, and guardrails.", icon: Workflow },
  { title: "Test", detail: "Validate flow selection, state, variables, tools, and routing with application tests, flow tests, and the debugger.", icon: Check },
  { title: "Build + deploy", detail: "Package application changes into builds and deploy them to the intended environment and alias.", icon: CloudCog },
  { title: "Observe", detail: "Review conversation history, transcripts, evaluations, guardrails, analytics, and performance after deployment.", icon: CircleDot },
  { title: "Improve", detail: "Use conversation review, tags, analytics, and A/B tests to refine the experience over time.", icon: Sparkles },
];

const WORKSPACE_STEPS = [
  { title: "Create a workspace", detail: "Create a standalone environment for a line of business, customer journey, or use case. Its apps, flows, tools, users, roles, and settings are managed separately.", source: WORKSPACE_GUIDE },
  { title: "Add your teammates", detail: "Add user profiles available in the connected Connect Customer instance, then assign a workspace role that matches each person’s responsibilities.", source: WORKSPACE_GUIDE },
  { title: "Create your first application", detail: "Name the application, then design its flows, defaults, guardrails, and build/deployment path.", source: APP_GUIDE },
];

const DESIGN_CAPABILITIES = [
  { title: "Visual conversation design", detail: "Use a no-code Canvas for structured paths, decisions, choices, and controlled handoffs.", icon: Workflow },
  { title: "Generative + agentic steps", detail: "Generate responses, classify intent, capture slots, transform data, or use agent nodes for multi-step tasks.", icon: Bot },
  { title: "Knowledge grounding", detail: "Connect trusted knowledge bases to support context-aware answers and task guidance.", icon: Database },
  { title: "Integrations + data requests", detail: "Call supported managed integrations, custom APIs, external systems, and published Connect Customer flow modules.", icon: Wrench },
  { title: "Model flexibility", detail: "Use native model capabilities or supported bring-your-own-key providers, depending on workspace and organizational requirements.", icon: Layers3 },
  { title: "Conversation analytics", detail: "Inspect transcripts, tags, flow traversal, evaluations, and application performance to guide iteration.", icon: CircleDot },
];

export default function FeatureAgenticCXDesigner() {
  const [channel, setChannel] = useState<Channel>("voice");
  const [selected, setSelected] = useState<NodeId>("connect-flow");
  const [checked, setChecked] = useState<boolean[]>([false, false, false]);
  const [step, setStep] = useState(0);
  const active = NODE_INFO[selected];
  const complete = useMemo(() => checked.filter(Boolean).length, [checked]);
  const onWorkspaceStep = (index: number) => setChecked(old => old.map((value, i) => i === index ? !value : value));
  const changeStep = (delta: number) => setStep(current => (current + delta + LIFECYCLE.length) % LIFECYCLE.length);

  return <main className="acxd-page">
    <PageHero eyebrow="Features · Conversational AI architecture" title={<>Agentic CX <span className="serif italic text-[#D1F470]">Designer.</span></>} lede="Design, test, and deploy conversational AI applications for Amazon Connect Customer—then connect them to customer entry flows, knowledge, tools, and human escalation.">
      <a href="#architecture" className="acxd-hero-cta">Explore the architecture <ArrowRight size={16}/></a>
      <a href="#workspace" className="acxd-hero-link">Set up a workspace <ArrowDown size={15}/></a>
    </PageHero>

    <section id="overview" className="acxd-overview">
      <div className="acxd-overview-copy"><span className="acxd-eyebrow">WHAT IT IS</span><h2>One workspace for the <em>conversational AI lifecycle.</em></h2><p>Agentic CX Designer is a service within Amazon Connect Customer. It provides the application layer for designing and running AI-powered customer experiences. Connect Customer flows provide the entry point, channel configuration, routing, queues, and escalation path.</p><a href={AWS_GUIDE} target="_blank" rel="noreferrer">Read the AWS architecture overview <ArrowUpRight size={15}/></a></div>
      <div className="acxd-value-stack"><div className="acxd-value-mark"><Sparkles/><span>DESIGN WITH CONTROL<br/>RUN WITH CONTEXT</span></div><div className="acxd-value-item"><b>Structured where it matters</b><span>Deterministic flows, decisions, and explicit exit conditions keep business logic visible.</span></div><div className="acxd-value-item"><b>Flexible where it helps</b><span>Generative and agentic nodes support natural language, knowledge, tools, and multi-step tasks.</span></div><div className="acxd-value-item"><b>Observable after launch</b><span>Testing, debugging, transcripts, analytics, and guardrails support continuous improvement.</span></div></div>
    </section>

    <section id="architecture" className="acxd-architecture">
      <div className="acxd-section-head"><div><span className="acxd-eyebrow">RUNTIME ARCHITECTURE · INTERACTIVE VIEW</span><h2>From customer entry to <em>next best outcome.</em></h2></div><p>Choose Voice or Chat, then select a component to see its role in the runtime.</p></div>
      <div className="acxd-arch-panel">
        <div className="acxd-arch-topline"><div className="acxd-live-label"><i/> RUNTIME PATH</div><div className="acxd-channel-toggle" role="group" aria-label="Choose a sample channel"><button className={channel === "voice" ? "active" : ""} onClick={() => setChannel("voice")}><MessageCircle size={15}/>Voice</button><button className={channel === "chat" ? "active" : ""} onClick={() => setChannel("chat")}><MessageCircle size={15}/>Chat</button></div></div>
        <div className={`acxd-flow-canvas is-${channel}`}>
          <div className="acxd-flow-track" aria-hidden="true"><span/><span/><span/><span/></div>
          <button className={`acxd-arch-node acxd-customer ${selected === "connect-flow" ? "selected" : ""}`} onClick={() => setSelected("connect-flow")}><i>{channel === "voice" ? <MessageCircle/> : <MessageCircle/>}</i><small>CUSTOMER</small><b>{channel === "voice" ? "Voice call" : "Chat conversation"}</b><em>{channel === "voice" ? "Channel entry" : "Digital entry"}</em></button>
          <button className={`acxd-arch-node acxd-connect ${selected === "connect-flow" ? "selected" : ""}`} onClick={() => setSelected("connect-flow")}><i><GitBranch/></i><small>AMAZON CONNECT CUSTOMER</small><b>Contact flow</b><em>Entry · routing · queue</em></button>
          <button className={`acxd-arch-node acxd-block ${selected === "acxd-block" ? "selected" : ""}`} onClick={() => setSelected("acxd-block")}><i><ArrowRight/></i><small>FLOW HANDOFF</small><b>Agentic CX block</b><em>App · alias · context</em></button>
          <button className={`acxd-arch-node acxd-app ${selected === "application" ? "selected" : ""}`} onClick={() => setSelected("application")}><i><Bot/></i><small>CONVERSATIONAL APP</small><b>Agentic CX Designer</b><em>Flows · nodes · state</em></button>
          <div className="acxd-app-layers"><button onClick={() => setSelected("application")} className={selected === "application" ? "active" : ""}><Workflow/>Logic</button><button onClick={() => setSelected("tools")} className={selected === "tools" ? "active" : ""}><Database/>Knowledge + tools</button><button onClick={() => setSelected("guardrails")} className={selected === "guardrails" ? "active" : ""}><ShieldCheck/>Guardrails</button></div>
          <div className="acxd-outcomes"><button className={`acxd-outcome-response ${selected === "outcomes" ? "active" : ""}`} onClick={() => setSelected("outcomes")}><Check/><span><small>DEFAULT</small><b>Response / action</b></span></button><button className={`acxd-outcome-human ${selected === "outcomes" ? "active" : ""}`} onClick={() => setSelected("outcomes")}><Users/><span><small>ESCALATION</small><b>Queue → live agent</b></span></button></div>
        </div>
        <div className="acxd-arch-explainer" aria-live="polite"><div className="acxd-explainer-index"><span>{active.eyebrow}</span><b>{NODE_INFO[selected].label}</b></div><div className="acxd-explainer-body"><h3>{active.title}</h3><p>{active.description}</p><ul>{active.details.map(detail => <li key={detail}><Check size={14}/>{detail}</li>)}</ul></div><a href={selected === "connect-flow" || selected === "acxd-block" ? FLOW_BLOCK : AWS_GUIDE} target="_blank" rel="noreferrer">AWS details <ArrowUpRight size={14}/></a></div>
        <div className="acxd-channel-note"><BadgeCheck size={15}/><span>Agentic CX block supports <b>voice and chat</b>. Task and email contacts are not supported by this block. The block is available only in Amazon Connect Customer instances and in select AWS Regions.</span></div>
      </div>
      <div className="acxd-architecture-principle"><span>ARCHITECTURE PRINCIPLE</span><p><b>Keep orchestration explicit:</b> use the application for conversational reasoning and task logic; use the Connect Customer flow for channel entry, routing, recovery, and human handoff.</p></div>
    </section>

    <section id="lifecycle" className="acxd-lifecycle">
      <div className="acxd-section-head"><div><span className="acxd-eyebrow">FROM DESIGN TO IMPROVEMENT</span><h2>Ship in a <em>governed loop.</em></h2></div><div className="acxd-lifecycle-controls"><button aria-label="Previous lifecycle stage" onClick={()=>changeStep(-1)}>‹</button><span>{String(step+1).padStart(2,"0")} / {String(LIFECYCLE.length).padStart(2,"0")}</span><button aria-label="Next lifecycle stage" onClick={()=>changeStep(1)}>›</button></div></div>
      <div className="acxd-lifecycle-track">{LIFECYCLE.map((item,index)=>{const Icon=item.icon;return <button key={item.title} className={`acxd-lifecycle-step ${index===step?"active":""} ${index<step?"done":""}`} onClick={()=>setStep(index)} aria-pressed={index===step}><span className="acxd-step-number">{String(index+1).padStart(2,"0")}</span><i><Icon/></i><b>{item.title}</b><small>{item.detail}</small></button>;})}</div>
      <div className="acxd-lifecycle-detail" aria-live="polite"><div><span>SELECTED STAGE</span><h3>{LIFECYCLE[step].title}</h3></div><p>{LIFECYCLE[step].detail}</p><a href={step === 1 ? TEST_GUIDE : step === 0 ? APP_GUIDE : AWS_GUIDE} target="_blank" rel="noreferrer">Open the related AWS guide <ArrowUpRight size={14}/></a></div>
    </section>

    <section id="capabilities" className="acxd-capabilities">
      <div className="acxd-section-head"><div><span className="acxd-eyebrow">DESIGN SURFACE</span><h2>Combine the <em>right building blocks.</em></h2></div><p>Use deterministic workflow paths, AI behavior, data, and guardrails together—then test the full conversation before deployment.</p></div>
      <div className="acxd-capability-grid">{DESIGN_CAPABILITIES.map(item=>{const Icon=item.icon;return <article key={item.title} className="acxd-capability-card"><i><Icon/></i><h3>{item.title}</h3><p>{item.detail}</p></article>;})}</div>
      <div className="acxd-model-note"><Sparkles/><p><b>Model choice is an architecture decision.</b> Native model capabilities and supported bring-your-own-key providers may be available depending on workspace setup and organizational requirements. For voice, balance reasoning depth against latency and validate the selected speech and model configuration.</p><a href={AWS_GUIDE} target="_blank" rel="noreferrer">AWS model guidance <ArrowUpRight size={14}/></a></div>
    </section>

    <section id="workspace" className="acxd-workspace">
      <div className="acxd-workspace-intro"><span className="acxd-eyebrow">GETTING STARTED</span><h2>Let’s set up your <em>workspace.</em></h2><p>A workspace holds your applications and resources. Start with three steps: name the workspace, add the right teammates, and create your first application. You can create more workspaces later for other lines of business or use cases.</p><div className="acxd-progress"><span><i style={{width:`${(complete/WORKSPACE_STEPS.length)*100}%`}}/></span><b>{complete} / {WORKSPACE_STEPS.length} complete</b></div></div>
      <div className="acxd-workspace-steps">{WORKSPACE_STEPS.map((item,index)=><article key={item.title} className={`acxd-workspace-step ${checked[index]?"completed":""}`}><button className="acxd-step-check" onClick={()=>onWorkspaceStep(index)} aria-label={`${checked[index]?"Mark incomplete":"Mark complete"}: ${item.title}`} aria-pressed={checked[index]}>{checked[index]?<Check/>:String(index+1).padStart(2,"0")}</button><div><span>STEP {index+1}</span><h3>{item.title}</h3><p>{item.detail}</p><a href={item.source} target="_blank" rel="noreferrer">Setup details <ArrowUpRight size={13}/></a></div></article>)}</div>
    </section>

    <section id="considerations" className="acxd-considerations">
      <div className="acxd-section-head"><div><span className="acxd-eyebrow">PLATFORM ARCHITECT CHECKLIST</span><h2>Design for <em>the full path.</em></h2></div><p>Bring these decisions into discovery and solution design before a production pilot.</p></div>
      <div className="acxd-consideration-grid"><article><span>01 · AVAILABILITY</span><h3>Confirm region and entitlement</h3><p>The Agentic CX block is available only in Amazon Connect Customer instances and select AWS Regions. Verify the target instance and account access before promising a rollout.</p></article><article><span>02 · CONTEXT CONTRACT</span><h3>Define what the flow passes</h3><p>Agree the context-variable names, data types, source, and validation rules. The block supports up to 50 context variables; pass only what the application needs.</p></article><article><span>03 · OUTCOME ROUTING</span><h3>Design every exit branch</h3><p>Connect Default, Escalation, Error, and chat Idle timeout paths to deliberate next steps. Do not leave failures or customer silence without a recovery behavior.</p></article><article><span>04 · VOICE EXPERIENCE</span><h3>Engineer for latency and silence</h3><p>Choose speech recognition and model behavior for the use case. Configure interim messages or audio filler where appropriate, and test tool and knowledge latency with representative conversations.</p></article><article><span>05 · GOVERNANCE</span><h3>Scope people, tools, and data</h3><p>Set workspace roles, knowledge sources, API permissions, guardrails, and data handling expectations. Validate access and audit requirements with the customer’s security owners.</p></article><article><span>06 · TEST + OPERATE</span><h3>Measure before expanding</h3><p>Test routing, slot capture, state, tools, knowledge, and exit branches. Define operational owners and review transcripts, flow traversal, analytics, and evaluations after launch.</p></article></div>
      <div className="acxd-customer-position"><div className="acxd-position-badge"><Sparkles/></div><div><span className="acxd-eyebrow">CUSTOMER POSITIONING</span><h3>“Design the conversation. Keep the contact-center flow in control.”</h3><p>For a Zendesk Contact Center architecture conversation, position Agentic CX Designer as the conversational application layer within Amazon Connect Customer. The Connect Customer flow remains responsible for the channel entry, contact routing, error recovery, and the configured handoff into human service. Confirm product availability and entitlements for the specific customer environment.</p></div><a href={FLOW_BLOCK} target="_blank" rel="noreferrer">Review the Agentic CX flow block <ArrowUpRight size={15}/></a></div>
    </section>

    <section id="sources" className="acxd-sources"><span className="acxd-eyebrow">AWS DOCUMENTATION</span><h2>Technical references</h2><div>{[["Agentic CX Designer overview",AWS_GUIDE],["Agentic CX flow block",FLOW_BLOCK],["Accessing a workspace",WORKSPACE_GUIDE],["Working with applications",APP_GUIDE],["Testing your application",TEST_GUIDE]].map(([label,url])=><a href={url} key={url} target="_blank" rel="noreferrer">{label}<ArrowUpRight size={14}/></a>)}</div><p>Capability and channel availability can vary by Region, instance, workspace configuration, and AWS release. Use current AWS documentation and the customer’s account configuration to validate a design.</p></section>
  </main>;
}

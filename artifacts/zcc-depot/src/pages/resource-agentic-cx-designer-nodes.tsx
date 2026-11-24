import { useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowUpRight, Check, ChevronDown, CircleHelp, Database, GitBranch, Layers3, MessageSquareText, Search, Sparkles, Workflow } from "lucide-react";
import { PageHero, Section, SectionHead } from "@/components/kit";

type NodeGroup = "Basic" | "AI" | "Logic" | "Data" | "Redirections";
type DesignerNode = { id: string; name: string; group: NodeGroup; summary: string; works: string; use: string; example: string; source: string };
const NODE_DOC = "https://docs.aws.amazon.com/connect/latest/adminguide/acxd-nodes.html";
const PAGE_TITLE = "Agentic CX Designer Nodes | ZCC Depot";
const PAGE_DESCRIPTION = "Explore 15 Amazon Connect Agentic CX Designer nodes with practical examples, AWS documentation, and an illustrative delivery-change flow.";
const nodes: DesignerNode[] = [
  { id: "basic", name: "Basic", group: "Basic", summary: "Send a message or process state between other nodes.", works: "Plays or displays a configured message, or acts as a state-processing step in the conversational flow.", use: "Use it for greetings, confirmations, brief instructions, or a simple pause-free step between decisions.", example: "Say: ‘I can help with your order today.’ Then continue to User input.", source: `${NODE_DOC}#acxd-nodes-basic` },
  { id: "user-choice", name: "User choice", group: "Basic", summary: "Offer a selection and route from the chosen value.", works: "Presents options, resolves slots or external variables, and routes the conversation according to the selection or match result.", use: "Use when customers can choose from a known set of answers, such as a topic, order, or preferred appointment window.", example: "Offer ‘Track an order’ or ‘Start a return’; route each choice to its matching path.", source: `${NODE_DOC}#acxd-nodes-user-choice` },
  { id: "user-input", name: "User input", group: "Basic", summary: "Capture a customer response and use it to invoke or route a flow.", works: "Collects open-ended input and makes the response available to subsequent steps, including intent or flow matching.", use: "Use when customers should describe what they need in their own words or provide a value such as an order number.", example: "Ask ‘What would you like help with?’ and route a recognized ‘track my order’ request to order tracking.", source: `${NODE_DOC}#acxd-nodes-user-input` },
  { id: "generative-journey", name: "Generative Journey®", group: "AI", summary: "Run agentic tool calls for multi-step tasks.", works: "Uses a configured agentic journey to interpret a goal, select available tools, and carry out a multi-step task within its defined instructions and controls.", use: "Use for a goal that may require several supported actions, such as looking up information and then preparing a change. Define tools and guardrails for the task.", example: "Help reschedule a delivery: check available windows, confirm the customer’s choice, and submit the supported update.", source: "https://docs.aws.amazon.com/connect/latest/adminguide/acxd-generative-journey.html" },
  { id: "generative-text", name: "Generative text", group: "AI", summary: "Create or reformat text for downstream use.", works: "Generates text from the provided instructions and context, such as a response, summary, classification, or reformatted content.", use: "Use when a fixed template needs to be adapted to conversation context, or when downstream steps need concise structured wording.", example: "Turn an order API result into: ‘Your package is expected Tuesday, June 10.’", source: `${NODE_DOC}#acxd-nodes-generative-text` },
  { id: "knowledge-base", name: "Knowledge base", group: "AI", summary: "Fetch trusted answers with filters and inline citations.", works: "Searches a configured knowledge base and returns relevant answers with supporting citations and outcomes such as match, no match, or failure.", use: "Use for policy or product questions where responses should be grounded in approved support content.", example: "Find the return window from the returns policy and present the answer with its cited source.", source: `${NODE_DOC}#acxd-nodes-knowledge-base` },
  { id: "live-sync", name: "Live Sync", group: "AI", summary: "Start handsfree or scripted Live Sync mode.", works: "Starts a Live Sync experience configured for handsfree or scripted customer assistance.", use: "Use when the customer needs live guidance through a supported task or interface, with the appropriate experience and handoff configured.", example: "Guide a customer through locating the billing settings page while they remain in the conversation.", source: "https://docs.aws.amazon.com/connect/latest/adminguide/acxd-live-sync.html" },
  { id: "define", name: "Define", group: "Logic", summary: "Create a temporary variable for the flow.", works: "Sets a value that later nodes can reference during the current flow.", use: "Use to save a calculated, normalized, or selected value for later conditions or messages.", example: "Store the selected delivery option in deliveryChoice before calling the order service.", source: `${NODE_DOC}#acxd-nodes-define` },
  { id: "loop", name: "Loop", group: "Logic", summary: "Iterate over list items or set retry limits.", works: "Repeats downstream steps for items in a list or within configured retry limits.", use: "Use to process each matching result, offer multiple choices, or retry a bounded operation.", example: "Present the next three available delivery windows from a returned list.", source: `${NODE_DOC}#acxd-nodes-loop` },
  { id: "split", name: "Split", group: "Logic", summary: "Route by conditions, LLM logic, or percentages.", works: "Chooses a branch using configured conditions, language-model logic, or chance percentages.", use: "Use to separate customers by eligibility, intent, or a controlled experiment.", example: "If the order is return-eligible, continue to the return path; otherwise offer an agent handoff.", source: `${NODE_DOC}#acxd-nodes-split` },
  { id: "data-request", name: "Data request", group: "Data", summary: "Call a managed or custom API during the conversation.", works: "Sends configured input to an integration and makes the response available to later nodes, with success and error outcomes.", use: "Use when the flow needs current information or needs to submit an authorized change to another system.", example: "Look up an order’s shipment status using the order number collected from the customer.", source: "https://docs.aws.amazon.com/connect/latest/adminguide/acxd-data-requests.html" },
  { id: "transform", name: "Transform", group: "Data", summary: "Filter, map, or reshape list data for downstream use.", works: "Applies configured operations to list data so later steps receive the fields and shape they need.", use: "Use to filter irrelevant results, map API records into choices, or prepare data before a loop.", example: "Keep only in-stock replacement items and map each to a customer-friendly label.", source: `${NODE_DOC}#acxd-nodes-transform` },
  { id: "escalate", name: "Escalate", group: "Redirections", summary: "Hand control back through the Customer Flow escalation branch.", works: "Ends the designer path and returns control to the Amazon Connect Customer Flow through its Escalation branch.", use: "Use when the customer asks for a person, the task needs human judgment, or the automated path cannot safely continue.", example: "After two unsuccessful identity checks, return to the Customer Flow’s agent escalation path.", source: `${NODE_DOC}#acxd-nodes-escalate` },
  { id: "exit-application", name: "Exit application", group: "Redirections", summary: "Hand control back through the Customer Flow default branch.", works: "Exits the application path and returns control to the Amazon Connect Customer Flow through its Default branch.", use: "Use when the designer’s task is complete and the parent Customer Flow should continue its default handling.", example: "After confirming the address update, return to the parent flow to play its closing message.", source: `${NODE_DOC}#acxd-nodes-exit` },
  { id: "redirect", name: "Redirect", group: "Redirections", summary: "Jump to another page or flow, or invoke a recognized flow match.", works: "Transfers the conversation to a configured destination or recognized flow match.", use: "Use to reuse another flow for a common task or send the customer to a dedicated journey.", example: "Redirect a recognized ‘change my delivery’ request to the delivery-change flow.", source: `${NODE_DOC}#acxd-nodes-redirect` },
];
const groups: NodeGroup[] = ["Basic", "AI", "Logic", "Data", "Redirections"];
const icons = { Basic: MessageSquareText, AI: Sparkles, Logic: GitBranch, Data: Database, Redirections: ArrowDown };
const guideLinks = [
  ["Agentic CX Designer overview", "https://docs.aws.amazon.com/connect/latest/adminguide/acxd.html"],
  ["Working with nodes", NODE_DOC],
  ["Working with flows", "https://docs.aws.amazon.com/connect/latest/adminguide/acxd-flows.html"],
  ["Data requests", "https://docs.aws.amazon.com/connect/latest/adminguide/acxd-data-requests.html"],
  ["Generative Journey®", "https://docs.aws.amazon.com/connect/latest/adminguide/acxd-generative-journey.html"],
  ["Live Sync", "https://docs.aws.amazon.com/connect/latest/adminguide/acxd-live-sync.html"],
  ["AWS Support Center", "https://console.aws.amazon.com/support/home"],
] as const;

export default function ResourceAgenticCxDesignerNodes() {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<NodeGroup | "All">("All");
  const [selected, setSelected] = useState<string | null>(null);
  const filtered = useMemo(() => nodes.filter(node => {
    const text = `${node.name} ${node.group} ${node.summary} ${node.works} ${node.use} ${node.example}`.toLowerCase();
    return (group === "All" || group === node.group) && text.includes(query.trim().toLowerCase());
  }), [group, query]);
  useEffect(() => {
    const previousTitle = document.title;
    document.title = PAGE_TITLE;
    const restore = [
      ["name", "description", PAGE_DESCRIPTION],
      ["property", "og:title", PAGE_TITLE],
      ["property", "og:description", PAGE_DESCRIPTION],
    ].map(([attribute, key, content]) => {
      const existing = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
      const previous = existing?.getAttribute("content") ?? null;
      const meta = existing ?? document.createElement("meta");
      meta.setAttribute(attribute, key);
      meta.content = content;
      if (!existing) document.head.appendChild(meta);
      return () => { if (!existing) meta.remove(); else if (previous === null) meta.removeAttribute("content"); else meta.content = previous; };
    });
    return () => { document.title = previousTitle; restore.forEach(undo => undo()); };
  }, []);
  return <>
    <PageHero eyebrow="Guides & Resources · Amazon Connect" title={<>Agentic CX Designer <span className="serif italic text-[#D1F470]">Nodes</span></>} lede="A practical, source-linked guide to the building blocks in Amazon Connect Agentic CX Designer. Explore what each node does, when to use it, and an example." motif="flow">
      <a href="#nodes" className="rounded-full bg-[#D1F470] px-5 py-3 text-sm font-semibold text-[#11110D]">Explore the nodes <ArrowDown className="ml-1 inline h-4 w-4" aria-hidden /></a>
      <a href="#guides" className="rounded-full border border-white/25 px-5 py-3 text-sm font-semibold text-white">Guides & support</a>
    </PageHero>
    <Section id="overview" tone="white">
      <div className="grid gap-6 md:grid-cols-[1.1fr_.9fr] md:items-center">
        <div><p className="eyebrow mb-2 text-[#203524]">A visual flow, built from steps</p><h2 className="text-3xl font-semibold tracking-tight md:text-4xl">Combine decisions, data, and AI with clear handoffs.</h2><p className="mt-4 max-w-2xl leading-relaxed text-[#11110D]/65">Agentic CX Designer works alongside Amazon Connect Customer Flows. Nodes define what happens at each step: ask a question, call a service, apply logic, retrieve an answer, or return control to the parent flow.</p></div>
        <div className="rounded-3xl bg-[#F5F5F2] p-5 md:p-6"><div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[.14em] text-[#203524]/65"><Workflow className="h-4 w-4" aria-hidden />Flow pattern</div><div className="mt-4 flex flex-wrap items-center gap-2 text-sm font-medium">{["User input", "Data request", "Split", "Answer or escalate"].map((label, i) => <span className="contents" key={label}><span className="rounded-full bg-white px-3 py-2 shadow-sm">{label}</span>{i < 3 && <ArrowUpRight className="h-4 w-4 text-[#5F7B48]" aria-hidden />}</span>)}</div><p className="mt-4 text-xs leading-relaxed text-[#11110D]/55">Illustrative pattern only. Configure and validate each branch, integration, and handoff for your own contact flow.</p></div>
      </div>
    </Section>
    <Section id="nodes" tone="paper">
      <SectionHead permalinkId="nodes" eyebrow="Node library" title={`Explore ${nodes.length} Designer nodes`} lede="Search the library or filter by category. Open any node to see how it works, when it fits, a practical example, and its AWS source." showBriefActions={false} />
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <label className="flex min-h-12 flex-1 items-center gap-3 rounded-xl border border-[#11110D]/10 bg-white px-4"><Search className="h-4 w-4 text-[#203524]/60" aria-hidden /><span className="sr-only">Search nodes</span><input className="w-full bg-transparent text-sm outline-none placeholder:text-[#11110D]/40" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search nodes, examples, or tasks" /></label>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter nodes by category">{(["All", ...groups] as const).map(item => <button key={item} type="button" onClick={() => setGroup(item)} aria-pressed={group === item} className={`rounded-full border px-3 py-2 text-xs font-semibold transition-colors ${group === item ? "border-[#203524] bg-[#203524] text-white" : "border-[#11110D]/15 bg-white text-[#11110D]/70 hover:border-[#203524]"}`}>{item}{item === "All" ? ` · ${nodes.length}` : ""}</button>)}</div>
      </div>
      <p className="mt-3 text-xs text-[#11110D]/50" aria-live="polite">Showing {filtered.length} of {nodes.length} nodes</p>
      <div className="mt-6 space-y-8">{groups.map(category => {
        const entries = filtered.filter(node => node.group === category);
        if (!entries.length) return null;
        const Icon = icons[category];
        return <section key={category} aria-labelledby={`group-${category.toLowerCase()}`}><div className="mb-3 flex items-center gap-2"><Icon className="h-4 w-4 text-[#547043]" aria-hidden /><h3 id={`group-${category.toLowerCase()}`} className="text-sm font-semibold uppercase tracking-[.12em] text-[#203524]">{category}</h3><span className="text-xs text-[#11110D]/45">{entries.length}</span></div><div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{entries.map(node => <article key={node.id} className="overflow-hidden rounded-2xl border border-[#11110D]/10 bg-white shadow-[0_2px_12px_rgba(17,17,13,.035)]"><button type="button" className="flex w-full items-start justify-between gap-4 p-4 text-left hover:bg-[#FBFBF8]" aria-expanded={selected === node.id} aria-controls={`detail-${node.id}`} onClick={() => setSelected(selected === node.id ? null : node.id)}><span><span className="block font-semibold text-[#11110D]">{node.name}</span><span className="mt-1 block text-sm leading-relaxed text-[#11110D]/60">{node.summary}</span></span><ChevronDown className={`mt-1 h-4 w-4 shrink-0 transition-transform ${selected === node.id ? "rotate-180" : ""}`} aria-hidden /></button>{selected === node.id && <div id={`detail-${node.id}`} className="border-t border-[#11110D]/8 px-4 pb-4 pt-3"><dl className="space-y-3 text-sm"><div><dt className="font-semibold text-[#203524]">How it works</dt><dd className="mt-1 leading-relaxed text-[#11110D]/70">{node.works}</dd></div><div><dt className="font-semibold text-[#203524]">When to use it</dt><dd className="mt-1 leading-relaxed text-[#11110D]/70">{node.use}</dd></div><div className="rounded-xl bg-[#F5F5F2] p-3"><dt className="flex items-center gap-1.5 font-semibold text-[#203524]"><Check className="h-3.5 w-3.5" aria-hidden />Example</dt><dd className="mt-1 leading-relaxed text-[#11110D]/70">{node.example}</dd></div></dl><a className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#315333] underline underline-offset-4" href={node.source} target="_blank" rel="noopener noreferrer">AWS source for {node.name}<ArrowUpRight className="h-3.5 w-3.5" aria-hidden /><span className="sr-only"> (opens in a new tab)</span></a></div>}</article>)}</div></section>;
      })}{filtered.length === 0 && <div className="rounded-2xl border border-dashed border-[#11110D]/20 bg-white p-8 text-center"><CircleHelp className="mx-auto h-6 w-6 text-[#547043]" aria-hidden /><p className="mt-3 font-semibold">No nodes match that search.</p><button className="mt-2 text-sm font-semibold text-[#315333] underline" onClick={() => { setQuery(""); setGroup("All"); }}>Clear filters</button></div>}</div>
    </Section>
    <Section id="example" tone="forest">
      <SectionHead permalinkId="example" eyebrow="Worked example · illustrative" title="A delivery change, from request to confirmation" lede="One possible sequence shows how different node types can work together. Actual behavior depends on configured prompts, integrations, policies, and Customer Flow branches." dark showBriefActions={false} />
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{[
        ["01", "User input", "Customer asks to change a delivery date."], ["02", "Data request", "Retrieve the order and available dates."], ["03", "Split", "Check whether the order is eligible."], ["04", "User choice", "Let the customer select an available date."], ["05", "Data request", "Submit the chosen date to the order service."], ["06", "Generative text", "Summarize the confirmed change."], ["07", "Basic", "Share the confirmation with the customer."], ["08", "Exit application", "Return to the parent flow’s default branch."]
      ].map(([number, label, body]) => <div key={number} className="rounded-2xl border border-white/10 bg-white/[.06] p-4"><span className="text-xs font-semibold text-[#D1F470]">STEP {number}</span><h3 className="mt-2 font-semibold">{label}</h3><p className="mt-1 text-sm leading-relaxed text-white/65">{body}</p></div>)}</div>
    </Section>
    <Section id="guides" tone="white">
      <SectionHead permalinkId="guides" eyebrow="Continue learning" title="AWS guides & support" lede="Open the source documentation for setup details, configuration options, and troubleshooting." showBriefActions={false} />
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{guideLinks.map(([label, href]) => <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="group flex items-center justify-between gap-3 rounded-2xl border border-[#11110D]/10 bg-white p-4 transition hover:-translate-y-0.5 hover:border-[#547043]/50 hover:shadow-md"><span className="flex items-center gap-3"><span className="rounded-xl bg-[#F5F5F2] p-2 text-[#315333]"><Layers3 className="h-4 w-4" aria-hidden /></span><span className="text-sm font-semibold">{label}</span></span><ArrowUpRight className="h-4 w-4 text-[#315333] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden /></a>)}</div>
      <p className="mt-6 text-xs leading-relaxed text-[#11110D]/50">Node descriptions are concise paraphrases of AWS documentation. Examples on this page are illustrative and do not represent a live integration or configured flow.</p>
    </Section>
  </>;
}

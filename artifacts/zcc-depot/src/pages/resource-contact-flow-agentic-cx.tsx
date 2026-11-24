import { useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, Bot, Cable, CircleAlert, GitBranch, Layers3, Phone, ShieldAlert, Workflow } from "lucide-react";
import { PageHero, Section, SectionHead } from "@/components/kit";
import { ContactFlowHandoffLines } from "@/components/contact-flow-handoff-lines";
import { avisContactFlowNodes, awsSources, blockBranches, contactFlowNodes, designerFlows, type FlowNode } from "@/data/contact-flow-agentic-cx";
import "./resource-contact-flow-agentic-cx.css";

const pill = "inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/75";

function NodeButton({ node, selected, onSelect, endpoint = false }: { node: FlowNode; selected: boolean; onSelect: () => void; endpoint?: boolean }) {
  return <button type="button" className="flow-node" data-flow-endpoint={endpoint ? node.id : undefined} aria-pressed={selected} onClick={onSelect}>
    <span className="flex items-start justify-between gap-3"><span><span className="block text-[10px] font-semibold uppercase tracking-[.16em] text-[#203524]/60">{node.kind}</span><span className="mt-1 block font-semibold">{node.title}</span></span><span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${node.tone === "red" ? "bg-[#DB7767]" : node.tone === "amber" ? "bg-[#E8B85C]" : "bg-[#6EAA6A]"}`} aria-hidden /></span>
    <span className="mt-1.5 block text-xs leading-relaxed text-[#11110D]/58">{node.summary}</span>
  </button>;
}

function DetailPanel({ node, dark = false }: { node: FlowNode; dark?: boolean }) {
  return <article className={`rounded-2xl border p-5 ${dark ? "border-white/15 bg-black/15 text-white" : "border-[#203524]/12 bg-white"}`} aria-live="polite">
    <p className={`text-[10px] font-semibold uppercase tracking-[.17em] ${dark ? "text-[#D1F470]" : "text-[#355B3A]"}`}>Selected node · {node.kind}</p>
    <h3 className="mt-2 text-lg font-semibold">{node.title}</h3><p className={`mt-2 text-sm leading-relaxed ${dark ? "text-white/70" : "text-[#11110D]/70"}`}>{node.detail}</p>
  </article>;
}

export default function ResourceContactFlowAgenticCx() {
  const [diagram, setDiagram] = useState<HTMLDivElement | null>(null);
  const [selectedConnect, setSelectedConnect] = useState("agentic-cx");
  const [selectedLegacy, setSelectedLegacy] = useState("recording");
  const [selectedDesigner, setSelectedDesigner] = useState("start");
  const [selectedBranch, setSelectedBranch] = useState("escalation");
  const [activeFlow, setActiveFlow] = useState(0);
  const connectNode = useMemo(() => avisContactFlowNodes.find(n => n.id === selectedConnect) ?? avisContactFlowNodes[0], [selectedConnect]);
  const flow = designerFlows[activeFlow];
  const designerNode = useMemo(() => flow.nodes.find(n => n.id === selectedDesigner) ?? flow.nodes[0], [flow, selectedDesigner]);
  const branch = useMemo(() => blockBranches.find(n => n.id === selectedBranch) ?? blockBranches[0], [selectedBranch]);
  function selectFlow(index: number) {
    setActiveFlow(index);
    setSelectedDesigner(designerFlows[index].nodes[0].id);
  }

  useEffect(() => {
    const oldTitle = document.title;
    document.title = "Contact Flow to Agentic CX Designer | ZCC Depot";
    const description = "Explore how Amazon Connect contact flows hand off to Agentic CX Designer applications, pass context, and handle returned outcomes. An illustrative integration reference.";
    const cleanups: Array<() => void> = [];
    for (const [attribute, key, value] of [["name", "description", description], ["property", "og:title", document.title], ["property", "og:description", description]]) {
      const existing = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
      const meta = existing ?? document.createElement("meta");
      const previous = meta.getAttribute("content");
      meta.setAttribute(attribute, key);
      meta.setAttribute("content", value);
      if (!existing) document.head.appendChild(meta);
      cleanups.push(() => {
        if (!existing) meta.remove();
        else if (previous === null) meta.removeAttribute("content");
        else meta.setAttribute("content", previous);
      });
    }
    return () => { document.title = oldTitle; cleanups.forEach(cleanup => cleanup()); };
  }, []);

  return <main className="cfacx-page min-w-0">
    <PageHero eyebrow="Guides & Resources · Integration map" title={<>Contact Flow <span className="serif italic text-[#D1F470]">to Agentic CX Designer</span></>} lede="See how Amazon Connect hands an active contact to an Agentic CX application, and how each application outcome returns control to the parent flow." motif="flow">
      <a className="rounded-full bg-[#D1F470] px-4 py-2 text-xs font-semibold text-[#11110D]" href="#relationship">Explore the connection <ArrowDown className="ml-1 inline h-3.5 w-3.5" aria-hidden /></a>
      <span className={pill}><Workflow className="h-3.5 w-3.5" aria-hidden /> Interactive architecture reference</span>
    </PageHero>

    <Section id="overview">
      <div className="grid gap-4 lg:grid-cols-[1.2fr_.8fr] lg:items-stretch">
        <div className="cf-card p-5 md:p-7"><p className="text-[10px] font-semibold uppercase tracking-[.18em] text-[#355B3A]">What this map explains</p><h2 className="mt-2 max-w-3xl text-2xl font-semibold tracking-tight md:text-3xl">Two canvases. One controlled handoff.</h2><p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#11110D]/70">The native Amazon Connect contact flow controls contact entry, voice and recording settings, queue selection, and transfer. The Agentic CX Designer application handles conversational logic. The Agentic CX block connects them: it passes optional context into the application, then routes the parent flow according to the outcome returned.</p>
          <div className="mt-5 flex flex-wrap gap-2"><span className="rounded-full bg-[#203524] px-3 py-1.5 text-xs font-semibold text-[#D1F470]">Parent flow · contact control</span><span className="rounded-full bg-[#F5F5F2] px-3 py-1.5 text-xs font-semibold text-[#203524]">Designer · conversation logic</span><span className="rounded-full bg-[#F5F5F2] px-3 py-1.5 text-xs font-semibold text-[#203524]">Block · interface and return paths</span></div>
        </div>
        <aside className="rounded-[1.35rem] border border-[#CDAE6D]/35 bg-[#F7F0E5] p-5 md:p-7"><p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[.16em] text-[#7B5619]"><CircleAlert className="h-4 w-4" aria-hidden />Source alignment</p><p className="mt-3 text-sm leading-relaxed text-[#342919]/80">Hero 1 follows the <strong>Avis Contact Flow PDF</strong>. Hero 2 shows the three supplied Avis Designer examples. The glowing arrows illustrate the handoff and return; the files do not verify the deployed application or alias.</p><p className="mt-3 text-xs leading-relaxed text-[#342919]/70">The earlier Virginia Retirement System example is available separately below the map.</p></aside>
      </div>
    </Section>

    <Section tone="white" id="relationship">
      <SectionHead permalinkId="relationship" eyebrow="Architecture · Interactive map" title="Follow the handoff" lede="Select a node to inspect its role. Follow the lime line into Designer and the teal line back to the native flow." />
      <ul className="cf-handoff-legend" aria-label="Illustrative handoff paths">
        <li><span aria-hidden />Agentic CX <ArrowRight aria-hidden /> WelcomeFlow</li>
        <li><span aria-hidden />AvisAgentHandoff <ArrowRight aria-hidden /> Set contact attributes</li>
      </ul>
      <div className="cf-handoff-layout" ref={setDiagram}>
        <section className="cf-card min-w-0 overflow-hidden" data-flow-hero="native" aria-label="Amazon Connect parent flow">
          <div className="flex items-center justify-between gap-3 bg-[#13231A] px-5 py-4 text-white"><div><p className="text-[10px] font-semibold uppercase tracking-[.17em] text-[#D1F470]">Hero 1 · Amazon Connect</p><h3 className="mt-1 text-lg font-semibold">Native contact flow</h3></div><span className="rounded-full bg-white/10 p-2"><Phone className="h-4 w-4 text-[#D1F470]" aria-hidden /></span></div>
          <div className="grid gap-2 p-4 sm:grid-cols-2">{avisContactFlowNodes.map(node => {
            const endpoint = node.id === "agentic-cx" || node.id === "attributes";
            return <div key={node.id} className={endpoint ? "sm:col-span-2" : "min-w-0"}><NodeButton node={node} endpoint={endpoint} selected={selectedConnect === node.id} onSelect={() => {
              setSelectedConnect(node.id);
              if (node.id === "agentic-cx") selectFlow(0);
            }} /></div>;
          })}</div>
          <div className="p-4 pt-0"><DetailPanel node={connectNode} /></div>
        </section>

        <section className="cf-card min-w-0 overflow-hidden" data-flow-hero="designer" aria-label="Agentic CX Designer application flows">
          <div className="flex items-center justify-between gap-3 bg-[#F3F4F1] px-5 py-4"><div><p className="text-[10px] font-semibold uppercase tracking-[.17em] text-[#355B3A]">Hero 2 · Agentic CX Designer</p><h3 className="mt-1 text-lg font-semibold">Application flows</h3></div><span className="rounded-full bg-[#203524] p-2"><Bot className="h-4 w-4 text-[#D1F470]" aria-hidden /></span></div>
          <div className="grid gap-2 px-4 pt-4" role="group" aria-label="Agentic CX example flows">{designerFlows.map((f, i) => <button type="button" aria-pressed={activeFlow === i} data-flow-endpoint={f.name} key={f.name} onClick={() => selectFlow(i)} className={`flex min-h-11 items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold ${activeFlow === i ? "border-[#203524] bg-[#203524] text-[#D1F470]" : "border-[#203524]/15 hover:border-[#203524]/50"}`}><span>{f.name}</span><span className="text-[10px] opacity-80">{["Entry flow", "Human handoff", "Fallback"][i]}</span></button>)}</div>
          <div aria-label={`${flow.name} nodes`}>
            <p className="px-4 pt-3 text-xs leading-relaxed text-[#11110D]/60">{flow.customer} · {flow.note}</p>
            <div className="grid gap-2 p-4 sm:grid-cols-2">{flow.nodes.map(node => <NodeButton key={node.id} node={node} selected={selectedDesigner === node.id} onSelect={() => setSelectedDesigner(node.id)} />)}</div>
            <div className="p-4 pt-0"><DetailPanel node={designerNode} /></div>
          </div>
        </section>
        <ContactFlowHandoffLines diagram={diagram} />
      </div>
      <div className="flow-bridge relative mt-4 grid items-center gap-4 overflow-hidden rounded-[1.35rem] p-5 text-white md:grid-cols-[1fr_1fr]">
        <div className="relative z-[1]"><p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.18em] text-[#D1F470]"><Cable className="h-4 w-4" aria-hidden />Integration point</p><h3 className="mt-1 text-lg font-semibold">Agentic CX block</h3><p className="mt-2 text-xs leading-relaxed text-white/70">Select the workspace, application, and alias. Optionally pass up to 10 context variables.</p></div>
        <div className="relative z-[1] grid grid-cols-2 gap-2">{blockBranches.map(item => <button type="button" key={item.id} onClick={() => setSelectedBranch(item.id)} aria-pressed={item.id === selectedBranch} className={`rounded-xl border px-2 py-2 text-[11px] font-semibold transition ${item.id === selectedBranch ? "border-[#D1F470] bg-[#D1F470] text-[#11110D]" : "border-white/20 bg-white/5 text-white/80 hover:border-white/50"}`}>{item.title}<span className="mt-0.5 block text-[9px] font-normal opacity-80">{item.summary}</span></button>)}</div>
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <div className="cf-card flex items-start gap-3 p-4"><span className="rounded-xl bg-[#203524] p-2 text-[#D1F470]"><ArrowRight className="h-4 w-4" aria-hidden /></span><div><p className="text-sm font-semibold">Into the application</p><p className="mt-1 text-xs leading-relaxed text-[#11110D]/65">Contact flow selects a Designer workspace, application, and alias, and can pass contact values as context variables.</p></div></div>
        <div className="cf-card flex items-start gap-3 p-4"><span className="rounded-xl bg-[#F5F5F2] p-2 text-[#203524]"><GitBranch className="h-4 w-4" aria-hidden /></span><div><p className="text-sm font-semibold">Back to the parent flow</p><p className="mt-1 text-xs leading-relaxed text-[#11110D]/65">The application exit outcome selects the matching Agentic CX block branch. The parent flow owns what happens next.</p></div></div>
      </div>
      <details className="cf-card mt-4 p-4">
        <summary className="cursor-pointer text-sm font-semibold">Earlier native flow example · Virginia Retirement System</summary>
        <p className="mt-3 text-xs leading-relaxed text-[#11110D]/70">This separate example does not include an Agentic CX block.</p>
        <div className="my-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{contactFlowNodes.map(node => <NodeButton key={node.id} node={node} selected={selectedLegacy === node.id} onSelect={() => setSelectedLegacy(node.id)} />)}</div>
        <DetailPanel node={contactFlowNodes.find(node => node.id === selectedLegacy) ?? contactFlowNodes[0]} />
      </details>
    </Section>

    <Section id="outcomes">
      <SectionHead permalinkId="outcomes" eyebrow="Return paths" title="Map Designer outcomes to Connect actions" lede="The Designer decides when to finish or escalate. The parent Connect flow decides the queue, fallback, or end behavior." />
      <div className="grid gap-4 lg:grid-cols-[.8fr_1.2fr]">
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">{blockBranches.map(node => <NodeButton key={node.id} node={node} selected={selectedBranch === node.id} onSelect={() => setSelectedBranch(node.id)} />)}</div>
        <DetailPanel node={branch} />
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["Designer Escalate", "→", "Connect Escalation output", "Connect to queue or agent routing."],
          ["Exit application", "→", "Connect Default output", "Continue the successful completion path."],
          ["Application failure", "→", "Connect Error output", "Play recovery guidance, route to an agent, or end safely."],
          ["Chat inactivity", "→", "Connect Idle chat timeout", "Chat-only timeout branch; not voice silence."],
        ].map(([a, arrow, b, c]) => <div className="cf-card p-4" key={a}><p className="text-xs font-semibold text-[#355B3A]">{a} <span className="mx-1 text-[#A4B08C]">{arrow}</span></p><p className="mt-1 font-semibold">{b}</p><p className="mt-2 text-xs leading-relaxed text-[#11110D]/60">{c}</p></div>)}
      </div>
    </Section>

    <Section tone="white" id="build-sequence">
      <SectionHead permalinkId="build-sequence" eyebrow="Build sequence" title="Configure from the boundary inward" lede="A practical order for building and validating this two-layer experience." />
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {[
          ["01", "Prepare the Designer app", "Create the application and flows first. Choose the correct workspace, application, and deployable alias."],
          ["02", "Configure the parent flow", "Add the Agentic CX block to the Amazon Connect Customer flow and select the intended application and alias."],
          ["03", "Pass only needed context", "Define supported context keys in the application, map the parent contact values, and avoid sensitive data unless approved."],
          ["04", "Connect every outcome", "Wire Default, Escalation, Error, and (for chat) Idle timeout; make each path lead to a defined next action."],
        ].map(([n, title, body]) => <article className="cf-card p-5" key={n}><p className="text-3xl font-semibold text-[#355B3A]/30">{n}</p><h3 className="mt-2 font-semibold">{title}</h3><p className="mt-2 text-sm leading-relaxed text-[#11110D]/65">{body}</p></article>)}
      </div>
      <div className="mt-5 rounded-2xl border border-[#203524]/12 bg-[#F5F5F2] p-5"><h3 className="flex items-center gap-2 font-semibold"><ShieldAlert className="h-4 w-4 text-[#7B5619]" aria-hidden />Configuration validation notes</h3><ul className="mt-3 grid gap-2 text-sm leading-relaxed text-[#11110D]/70 md:grid-cols-2"><li>• Agentic CX block is available only in Amazon Connect Customer instances and supported Regions.</li><li>• The block supports Voice and Chat, not Task or Email.</li><li>• Idle chat timeout is for Chat only; configure voice start/end timing separately in Designer node voice settings.</li><li>• The Avis handoff export includes an exit condition but has `exitEnabled: false`; confirm the deployed flow behavior.</li><li>• The supplied VRS sample has recording redaction disabled; review retention, disclosure, and redaction controls before production use.</li><li>• Confirm the Avis application and alias, and test each return path before treating the map as a deployed configuration.</li></ul></div>
    </Section>

    <Section id="sources" tone="forest">
      <SectionHead permalinkId="sources" eyebrow="Sources · Current AWS guidance" title="Verify the implementation in official documentation" lede="The page distinguishes actual supplied export details from AWS product behavior and conceptual wiring." dark />
      <div className="grid gap-3 md:grid-cols-3">{awsSources.map(([label, href]) => <a key={href} href={href} target="_blank" rel="noopener noreferrer" className="group rounded-2xl border border-white/15 bg-white/[.06] p-5 text-white transition hover:-translate-y-1 hover:border-[#D1F470]/50"><span className="flex items-center justify-between gap-3"><span className="font-semibold">{label}</span><ArrowUpRight className="h-4 w-4 shrink-0 text-[#D1F470]" aria-hidden /></span><span className="mt-2 block break-all text-xs text-white/55">AWS documentation</span></a>)}</div>
      <p className="mt-6 flex items-center gap-2 text-xs text-white/55"><Layers3 className="h-4 w-4" aria-hidden />Sources: user-provided flow exports, PDF and block screenshot; official AWS documentation linked above.</p>
      <p className="mt-3 text-xs leading-relaxed text-white/55">Public demo page guardrail: personal sample values, authentication wording, and cloud resource identifiers from the source exports are intentionally excluded.</p>
    </Section>
  </main>;
}

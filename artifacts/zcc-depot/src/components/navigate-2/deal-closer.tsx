import { useRef, useState } from "react";
import { BarChart3, Check, Gauge, Layers, Minus, Route, Rocket, Workflow } from "lucide-react";
import { Reveal } from "@/components/kit";
import { PilotDialog } from "./pilot-dialog";

const PILLARS = [
  { t: "Faster Engagement", d: "Reduce delays between lead creation and first contact.", Icon: Gauge },
  { t: "Smarter Routing", d: "Match leads to agents using territory, experience, priority, and availability.", Icon: Route },
  { t: "Connected Agent Experience", d: "Bring customer context, call handling, and follow-up workflows together.", Icon: Workflow },
  { t: "Measurable Outcomes", d: "Connect operational performance to qualified conversations and booked appointments.", Icon: BarChart3 },
];
const TRAD = ["Primarily assignment-focused.", "Separate communication workflows.", "Manual follow-up dependencies.", "Fragmented reporting."];
const ZCC = ["Context-aware routing.", "Programmable workflows.", "Integrated agent experience.", "Automated follow-up opportunities.", "Connected operational analytics."];

export function DealCloser({ onArchitecture }: { onArchitecture: () => void }) {
  const [open, setOpen] = useState(false);
  const pilotTrigger = useRef<HTMLButtonElement>(null);
  return (
    <div>
      <Reveal>
        <div className="eyebrow text-[#D1F470]">The Deal Closer</div>
        <h2 className="mt-2 max-w-4xl text-[2.1rem] font-semibold leading-[1.02] tracking-tight md:text-6xl">Every lead deserves the <span className="serif italic text-[#D1F470]">right conversation.</span></h2>
        <p className="mt-3 max-w-2xl text-lg text-[#F5F5F2]/70">Move beyond call distribution to intelligent lead engagement.</p>
      </Reveal>
      <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {PILLARS.map(({ t, d, Icon }, i) => (
          <Reveal key={t} delay={i * 0.06} className="n2-pillar"><Icon className="h-5 w-5 text-[#D1F470]" aria-hidden /><h3 className="mt-3 font-semibold">{t}</h3><p className="mt-1 text-sm text-[#F5F5F2]/65">{d}</p></Reveal>
        ))}
      </div>
      <div className="mt-6 grid gap-3 md:grid-cols-2">
        <div className="rounded-2xl border border-[#F5F5F2]/12 p-5">
          <div className="eyebrow text-[#F5F5F2]/50">Traditional lead routing</div>
          <ul className="mt-3 space-y-2">{TRAD.map(x => <li key={x} className="flex gap-2 text-sm text-[#F5F5F2]/70"><Minus className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />{x}</li>)}</ul>
        </div>
        <div className="rounded-2xl bg-[#D1F470] p-5 text-[#11110D]">
          <div className="eyebrow text-[#203524]">Zendesk Contact Center approach</div>
          <ul className="mt-3 space-y-2">{ZCC.map(x => <li key={x} className="flex gap-2 text-sm font-medium"><Check className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />{x}</li>)}</ul>
        </div>
      </div>
      <p className="mt-3 text-xs text-[#F5F5F2]/45">A general comparison of routing approaches, not an assessment of any specific company's current technology.</p>
      <blockquote className="mt-8 max-w-4xl border-l-2 border-[#D1F470] pl-5 serif text-xl leading-snug text-[#F5F5F2]/90 md:text-2xl">
        "Zillow has already invested in getting the right leads to the right real estate professionals. Zendesk Contact Center can help modernize what happens next — connecting lead intelligence, customer engagement, agent workflows, and measurable outcomes."
      </blockquote>
      <div className="mt-6 flex flex-wrap gap-2">
        <button ref={pilotTrigger} type="button" onClick={() => setOpen(true)} className="depot-btn depot-btn-lime" data-testid="button-explore-pilot"><Rocket className="h-4 w-4" aria-hidden />Explore a Technical Pilot</button>
        <button type="button" onClick={onArchitecture} className="depot-btn depot-btn-outline" data-testid="button-review-architecture"><Layers className="h-4 w-4" aria-hidden />Review Solution Architecture</button>
      </div>
      <PilotDialog open={open} onOpenChange={setOpen} returnFocusRef={pilotTrigger} />
    </div>
  );
}

const PHASES = [
  { n: "1", t: "Augment", body: <><p>Retain Zillow Premier Agent and Follow Up Boss.</p><p className="mt-1">Introduce Zendesk Contact Center for selected voice workflows.</p></> },
  { n: "2", t: "Replace Routing Workflows", body: <><p>Implement and validate:</p><ul className="mt-1 list-disc pl-5">{["Territory routing", "Experience-based routing", "Round Robin allocation", "Weighted lead distribution", "Outbound follow-up", "Warm transfer"].map(x => <li key={x}>{x}</li>)}</ul></> },
  { n: "3", t: "Optimize", body: <><p>Introduce:</p><ul className="mt-1 list-disc pl-5">{["More advanced automation", "AI-assisted qualification where supported", "Conversion analytics", "Routing optimization", "Supervisor insights"].map(x => <li key={x}>{x}</li>)}</ul></> },
];

export function Modernize() {
  return (
    <div>
      <div className="grid gap-3 md:grid-cols-3">
        {PHASES.map((p, i) => (
          <Reveal key={p.n} delay={i * 0.08} className="n2-phase">
            <span className="n2-phase-num" aria-hidden>{p.n}</span>
            <div className="eyebrow text-[#203524]">Phase {p.n}</div>
            <h3 className="mt-1 text-xl font-semibold">{p.t}</h3>
            <div className="mt-2 text-sm text-[#11110D]/70">{p.body}</div>
          </Reveal>
        ))}
      </div>
      <p className="mt-4 rounded-xl border border-dashed border-[#11110D]/25 bg-[#FBFBF8] px-4 py-3 text-sm text-[#11110D]/70">Zendesk Contact Center is not automatically a replacement for Zillow's lead-generation marketplace or Follow Up Boss's full CRM functionality. The phases above modernize communication and routing workflows around those systems.</p>
    </div>
  );
}

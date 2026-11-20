import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, ArrowDown, ArrowUpRight, Bot, CheckCircle2, Database, Headset, Phone, Search, ShieldCheck, Workflow } from "lucide-react";
import { Ext, Note, PageHero, Section, SectionHead } from "@/components/kit";
import { DEMOS, JOURNEY, MATRIX, SOURCES, TOPICS, type DemoKey } from "@/data/compliance";

const card = "rounded-3xl border border-[#203524]/15 bg-[#FBFBF8] p-5";
const tag = "inline-block rounded-full border border-[#203524]/25 px-3 py-1 text-xs font-semibold text-[#203524]";
const J_ICONS = [Phone, Workflow, Bot, Headset, Database];
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export default function ResourceCompliance() {
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const [step, setStep] = useState(0);
  const [demo, setDemo] = useState<DemoKey>("pci");
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [result, setResult] = useState<boolean | null>(null);

  useEffect(() => {
    const prior = document.title;
    document.title = "Compliance Hub | ZCC Depot";
    return () => { document.title = prior; };
  }, []);

  const filtered = useMemo(() => TOPICS.map((t, i) => ({ t, i })).filter(({ t }) => Object.values(t).join(" ").toLowerCase().includes(q.toLowerCase())), [q]);
  const topic = TOPICS[sel];
  const d = DEMOS[demo];
  const pickDemo = (k: DemoKey) => { setDemo(k); setChecked({}); setResult(null); };
  const JIcon = J_ICONS[step];

  return (
    <>
      <PageHero eyebrow="Resources · Compliance" title={<>Confidence in <span className="serif italic text-[#D1F470]">every conversation.</span></>} lede="Explore the controls, responsibilities, and regulatory considerations behind secure contact center experiences, from first ring to final record. Internal demo reference. Not legal advice.">
        <a href="#frameworks" className="rounded-full bg-[#D1F470] px-5 py-3 text-sm font-semibold text-[#11110D]" data-testid="link-jump-frameworks">Explore frameworks<ArrowDown className="ml-2 inline h-4 w-4" aria-hidden /></a>
        <a href="#lab" className="rounded-full border border-[#F5F5F2]/25 px-5 py-3 text-sm font-semibold hover:border-[#D1F470] hover:text-[#D1F470]" data-testid="link-jump-lab">Launch demo lab</a>
      </PageHero>

      <Section id="overview">
        <SectionHead permalinkId="overview" eyebrow="Overview" title="Trust, security, governance" lede="An interactive architecture reference. Framework cards describe general considerations, not verified ZCC certifications." />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {[["12", "Compliance topics"], ["3", "Interactive demo scenarios"], ["5", "Journey checkpoints"], ["1", "Shared responsibility view"]].map(([n, l]) => <div key={l} className={card} data-testid={`stat-${slug(l)}`}><p className="text-4xl font-semibold text-[#203524]">{n}</p><p className="mt-1 text-sm text-[#11110D]/70">{l}</p></div>)}
        </div>
        <div className="mt-5 rounded-3xl border border-[#203524]/15 bg-[#F7F0E5] p-6">
          <p className="eyebrow text-[#203524]/65">Editorial guardrails</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-[#11110D]/75">
            <li>Framework cards describe general considerations, not verified ZCC certifications.</li>
            <li>No product-specific attestation, BAA coverage, feature availability, or legal conclusion is asserted.</li>
            <li>Confirm claims using approved current Zendesk, AWS and regulator sources before external demos.</li>
            <li>Demo checklists are illustrative and do not perform real enforcement.</li>
            <li>Do not enter live PHI, cardholder data, or personal information into demo pages.</li>
          </ul>
        </div>
      </Section>

      <Section tone="white" id="frameworks">
        <SectionHead permalinkId="frameworks" eyebrow="Explore" title="Compliance framework explorer" lede="Choose a topic to inspect its relevance, safeguards, and implementation responsibilities." />
        <label className="mb-4 flex max-w-md items-center gap-2 rounded-full border border-[#203524]/20 bg-[#F5F5F2] px-4 py-2.5">
          <Search className="h-4 w-4 text-[#355B3A]" aria-hidden />
          <span className="sr-only">Search frameworks</span>
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search frameworks" className="w-full bg-transparent text-sm outline-none" data-testid="input-framework-search" />
        </label>
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="grid content-start gap-3 sm:grid-cols-2 lg:col-span-7 xl:grid-cols-3">
            {filtered.length === 0 && <p className="text-sm text-[#11110D]/60" data-testid="text-no-frameworks">No matching frameworks.</p>}
            {filtered.map(({ t, i }) => (
              <button key={t.name} type="button" aria-pressed={i === sel} onClick={() => setSel(i)} data-testid={`button-framework-${slug(t.name)}`}
                className={`rounded-2xl border p-4 text-left transition-colors ${i === sel ? "border-[#203524] bg-[#203524] text-[#F5F5F2]" : "border-[#203524]/15 bg-[#F5F5F2] hover:border-[#203524]/50"}`}>
                <ShieldCheck className={`h-5 w-5 ${i === sel ? "text-[#D1F470]" : "text-[#355B3A]"}`} aria-hidden />
                <h3 className="mt-2 font-semibold">{t.name}</h3>
                <p className={`mt-1 text-xs ${i === sel ? "text-white/70" : "text-[#11110D]/60"}`}>{t.sub}</p>
              </button>
            ))}
          </div>
          <article className="rounded-3xl bg-[#111A23] p-6 text-[#F5F5F2] lg:col-span-5 lg:sticky lg:top-24 lg:self-start" aria-live="polite" data-testid="panel-framework-detail">
            <p className="eyebrow text-[#D1F470]">Framework detail · Verification required</p>
            <h3 className="mt-2 text-2xl font-semibold">{topic.name}: {topic.sub}</h3>
            <p className="mt-3 text-sm leading-relaxed text-white/75">{topic.relevance}</p>
            <p className="mt-4 text-sm font-semibold">Illustrative controls to explore</p>
            <p className="mt-1 text-sm leading-relaxed text-white/75">{topic.controls}</p>
            <p className="mt-4 text-sm font-semibold">Customer / implementation responsibility</p>
            <p className="mt-1 text-sm leading-relaxed text-white/75">{topic.responsibility}</p>
            <div className="mt-5 flex flex-wrap gap-2">{["Product-specific evidence required", "Not a compliance certification"].map(x => <span key={x} className="rounded-full border border-white/25 px-3 py-1 text-xs font-semibold">{x}</span>)}</div>
          </article>
        </div>
      </Section>

      <Section id="journey">
        <SectionHead permalinkId="journey" eyebrow="Interactive architecture" title="Follow the trust journey" lede="Security and compliance controls span every stage of the interaction. Select a checkpoint to explore." />
        <div className="grid gap-2 sm:grid-cols-5" role="tablist" aria-label="Journey checkpoints">
          {JOURNEY.map((s, i) => { const Icon = J_ICONS[i]; return (
            <button key={s.name} type="button" role="tab" aria-selected={i === step} onClick={() => setStep(i)} data-testid={`button-journey-${i}`}
              className={`flex items-center gap-2 rounded-2xl border px-4 py-3 text-left text-sm font-semibold transition-colors sm:flex-col sm:items-start ${i === step ? "border-[#203524] bg-[#203524] text-[#D1F470]" : "border-[#203524]/15 bg-[#FBFBF8] hover:border-[#203524]/50"}`}>
              <Icon className="h-5 w-5" aria-hidden /><span>{s.name}</span>
            </button>); })}
        </div>
        <article className={`${card} mt-4 flex gap-4`} role="tabpanel" data-testid="panel-journey-detail">
          <JIcon className="h-8 w-8 shrink-0 text-[#355B3A]" aria-hidden />
          <div>
            <p className="eyebrow text-[#203524]/60">Checkpoint {step + 1} of {JOURNEY.length}</p>
            <h3 className="mt-1 text-xl font-semibold">{JOURNEY[step].name}</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#11110D]/75">{JOURNEY[step].d}</p>
            <p className="mt-2 text-xs text-[#11110D]/55">Conceptual control mapping. Confirm availability in the specific Zendesk, Amazon Connect, and AI configuration.</p>
          </div>
        </article>
      </Section>

      <Section tone="white" id="lab">
        <SectionHead permalinkId="lab" eyebrow="Demo lab" title="Make compliance tangible" lede="Simulated customer scenarios illustrate possible control designs. These are educational examples, not production enforcement or compliance determinations." />
        <div className="mb-4 flex flex-wrap gap-2">
          {(Object.keys(DEMOS) as DemoKey[]).map(k => <button key={k} type="button" aria-pressed={k === demo} onClick={() => pickDemo(k)} data-testid={`button-demo-${k}`} className={`rounded-full px-4 py-2 text-sm font-semibold ${k === demo ? "bg-[#203524] text-[#D1F470]" : "border border-[#203524]/25 hover:border-[#203524]"}`}>{DEMOS[k].tab}</button>)}
        </div>
        <div className={card}>
          <h3 className="text-xl font-semibold">{d.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-[#11110D]/70">{d.intro}</p>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <fieldset className="rounded-2xl border border-[#203524]/15 bg-[#F5F5F2] p-4">
              <legend className="px-1 text-sm font-semibold">Scenario control checklist</legend>
              {d.checks.map(([id, label]) => (
                <label key={id} className="mt-2 flex cursor-pointer items-start gap-3 text-sm">
                  <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[#203524]" checked={!!checked[id]} onChange={e => { setChecked(c => ({ ...c, [id]: e.target.checked })); setResult(null); }} data-testid={`checkbox-${demo}-${id}`} />{label}
                </label>))}
              <button type="button" onClick={() => setResult(d.checks.every(([id]) => checked[id]))} data-testid="button-evaluate" className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#D1F470] px-4 py-2.5 text-sm font-semibold text-[#11110D]">Evaluate scenario<ArrowUpRight className="h-4 w-4 rotate-45" aria-hidden /></button>
            </fieldset>
            <div className={`rounded-2xl p-4 ${result === null ? "bg-[#F5F5F2]" : result ? "bg-[#203524] text-[#F5F5F2]" : "bg-[#F7F0E5]"}`} aria-live="polite" data-testid="status-demo-result">
              {result === null ? <><p className="text-sm font-semibold">Simulation output</p><p className="mt-2 text-sm text-[#11110D]/70">Select the relevant controls and evaluate the scenario to see the illustrative outcome.</p></> : <>
                <p className="flex items-center gap-2 text-sm font-semibold">{result ? <CheckCircle2 className="h-4 w-4 text-[#D1F470]" aria-hidden /> : <AlertTriangle className="h-4 w-4 text-[#8A4B12]" aria-hidden />}{result ? "All illustrative checks selected" : "Missing illustrative checks"}</p>
                <p className="mt-2 text-sm leading-relaxed">{result ? d.success : d.failure}</p>
                <p className={`mt-2 text-xs ${result ? "text-white/60" : "text-[#11110D]/55"}`}>Always verify product functionality, contracts, jurisdiction and implementation before deployment.</p></>}
            </div>
          </div>
          <Note>Educational simulator only. No real customer data, calls, payment processing, or regulatory decision is performed.</Note>
        </div>
      </Section>

      <Section id="matrix">
        <SectionHead permalinkId="matrix" eyebrow="Accountability" title="Shared responsibility matrix" lede="Technology capabilities, contractual commitments, and customer configurations must be assessed separately." />
        <div className="overflow-x-auto rounded-3xl border border-[#203524]/15 bg-[#FBFBF8]">
          <table className="w-full min-w-[720px] text-left text-sm" data-testid="table-responsibility">
            <thead className="bg-[#203524] text-[#F5F5F2]"><tr>{["Area", "Zendesk / ZCC", "AWS / Amazon Connect", "Customer", "Verification"].map(h => <th key={h} scope="col" className="px-4 py-3 font-semibold">{h}</th>)}</tr></thead>
            <tbody>{MATRIX.map(r => <tr key={r[0]} className="border-t border-[#203524]/10"><th scope="row" className="px-4 py-3 font-semibold">{r[0]}</th>{r.slice(1).map(c => <td key={c} className="px-4 py-3 text-[#11110D]/75">{c}</td>)}<td className="px-4 py-3"><span className={tag}>Review required</span></td></tr>)}</tbody>
          </table>
        </div>
      </Section>

      <Section tone="white" id="sources">
        <SectionHead permalinkId="sources" eyebrow="Evidence" title="Start with authoritative sources" lede="Verify the current contractual scope, product eligibility, geography, and implementation details before making customer-facing claims." />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {SOURCES.map(([h, l]) => <Ext key={h} href={h} testId={`link-source-${slug(l)}`} className="rounded-2xl border border-[#203524]/15 bg-[#F5F5F2] p-5 font-semibold text-[#203524] hover:border-[#203524]">{l}</Ext>)}
        </div>
        <Note>Built for ZCC Depot · Demonstration reference only · All product-specific compliance claims require current source validation.</Note>
      </Section>
    </>
  );
}

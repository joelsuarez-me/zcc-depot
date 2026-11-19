import { Plus } from "lucide-react";
import { Ext, Note, Section, SectionHead } from "@/components/kit";
import { FAQ, FAQ_CALL_ALERT, FAQ_ROUTING_SOURCES, LINKS } from "@/data/content";

export function ResourceFaq() {
  return (
    <Section tone="white">
      <SectionHead id="faq" eyebrow="FAQ" title="Short answers, carefully qualified" lede="Answers to common Zendesk Contact Center questions, with current product guidance as the reference." />
      <div className="mx-auto max-w-4xl">
        {FAQ.map(([question, answer], index) => (
          <details key={question} className="group border-b border-[#11110D]/10 [&_summary::-webkit-details-marker]:hidden" data-testid={`faq-${index}`}>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg font-medium hover:text-[#203524]">
              {question}<span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[#11110D]/15 transition-transform group-open:rotate-45 group-open:bg-[#D1F470]"><Plus className="h-4 w-4" aria-hidden /></span>
            </summary>
            <p className="whitespace-pre-line pb-6 pr-4 leading-relaxed text-[#11110D]/70 sm:pr-12">{answer}</p>
            {question === FAQ_CALL_ALERT.question && <p className="pb-6 text-sm leading-relaxed text-[#11110D]/60">
              Official references: {FAQ_CALL_ALERT.sources.map((source, sourceIndex) => <span key={source.href}>
                {sourceIndex > 0 && " · "}<Ext href={source.href} className="underline">{source.label}</Ext>
              </span>)}
            </p>}
            {index < 4 && <p className="pb-6 text-sm leading-relaxed text-[#11110D]/60">
              AWS references: {FAQ_ROUTING_SOURCES.map((source, sourceIndex) => <span key={source.href}>
                {sourceIndex > 0 && " · "}<Ext href={source.href} className="underline">{source.label}</Ext>
              </span>)}
            </p>}
          </details>
        ))}
        <Note>Sources: <Ext href={LINKS.product} className="underline">Contact Center product overview</Ext>{" · "}<Ext href={LINKS.voiceAiAvailability} className="underline">Voice AI availability</Ext>{" · "}<Ext href={LINKS.compliance} className="underline">Advanced Compliance</Ext>{" · "}<Ext href={LINKS.trust} className="underline">Trust Center</Ext>{" · "}<Ext href={LINKS.residency} className="underline">Regional Data Hosting Policy</Ext>. Product marketing is not a plan entitlement, compliance determination or performance guarantee. Confirm the current configuration and agreement.</Note>
      </div>
    </Section>
  );
}

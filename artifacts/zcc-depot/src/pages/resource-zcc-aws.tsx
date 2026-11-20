import { useEffect, useMemo, useState } from "react";
import { ArrowDown } from "lucide-react";
import { Link } from "wouter";
import { Note, PageHero, Section, SectionHead } from "@/components/kit";
import { ActivePlayerCtx } from "@/components/zcc-aws/topic-player";
import { TopicSection } from "@/components/zcc-aws/topic-section";
import "@/components/zcc-aws/zcc-aws.css";
import { ZCC_AWS_TOPICS } from "@/data/zcc-aws";

export default function ResourceZccAws() {
  const [active, setActive] = useState<string | null>(null);
  const ctx = useMemo(() => ({ active, setActive }), [active]);

  useEffect(() => {
    const previous = document.title;
    const title = "ZCC-AWS Integration Simulations | ZCC Depot";
    const description = "Explore twelve interactive Zendesk Contact Center and Amazon Connect integration diagrams, from Contact Lens and ticket writeback to knowledge, AI and governance.";
    document.title = title;
    const updates = [
      ['meta[name="description"]', description],
      ['meta[property="og:title"]', title],
      ['meta[property="og:description"]', description],
      ['meta[name="twitter:title"]', title],
      ['meta[name="twitter:description"]', description],
    ].map(([selector, value]) => {
      const element = document.querySelector<HTMLMetaElement>(selector);
      const content = element?.content;
      if (element) element.content = value;
      return { element, content };
    });
    return () => {
      document.title = previous;
      updates.forEach(({ element, content }) => { if (element && content !== undefined) element.content = content; });
    };
  }, []);

  return <>
    <PageHero motif="map" eyebrow="Resources · Architect-led enablement" title={<>ZCC-<span className="serif italic text-[#D1F470]">AWS</span>, in motion</>}
      lede="Twelve Zendesk Contact Center and Amazon Connect integration topics, each told as a step-by-step simulation. Press play, step through, and see what moves where.">
      <a href="#zcc-aws-index" className="rounded-full bg-[#D1F470] px-5 py-3 text-sm font-semibold text-[#11110D]" data-testid="link-zcc-aws-start">Choose a topic<ArrowDown className="ml-2 inline h-4 w-4" aria-hidden /></a>
      <Link href="/architecture/system-overview" className="rounded-full border border-[#F5F5F2]/25 px-5 py-3 text-sm font-semibold hover:border-[#D1F470] hover:text-[#D1F470]" data-testid="link-zcc-aws-system-overview">System overview</Link>
    </PageHero>

    <Section id="zcc-aws-index" tone="forest">
      <SectionHead dark permalinkId="zcc-aws-index" eyebrow="Topic index" title="Twelve integrations. One player at a time." lede="Each simulation uses synthetic data only. No calls are placed, nothing is deployed, and only the player you start will run." />
      <nav aria-label="ZCC-AWS topics" className="zx-index">
        {ZCC_AWS_TOPICS.map((t) => <a key={t.id} href={`#${t.id}`} data-testid={`link-topic-${t.id}`}><i style={{ background: t.color === "#203524" ? "#D1F470" : t.color }} /><span>{t.num}</span><b>{t.title}</b></a>)}
      </nav>
    </Section>

    <Section className="zx">
      <ActivePlayerCtx.Provider value={ctx}>
        {ZCC_AWS_TOPICS.map((t) => <TopicSection key={t.id} topic={t} />)}
      </ActivePlayerCtx.Provider>
      <Note>
        Adapted from the supplied executive integration brief dated November 19, 2026, with official references beside each topic. Simulations are original illustrations, not live integrations. Payloads, names, numbers and transcripts are fictional. Exact services, paths, availability, ownership and costs depend on plan, region and configuration; confirm against the official references for each topic. Feature availability, early access status and pricing can change.
      </Note>
    </Section>
  </>;
}

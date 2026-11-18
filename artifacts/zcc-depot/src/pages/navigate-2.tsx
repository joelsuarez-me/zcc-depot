import { useCallback, useEffect, useRef, useState } from "react";
import { Compass, Play } from "lucide-react";
import { Ext, PageHero, Section, SectionHead } from "@/components/kit";
import { PresenterOnly } from "@/components/presenter";
import { usePresenterContent } from "@/hooks/use-presenter-content";
import { SCENES } from "@/components/navigate-2/model";
import { HeroFlow } from "@/components/navigate-2/hero-flow";
import { CommandCenter, ProgressBar } from "@/components/navigate-2/command-center";
import { ZipRouting } from "@/components/navigate-2/zip-routing";
import { RoundRobin, Weighted } from "@/components/navigate-2/allocation";
import { Broadcast } from "@/components/navigate-2/broadcast";
import { FollowUp } from "@/components/navigate-2/follow-up";
import { Workspace } from "@/components/navigate-2/workspace";
import { ReportShowcase } from "@/components/navigate-2/report-showcase";
import { ActionTitle } from "@/components/navigate-2/action-title";
import { ArchitectureExplorer } from "@/components/navigate-2/architecture";
import { DealCloser, Modernize } from "@/components/navigate-2/deal-closer";
import { NoteList, SceneNotes } from "@/components/navigate-2/shared";
import "@/components/navigate-2/navigate-2.css";

function usePageMeta() {
  useEffect(() => {
    const prior = document.title;
    const title = "Navigate 2.0 | ZCC Depot";
    const description = "Interactive, illustrative demonstration of lead routing, follow-up, agent workspace and analytics concepts with Zendesk Contact Center and Amazon Connect.";
    document.title = title;
    const updates = [['meta[name="description"]', description], ['meta[property="og:title"]', title], ['meta[property="og:description"]', description], ['meta[name="twitter:title"]', title], ['meta[name="twitter:description"]', description]].map(([sel, value]) => {
      const el = document.querySelector<HTMLMetaElement>(sel); const content = el?.content; if (el) el.content = value; return { el, content };
    });
    return () => { document.title = prior; updates.forEach(({ el, content }) => { if (el && content !== undefined) el.content = content; }); };
  }, []);
}

const scroll = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });

const CLASSES = [
  ["Native Zendesk Contact Center", "Capabilities documented for the product; availability depends on plan and deployed configuration."],
  ["Amazon Connect", "Flows, queues and routing profiles. Not every Amazon Connect feature is automatically available through the native Zendesk Contact Center interface."],
  ["AWS customization", "Lambda, data stores and APIs. Can be designed using Amazon Connect and AWS; requires integration."],
  ["Third-party integrations", "Lead sources and CRMs. Requires integration; no specific customer infrastructure is represented."],
  ["Conceptual simulations", "Broadcast, strict Round Robin and weighted allocation shown here are illustrative custom orchestration, not native features."],
  ["Planned or unverified", "AI-assisted qualification and automated outbound voice engagement are subject to technical validation."],
];

export default function Navigate2() {
  usePageMeta();
  const [active, setActive] = useState(false);
  const [scene, setScene] = useState(0);
  const [presenting, setPresenting] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const hasNotes = useRef(false);

  const resetAll = useCallback(() => {
    if (hasNotes.current && !window.confirm("Reset the entire demo? Workspace notes will be cleared.")) return false;
    hasNotes.current = false; setResetKey(k => k + 1); setScene(0); setPresenting(false);
    return true;
  }, []);
  const jump = (i: number) => { const n = Math.max(0, Math.min(SCENES.length - 1, i)); setScene(n); scroll(SCENES[n].target); };
  const launch = () => { setActive(true); setScene(0); scroll("overview"); };
  const k = resetKey;

  return (
    <div className={`n2 ${presenting ? "is-presenting" : ""}`} data-testid="page-navigate-2">
      <div className="n2-hide-present">
        <PageHero eyebrow="Zendesk Contact Center | Interactive Demo Experience" motif="flow"
          title={<>Navigate 2.0 <span className="serif italic text-[#D1F470]">From lead to live conversation. Without the gaps.</span></>}
          lede="Explore how intelligent routing, real-time customer context, automated follow-up, and agent engagement can transform the journey from a new real estate inquiry to a qualified conversation.">
          <button type="button" onClick={launch} className="depot-btn depot-btn-lime" data-testid="button-hero-launch"><Play className="h-4 w-4" aria-hidden />Launch Guided Demo</button>
          <button type="button" onClick={() => scroll("zip-routing")} className="depot-btn depot-btn-outline" data-testid="button-hero-sims"><Compass className="h-4 w-4" aria-hidden />Explore Routing Simulations</button>
          <span className="room-chip">Illustrative simulation · fictional data</span>
          <HeroFlow />
        </PageHero>
      </div>

      {active && <ProgressBar scene={scene} onJump={jump} />}

      <Section id="overview">
        <div className="n2-present-banner mb-4 rounded-2xl bg-[#D1F470] px-4 py-2 text-sm font-semibold" data-testid="banner-presenting">Presentation mode · Scene {scene + 1}: {SCENES[scene]?.title} · Press Esc to exit</div>
        <SectionHead permalinkId="overview" eyebrow="Business challenge and architecture" title="A lead is only as good as the next conversation." lede="Walk through eight scenes, or jump into any simulation. Everything runs locally with deterministic sample data." />
        <CommandCenter active={active} setActive={setActive} scene={scene} setScene={setScene} presenting={presenting} setPresenting={setPresenting} onResetAll={resetAll} />
        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3" data-testid="list-capability-classes">
          {CLASSES.map(([t, d]) => <div key={t} className="n2-card !p-4"><div className="text-sm font-semibold">{t}</div><p className="mt-1 text-xs leading-relaxed text-[#11110D]/65">{d}</p></div>)}
        </div>
        <p className="mt-3 text-xs text-[#11110D]/65">Visual-only demo. No calls, AI voice services, emails or CRM updates are executed.</p>
        <SceneNotes roomId="navigate-2-scene-1" label="Business challenge" />
        <PresenterOnly title="Navigate 2.0 presenter briefing"><OverviewBriefing key={`briefing-${k}`} /></PresenterOnly>
      </Section>

      <Section id="zip-routing" tone="white">
        <ActionTitle n="01" text="Intelligent ZIP code routing" />
        <SectionHead permalinkId="zip-routing" eyebrow="Intelligent ZIP code routing" title="Route by intelligence, not just the next free agent." lede="Edit the buyer's ZIP, value, priority, experience requirement and language. Watch the rules fire." />
        <ZipRouting key={`zip-${k}`} />
        <SceneNotes roomId="navigate-2-scene-2" label="ZIP routing" />
      </Section>

      <Section id="allocation">
        <ActionTitle n="02" text="Round Robin allocation" />
        <SectionHead permalinkId="allocation" eyebrow="Round Robin and weighted routing" title="Fair rotation. Strategic weighting." lede="Two allocation strategies a brokerage might combine, each with its own eligibility rules." />
        <div className="grid gap-5"><RoundRobin key={`rr-${k}`} /><Weighted key={`w-${k}`} /></div>
        <SceneNotes roomId="navigate-2-scene-3" label="Allocation" />
      </Section>

      <Section id="broadcast" tone="white">
        <ActionTitle n="03" text="First-answer-wins broadcast" />
        <SectionHead permalinkId="broadcast" eyebrow="Broadcast routing" title="First answer wins. Everyone else stands down." lede="A conceptual custom orchestration pattern, clearly separated from standard queue routing." />
        <Broadcast key={`bc-${k}`} />
        <SceneNotes roomId="navigate-2-scene-4" label="Broadcast" />
      </Section>

      <Section id="follow-up">
        <ActionTitle n="04" text="Automated lead follow-up" />
        <SectionHead permalinkId="follow-up" eyebrow="Automated lead follow-up" title="Engage in minutes, within the rules." lede="Choose what happens next and toggle the safeguard checks that gate every outbound attempt." />
        <FollowUp key={`fu-${k}`} />
        <SceneNotes roomId="navigate-2-scene-5" label="Follow-up" />
      </Section>

      <Section id="workspace" tone="white">
        <ActionTitle n="05" text="Agent workspace" />
        <SectionHead permalinkId="workspace" eyebrow="Agent experience and warm transfer" title="Context arrives before the agent says hello." lede="Answer, hold, consult, transfer and disposition the call. Only legal transitions are enabled." />
        <Workspace key={`ws-${k}`} onNotesChange={v => { hasNotes.current = v; }} />
        <SceneNotes roomId="navigate-2-scene-6" label="Workspace" />
      </Section>

      <Section id="analytics">
        <SectionHead permalinkId="analytics" eyebrow="Real-time dashboards concept" title="Three supervisor views worth waiting for." lede="Coming soon design concept reports drawn directly from the real-time dashboards resource. Fictional sample data, not connected and not the Navigate lead sample." />
        <ReportShowcase key={`an-${k}`} />
        <SceneNotes roomId="navigate-2-scene-7" label="Analytics" />
      </Section>

      <Section id="deal-closer" tone="ink">
        <DealCloser onArchitecture={() => scroll("architecture")} />
        <SceneNotes roomId="navigate-2-scene-8" label="Business value" />
      </Section>

      <Section id="modernize">
        <SectionHead permalinkId="modernize" eyebrow="Replacement strategy" title="Modernize without disrupting lead generation." lede="A phased path that keeps existing lead sources and CRM in place while routing workflows are validated." />
        <Modernize />
      </Section>

      <Section id="architecture" tone="white">
        <SectionHead permalinkId="architecture" eyebrow="Technical architecture explorer" title="Eight components. One connected flow." lede="Toggle between business outcomes and technical dependencies. Public material limitations are shown in both views." />
        <ArchitectureExplorer key={`arch-${k}`} />
      </Section>

      <Section id="sources">
        <SectionHead permalinkId="sources" eyebrow="Sources and accuracy" title="Grounded in public documentation." />
        <ul className="grid gap-2 text-sm sm:grid-cols-2">
          {[["Zendesk Contact Center", "https://www.zendesk.com/service/contact-center/"], ["What is Amazon Connect", "https://docs.aws.amazon.com/connect/latest/adminguide/what-is-amazon-connect.html"], ["Amazon Connect flows", "https://docs.aws.amazon.com/connect/latest/adminguide/connect-contact-flows.html"], ["Amazon Connect routing profiles", "https://docs.aws.amazon.com/connect/latest/adminguide/routing-profiles.html"]].map(([l, h]) => (
            <li key={h} className="n2-card !p-3"><Ext href={h} className="font-semibold hover:text-[#203524]" testId={`link-source-${l.toLowerCase().replace(/\s+/g, "-")}`}>{l}</Ext></li>
          ))}
        </ul>
        <p className="mt-3 text-xs leading-relaxed text-[#11110D]/60">AWS documentation may use Amazon Connect Customer naming. All scenarios, names, ZIP territories and metrics are fictional and illustrative. Broadcast, strict Round Robin and weighted distribution are not presented as native features; they require custom orchestration and technical validation. Nothing here describes Zillow or Follow Up Boss infrastructure. Availability depends on the deployed configuration.</p>
      </Section>
    </div>
  );
}

function OverviewBriefing() {
  const { data, isLoading, isError, refetch } = usePresenterContent();
  const room = data?.rooms?.find(r => r.id === "navigate-2");
  const [checked, setChecked] = useState<Record<number, boolean>>({});
  return (
    <div className="mt-4 rounded-2xl bg-[#11110D] p-5 text-[#F5F5F2] on-dark" data-testid="panel-n2-briefing">
      <div className="eyebrow text-[#D1F470]">Presenter briefing · signed-in only</div>
      {isLoading ? <div className="mt-3 space-y-2" aria-busy="true">{[70, 50, 85].map(w => <div key={w} className="h-3 rounded-full bg-[#F5F5F2]/10" style={{ width: `${w}%` }} />)}</div>
        : isError ? <div className="mt-2 text-sm"><p className="text-[#F5F5F2]/75">Briefing could not be loaded.</p><button type="button" className="depot-btn depot-btn-lime mt-2" onClick={() => void refetch()} data-testid="button-briefing-retry">Retry</button></div>
        : !room ? <p className="mt-2 text-sm text-[#F5F5F2]/60">No briefing published yet.</p>
        : (
          <div className="mt-3 grid gap-5 text-sm md:grid-cols-2">
            <NoteList title="Overview" items={room.speakerNotes} />
            <NoteList title="Technical notes" items={room.technicalPoints} />
            <NoteList title="Discovery questions" items={room.discoveryQuestions} />
            {room.objections?.length > 0 && <div><div className="eyebrow mb-1.5 text-[#D1F470]">Objection handling</div><dl className="space-y-2">{room.objections.map((o, i) => <div key={i} className="rounded-xl bg-[#F5F5F2]/6 p-2.5"><dt className="font-semibold text-[#D1F470]">{o.question}</dt><dd className="mt-1 text-[#F5F5F2]/80">{o.answer}</dd></div>)}</dl></div>}
            {room.progression?.length > 0 && (
              <div className="md:col-span-2"><div className="eyebrow mb-1.5 text-[#D1F470]">Demo readiness checklist</div>
                <ul className="grid gap-1.5 sm:grid-cols-2">{room.progression.map((p, i) => <li key={i}><label className="flex cursor-pointer gap-2"><input type="checkbox" className="mt-0.5 h-4 w-4 accent-[#D1F470]" checked={!!checked[i]} onChange={() => setChecked(c => ({ ...c, [i]: !c[i] }))} data-testid={`check-readiness-${i}`} />{p}</label></li>)}</ul>
              </div>
            )}
          </div>
        )}
    </div>
  );
}

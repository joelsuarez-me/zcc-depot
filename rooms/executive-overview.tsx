import { ArrowDown, ArrowRight, ArrowUpRight, BarChart3, Bot, BrainCircuit, Headset, MessagesSquare, Phone, Sparkles, UsersRound } from "lucide-react";
import { RoomFrame, RoomSection, SourceNote } from "@/components/room-kit";
import { DemoButton, Ext } from "@/components/kit";
import { CustomerProof } from "@/components/customer-proof";
import "./executive-overview.css";

const OUTCOMES = [
  {
    icon: MessagesSquare,
    eyebrow: "CUSTOMER EXPERIENCE",
    title: "Carry context into the conversation",
    description: "Bring voice into the same service environment as digital interactions, helping teams work from a more connected view of the customer.",
    signal: "Less channel friction",
    tone: "lime",
  },
  {
    icon: BrainCircuit,
    eyebrow: "WORKFORCE CAPACITY",
    title: "Give people more room to resolve",
    description: "Use AI and workflow automation for transcription, summaries, and repetitive after-call tasks, while agents stay accountable for the human moments.",
    signal: "More focus on resolution",
    tone: "cyan",
  },
  {
    icon: BarChart3,
    eyebrow: "OPERATIONAL CONTROL",
    title: "Turn service activity into direction",
    description: "Give leaders a clearer view of conversations, agents, and queues, then use that insight to guide coaching and continuous improvement.",
    signal: "A stronger improvement loop",
    tone: "violet",
  },
] as const;

export default function ExecutiveOverview() {
  return (
    <RoomFrame
      id="executive-overview"
      lede="A modern service model that connects customer context, human expertise, AI, and operational insight in one customer service platform."
      actions={<><a href="#executive-value" className="room-chip">Explore the executive case<ArrowDown className="h-3.5 w-3.5" aria-hidden /></a><DemoButton label="Guided demo" testId="button-room-demo" /></>}
    >
      <RoomSection id="executive-value" eyebrow="The executive case" title="A service model built for customer outcomes and business performance." tone="panel">
        <div className="exec-spotlight">
          <div className="exec-spotlight-grid" aria-hidden="true" />
          <div className="exec-glow exec-glow-one" aria-hidden="true" />
          <div className="exec-glow exec-glow-two" aria-hidden="true" />
          <div className="exec-spotlight-copy">
            <div className="exec-kicker"><span className="exec-kicker-dot" />CONNECTED SERVICE, BUILT FOR WHAT’S NEXT</div>
            <h3>Make service feel <span>connected.</span><br />Make every interaction <span>count.</span></h3>
            <p>Zendesk Contact Center brings voice into the customer service workspace alongside digital interactions, AI tools, and service workflows. Teams can meet customers with more context, reduce repetitive work, and give leaders a clearer view of how service performs.</p>
            <div className="exec-hero-pills" aria-label="Platform foundations">
              <span><Phone className="h-3.5 w-3.5" aria-hidden /> Voice + digital</span>
              <span><Sparkles className="h-3.5 w-3.5" aria-hidden /> AI in the workflow</span>
              <span><UsersRound className="h-3.5 w-3.5" aria-hidden /> People-led service</span>
            </div>
            <a href="#operating-model" className="exec-hero-link">See the operating model<ArrowRight className="h-4 w-4" aria-hidden /></a>
          </div>

          <a className="exec-award-card" href="https://cxtoday.com/cx-awards-2026-winners-announced-see-the-full-list" target="_blank" rel="noopener noreferrer" aria-label="CX Awards 2026 winner: Best Contact Center Solution (Large). Read CX Today's results.">
            <div className="exec-award-image-wrap">
              <img src="/brand/cx-awards-2026-contact-center-large.png" alt="CX Awards 2026 — Award for Best Contact Center Solution (Large)" className="exec-award-image" />
            </div>
            <div className="exec-award-caption">
              <span className="exec-award-eyebrow">2026 CX AWARDS · WINNER</span>
              <span className="exec-award-title">Best Contact Center Solution <span>(Large)</span></span>
              <span className="exec-award-source">Recognized by CX Today <ArrowUpRight className="h-3.5 w-3.5" aria-hidden /></span>
            </div>
          </a>
        </div>

        <div className="exec-proofline">
          <span className="exec-proofline-label">BUILT ON A CONNECTED FOUNDATION</span>
          <span className="exec-proofline-item"><span className="exec-proofline-mark">Z</span> Zendesk Resolution Platform</span>
          <span className="exec-proofline-divider" aria-hidden="true" />
          <span className="exec-proofline-item"><Headset className="h-4 w-4 text-[#68796B]" aria-hidden /> Amazon Connect voice</span>
          <span className="exec-proofline-divider" aria-hidden="true" />
          <span className="exec-proofline-item"><Bot className="h-4 w-4 text-[#68796B]" aria-hidden /> Human + AI workflows</span>
        </div>
      </RoomSection>

      <RoomSection id="operating-model" eyebrow="Designed around business outcomes" title="One service model. Three executive priorities." lede="The value comes from bringing the parts of service together, then improving how work moves across them.">
        <div className="exec-outcomes-grid">
          {OUTCOMES.map(({ icon: Icon, eyebrow, title, description, signal, tone }, index) => (
            <article key={eyebrow} className={`exec-outcome-card exec-outcome-${tone}`}>
              <div className="exec-outcome-top"><span className="exec-outcome-icon"><Icon className="h-5 w-5" aria-hidden /></span><span className="exec-outcome-index">0{index + 1}</span></div>
              <p className="exec-outcome-eyebrow">{eyebrow}</p>
              <h3>{title}</h3>
              <p className="exec-outcome-description">{description}</p>
              <div className="exec-outcome-signal"><span />{signal}</div>
            </article>
          ))}
        </div>

        <div className="exec-model-wrap">
          <div className="exec-model-heading"><div><span className="exec-model-label">THE CONNECTED SERVICE LOOP</span><h3>From customer need to continuous improvement</h3></div><span className="exec-model-note">A high-level view</span></div>
          <div className="exec-model-flow">
            <div className="exec-model-node exec-model-customer">
              <span className="exec-model-node-icon"><UsersRound className="h-5 w-5" aria-hidden /></span>
              <span className="exec-model-node-eyebrow">01 · ENGAGE</span>
              <strong>Customer need</strong>
              <span className="exec-model-node-detail">Voice · messaging · digital</span>
              <div className="exec-channel-pills"><span>Voice</span><span>Messaging</span><span>Self-service</span></div>
            </div>
            <div className="exec-model-connector" aria-hidden="true"><span /><ArrowRight className="h-5 w-5" /></div>
            <div className="exec-model-node exec-model-workspace">
              <span className="exec-model-node-icon"><Sparkles className="h-5 w-5" aria-hidden /></span>
              <span className="exec-model-node-eyebrow">02 · RESOLVE</span>
              <strong>Zendesk Agent Workspace</strong>
              <span className="exec-model-node-detail">Customer context · AI support · workflows</span>
              <div className="exec-workspace-chip-row"><span><Bot className="h-3.5 w-3.5" aria-hidden /> AI assistance</span><span><UsersRound className="h-3.5 w-3.5" aria-hidden /> Human expertise</span></div>
            </div>
            <div className="exec-model-connector" aria-hidden="true"><span /><ArrowRight className="h-5 w-5" /></div>
            <div className="exec-model-node exec-model-insight">
              <span className="exec-model-node-icon"><BarChart3 className="h-5 w-5" aria-hidden /></span>
              <span className="exec-model-node-eyebrow">03 · IMPROVE</span>
              <strong>Service insight</strong>
              <span className="exec-model-node-detail">Conversation · agent · queue signals</span>
              <div className="exec-insight-bars" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div>
            </div>
          </div>
          <div className="exec-loop-footer"><span className="exec-loop-line" aria-hidden="true" /><span>Insights inform coaching, workflows, and the next customer interaction</span><ArrowUpRight className="h-3.5 w-3.5" aria-hidden /></div>
        </div>

        <SourceNote>Product capabilities and outcomes depend on plan, configuration, and deployment. The operating-model graphic is illustrative. <Ext href="https://support.zendesk.com/hc/en-us/articles/9459059241626-About-Zendesk-Contact-Center" className="underline">Zendesk Contact Center overview</Ext>{" · "}<Ext href="https://support.zendesk.com/hc/en-us/articles/10876544456346-Announcing-the-native-Zendesk-Contact-Center" className="underline">Native Agent Workspace announcement</Ext>{" · "}<Ext href="https://www.zendesk.com/pricing/contact-center/" className="underline">Contact Center capabilities</Ext>.</SourceNote>
      </RoomSection>

      <RoomSection id="customer-proof" eyebrow="Customer evidence" title="Real customer results—with context." lede="These customer stories illustrate outcomes reported by Zendesk customers. They are not a forecast, and results should not be attributed to Contact Center alone without validating each story’s scope.">
        <CustomerProof />
        <SourceNote>Customer-reported results, not independent measurements or guarantees for a new deployment. Explore the public stories: <Ext href="https://www.zendesk.com/customer/the-good-meal-co/" className="underline">The Good Meal Co</Ext>{" · "}<Ext href="https://www.zendesk.com/customer/support-zebra/" className="underline">SupportZebra</Ext>{" · "}<Ext href="https://www.zendesk.com/customer/telus/" className="underline">TELUS</Ext>. Good Meal Co’s percentages describe channel mix; TELUS compares asynchronous messaging with voice, not improvements to voice telephony.</SourceNote>
      </RoomSection>
    </RoomFrame>
  );
}

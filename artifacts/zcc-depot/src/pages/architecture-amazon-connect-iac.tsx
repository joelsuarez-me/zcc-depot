import { useEffect, useState, type KeyboardEvent } from "react";
import { ArrowRight, BadgeCheck, BookOpen, CheckCircle2, Cloud, FileCode2, GitBranch, GitPullRequest, KeyRound, Landmark, ShieldCheck, UserCheck } from "lucide-react";
import { PageHero } from "@/components/kit";
import { RoomSection } from "@/components/room-kit";
import { HCL_EXAMPLES, IAC_GUIDANCE, IAC_NODES, IAC_PATH, IAC_SOURCES, IAC_STAGES, type HclKey } from "@/data/amazon-connect-iac";
import "./architecture-amazon-connect-iac.css";

const NODE_ICONS = [GitBranch, GitPullRequest, UserCheck, KeyRound, ShieldCheck, Cloud];

function roving(event: KeyboardEvent, index: number, count: number, select: (next: number) => void, prefix: string) {
  const keys: Record<string, number> = { ArrowRight: index + 1, ArrowDown: index + 1, ArrowLeft: index - 1, ArrowUp: index - 1, Home: 0, End: count - 1 };
  if (!(event.key in keys)) return;
  event.preventDefault();
  const next = (keys[event.key] + count) % count;
  select(next);
  document.getElementById(`${prefix}-${next}`)?.focus();
}

export default function ArchitectureAmazonConnectIac() {
  const [node, setNode] = useState(0);
  const [stage, setStage] = useState(0);
  const [hcl, setHcl] = useState<HclKey>("instance");
  const N = IAC_NODES[node];
  const NodeIcon = NODE_ICONS[node];
  const S = IAC_STAGES[stage];
  const hclKeys = Object.keys(HCL_EXAMPLES) as HclKey[];

  useEffect(() => {
    if (window.location.pathname.endsWith("/")) {
      window.history.replaceState(window.history.state, "", `${IAC_PATH}${window.location.search}${window.location.hash}`);
    }
    const previousTitle = document.title;
    document.title = "Amazon Connect Infrastructure as Code | ZCC Depot";
    const description = "Terraform, GitHub Actions and governed CI/CD for repeatable, auditable Amazon Connect changes. An architect-led implementation pattern, not a native Zendesk feature.";
    const cleanups: Array<() => void> = [];
    if (document.head) {
      for (const [attribute, key, value] of [["name", "description", description], ["property", "og:title", document.title], ["property", "og:description", description]]) {
        const existing = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
        const meta = existing ?? document.createElement("meta"), previous = meta.getAttribute("content");
        meta.setAttribute(attribute, key); meta.setAttribute("content", value);
        if (!existing) document.head.appendChild(meta);
        cleanups.push(() => { if (!existing) meta.remove(); else if (previous === null) meta.removeAttribute("content"); else meta.setAttribute("content", previous); });
      }
    }
    return () => { document.title = previousTitle; cleanups.forEach(cleanup => cleanup()); };
  }, []);

  return <main className="iac-page" data-testid="architecture-amazon-connect-iac">
    <PageHero eyebrow="Architecture · Infrastructure as Code" title={<>Amazon Connect Infrastructure as Code</>} lede="Terraform, GitHub Actions and governed CI/CD for repeatable Amazon Connect changes. Bring supported changes through a pull request, a reviewed plan and an auditable apply.">
      <a className="room-chip" href="#architecture" data-testid="link-pipeline">See the pipeline <GitBranch size={16} aria-hidden /></a>
      <a className="room-chip" href="#examples" data-testid="link-examples">HCL examples <FileCode2 size={16} aria-hidden /></a>
    </PageHero>
    <div className="iac-content">
      <aside className="iac-boundary" data-testid="text-boundary">
        <Landmark size={20} aria-hidden />
        <div><strong>Implementation pattern, not a native Zendesk feature.</strong> This is a customer-owned delivery approach for the Amazon Connect layer beneath Zendesk Contact Center. Nothing on this page deploys, connects to AWS or runs a workflow. Terraform provider coverage and import behaviour vary by resource.</div>
      </aside>

      <RoomSection id="architecture" eyebrow="Interactive architecture" title="From pull request to production instance" lede="Select a node to see what it enforces and who owns it. Arrow keys move between nodes.">
        <div className="iac-arch">
          <ol className="iac-chain" role="tablist" aria-label="Delivery architecture nodes" aria-orientation="horizontal">
            {IAC_NODES.map((item, index) => {
              const Icon = NODE_ICONS[index];
              return <li key={item.key} role="presentation" className={index < node ? "is-past" : ""}>
                <button id={`iac-node-${index}`} role="tab" aria-selected={node === index} aria-controls="iac-node-panel" tabIndex={node === index ? 0 : -1} onClick={() => setNode(index)} onKeyDown={event => roving(event, index, IAC_NODES.length, setNode, "iac-node")} data-testid={`button-node-${item.key}`}>
                  <span className="iac-chain-num">{String(index + 1).padStart(2, "0")}</span>
                  <Icon size={20} aria-hidden />
                  <strong>{item.title}</strong>
                  <small>{item.tag}</small>
                </button>
              </li>;
            })}
          </ol>
          <div id="iac-node-panel" role="tabpanel" aria-labelledby={`iac-node-${node}`} className="iac-panel iac-node-detail" key={N.key} data-testid="panel-node-detail">
            <span className="iac-icon"><NodeIcon size={22} aria-hidden /></span>
            <div>
              <p className="iac-kicker">{N.tag} · Owner: {N.owner}</p>
              <h3>{N.title}</h3>
              <p>{N.detail}</p>
            </div>
          </div>
        </div>
      </RoomSection>

      <RoomSection id="delivery" eyebrow="Delivery journey" title="Five stages, one audit trail" lede="Use these stages for provider-supported changes, such as a queue, flow or instance tag.">
        <div className="iac-journey">
          <div className="iac-stages" role="tablist" aria-label="Delivery stages" aria-orientation="vertical">
            {IAC_STAGES.map((item, index) => <button key={item.id} id={`iac-stage-${index}`} role="tab" aria-selected={stage === index} aria-controls="iac-stage-panel" tabIndex={stage === index ? 0 : -1} className={index < stage ? "is-past" : ""} onClick={() => setStage(index)} onKeyDown={event => roving(event, index, IAC_STAGES.length, setStage, "iac-stage")} data-testid={`button-stage-${item.id}`}>
              <span className="room-index">{index + 1}</span><span><strong>{item.title}</strong><small>{item.summary}</small></span>
            </button>)}
          </div>
          <div id="iac-stage-panel" role="tabpanel" aria-labelledby={`iac-stage-${stage}`} className="iac-panel iac-stage-detail" key={S.id} data-testid="panel-stage-detail">
            <div className="iac-progress" aria-hidden><i style={{ transform: `scaleX(${(stage + 1) / IAC_STAGES.length})` }} /></div>
            <p className="iac-kicker">Stage {stage + 1} of {IAC_STAGES.length}</p>
            <h3>{S.title}: {S.summary}</h3>
            <p>{S.detail}</p>
            <ul>{S.checks.map(check => <li key={check}><CheckCircle2 size={16} aria-hidden />{check}</li>)}</ul>
          </div>
        </div>
      </RoomSection>

      <RoomSection id="examples" eyebrow="Illustrative HCL" title="What the code looks like" lede="Two common starting resources. Flow content is loaded from committed JSON with file(); no credentials appear in code.">
        <div className="iac-code">
          <div className="iac-code-bar">
            <div role="tablist" aria-label="HCL examples" className="iac-code-tabs">
              {hclKeys.map((key, index) => <button key={key} id={`iac-hcl-${index}`} role="tab" aria-selected={hcl === key} aria-controls="iac-hcl-panel" tabIndex={hcl === key ? 0 : -1} onClick={() => setHcl(key)} onKeyDown={event => roving(event, index, hclKeys.length, next => setHcl(hclKeys[next]), "iac-hcl")} data-testid={`button-hcl-${key}`}>{HCL_EXAMPLES[key].label}</button>)}
            </div>
            <span className="iac-file">{HCL_EXAMPLES[hcl].file}</span>
          </div>
          <pre id="iac-hcl-panel" role="tabpanel" aria-labelledby={`iac-hcl-${hclKeys.indexOf(hcl)}`} tabIndex={0} key={hcl} data-testid="code-hcl"><code>{HCL_EXAMPLES[hcl].code}</code></pre>
          <p className="iac-caveat"><BadgeCheck size={15} aria-hidden /> Illustrative example. Not a tested module; arguments, defaults and import support change between provider versions.</p>
        </div>
      </RoomSection>

      <RoomSection id="adoption" eyebrow="Practical guidance" title="Decisions to make before the first apply" lede="Qualified recommendations. Confirm each against the customer's security model and current documentation.">
        <ol className="iac-guide">{IAC_GUIDANCE.map(([title, text], index) => <li key={title} data-testid={`card-guidance-${index}`}><span>{String(index + 1).padStart(2, "0")}</span><div><h3>{title}</h3><p>{text}</p></div></li>)}</ol>
      </RoomSection>

      <RoomSection id="positioning" eyebrow="Customer positioning" title="What to tell the executive in the room" tone="panel">
        <div className="iac-position">
          <blockquote>"For changes managed by this pipeline, we can show what was proposed, who approved it and what was applied—with reusable definitions across environments."</blockquote>
          <div className="iac-say">
            <div><h3>Say</h3><ul><li>Auditable: who changed what, when, and who approved it.</li><li>Repeatable: identical modules promoted across accounts.</li><li>Recoverable: known-good definitions in version control.</li></ul></div>
            <div><h3>Avoid</h3><ul><li>"Everything in Connect is managed by Terraform."</li><li>"This is built into Zendesk."</li><li>"Drift cannot happen."</li></ul></div>
          </div>
        </div>
      </RoomSection>

      <RoomSection id="sources" eyebrow="Source library" title="Official documentation" lede="Check resource coverage and argument support here before any customer commitment.">
        <div className="iac-sources">{IAC_SOURCES.map(([label, url]) => <a key={url} href={url} target="_blank" rel="noopener noreferrer" data-testid={`link-source-${label.split(":")[0].toLowerCase()}`}><BookOpen size={18} aria-hidden /><span>{label}<small>{new URL(url).hostname}</small><span className="sr-only"> (opens in a new tab)</span></span><ArrowRight size={16} aria-hidden /></a>)}</div>
      </RoomSection>
    </div>
  </main>;
}

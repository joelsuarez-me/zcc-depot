import { useState } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, BadgeCheck, ChevronRight, CircleDot, CloudCog, GitBranch, Github, LockKeyhole, ShieldCheck } from "lucide-react";
import { PageHero } from "@/components/kit";
import "./amazon-connect-iac.css";

const SOURCES = {
  zendesk: "https://support.zendesk.com/hc/en-us/articles/10342463822746-About-AWS-services-in-Contact-Center",
  zendeskSetup: "https://support.zendesk.com/hc/en-us/articles/9696121369370-Setting-up-Amazon-Connect-for-Contact-Center",
  zendeskStack: "https://support.zendesk.com/hc/en-us/articles/9543543231258-Installing-AWS-CloudFormation-stack-to-support-Contact-Center",
  connectResources: "https://docs.aws.amazon.com/connect/latest/devguide/resource-integrations.html",
  flows: "https://docs.aws.amazon.com/connect/latest/devguide/flows-api.html",
  tfInstance: "https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/connect_instance",
  tfFlow: "https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/connect_contact_flow",
  oidc: "https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-aws",
  environments: "https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments",
  state: "https://developer.hashicorp.com/terraform/language/state/backends",
  sensitive: "https://developer.hashicorp.com/terraform/language/manage-sensitive-data",
};

const FLOW_STEPS = [
  { title: "Author", caption: "Versioned configuration", icon: GitBranch, detail: "Store Terraform and flow definitions in Git. Separate reusable modules from environment-specific values." },
  { title: "Validate", caption: "Checks and plan", icon: BadgeCheck, detail: "Run formatting, validation, and security checks. Publish a proposed plan for review; protect plan files because they can contain sensitive data." },
  { title: "Approve", caption: "Protected release", icon: LockKeyhole, detail: "Require peer review and a protected production environment before any infrastructure change is applied." },
  { title: "Deploy", caption: "Scoped AWS access", icon: CloudCog, detail: "Use GitHub OIDC or your approved CI identity to obtain temporary AWS access through a narrowly scoped role." },
  { title: "Verify", caption: "Test and monitor", icon: CircleDot, detail: "Apply the reviewed plan to the intended environment, test critical contact flows, retain evidence, and check for drift." },
];

const SNIPPETS = {
  instance: `resource "aws_connect_instance" "contact_center" {
  identity_management_type = "CONNECT_MANAGED"
  instance_alias = var.instance_alias
  inbound_calls_enabled  = true
  outbound_calls_enabled = true

  tags = {
    Environment = var.environment
    ManagedBy   = "Terraform"
  }
}`,
  flow: `resource "aws_connect_contact_flow" "main_menu" {
  instance_id = var.connect_instance_id
  name        = "Main Menu"
  type        = "CONTACT_FLOW"
  content     = file("flows/main-menu.json")
}`,
};

export default function AmazonConnectIaC() {
  const [stage, setStage] = useState(0);
  const [snippet, setSnippet] = useState<"instance" | "flow">("flow");
  const current = FLOW_STEPS[stage];
  const StageIcon = current.icon;

  return <main className="iac-page">
    <PageHero
      eyebrow="Architecture · Amazon Connect"
      title={<>Amazon Connect <span className="serif italic text-[#D1F470]">Infrastructure as Code.</span></>}
      lede="A practical guide to managing supported AWS resources around Zendesk Contact Center with Terraform, Git, and CI/CD."
    >
      <a className="iac-hero-cta" href="#architecture">Explore the delivery path <ArrowRight size={16}/></a>
      <a className="iac-hero-link" href="#examples">See resource examples <ArrowDown size={15}/></a>
    </PageHero>

    <div className="iac-implementation-note"><b>Implementation pattern, not a native Zendesk feature.</b> The workflow is customer-operated and does not connect to AWS or deploy Zendesk Contact Center.</div>

    <section className="iac-value" id="overview">
      <div>
        <span className="iac-eyebrow">RESPONSIBILITY BOUNDARY</span>
        <h2>Automate the <em>scope you own.</em></h2>
        <p>Zendesk deployment models differ. One provides a federated Customer IAM role scoped to available resources; another setup model links a customer-owned Amazon Connect instance using a Zendesk-provided CloudFormation stack. Confirm which model applies. Terraform can manage only supported resources you own and are permitted to change; follow Zendesk’s lifecycle guidance for its stack. <a href={SOURCES.zendesk} target="_blank" rel="noreferrer">AWS access model <ArrowUpRight size={13}/></a> <a href={SOURCES.zendeskSetup} target="_blank" rel="noreferrer">Setup guide <ArrowUpRight size={13}/></a> <a href={SOURCES.zendeskStack} target="_blank" rel="noreferrer">Stack guidance <ArrowUpRight size={13}/></a></p>
      </div>
      <div className="iac-value-card">
        <div className="iac-value-icon"><CloudCog/></div><b>Zendesk-provisioned access</b><span>Federated identity and scoped AWS permissions</span>
        <div className="iac-value-icon"><GitBranch/></div><b>Customer-owned Connect setup</b><span>Instance linked to Contact Center by a Zendesk stack</span>
      </div>
    </section>

    <section className="iac-delivery" id="architecture">
      <span id="delivery" className="iac-anchor-alias" aria-hidden="true" />
      <div className="iac-section-heading">
        <div><span className="iac-eyebrow">CUSTOMER-OWNED DELIVERY PATTERN</span><h2>From pull request<br/><em>to verified change.</em></h2></div>
        <div className="iac-stage-controls"><button aria-label="Previous delivery step" onClick={()=>setStage((stage+FLOW_STEPS.length-1)%FLOW_STEPS.length)}>‹</button><span>{String(stage+1).padStart(2,"0")} / 05</span><button aria-label="Next delivery step" onClick={()=>setStage((stage+1)%FLOW_STEPS.length)}>›</button></div>
      </div>
      <p className="iac-delivery-intro">Run this pattern in GitHub Actions, AWS CodePipeline, GitLab CI, Jenkins, or another approved runner. Configure AWS identity and release gates for the platform you choose.</p>
      <div className="iac-stage-track">{FLOW_STEPS.map((item,index)=>{const Icon=item.icon;return <button key={item.title} className={`iac-stage ${index===stage?"selected":""}`} onClick={()=>setStage(index)} aria-pressed={index===stage}><span className="iac-stage-num">0{index+1}</span><i><Icon/></i><b>{item.title}</b><small>{item.caption}</small>{index<FLOW_STEPS.length-1&&<ChevronRight className="iac-stage-arrow"/>}</button>;})}</div>
      <div className="iac-stage-detail"><div className="iac-stage-detail-icon"><StageIcon/></div><div><span>STEP {stage+1} · {current.caption.toUpperCase()}</span><h3>{current.title}</h3><p>{current.detail}</p></div><div className="iac-controls"><a href={SOURCES.oidc} target="_blank" rel="noreferrer">GitHub OIDC <ArrowUpRight size={14}/></a><a href={SOURCES.environments} target="_blank" rel="noreferrer">Protected environments <ArrowUpRight size={14}/></a></div></div>
      <div className="iac-diagram-foot"><LockKeyhole size={15}/><span>Example pattern only. It does not connect to AWS or deploy Zendesk Contact Center.</span></div>
    </section>

    <section className="iac-terraform" id="examples">
      <div className="iac-section-heading">
        <div><span className="iac-eyebrow">RESOURCE COVERAGE VARIES</span><h2>Choose IaC <em>per resource.</em></h2></div>
        <p>Use Zendesk’s CloudFormation stack to link Contact Center and Connect as documented. For separate customer-managed resources, AWS lists supported CloudFormation types and Terraform documents coverage resource by resource. Confirm permissions and import behavior; keep one tool as each resource’s source of truth.</p>
      </div>
      <div className="iac-tool-summary">
        <article><span>INTEGRATION</span><h3>Zendesk CloudFormation stack</h3><p>Zendesk supplies the stack used to link Contact Center and Connect. Follow Zendesk’s installation and upgrade process; do not assume the stack should be imported into Terraform.</p><a href={SOURCES.zendeskStack} target="_blank" rel="noreferrer">Zendesk stack instructions <ArrowUpRight size={14}/></a></article>
        <article><span>CUSTOMER-MANAGED RESOURCES</span><h3>Terraform or CloudFormation</h3><p>Manage supported resources in your scope, such as Connect objects or AWS integrations including Lambda, S3, IAM, Kinesis, and Cognito.</p><a href={SOURCES.connectResources} target="_blank" rel="noreferrer">AWS resource coverage <ArrowUpRight size={14}/></a><a href={SOURCES.tfInstance} target="_blank" rel="noreferrer">Terraform provider <ArrowUpRight size={14}/></a></article>
      </div>
      <div className="iac-code-card">
        <div className="iac-code-toolbar"><div><span className="iac-code-dot"/><span>Illustrative Terraform</span><small>{snippet === "flow" ? "contact-flow.tf" : "instance.tf"}</small></div><div className="iac-code-tabs"><button className={snippet==="instance"?"active":""} onClick={()=>setSnippet("instance")}>Instance</button><button className={snippet==="flow"?"active":""} onClick={()=>setSnippet("flow")}>Contact flow</button></div></div>
        <pre><code>{SNIPPETS[snippet]}</code></pre>
        <div className="iac-code-foot"><ShieldCheck size={15}/><span>Example only. Confirm provider version, permissions, resource ownership, and replacement behavior before applying.</span></div>
      </div>
      <div className="iac-resource-links"><a href={SOURCES.flows} target="_blank" rel="noreferrer">Amazon Connect Flow language and APIs <ArrowUpRight size={14}/></a><a href={SOURCES.state} target="_blank" rel="noreferrer">Terraform state backends <ArrowUpRight size={14}/></a></div>
    </section>

    <section className="iac-practices" id="adoption">
      <div className="iac-section-heading"><div><span className="iac-eyebrow">BEFORE THE FIRST APPLY</span><h2>Four controls for <em>safer change.</em></h2></div><p>Use these as a starting point; align them with the customer’s security and change process.</p></div>
      <div className="iac-practice-grid">
        <article><span>01</span><h3>Inventory and import</h3><p>Separate Zendesk’s integration stack from customer-managed resources. Confirm provider support; import only resources you own and review the first plan for replacement or deletion.</p></article>
        <article><span>02</span><h3>Separate environments and state</h3><p>Use distinct accounts or instances and controlled remote state with encryption and locking where supported. Promote reviewed module versions from test to production.</p></article>
        <article><span>03</span><h3>Secure the pipeline</h3><p>Use OIDC or approved federation, narrow role trust, and least-privilege access. State and saved plans can contain sensitive values; keep them out of Git and protect plan artifacts.</p></article>
        <article><span>04</span><h3>Test and recover</h3><p>Review the plan, test flows and integrations in a lower environment, and monitor drift. Define recovery per resource; rollback options vary.</p></article>
      </div>
      <div className="iac-customer-position" id="positioning"><div><span className="iac-eyebrow">CUSTOMER TAKEAWAY</span><h3>Make supported changes reviewable and repeatable.</h3><p>Terraform and CI/CD can govern customer-managed AWS resources within the account’s permissions. They do not replace Zendesk’s role in operating the Contact Center service.</p></div><Github/></div>
    </section>

    <section className="iac-sources" id="sources"><span className="iac-eyebrow">PRIMARY REFERENCES</span><h2>Check current support and controls.</h2><p>Resource coverage, permissions, and workflow options change. Confirm them for the target environment before making a customer commitment.</p><div>{[["Zendesk · Amazon Connect setup",SOURCES.zendeskSetup],["Zendesk · CloudFormation integration stack",SOURCES.zendeskStack],["Zendesk · AWS access model",SOURCES.zendesk],["AWS · Connect resource coverage",SOURCES.connectResources],["AWS · Flow APIs and Flow language",SOURCES.flows],["Terraform · Connect resources",SOURCES.tfInstance],["Terraform · Contact flow",SOURCES.tfFlow],["GitHub · AWS OIDC",SOURCES.oidc],["GitHub · Deployment environments",SOURCES.environments],["Terraform · State backends",SOURCES.state],["Terraform · Sensitive data",SOURCES.sensitive]].map(([label,url])=><a key={url} href={url} target="_blank" rel="noreferrer">{label}<ArrowUpRight size={14}/></a>)}</div></section>
  </main>;
}

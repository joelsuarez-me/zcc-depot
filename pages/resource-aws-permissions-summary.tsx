import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { AlertTriangle, ArrowDownToLine, ArrowUpRight, Check, ChevronDown, CircleHelp, Database, FileCheck2, Fingerprint, LockKeyhole, Search, Shield, Sparkles, X } from "lucide-react";
import { Note, PageHero, Section, SectionHead } from "@/components/kit";
import "./resource-aws-permissions-summary.css";

type Scope = "all" | "broad" | "scoped" | "iam";
type Service = { id: string; label: string; group: string; icon: string; scope: "broad" | "scoped"; actions?: string[]; note?: string };

const SOURCES = [
  { id: 1, label: "Zendesk: About AWS services in Contact Center", href: "https://support.zendesk.com/hc/en-us/articles/10342463822746-About-AWS-services-in-Contact-Center" },
  { id: 2, label: "AWS IAM: policy evaluation and explicit denies", href: "https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies.html" },
  { id: 3, label: "AWS IAM: Action element and wildcard matching", href: "https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_elements_action.html" },
  { id: 4, label: "AWS: Service Authorization Reference", href: "https://docs.aws.amazon.com/service-authorization/latest/reference/reference_policies_actions-resources-contextkeys.html" },
  { id: 5, label: "AWS IAM: Policy validation with Access Analyzer", href: "https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies_policy-validator.html" },
  { id: 6, label: "AWS IAM: Policy Simulator", href: "https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies_testing-policies.html" },
  { id: 7, label: "AWS IAM: Controlling access with tags", href: "https://docs.aws.amazon.com/IAM/latest/UserGuide/access_tags.html" },
  { id: 8, label: "Supplied permissions summary (PDF)", href: "/docs/AWS_Permissions_Summary_Zendesk_Contact_Center.pdf" },
  { id: 9, label: "AWS Architecture Icons", href: "https://aws.amazon.com/architecture/icons/" },
];

const SERVICES: Service[] = [
  { id: "app-integrations", label: "AppIntegrations", group: "Application integration", icon: "app-integrations", scope: "broad" },
  { id: "apigateway", label: "API Gateway", group: "Application integration", icon: "api-gateway", scope: "broad" },
  { id: "appflow", label: "Amazon AppFlow", group: "Application integration", icon: "appflow", scope: "broad" },
  { id: "artifact", label: "AWS Artifact", group: "Governance", icon: "artifact", scope: "broad" },
  { id: "athena", label: "Amazon Athena", group: "Analytics", icon: "athena", scope: "broad" },
  { id: "bedrock-agentcore", label: "Amazon Bedrock AgentCore", group: "AI & machine learning", icon: "bedrock-agentcore", scope: "broad" },
  { id: "ce", label: "Cost Explorer", group: "Cloud financial management", icon: "cost-explorer", scope: "scoped", actions: ["ce:ListCostAllocationTags", "ce:UpdateCostAllocationTagsStatus"] },
  { id: "chime", label: "Amazon Chime", group: "Communication", icon: "chime", scope: "broad" },
  { id: "cloudformation", label: "AWS CloudFormation", group: "Management & governance", icon: "cloudformation", scope: "broad" },
  { id: "cloudtrail", label: "AWS CloudTrail", group: "Management & governance", icon: "cloudtrail", scope: "broad" },
  { id: "cloudwatch", label: "Amazon CloudWatch", group: "Management & governance", icon: "cloudwatch", scope: "broad" },
  { id: "cloudshell", label: "AWS CloudShell", group: "Developer tools", icon: "cloudshell", scope: "broad" },
  { id: "cognito-identity", label: "Amazon Cognito Identity", group: "Security & identity", icon: "cognito", scope: "broad" },
  { id: "cognito-idp", label: "Amazon Cognito User Pools", group: "Security & identity", icon: "cognito", scope: "broad" },
  { id: "cognito-sync", label: "Amazon Cognito Sync", group: "Security & identity", icon: "cognito", scope: "broad" },
  { id: "comprehend", label: "Amazon Comprehend", group: "AI & machine learning", icon: "comprehend", scope: "broad" },
  { id: "config", label: "AWS Config", group: "Management & governance", icon: "config", scope: "scoped", actions: ["config:DescribeConfigurationRecorderStatus"] },
  { id: "connect-campaigns", label: "Amazon Connect Campaigns", group: "Customer engagement", icon: "connect", scope: "broad" },
  { id: "connect", label: "Amazon Connect", group: "Customer engagement", icon: "connect", scope: "broad" },
  { id: "ds-data", label: "Directory Service Data", group: "Security & identity", icon: "directory-service", scope: "broad" },
  { id: "ds", label: "AWS Directory Service", group: "Security & identity", icon: "directory-service", scope: "broad" },
  { id: "dynamodb", label: "Amazon DynamoDB", group: "Database", icon: "dynamodb", scope: "broad" },
  { id: "ec2", label: "Amazon EC2", group: "Compute & networking", icon: "ec2", scope: "scoped", actions: ["ec2:DescribeSecurityGroups", "ec2:DescribeSubnets", "ec2:DescribeVpcs", "ec2:GetSecurityGroupsForVpc", "ec2:AllocateAddress", "ec2:AssociateRouteTable", "ec2:AttachInternetGateway", "ec2:AuthorizeSecurityGroupEgress", "ec2:AuthorizeSecurityGroupIngress", "ec2:CreateInternetGateway", "ec2:CreateNatGateway", "ec2:CreateRouteTable", "ec2:CreateRoute", "ec2:CreateSecurityGroup", "ec2:CreateSubnet", "ec2:CreateTags", "ec2:CreateVpc", "ec2:Describe*", "ec2:Delete*", "ec2:DetachInternetGateway", "ec2:ModifySubnetAttribute", "ec2:ModifyVpcAttribute", "ec2:ReleaseAddress", "ec2:ReplaceRoute", "ec2:Vpc*", "ec2:DhcpOptions*", "ec2:InternetGateway*", "ec2:NetworkAcl*", "ec2:Subnet*", "ec2:Route*", "ec2:SecurityGroup*", "ec2:Address*", "ec2:NatGateway*", "ec2:DeleteTags"], note: "The source inventory mixes individual EC2 actions with wildcard patterns. Confirm their exact resource and condition scope in the policy JSON." },
  { id: "events", label: "Amazon EventBridge (events)", group: "Application integration", icon: "eventbridge", scope: "broad" },
  { id: "firehose", label: "Amazon Data Firehose", group: "Analytics", icon: "data-firehose", scope: "broad" },
  { id: "glue", label: "AWS Glue", group: "Analytics", icon: "glue", scope: "broad" },
  { id: "iam", label: "AWS Identity and Access Management", group: "Security & identity", icon: "iam", scope: "broad", actions: ["iam:Get*", "iam:List*", "iam:Generate*", "iam:Simulate*", "access-analyzer:ValidatePolicy"], note: "The summary also describes selected IAM read and simulation actions; the iam:* wildcard makes the phrase “read-only validation” ambiguous. Review the policy JSON and all applicable controls." },
  { id: "kinesis", label: "Amazon Kinesis", group: "Analytics", icon: "kinesis", scope: "broad" },
  { id: "kinesisanalytics", label: "Amazon Managed Service for Apache Flink", group: "Analytics", icon: "flink", scope: "broad" },
  { id: "kinesisvideo", label: "Amazon Kinesis Video Streams", group: "Media", icon: "kinesis-video", scope: "broad" },
  { id: "kms", label: "AWS Key Management Service", group: "Security & identity", icon: "kms", scope: "broad" },
  { id: "lakeformation", label: "AWS Lake Formation", group: "Analytics", icon: "lake-formation", scope: "broad" },
  { id: "lambda", label: "AWS Lambda", group: "Compute & networking", icon: "lambda", scope: "broad" },
  { id: "lex", label: "Amazon Lex", group: "AI & machine learning", icon: "lex", scope: "broad" },
  { id: "logs", label: "Amazon CloudWatch Logs", group: "Management & governance", icon: "cloudwatch", scope: "broad" },
  { id: "organizations", label: "AWS Organizations", group: "Governance", icon: "organizations", scope: "scoped", actions: ["organizations:DescribeOrganization", "organizations:ListAWSServiceAccessForOrganization"] },
  { id: "pipes", label: "Amazon EventBridge Pipes", group: "Application integration", icon: "eventbridge", scope: "broad" },
  { id: "polly", label: "Amazon Polly", group: "AI & machine learning", icon: "polly", scope: "broad" },
  { id: "profile", label: "Amazon Connect Customer Profiles", group: "Customer engagement", icon: "connect", scope: "broad" },
  { id: "quicksight", label: "Amazon QuickSight", group: "Analytics", icon: "quicksight", scope: "broad" },
  { id: "ram", label: "AWS Resource Access Manager", group: "Governance", icon: "ram", scope: "scoped", actions: ["ram:AcceptResourceShareInvitation", "ram:GetResourceShareAssociations", "ram:GetResourceShareInvitations", "ram:GetResourceShares", "ram:ListResources", "ram:ListPendingInvitationResources", "ram:ListResourceSharePermissions", "ram:ListResourceTypes", "ram:RejectResourceShareInvitation"] },
  { id: "resource-explorer-2", label: "AWS Resource Explorer", group: "Management & governance", icon: "resource-explorer", scope: "scoped", actions: ["resource-explorer-2:Search"] },
  { id: "s3", label: "Amazon S3", group: "Storage", icon: "s3", scope: "broad" },
  { id: "sagemaker", label: "Amazon SageMaker", group: "AI & machine learning", icon: "sagemaker", scope: "scoped", actions: ["sagemaker:ListHubContents"] },
  { id: "scheduler", label: "Amazon EventBridge Scheduler", group: "Application integration", icon: "eventbridge", scope: "broad" },
  { id: "schemas", label: "Amazon EventBridge Schemas", group: "Application integration", icon: "eventbridge", scope: "broad" },
  { id: "secretsmanager", label: "AWS Secrets Manager", group: "Security & identity", icon: "secrets-manager", scope: "broad" },
  { id: "sns", label: "Amazon Simple Notification Service", group: "Application integration", icon: "sns", scope: "broad" },
  { id: "support-console", label: "AWS Support Center Console", group: "Support", icon: "support", scope: "broad" },
  { id: "support", label: "AWS Support", group: "Support", icon: "support", scope: "broad" },
  { id: "supportplans", label: "AWS Support Plans", group: "Support", icon: "support", scope: "broad" },
  { id: "transcribe", label: "Amazon Transcribe", group: "AI & machine learning", icon: "transcribe", scope: "broad" },
  { id: "wisdom", label: "Amazon Connect Wisdom", group: "Customer engagement", icon: "connect", scope: "broad" },
  { id: "account", label: "AWS Account Management", group: "Governance", icon: "organizations", scope: "scoped", actions: ["account:GetAccountInformation"] },
  { id: "billing", label: "AWS Billing", group: "Cloud financial management", icon: "billing", scope: "scoped", actions: ["billing:GetSellerOfRecord"] },
  { id: "servicequotas", label: "AWS Service Quotas", group: "Management & governance", icon: "service-quotas", scope: "scoped", actions: ["servicequotas:GetAssociationForServiceQuotaTemplate", "servicequotas:GetAWSDefaultServiceQuota", "servicequotas:GetRequestedServiceQuotaChange", "servicequotas:GetServiceQuota", "servicequotas:GetServiceQuotaIncreaseRequestFromTemplate", "servicequotas:ListAWSDefaultServiceQuotas", "servicequotas:ListAssociationForServiceQuotaTemplate", "servicequotas:ListRequestedServiceQuotaChangeHistory", "servicequotas:ListRequestedServiceQuotaChangeHistoryByQuota", "servicequotas:ListServiceQuotaIncreaseRequestsInTemplate", "servicequotas:ListServiceQuotas", "servicequotas:ListServices", "servicequotas:ListTagsForResource", "servicequotas:RequestServiceQuotaIncrease"] },
];

const RESTRICTED = [
  "cases:*", "connect:AssociateEmailAddressAlias", "connect:AssociateQueueEmailAddresses", "connect:CreateEmailAddress", "connect:DeleteEmailAddress", "connect:DisassociateEmailAddressAlias", "connect:DisassociateQueueEmailAddresses", "connect:SendChatIntegrationEvent", "connect:SendOutboundChatMessage", "connect:SendOutboundEmail", "connect:StartEmailContact", "connect:StartForecastingPlanningSchedulingIntegration", "connect:StartOutboundChatContact", "connect:StartOutboundEmailContact", "connect:StopForecastingPlanningSchedulingIntegration", "connect:UpdateInstanceAttribute (when AttributeType = MAX_PACKAGE)", "iam:CreateUser", "iam:CreateAccessKey", "iam:UpdateAccessKey", "iam:DeleteAccessKey", "cloudtrail:StopLogging", "dynamodb:DeleteBackup", "ec2:DisableImageBlockPublicAccess", "ec2:DisableEbsEncryptionByDefault", "organizations:LeaveOrganization", "route53domains:RegisterDomain", "ec2:RunInstances", "ec2:Purchase*", "rds:Purchase*", "elasticache:Purchase*", "es:Purchase*", "redshift:Purchase*", "aws-marketplace:*", "voiceid:*",
];

const ICONS: Record<string, string> = {
  "app-integrations": "app-integrations", "api-gateway": "api-gateway", appflow: "appflow", artifact: "artifact", athena: "athena", "bedrock-agentcore": "bedrock-agentcore", "cost-explorer": "cost-explorer", chime: "chime", cloudformation: "cloudformation", cloudtrail: "cloudtrail", cloudwatch: "cloudwatch", cloudshell: "cloudshell", cognito: "cognito", comprehend: "comprehend", config: "config", connect: "connect", "directory-service": "directory-service", dynamodb: "dynamodb", ec2: "ec2", eventbridge: "eventbridge", "data-firehose": "data-firehose", glue: "glue", iam: "iam", kinesis: "kinesis", flink: "flink", "kinesis-video": "kinesis-video", kms: "kms", "lake-formation": "lake-formation", lambda: "lambda", lex: "lex", organizations: "organizations", polly: "polly", quicksight: "quicksight", ram: "ram", "resource-explorer": "resource-explorer", s3: "s3", sagemaker: "sagemaker", "secrets-manager": "secrets-manager", sns: "sns", support: "support", transcribe: "transcribe", billing: "billing", "service-quotas": "service-quotas",
};

function Cite({ ids }: { ids: number[] }) {
  return <span className="awsps-cites">{ids.map(id => { const source = SOURCES.find(item => item.id === id)!; return <a key={id} href={source.href} target={id === 8 ? undefined : "_blank"} rel="noreferrer" aria-label={`Source ${id}: ${source.label}`}>[{id}]</a>; })}</span>;
}

export default function ResourceAwsPermissionsSummary() {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = "AWS Permissions Summary | ZCC Depot";
    const description = "Explore the supplied AWS permissions inventory, restricted actions, and source-linked IAM review guidance for Zendesk Contact Center.";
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
    return () => { document.title = previousTitle; cleanups.forEach(cleanup => cleanup()); };
  }, []);
  const [query, setQuery] = useState("");
  const [scope, setScope] = useState<Scope>("all");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [deniesOpen, setDeniesOpen] = useState(false);
  const selected = SERVICES.find(service => service.id === activeId) ?? null;
  const filtered = useMemo(() => SERVICES.filter(service => {
    const matchesScope = scope === "all" || (scope === "broad" && service.scope === "broad") || (scope === "scoped" && service.scope === "scoped") || (scope === "iam" && service.id === "iam");
    const text = `${service.label} ${service.id} ${service.group} ${(service.actions ?? []).join(" ")}`.toLowerCase();
    return matchesScope && text.includes(query.trim().toLowerCase());
  }), [query, scope]);

  return <div className="awsps-page">
    <PageHero eyebrow="Resources · AWS permissions" title={<>AWS permissions, <span className="serif italic text-[#D1F470]">clearly mapped.</span></>}
      lede="See the services and actions listed in the supplied Zendesk Contact Center permissions summary, then explore the safeguards and checks that shape effective access." >
      <a href="#permission-explorer" className="rounded-full bg-[#D1F470] px-5 py-3 text-sm font-semibold text-[#11110D]">Explore the inventory <ArrowUpRight className="ml-2 inline h-4 w-4" aria-hidden /></a>
      <a href="/docs/AWS_Permissions_Summary_Zendesk_Contact_Center.pdf" download className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/5 px-5 py-3 text-sm font-semibold text-white"><ArrowDownToLine className="h-4 w-4" aria-hidden />Download source PDF</a>
    </PageHero>

    <Section tone="white" id="permission-explorer" className="awsps-overview">
      <SectionHead permalinkId="permission-explorer" eyebrow="AWS permissions overview" title={<>A clearer view of the <span className="awsps-heading-accent">access landscape.</span></>}
        lede={<>Explore a source-linked snapshot of listed AWS services, selected actions, and restricted patterns. This is a document summary, not a live policy export. <Cite ids={[8]} /></>} />

      <div className="awsps-snapshot-callout" id="overview">
        <div className="awsps-callout-icon"><Fingerprint aria-hidden /></div>
        <div><p className="awsps-kicker">What the public documentation confirms</p><p>Zendesk says AWS access is federated and the permissions a user receives come from a Customer IAM role scoped to available resources. The document’s detailed service list is a snapshot to validate with the account’s actual policies. <Cite ids={[1, 8]} /></p></div>
      </div>

      <div className="awsps-evaluation-flow" aria-label="Policy review path">
        <div className="awsps-flow-title"><span className="awsps-flow-pulse" /><span><strong>Follow the authorization path</strong><small>Review each layer before interpreting the result. <Cite ids={[2, 4]} /></small></span></div>
        <div className="awsps-flow-track">
          <div className="awsps-flow-node"><span className="awsps-flow-icon"><Fingerprint aria-hidden /></span><span><b>Federated role</b><small>Customer IAM role <Cite ids={[1]} /></small></span></div>
          <span className="awsps-flow-link" aria-hidden />
          <div className="awsps-flow-node"><span className="awsps-flow-icon"><Shield aria-hidden /></span><span><b>Policy guardrails</b><small>Boundaries, denies, org rules <Cite ids={[2]} /></small></span></div>
          <span className="awsps-flow-link" aria-hidden />
          <div className="awsps-flow-node"><span className="awsps-flow-icon"><FileCheck2 aria-hidden /></span><span><b>Action + resource</b><small>Actions, ARNs, conditions <Cite ids={[4]} /></small></span></div>
          <span className="awsps-flow-link" aria-hidden />
          <div className="awsps-flow-node awsps-flow-outcome"><span className="awsps-flow-icon"><Check aria-hidden /></span><span><b>Allow or deny</b><small>Effective request decision <Cite ids={[2]} /></small></span></div>
        </div>
      </div>

      <div className="awsps-stat-grid" aria-label="Inventory summary">
        <div className="awsps-stat"><span className="awsps-stat-icon"><Database aria-hidden /></span><span className="awsps-stat-value">{SERVICES.length}</span><span className="awsps-stat-label">services in supplied inventory <Cite ids={[8]} /></span></div>
        <div className="awsps-stat"><span className="awsps-stat-icon"><Sparkles aria-hidden /></span><span className="awsps-stat-value">{SERVICES.filter(s => s.scope === "broad").length}</span><span className="awsps-stat-label">entries shown with a service wildcard <Cite ids={[3, 8]} /></span></div>
        <div className="awsps-stat"><span className="awsps-stat-icon"><Shield aria-hidden /></span><span className="awsps-stat-value">{RESTRICTED.length}</span><span className="awsps-stat-label">listed deny rules / patterns <Cite ids={[2, 8]} /></span></div>
      </div>

      <div className="awsps-explorer">
        <div className="awsps-explorer-head">
          <div><p className="awsps-kicker">Choose a service</p><h3>Permission inventory</h3><p className="awsps-muted">Select a service for its supplied scope. <Cite ids={[8]} /></p></div>
          <div className="awsps-search"><Search aria-hidden /><label className="sr-only" htmlFor="awsps-search">Search AWS services and actions</label><input id="awsps-search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search services or actions" /></div>
        </div>
        <div className="awsps-filters" role="group" aria-label="Filter permission entries">
          {[{id:"all",label:`All ${SERVICES.length}`},{id:"broad",label:"Wildcard entries"},{id:"scoped",label:"Selected actions"},{id:"iam",label:"IAM focus"}].map(item => <button key={item.id} type="button" onClick={() => setScope(item.id as Scope)} aria-pressed={scope === item.id}>{item.label}</button>)}
        </div>
        <div className="awsps-grid">
          {filtered.map((service, index) => <button type="button" key={service.id} className={`awsps-service-card ${activeId === service.id ? "is-active" : ""}`} onClick={() => setActiveId(activeId === service.id ? null : service.id)} style={{"--delay": `${Math.min(index, 12) * 35}ms`} as CSSProperties & { "--delay": string }} aria-pressed={activeId === service.id}>
            <span className="awsps-icon-wrap"><img src={`/aws-icons/${ICONS[service.icon]}.svg`} alt="" loading="lazy" /></span>
            <span className="awsps-service-copy"><span className="awsps-service-label">{service.label}</span><span className="awsps-service-group">{service.group}</span></span>
            <span className={`awsps-scope-tag ${service.scope}`}>{service.scope === "broad" ? "Service wildcard" : "Selected actions"}</span>
            <ChevronDown className="awsps-card-chevron" aria-hidden />
          </button>)}
          {!filtered.length && <div className="awsps-empty">No service or action matches “{query}”. Try a shorter search.</div>}
        </div>
        {selected && <div className="awsps-detail" role="region" aria-label={`${selected.label} permission details`}>
          <button type="button" className="awsps-detail-close" onClick={() => setActiveId(null)} aria-label="Close service details"><X aria-hidden /></button>
          <div className="awsps-detail-heading"><img src={`/aws-icons/${ICONS[selected.icon]}.svg`} alt="" /><div><p className="awsps-kicker">{selected.group} · source snapshot</p><h4>{selected.label}</h4></div></div>
          {selected.scope === "broad" ? <><p className="awsps-detail-text"><strong>{selected.id}:*</strong> is listed in the supplied summary as “All actions (*)”. AWS documents that a service-prefix wildcard matches actions for that service. This describes the supplied inventory; effective access still depends on the full policy context. <Cite ids={[3, 8]} /></p>{selected.actions && <><p className="awsps-detail-text">Additional validation actions also listed in the supplied summary: <Cite ids={[8]} /></p><div className="awsps-action-pills">{selected.actions.map(action => <code key={action}>{action}</code>)}</div></>}{selected.note && <p className="awsps-detail-note"><AlertTriangle aria-hidden />{selected.note} <Cite ids={[3, 8]} /></p>}</> : selected.actions ? <><p className="awsps-detail-text">Selected actions listed in the supplied summary: <Cite ids={[8]} /></p><div className="awsps-action-pills">{selected.actions.map(action => <code key={action}>{action}</code>)}</div>{selected.note && <p className="awsps-detail-note"><AlertTriangle aria-hidden />{selected.note} <Cite ids={[3, 8]} /></p>}</> : <p className="awsps-detail-text">{selected.note} <Cite ids={[8, 4]} /></p>}
          <a href={SOURCES[7].href} className="awsps-text-link">Open source inventory PDF <ArrowUpRight aria-hidden /></a>
        </div>}
        <p className="awsps-inventory-foot">{filtered.length} of {SERVICES.length} service entries shown · all permissions are attributed to the provided summary. <Cite ids={[8]} /></p>
      </div>
    </Section>

    <Section tone="white" id="policy-reading">
      <SectionHead permalinkId="policy-reading" eyebrow="Read the policy carefully" title="Broad grants, guardrails, and the effective permission set" lede={<>AWS policy outcomes depend on all applicable statements and controls; a list of action names alone is not an effective-access determination. <Cite ids={[2, 4]} /></>} />
      <div className="awsps-principles">
        <article className="awsps-principle"><span><LockKeyhole aria-hidden /></span><p className="awsps-kicker">Explicit deny</p><h3>One applicable Deny wins.</h3><p>AWS states that an explicit Deny in an applicable policy overrides an Allow. The deny patterns below reproduce the attached summary. <Cite ids={[2, 8]} /></p></article>
        <article className="awsps-principle"><span><Sparkles aria-hidden /></span><p className="awsps-kicker">Wildcard meaning</p><h3><code>service:*</code> is broad.</h3><p>A service-prefix wildcard can match all actions offered by that service. In the supplied inventory, <code>iam:*</code> therefore conflicts with a simple “read-only IAM” description. Verify conditions, resources, attached policies, and denials before drawing an effective-access conclusion. <Cite ids={[3, 8]} /></p></article>
        <article className="awsps-principle"><span><FileCheck2 aria-hidden /></span><p className="awsps-kicker">Verification</p><h3>Validate, simulate, then verify live.</h3><p>Access Analyzer checks policy syntax and related findings; the IAM Policy Simulator can model selected policies and controls, but AWS notes simulator results can differ from a live environment. <Cite ids={[5, 6]} /></p></article>
      </div>

      <div className="awsps-review-callout"><div className="awsps-review-mark"><CircleHelp aria-hidden /></div><div><p className="awsps-kicker">Architect review note</p><h3>Request the complete policy set before approving access.</h3><p>Review the identity policy JSON, permissions boundary, session policy, resource policies, applicable Organizations controls, condition keys, resource ARNs, and required tags. The supplied summary does not include those artifacts, so access cannot be fully evaluated from this page alone. <Cite ids={[2, 4, 7, 8]} /></p></div></div>

      <div className="awsps-denies">
        <button type="button" className="awsps-denies-toggle" aria-expanded={deniesOpen} onClick={() => setDeniesOpen(!deniesOpen)}><span><span className="awsps-deny-icon"><X aria-hidden /></span><span><strong>Restricted actions in the supplied summary</strong><small>{RESTRICTED.length} action names or patterns · source snapshot, not policy validation <Cite ids={[8]} /></small></span></span><ChevronDown className={deniesOpen ? "rotated" : ""} aria-hidden /></button>
        {deniesOpen && <div className="awsps-deny-list">{RESTRICTED.map(action => <code key={action}>{action}</code>)}</div>}
      </div>
      <Note>Do not use this summary as an authorization decision or a replacement for reviewing the current IAM policy JSON in the relevant AWS account. <Cite ids={[2, 6, 8]} /></Note>
    </Section>

    <Section tone="white" id="sources">
      <SectionHead permalinkId="sources" eyebrow="Inline references" title="Sources and assets" lede="Numbered references connect each policy and product statement to its source." />
      <div className="awsps-source-grid">
        {SOURCES.map(source => <a key={source.id} href={source.href} target={source.id === 8 ? undefined : "_blank"} rel="noreferrer" className="awsps-source-card"><span className="awsps-source-number">{source.id.toString().padStart(2,"0")}</span><span><strong>{source.label}</strong><small>{source.id === 8 ? "Provided attachment · local reference copy" : "Primary documentation"}</small></span><ArrowUpRight aria-hidden /></a>)}
      </div>
      <p className="awsps-icon-credit">Service icons are from the AWS Architecture Icons package. <Cite ids={[9]} /></p>
    </Section>
  </div>;
}

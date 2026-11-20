export type Topic = { name: string; sub: string; relevance: string; controls: string; responsibility: string };
const t = (name: string, sub: string, relevance: string, controls: string, responsibility: string): Topic => ({ name, sub, relevance, controls, responsibility });
export const TOPICS: Topic[] = [
  t("PCI DSS", "Payment card data protection", "Payment processing should isolate cardholder data and minimize exposure.", "Secure payment architecture, recording exclusions, scoped integrations", "Confirm merchant/service-provider obligations and validated payment design"),
  t("HIPAA", "Healthcare privacy and security", "PHI workflows require appropriate agreements and administrative, technical, and physical safeguards.", "Identity verification, access controls, auditability, data minimization", "Confirm BAAs and eligible services separately for each provider"),
  t("TCPA", "Outbound calling and messaging", "Consent, revocation, calling restrictions, and DNC rules depend on the campaign and applicable law.", "Consent records, suppression, timing and dialing policy", "Maintain consent evidence, legal review, and operational controls"),
  t("GDPR", "European data protection", "Processing personal data requires a lawful basis and appropriate data protection controls.", "Data minimization, access, deletion and processing agreements", "Map data flows, roles, transfers, retention and rights handling"),
  t("CCPA / CPRA", "California privacy", "Applicable businesses must assess consumer rights, notices and processing obligations.", "Access, deletion, retention and disclosure workflows", "Assess applicability, exceptions, and vendor agreements"),
  t("SOC 2", "Independent assurance", "A SOC 2 report concerns assessed systems and defined trust services criteria, not blanket legal compliance.", "Audit reports, scoped control evidence and risk reviews", "Request current reports and review scope and exceptions"),
  t("Call recording", "Recording consent and storage", "Recording rules vary by jurisdiction and use case.", "Consent announcements, recording access, retention", "Validate recording rules and customer configuration"),
  t("Data residency", "Regional data handling", "Service regions and cross-border processing require product-specific assessment.", "Regional deployment, data flow mapping, transfer controls", "Verify storage and processing locations"),
  t("Encryption", "Data protection controls", "Encryption must be assessed for each service and data path.", "Encryption in transit/at rest, key management", "Review implementation and access model"),
  t("AI governance", "AI privacy and oversight", "AI services have distinct processing boundaries and controls.", "Disclosure, minimization, escalation and monitoring", "Validate each AI product and contractual scope"),
  t("Outbound dialer", "Campaign compliance operations", "Outbound programs require governance beyond dialer configuration.", "Suppression lists, calling windows, audit trails", "Manage consent, policies, training and review"),
  t("Audit logging", "Evidence and traceability", "Operational logs can support investigations and control assessments.", "Access logs, change tracking, monitoring", "Define retention, access and evidence processes"),
];

export const JOURNEY = [
  { name: "Customer", d: "Consent, privacy notices and appropriate disclosure at the start of an interaction." },
  { name: "IVR / routing", d: "Caller verification, least-privilege routing, sensitive data avoidance and secure handoff." },
  { name: "AI service", d: "AI-specific eligibility, disclosure, transcript boundaries, escalation and data controls." },
  { name: "Agent workspace", d: "Role-based permissions, recording access, audit trails and restricted data visibility." },
  { name: "Storage / reporting", d: "Encryption, retention, deletion, monitoring and jurisdiction-specific data flows." },
];

export type DemoKey = "pci" | "hipaa" | "tcpa";
export const DEMOS: Record<DemoKey, { tab: string; title: string; intro: string; checks: [string, string][]; success: string; failure: string }> = {
  pci: { tab: "PCI DSS · Payments", title: "Secure payment handoff", intro: "A caller wants to pay an invoice. Simulate a design review before transferring the customer into an approved payment path.", checks: [["isolated", "Payment data is isolated from agent-visible fields"], ["recording", "Recording and transcript exposure have been assessed"], ["provider", "Approved payment provider and PCI scope confirmed"]], success: "Illustrative path: route to a separately validated payment experience, then return a non-sensitive outcome to the agent.", failure: "Design review needed: do not collect card details in ordinary agent notes, transcripts, or unvalidated recording paths." },
  hipaa: { tab: "HIPAA · Healthcare", title: "Healthcare appointment inquiry", intro: "A patient calls to discuss a medical appointment. Assess safeguards before sharing protected information.", checks: [["baa", "Applicable BAAs and eligible services confirmed"], ["verify", "Caller identity verified appropriately"], ["access", "Role-based PHI access and retention reviewed"]], success: "Illustrative path: authenticate, limit PHI exposure, route to authorized personnel, and apply approved retention rules.", failure: "Safeguard review needed: avoid exposing PHI until agreements, access rules, and service eligibility are validated." },
  tcpa: { tab: "TCPA · Outbound", title: "Outbound campaign readiness", intro: "A campaign is preparing to call a prospect. Test a simplified compliance gate.", checks: [["consent", "Required consent and supporting evidence checked"], ["dnc", "DNC and opt-out suppression checked"], ["hours", "Recipient time zone and applicable calling window checked"]], success: "Illustrative path: eligible for additional campaign policy and legal review. This is not permission to place a real call.", failure: "Simulated block: resolve consent, suppression, or calling-time checks before proceeding." },
};

export const MATRIX = [
  ["PCI payment handling", "Validate product scope and integrations", "Validate eligible services and architecture", "Design secure payment path; assess PCI scope"],
  ["HIPAA / PHI", "Confirm BAA and covered services", "Confirm AWS BAA and eligible services", "Configure safeguards and PHI workflows"],
  ["TCPA outreach", "Verify exposed campaign controls", "Verify Connect campaign capabilities", "Consent, DNC, timing, legal interpretation"],
  ["Data retention", "Verify Zendesk retention settings", "Verify Connect storage configuration", "Set policy, access, deletion processes"],
  ["AI data handling", "Verify each AI product separately", "Verify each AWS AI service separately", "Disclosure, data minimization, oversight"],
];

export const SOURCES = [
  ["https://www.zendesk.com/trust-center/", "Zendesk Trust Center"],
  ["https://support.zendesk.com/", "Zendesk Help Center"],
  ["https://aws.amazon.com/compliance/", "AWS Compliance"],
  ["https://docs.aws.amazon.com/connect/", "Amazon Connect docs"],
  ["https://www.pcisecuritystandards.org/", "PCI Security Standards Council"],
  ["https://www.hhs.gov/hipaa/", "HHS HIPAA"],
  ["https://www.fcc.gov/", "FCC"],
  ["https://commission.europa.eu/law/law-topic/data-protection_en", "EU data protection"],
];

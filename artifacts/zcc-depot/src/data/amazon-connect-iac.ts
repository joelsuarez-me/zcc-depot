export const IAC_PATH = "/architecture/amazon-connect-iac";

export const IAC_NODES = [
  { key: "source", title: "GitHub source", tag: "Repository", detail: "Terraform modules, environment variables files and exported flow JSON live in version control. Branch protection and CODEOWNERS make every Connect change a reviewable pull request.", owner: "Customer engineering" },
  { key: "plan", title: "PR checks and plan", tag: "Validate", detail: "On pull request, the workflow runs terraform fmt, validate, linting and policy checks, then posts a speculative plan. Reviewers read the plan, not just the diff.", owner: "CI pipeline" },
  { key: "gate", title: "Approval gate", tag: "Protect", detail: "A GitHub environment with required reviewers holds production jobs until an approver confirms the reviewed plan. Non-production environments can use lighter rules.", owner: "Change approvers" },
  { key: "oidc", title: "GitHub Actions OIDC", tag: "Federate", detail: "The job requests a short-lived OIDC token. No long-lived AWS access keys are stored in repository secrets.", owner: "GitHub + AWS IAM" },
  { key: "role", title: "Scoped AWS role", tag: "Least privilege", detail: "The IAM trust policy restricts the token audience and subject to the specific repository and GitHub environment. Permissions are limited to the Connect and state resources the pipeline manages.", owner: "Cloud security" },
  { key: "connect", title: "Amazon Connect environment", tag: "Apply", detail: "Terraform applies the reviewed plan to the target account and instance. Only resources supported by the provider are changed; everything else stays under console or API control.", owner: "Target AWS account" },
] as const;

export const IAC_STAGES = [
  { id: "author", title: "Author", summary: "Change as code", detail: "Engineers edit Terraform modules and flow JSON (Flow language) on a branch. Retrieve compatible Content using DescribeContactFlow and validate it against the provider; console import/export files are not necessarily compatible.", checks: ["Branch per change", "Validated Flow language JSON committed", "Module versions pinned"] },
  { id: "validate", title: "Validate", summary: "Checks and plan", detail: "Automated checks run fmt, validate and policy rules, then produce a plan against remote state. The plan is the artifact reviewers approve.", checks: ["terraform fmt / validate", "Policy and secret scanning", "Plan posted to the PR"] },
  { id: "approve", title: "Approve", summary: "Human gate", detail: "Protected GitHub environments require named reviewers for production. Approvers confirm scope, timing and rollback before the job proceeds.", checks: ["Required reviewers", "Branch restrictions", "Change window agreed"] },
  { id: "apply", title: "Apply", summary: "Federated deploy", detail: "The workflow assumes a scoped role via OIDC and applies the saved plan. State is stored remotely with encryption and locking (for S3, native use_lockfile) to prevent concurrent writes.", checks: ["OIDC role assumption", "Saved plan applied", "State locked during apply"] },
  { id: "verify", title: "Verify", summary: "Prove and watch", detail: "Smoke-test routing paths, confirm flow publication and schedule drift detection. Console edits outside the pipeline appear as drift for triage.", checks: ["Test call through key flows", "Scheduled plan for drift", "Audit trail retained"] },
] as const;

export const HCL_EXAMPLES = {
  instance: {
    label: "aws_connect_instance",
    file: "connect/instance.tf",
    code: `# Illustrative example only. Validate arguments against the
# current Terraform AWS provider documentation before use.
resource "aws_connect_instance" "contact_center" {
  identity_management_type = "CONNECT_MANAGED"
  instance_alias           = "northwind-cc-\${var.environment}"
  inbound_calls_enabled    = true
  outbound_calls_enabled   = true
  contact_flow_logs_enabled = true

  tags = {
    environment = var.environment
    managed_by  = "terraform"
  }
}

# For an existing instance, prefer an import block over recreation:
# import {
#   to = aws_connect_instance.contact_center
#   id = var.existing_instance_id
# }`,
  },
  flow: {
    label: "aws_connect_contact_flow",
    file: "connect/flows.tf",
    code: `# Illustrative example only. Flow content is authored as
# JSON (Flow language), exported and committed alongside the module.
resource "aws_connect_contact_flow" "main_inbound" {
  instance_id  = aws_connect_instance.contact_center.id
  name         = "Main inbound"
  description  = "Greeting, hours check and queue transfer"
  type         = "CONTACT_FLOW"
  content      = file("\${path.module}/flows/main-inbound.json")

  tags = {
    environment = var.environment
  }
}`,
  },
} as const;
export type HclKey = keyof typeof HCL_EXAMPLES;

export const IAC_GUIDANCE = [
  ["Adopt existing instances", "Import supported resources into state rather than recreating them. Match configuration to the existing instance, review replacement/destruction in the first plan and protect production resources. Import behaviour and lifecycle coverage vary by resource."],
  ["Separate environments", "Use distinct AWS accounts or at least distinct instances and state per environment. Promote the same module versions from dev to production."],
  ["Remote, encrypted, locked state", "Store state in a remote backend with encryption at rest and locking. For the S3 backend, current Terraform supports native S3 locking (use_lockfile); DynamoDB-based locking is deprecated, so avoid it as a default. State can contain sensitive attributes; restrict who can read it."],
  ["Least-privilege IAM", "Scope the deploy role to the Connect resources and state backend it manages. Separate plan (read) and apply (write) roles where practical."],
  ["OIDC, not long-lived keys", "Federate GitHub Actions to AWS with OIDC. Scope the IAM trust policy audience to sts.amazonaws.com and the subject to the specific repository and GitHub environment."],
  ["Protected production approvals", "Require reviewers on the production GitHub environment and restrict which branches can deploy to it."],
  ["Reviewed plans", "Use short-lived, read-scoped OIDC access for planning too. Approval happens before apply, and the job applies the same saved plan artifact that was reviewed. Protect plan artifacts: they can contain secrets. A fresh, unreviewed apply defeats the approval gate."],
  ["Drift monitoring", "Run scheduled plans to surface console changes. Decide per resource whether to codify, revert or exclude the drift."],
  ["Coverage gaps", "Not every instance setting or Connect feature has a Terraform resource. CloudFormation supports a documented subset. Keep a register of what stays manual or API-driven."],
] as const;

export const IAC_SOURCES = [
  ["AWS: Amazon Connect resources in AWS CloudFormation", "https://docs.aws.amazon.com/connect/latest/devguide/resource-integrations.html"],
  ["AWS: Flows API and Flow language", "https://docs.aws.amazon.com/connect/latest/devguide/flows-api.html"],
  ["Terraform: aws_connect_instance", "https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/connect_instance"],
  ["Terraform: aws_connect_contact_flow", "https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/connect_contact_flow"],
  ["GitHub: Configuring OpenID Connect in AWS", "https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-aws"],
  ["GitHub: Managing environments for deployment", "https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments"],
  ["HashiCorp: Terraform remote state", "https://developer.hashicorp.com/terraform/language/state/remote"],
] as const;

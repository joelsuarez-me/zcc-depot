export const ANALYTICS_PATH = "/features/data-analytics-integration";
export const ANALYTICS_STAGES = [
  { title: "Source", summary: "Amazon Connect contact records, agent events or historical metrics.", detail: "Identify the exact source dataset, supported export/API path, schema, retention and permissions." },
  { title: "Ingest", summary: "Streaming or scheduled extraction.", detail: "Select an authorized delivery mechanism. Not all datasets support the same freshness or streaming method." },
  { title: "Govern", summary: "Validate, secure, normalize and enrich.", detail: "Apply least-privilege access, encryption, PII handling, deduplication, schema checks and metric definitions." },
  { title: "Store", summary: "Curated lake or enterprise warehouse.", detail: "Store raw and modeled data with retention and cost controls; reconcile against source reports." },
  { title: "Model", summary: "Business-ready semantic layer.", detail: "Define service level, AHT and other KPIs precisely. Handle time zones and historical revisions." },
  { title: "Visualize", summary: "Power BI, Tableau or QuickSight.", detail: "Connect supported BI sources to curated data; govern refresh, credentials and user access." },
];
export const BI_DESTINATIONS = {
  "Power BI": "Model curated contact center datasets in Microsoft Power BI. Choose supported warehouse or lake connectivity and configure refresh and permissions.",
  "Tableau": "Analyze curated datasets in Tableau through supported connectors, extracts or live query paths.",
  "Amazon QuickSight": "Build AWS-oriented analytics on supported curated datasets with appropriate identity and access controls.",
};
export type BiDestination = keyof typeof BI_DESTINATIONS;
export const SOURCE_DATASETS = ["Contact records", "Agent event stream", "Historical queue metrics"] as const;
export const DELIVERY_PATTERNS = ["Streaming / near real-time", "Scheduled batch / API"] as const;
export const CURATED_DESTINATIONS = ["Amazon S3 data lake", "Amazon Redshift", "Snowflake", "Databricks"] as const;
export const PIPELINE_EVENTS = [
  "Source schema and permissions checked",
  "Ingestion job started",
  "Sample event received",
  "PII policy and data quality checks applied",
  "Curated records written to destination",
  "Semantic metrics refreshed",
  "BI dataset updated — simulation complete",
];
export const DATA_DOMAINS = [
  ["Contact records", "Contact-level attributes, timestamps and lifecycle information. Use the documented Amazon Connect contact record schema and authorized delivery mechanisms."],
  ["Agent and queue data", "Historical metrics APIs and supported agent event streams. Avoid equating raw events with finalized business KPIs."],
  ["Recordings and analytics", "Separate governed audio storage from derived analytics and transcripts; apply retention, access controls and consent requirements."],
] as const;
export const GOVERNANCE_CHECKS = [
  ["Security", "Least-privilege IAM, encryption, network boundaries and BI access policies."],
  ["Data quality", "Schema evolution, deduplication, late-arriving records, metric definitions and reconciliation."],
  ["Operations", "Pipeline monitoring, retries, cost controls, retention and region-specific constraints."],
] as const;
export const ANALYTICS_SOURCES = [
  ["AWS · Amazon Connect data streaming", "https://docs.aws.amazon.com/connect/latest/adminguide/data-streaming.html"],
  ["AWS · Contact record data model", "https://docs.aws.amazon.com/connect/latest/adminguide/ctr-data-model.html"],
  ["AWS · Agent event streams", "https://docs.aws.amazon.com/connect/latest/adminguide/agent-event-streams.html"],
  ["AWS · Amazon Connect API reference", "https://docs.aws.amazon.com/connect/latest/APIReference/Welcome.html"],
  ["Zendesk · Contact Center product overview", "https://www.zendesk.com/service/contact-center/"],
  ["Microsoft · Power BI data sources", "https://learn.microsoft.com/en-us/power-bi/connect-data/desktop-data-sources"],
  ["Tableau · Data connections", "https://help.tableau.com/current/pro/desktop/en-us/exampleconnections_overview.htm"],
] as const;

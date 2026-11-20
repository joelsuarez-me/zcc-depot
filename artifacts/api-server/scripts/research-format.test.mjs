import assert from "node:assert/strict";
import { test } from "node:test";
import { REPORT_HEADINGS, buildResearchPrompt, canonicalizeReportHeadings, validateReportOutline } from "../src/lib/demo-research/report-format.ts";

const cases = [1, 2, 3].map(n => `### ${n}. Relevant scenario ${n}\n` + ["Customer fit", "Demo Moments", "Zendesk setup", "Amazon Connect setup", "Agentic CX designer", "Prerequisites and fallback", "Success check"].map(field => `**${field}:** Guidance to validate.`).join("\n")).join("\n\n");
const draft = REPORT_HEADINGS.map(title => `## ${title}\n${title === "TOP 3 Use Cases" ? cases : "Evidence or an explicit unknown."}`).join("\n\n");
test("research uses six agenda headings and exactly three ranked use cases", () => {
  assert.deepEqual(REPORT_HEADINGS, ["Company and objective", "Current platforms", "Today’s conversation", "Questions to validate", "Desired outcomes", "TOP 3 Use Cases"]);
  assert.doesNotThrow(() => validateReportOutline(draft));
  assert.doesNotThrow(() => validateReportOutline(draft.replace("Today’s", "Today's")));
});
test("new generation rejects missing use cases and missing implementation guidance", () => {
  assert.throws(() => validateReportOutline(draft.replace("### 3.", "### 4.")), /exactly three/);
  assert.throws(() => validateReportOutline(draft.replace("**Zendesk setup:**", "**Other:**")), /Zendesk setup/);
  const legacy = draft.slice(0, draft.indexOf("## TOP 3 Use Cases"));
  assert.throws(() => validateReportOutline(legacy), /agenda sections/);
  assert.doesNotThrow(() => validateReportOutline(legacy, true));
});
test("missing, empty, duplicate, extra and reordered sections cannot become complete reports", () => {
  for (const invalid of [
    draft.replace("## Current platforms", "## Installed stack"),
    draft + "\n\n## Sources\nInvented source",
    draft + "\n\n## Company and objective\nDuplicate",
    REPORT_HEADINGS.slice().reverse().map(title => `## ${title}\nText`).join("\n"),
    draft.replace("## Current platforms\nEvidence or an explicit unknown.", "## Current platforms\n"),
  ]) assert.throws(() => validateReportOutline(invalid), /agenda section/);
});
test("canonical formatting preserves inline citations and the authoritative Sources section", () => {
  const normalized = canonicalizeReportHeadings(draft.replace("Today’s", "Today's") + "\n[1](https://example.com/)\n\n## Sources\n1. Publisher");
  assert.match(normalized, /## Today’s conversation/);
  assert.match(normalized, /\[1\]\(https:\/\/example\.com\/\)/);
  assert.match(normalized, /## Sources/);
});
test("equivalent bold labels, wrapped guidance and numbered headings normalize without inventing content", () => {
  const equivalent = draft
    .replaceAll("**Zendesk setup:** Guidance to validate.", "**zendesk setup**:\n**1. Prepare the test agent**\nGuidance to validate.")
    .replaceAll("**Amazon Connect setup:** Guidance to validate.", "**Amazon Connect setup:**\n\n- Guidance to validate.")
    .replaceAll("### 2.", "### 2)");
  const normalized = canonicalizeReportHeadings(equivalent);
  assert.doesNotThrow(() => validateReportOutline(normalized));
  assert.match(normalized, /\*\*Zendesk setup:\*\*/);
  assert.match(normalized, /### 2\./);
  assert.match(normalized, /1\. Prepare the test agent/);
  assert.throws(() => validateReportOutline(canonicalizeReportHeadings(draft.replace("**Zendesk setup:** Guidance to validate.", "**Zendesk setup:**\n"))), /Zendesk setup/);
  assert.throws(() => validateReportOutline(canonicalizeReportHeadings(draft.replace("### 3.", "### 4."))), /exactly three/);
  assert.throws(() => validateReportOutline(canonicalizeReportHeadings(draft.replace("**Zendesk setup:**", "**Other:**"))), /Zendesk setup/);
});
test("prompt requires current evidence, unknowns, safe product boundaries and no fabricated sources", () => {
  const prompt = buildResearchPrompt({ companyName: "Example", audience: "Architects" }, "2026-11-12");
  for (const title of REPORT_HEADINGS) assert.ok(prompt.includes(`## ${title}`));
  assert.match(prompt, /Google Search NOW/);
  assert.match(prompt, /Unknown \/ to validate/);
  assert.match(prompt, /separately configured Zendesk QA/);
  assert.match(prompt, /does not imply one routing engine/);
  assert.match(prompt, /Do not include.*source URLs/);
  for (const phrase of ["Agentic CX block", "01 Arrival", "09 Agent experience", "prepared-data fallback", "Do not invent estimated setup times"]) assert.ok(prompt.includes(phrase), phrase);
});

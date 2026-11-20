import { executiveReport } from "./executive-research.mjs";

// Entirely fictional, deterministic content. Reserved example.com URLs never
// need to be fetched; every detail is unique so missing middle text is detectable.
export const useCaseSources = Array.from({ length: 3 }, (_, i) => ({
  id: i + 1,
  title: `Synthetic evidence ${i + 1}: customer journey and demonstration prerequisites`,
  publisher: "example.com",
  url: `https://example.com/research/scenario-${i + 1}/${"unbroken-attribution".repeat(24 + i * 7)}?evidence=${i + 1}&version=synthetic#source-${i + 1}-end`,
  accessedAt: "2026-11-20",
}));

export function makeUseCaseReport(detailCount = 12) {
  const useCases = useCaseSources.map((source, index) => {
    const n = index + 1;
    const details = Array.from({ length: detailCount }, (_, j) =>
      `UC${n}-DETAIL-${String(j + 1).padStart(3, "0")}: Validate the fictional customer journey, preserve the agent context, and distinguish prepared demonstration data from verified customer requirements.`);
    return `### Use case ${n}: ${["Context-aware service handoff", "Proactive appointment recovery", "Supervisor-assisted resolution"][index]}
UC${n}-START: **Customer relevance.** This is a synthetic fit hypothesis, not a confirmed requirement. Confirm the proposed journey with the customer. [${n}]

**Evidence and rationale.** ${details.join(" ")} UC${n}-RATIONALE-END. [${n}](${source.url})

**Demo Moments alignment.** Show the customer entry point, agent workspace, context handoff, and an explicit resolution checkpoint. UC${n}-MOMENTS-END.

#### Practical setup and prerequisites
1. UC${n}-SETUP-1: Prepare a fictional customer record and a Zendesk Contact Center agent workspace. Confirm the configured capabilities and access permissions before presenting. [${n}]
2. UC${n}-SETUP-2: Prepare an Amazon Connect contact flow or agentic CX designer journey with a clearly labeled simulated response; do not imply an unconfigured production integration.
   - UC${n}-NESTED: Keep ownership, consent, and authentication checks visible; use only prepared records and never submit a real customer transaction.
3. UC${n}-SETUP-3: Confirm routing, fallback behavior, and reset instructions. Reference this intentionally lengthy setup URL: ${source.url}

> UC${n}-FALLBACK: If connectivity or prerequisites are unavailable, use the prepared-data walkthrough and label every simulated transaction. This does not prove customer readiness.

**Discovery question.** Which current-state handoff should the customer validate before accepting this fit hypothesis? UC${n}-QUESTION-END.

**Expected outcome.** Agree on an observable demonstration checkpoint, an owner, and the evidence still required. UC${n}-END.`;
  });
  return {
    ...executiveReport,
    companyName: "Synthetic Use Case Company",
    companyWebsite: `https://example.com/${"company-context-".repeat(45)}website-end`,
    researchedAt: "2026-11-20T12:00:00Z",
    markdown: executiveReport.markdown.replace(
      /## Sources[\s\S]*$/,
      `## TOP 3 Use Cases\n${useCases.join("\n\n")}\n\n## Sources\nStructured synthetic references follow.`,
    ),
    sources: useCaseSources,
  };
}

// A realistic long report and a pathological paragraph spanning multiple pages.
export const useCaseReport = makeUseCaseReport();
export const overflowingUseCaseReport = makeUseCaseReport(65);

export type ResearchFailureCode = "response_limit" | "response_incomplete" | "report_format" | "sources_missing" | "timeout" | "provider_busy" | "unavailable";

const MESSAGES: Record<ResearchFailureCode, string> = {
  response_limit: "The AI reached its response limit before finishing all report sections. Please try again.",
  response_incomplete: "The AI stopped before completing the report. Please try again.",
  report_format: "The generated report was missing required sections or use-case guidance. Please try again.",
  sources_missing: "The search did not return enough attributable evidence to complete a cited report. Please try again.",
  timeout: "Research timed out or was canceled before it finished. Please try again.",
  provider_busy: "The research provider is busy or rate-limited. Wait a moment before trying again.",
  unavailable: "Research could not finish this time. Please try again.",
};

export class ResearchFailure extends Error {
  constructor(public readonly code: ResearchFailureCode) {
    super(MESSAGES[code]);
    this.name = "ResearchFailure";
  }
}

/** Do not expose/log raw provider errors: they can contain prompts or customer input. */
export function describeResearchFailure(error: unknown, aborted: boolean) {
  const status = error && typeof error === "object" && "status" in error ? error.status : undefined;
  const code: ResearchFailureCode = aborted ? "timeout" : error instanceof ResearchFailure ? error.code
    : status === 429 || status === 503 ? "provider_busy" : "unavailable";
  return { code, message: MESSAGES[code] };
}

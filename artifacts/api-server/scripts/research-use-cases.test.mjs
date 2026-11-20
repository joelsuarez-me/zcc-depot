import assert from "node:assert/strict";
import { test } from "node:test";
import { build } from "esbuild";
// Bundle the existing extensionless server imports, matching the API build.
const compiled = await build({ entryPoints: [new URL("../src/lib/research-to-agenda.ts", import.meta.url).pathname], bundle: true, platform: "node", format: "esm", write: false });
const { researchToAgenda } = await import(`data:text/javascript;base64,${Buffer.from(compiled.outputFiles[0].text).toString("base64")}`);

const headings = ["Company and objective", "Current platforms", "Today’s conversation", "Questions to validate", "Desired outcomes"];
const legacy = headings.map((heading, i) => `## ${heading}\nSection ${i} [1](https://example.com)`).join("\n\n");
const report = markdown => ({ companyName: "Example", markdown, sources: [] });
test("conversion preserves new use cases in the editable conversation without changing the original report", () => {
  const markdown = `${legacy}\n\n## TOP 3 Use Cases\n### 1. Order enquiry\nPrepared example [1](https://example.com)\n### 2. Booking\nTest handoff\n### 3. Support\nValidate\n\n## Sources\n1. Source`;
  const original = report(markdown);
  const agenda = researchToAgenda(original);
  assert.match(agenda.conversation, /TOP 3 Use Cases/);
  assert.match(agenda.conversation, /Order enquiry/);
  assert.match(agenda.conversation, /\[1\]/);
  assert.match(agenda.outcomes, /Section 4/);
  assert.equal(original.markdown, markdown);
});
test("previously saved five-section reports still convert unchanged", () => {
  const agenda = researchToAgenda(report(legacy));
  assert.equal(agenda.conversation, "Section 2 [1]");
  assert.doesNotMatch(agenda.conversation, /TOP 3/);
});

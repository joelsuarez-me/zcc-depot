import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { build } from "esbuild";

const root = "artifacts/zcc-depot";
const compiled = await build({
  entryPoints: [`${root}/src/components/demo-journey/model.ts`],
  bundle: true, write: false, platform: "node", format: "esm",
});
const model = await import(`data:text/javascript;base64,${Buffer.from(compiled.outputFiles[0].text).toString("base64")}`);
const { DEFAULT_SCENARIO, serialize, parseJourney, buildNodes, lineFor, PERSONAS, ROLES, MAX_FILE_BYTES } = model;
let checks = 0;
const check = (value, message) => { assert.ok(value, message); checks++; };
const parse = data => {
  const raw = typeof data === "string" ? data : JSON.stringify(data);
  return parseJourney(raw, Buffer.byteLength(raw));
};
const scenario = structuredClone(DEFAULT_SCENARIO);
scenario.customer = "Journey test";
scenario.lines[0] = "My edited dialogue <script>not executed</script>";
scenario.voices.customer = "Calm";
const saved = serialize(scenario);
const imported = parse(saved);
check(imported.ok, "exported journey imports");
assert.deepEqual(imported.scenario, scenario);
check(serialize(imported.scenario) === saved, "stable, lossless JSON round trip");
const originalShape = JSON.parse(saved);
originalShape.scenario.voices = { customer: "Customer · Expressive", ai: "AI · Professional", human: "Agent · Empathetic" };
originalShape.scenario.lines[5] = null;
check(parse(originalShape).ok, "original HTML export persona and null-line format supported");
for (const branch of ["human", "ai", "callback"]) {
  const nodes = buildNodes(branch);
  check(nodes.length === 7, `${branch} has seven events`);
  check(new Set(nodes.map(n => n.title)).size === 7, `${branch} events remain distinct`);
  check(lineFor({ ...scenario, branch }, 5).length > 0, `${branch} has outcome dialogue`);
}
check(new Set(["human", "ai", "callback"].map(b => buildNodes(b)[5].title)).size === 3, "three distinct outcomes");
check(lineFor(scenario, 0) === scenario.lines[0], "edited dialogue takes priority");
for (const persona of PERSONAS) for (const role of ROLES) {
  const s = structuredClone(scenario); s.voices[role] = persona;
  const result = parse(serialize(s));
  check(result.ok && result.scenario.voices[role] === persona, `${role} ${persona} preserved`);
}
for (const [key, value] of [
  ["customer", 123], ["industry", "invalid"], ["branch", "invalid"],
  ["tier", false], ["sentiment", {}], ["lines", []],
  ["voices", { customer: "Unrecognized voice" }], ["index", 9],
  ["selected", -1], ["architecture", "yes"], ["prompt", "a".repeat(2001)],
  ["lines", { 0: 42 }], ["lines", { 0: "a".repeat(1201) }],
]) {
  const file = JSON.parse(saved); file.scenario[key] = value;
  check(!parse(file).ok, `reject invalid ${key}`);
}
for (const bad of ["{", "[]", "null", "{}", { ...JSON.parse(saved), version: 2 }]) {
  check(!parse(bad).ok, "malformed or unsupported file rejected");
}
check(!parseJourney(saved, MAX_FILE_BYTES + 1).ok, "oversize rejected before parsing");
const extra = JSON.parse(saved);
extra.scenario.untrusted = "ignored";
extra.scenario.lines[99] = "unknown event";
const filtered = parse(extra);
check(filtered.ok && !("untrusted" in filtered.scenario) && !(99 in filtered.scenario.lines), "unknown keys excluded");
check(serialize(scenario) === saved, "failed imports never mutate existing scenario");

const [app, nav, labels, search, page] = await Promise.all(
  ["App.tsx", "data/navigation.ts", "data/depot-rooms.ts", "data/search.ts", "pages/demo-journey.tsx"]
    .map(path => readFile(`${root}/src/${path}`, "utf8")),
);
check(app.includes('<Route path="/demos/journey" component={DemoJourney} />'), "normal SPA route registered");
check(nav.includes('{ label: "Demo Journey (coming soon)", href: "/demos/journey" }'), "shared navigation includes journey coming-soon label");
check(page.includes('data-testid="callout-coming-soon"') && page.includes(">Coming soon</h2>"), "page displays coming-soon callout");
check(labels.includes('"/demos/journey": { label: "Demo Journey", parent: "/demos" }'), "breadcrumb points to Demo");
check(search.includes('page("demo-journey"'), "shared search and derived site map discover page");
check(page.includes("<PageHero") && page.includes("<Section>"), "existing layout components reused");
check(!/<iframe|<aside|<header|dangerouslySetInnerHTML/.test(page), "no duplicate shell or raw HTML execution");
check(!/\bfetch\s*\(|\baxios\b|api\.elevenlabs|ELEVENLABS_API_KEY/.test(page), "no provider API or key added");
console.log(`Demo Journey: ${checks} checks passed.`);

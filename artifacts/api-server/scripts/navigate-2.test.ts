import assert from "node:assert/strict";
import { after, test } from "node:test";
import { once } from "node:events";
import { readFile, readdir } from "node:fs/promises";
import { resolve } from "node:path";
import express from "express";
import presenterRouter from "../src/routes/presenter";
import { GetPresenterContentResponse } from "@workspace/api-zod";
import { NAV, isNavItemActive } from "../../zcc-depot/src/data/navigation";
import { SITE_MAP, filterSiteMap } from "../../zcc-depot/src/data/site-map";
import {
  AGENTS, ARCHITECTURE, DEFAULT_LEAD, DEFAULT_POLICY, FOLLOW_UP_BRANCHES, SAMPLE_LEADS, SCENES,
  analyticsFor, answerBroadcast, assignLeads, createBroadcast, createRoundRobin, createWorkspace,
  distributeWeighted, followUpSteps, nextEligibleAgent, normalizedWeights, routeLead, setAgentAvailability,
  startBroadcast, workspaceReducer,
} from "../../zcc-depot/src/components/navigate-2/model";

test("seven scenes total 32 minutes and architecture has all eight components", () => {
  assert.equal(SCENES.length, 7);
  assert.equal(SCENES.reduce((sum, s) => sum + s.minutes, 0), 32);
  assert.equal(SCENES[0].title, "ZIP code routing");
  assert.equal(SCENES.find(scene => scene.id === "analytics")?.title, "analytics");
  assert(!SCENES.some(scene => (scene.id as string) === "business"));
  assert.equal(ARCHITECTURE.length, 8);
  assert.equal(new Set(ARCHITECTURE.map(c => c.id)).size, 8);
});
test("Navigate 2.0 belongs to Demo and is discoverable in the actual site map", () => {
  assert.deepEqual(NAV.filter(group => isNavItemActive(group, "/navigate-2")).map(group => group.label), ["Demo"]);
  const page = SITE_MAP.find(group => group.title === "Demo")?.pages.find(page => page.href === "/navigate-2");
  assert(page);
  assert.equal(page.access, "public");
  for (const scene of SCENES) assert(page.sections.some(section => section.href === `/navigate-2#${scene.target}`));
  assert(filterSiteMap("Navigate 2.0").some(group => group.pages.some(page => page.href === "/navigate-2")));
});
test("Round Robin is fair, sequential, deterministic and immutable", () => {
  const base = createRoundRobin();
  const result = assignLeads(base, 100);
  assert.deepEqual(Object.values(result.counts), [25, 25, 25, 25]);
  assert.equal(result.total, 100);
  assert.equal(result.history.length, 30);
  assert.equal(base.total, 0);
  assert.deepEqual(assignLeads(base, 4).history.map(h => h.agentId).reverse(), ["sarah", "marcus", "jennifer", "david"]);
  assert.deepEqual(result, assignLeads(base, 100));
});
test("Round Robin skips unavailable agents and handles no eligible agents", () => {
  let state = setAgentAvailability(createRoundRobin(), "sarah", false);
  assert.equal(nextEligibleAgent(state)?.id, "marcus");
  state = assignLeads(state, 10);
  assert.equal(state.counts.sarah, 0);
  assert.equal(state.total, 10);
  for (const agent of state.agents) state = setAgentAvailability(state, agent.id, false);
  assert.equal(nextEligibleAgent(state), null);
  const blocked = assignLeads(state, 10);
  assert.equal(blocked.total, 10);
  assert.match(blocked.error!, /No eligible agents/);
  state = setAgentAvailability(blocked, "sarah", true);
  assert.equal(assignLeads(state, 1).counts.sarah, 1);
});
test("Round Robin rejects invalid assignment counts", () => {
  for (const n of [0, -1, 1.5, NaN, 1001]) {
    const state = assignLeads(createRoundRobin(), n);
    assert.equal(state.total, 0);
    assert(state.error);
  }
});
for (const count of [100, 1000]) {
  test(`weighted routing is repeatable and conserves ${count} leads`, () => {
    const result = distributeWeighted([50, 30, 20], count);
    assert.equal(result.total, count);
    assert.equal(result.counts.reduce((a, b) => a + b, 0), count);
    assert.deepEqual(result, distributeWeighted([50, 30, 20], count));
    assert(result.counts.every(n => n > 0));
    assert.deepEqual(result.percentages, [50, 30, 20]);
  });
}
test("normalized weights handle zero, partial zero and invalid input safely", () => {
  assert.deepEqual(normalizedWeights([1, 1, 2]), [25, 25, 50]);
  assert.deepEqual(distributeWeighted([0, 100, 0], 1000).counts, [0, 1000, 0]);
  assert.equal(distributeWeighted([0, 0, 0], 100).total, 0);
  for (const weights of [[0, 0, 0], [-1, 20, 81], [NaN, 30, 20], [101, 1, 1], [1]]) {
    assert(distributeWeighted(weights, 100).error);
  }
});
test("default buyer triggers luxury, territory, priority and experience rules", () => {
  const result = routeLead(DEFAULT_LEAD);
  assert(result.valid);
  assert.equal(result.territory, "Charlotte");
  assert.equal(result.queue, "Luxury Buyers Queue");
  assert.equal(result.agent?.id, "sarah");
  assert.equal(result.steps.length, 6);
  assert(result.rules.some(rule => rule.includes("priority handling")));
  assert.equal(routeLead({ ...DEFAULT_LEAD, value: 750000 }).queue, "Buyer Inquiries Queue");
});
test("ZIP, language, experience, availability and unmapped territory change routing", () => {
  assert.equal(routeLead({ ...DEFAULT_LEAD, zip: "28105", language: "French" }).agent?.id, "david");
  assert.equal(routeLead({ ...DEFAULT_LEAD, zip: "28134", experience: 1 }).agent?.id, "rachel");
  assert.equal(routeLead({ ...DEFAULT_LEAD, language: "Mandarin" }).agent, null);
  assert.equal(routeLead({ ...DEFAULT_LEAD, experience: 30 }).agent, null);
  assert.equal(routeLead(DEFAULT_LEAD, AGENTS.map(a => ({ ...a, available: false }))).agent, null);
  assert.equal(routeLead({ ...DEFAULT_LEAD, zip: "99999" }).valid, false);
  for (const input of [{ zip: "abc" }, { value: -1 }, { value: NaN }, { experience: -1 }, { experience: 31 }]) {
    assert.equal(routeLead({ ...DEFAULT_LEAD, ...input }).valid, false);
  }
});
test("broadcast enforces one winner, cancellation and reset", () => {
  const base = createBroadcast();
  assert.deepEqual(answerBroadcast(base), base);
  const ringing = startBroadcast();
  assert.equal(ringing.phase, "ringing");
  const answered = answerBroadcast(ringing, "jennifer");
  assert.equal(answered.winnerId, "jennifer");
  assert.equal(answered.phase, "connected");
  assert(answered.events.some(e => e.includes("canceled")));
  assert.deepEqual(answerBroadcast(answered, "sarah"), answered);
  assert.deepEqual(answerBroadcast(ringing, "invalid-agent"), ringing);
  assert.equal(createBroadcast().winnerId, null);
});
test("every follow-up branch has an explicit and different outcome", () => {
  const outcomes = FOLLOW_UP_BRANCHES.map(branch => followUpSteps(branch.id));
  assert.equal(new Set(outcomes.map(o => o.outcome)).size, 4);
  assert(outcomes.every(o => !o.blocked));
  assert(outcomes.every(o => o.steps.at(-1)?.includes("CRM")));
  const noAnswer = followUpSteps("no-answer");
  assert(!noAnswer.steps.some(s => /^Qualification completed/.test(s)));
});
test("every outbound branch blocks on missing consent, suppression or contact window", () => {
  for (const branch of FOLLOW_UP_BRANCHES) {
    for (const policy of [{ consent: false }, { suppressed: true }, { inContactWindow: false }]) {
      const result = followUpSteps(branch.id, { ...DEFAULT_POLICY, ...policy });
      assert(result.blocked);
      assert(!result.steps.some(s => /Outbound contact initiated/.test(s)));
    }
  }
});
test("workspace supports hold/resume, consultation/transfer and local disposition", () => {
  let state = createWorkspace();
  assert(workspaceReducer(state, { type: "transfer" }).error);
  state = workspaceReducer(state, { type: "answer" }); assert.equal(state.status, "connected");
  state = workspaceReducer(state, { type: "hold" }); assert.equal(state.status, "held");
  state = workspaceReducer(state, { type: "resume" }); assert.equal(state.status, "connected");
  state = workspaceReducer(state, { type: "consult" }); assert.equal(state.status, "consulting");
  state = workspaceReducer(state, { type: "transfer" }); assert.equal(state.status, "ended");
  assert(workspaceReducer(state, { type: "save" }).error);
  state = workspaceReducer(state, { type: "notes", value: "Show on Saturday." });
  state = workspaceReducer(state, { type: "disposition", value: "Appointment scheduled" });
  state = workspaceReducer(state, { type: "save" }); assert(state.saved);
  state = workspaceReducer(state, { type: "notes", value: "Updated." }); assert(!state.saved);
  assert.deepEqual(workspaceReducer(state, { type: "reset" }), createWorkspace());
});
test("workspace does not save disposition before call completion", () => {
  let state = workspaceReducer(createWorkspace(), { type: "disposition", value: "Follow up" });
  state = workspaceReducer(state, { type: "save" });
  assert.equal(state.saved, false);
  assert(state.error);
  for (const type of ["answer", "hold", "consult"] as const) {
    let active = workspaceReducer(createWorkspace(), { type: "answer" });
    if (type !== "answer") active = workspaceReducer(active, { type });
    assert.equal(workspaceReducer(active, { type: "end" }).status, "ended");
  }
});
test("one consistent sample dataset feeds metrics, distributions and funnel", () => {
  const a = analyticsFor();
  assert.equal(SAMPLE_LEADS.length, 100);
  assert.equal(a.agentStats.reduce((sum, agent) => sum + agent.leads, 0), a.total);
  assert.equal(a.agentStats.reduce((sum, agent) => sum + agent.appointments, 0), a.appointments);
  assert.equal(a.outcomes.reduce((sum, item) => sum + item.value, 0), a.total);
  assert.equal(a.connected + a.missed, a.total);
  assert(a.funnel.every((item, i) => i === 0 || item.value <= a.funnel[i - 1].value));
  assert.equal(a.connectionRate, a.connected / a.total * 100);
  assert.deepEqual(a, analyticsFor(SAMPLE_LEADS));
  assert.equal(analyticsFor([]).medianSpeed, 0);
  assert.equal(analyticsFor([]).callbackCompletion, 0);
});

// Test actual protected presenter route using isolated authentication fixtures.
const app = express();
app.use((req, _res, next) => {
  req.isAuthenticated = (() => req.get("X-Test-Signed-In") === "yes") as typeof req.isAuthenticated;
  next();
});
app.use("/api", presenterRouter);
const server = app.listen(0, "127.0.0.1");
await once(server, "listening");
after(() => { server.closeAllConnections(); return new Promise<void>(resolve => server.close(() => resolve())); });
const address = server.address();
assert(address && typeof address !== "string");
const endpoint = `http://127.0.0.1:${address.port}/api/presenter/content`;
for (const fixture of [
  { label: "anonymous", headers: {}, status: 401 },
  { label: "spoofed anonymous presenter", headers: { "X-Depot-Mode": "presenter" }, status: 401 },
  { label: "signed-in Customer mode", headers: { "X-Test-Signed-In": "yes", "X-Depot-Mode": "customer" }, status: 403 },
  { label: "cross-site presenter", headers: { "X-Test-Signed-In": "yes", "X-Depot-Mode": "presenter", "Sec-Fetch-Site": "cross-site" }, status: 403 },
]) test(`presenter notes are not exposed to ${fixture.label}`, async () => {
  const response = await fetch(endpoint, { headers: fixture.headers as Record<string, string> });
  assert.equal(response.status, fixture.status);
  assert.match(response.headers.get("cache-control")!, /private, no-store/);
  assert(!JSON.stringify(await response.json()).includes("navigate-2-scene"));
});
test("signed-in presenter receives all eight validated scene briefings", async () => {
  const response = await fetch(endpoint, { headers: { "X-Test-Signed-In": "yes", "X-Depot-Mode": "presenter" } });
  assert.equal(response.status, 200);
  const data = GetPresenterContentResponse.parse(await response.json());
  assert.equal(data.rooms.filter(r => /^navigate-2-scene-[1-8]$/.test(r.id)).length, 8);
  for (let i = 2; i <= 8; i++) {
    const scene = data.rooms.find(r => r.id === `navigate-2-scene-${i}`)!;
    assert.equal(scene.speakerNotes.length, 2, "each active scene has a cue and transition");
    assert(scene.speakerNotes[0].trim().split(/\s+/).length <= 45, "spoken cue stays concise");
    assert(scene.speakerNotes[1].trim().split(/\s+/).length <= 30, "transition stays concise");
  }
  const briefing = data.rooms.find(r => r.id === "navigate-2")!;
  assert.equal(briefing.discoveryQuestions.length, 10);
  assert.equal(briefing.objections.length, 4);
  assert(briefing.progression.length >= 5);
  assert(data.rooms.some(r => r.id === "architecture-integrations"));
});
test("route, navigation, search and site-map integration do not embed private guidance", async () => {
  const root = resolve(process.cwd(), "../..");
  const read = (path: string) => readFile(resolve(root, path), "utf8");
  const [appSource, nav, search, map, page] = await Promise.all([
    "artifacts/zcc-depot/src/App.tsx", "artifacts/zcc-depot/src/data/navigation.ts",
    "artifacts/zcc-depot/src/data/search.ts", "artifacts/zcc-depot/src/data/site-map.ts", "artifacts/zcc-depot/src/pages/navigate-2.tsx",
  ].map(read));
  assert(appSource.includes('path="/navigate-2" component={Navigate2}'));
  assert(nav.includes('{ label: "Navigate 2.0", href: "/navigate-2", icon: "compass" }'));
  assert(search.includes('page("navigate-2"'));
  assert(map.includes('"/navigate-2":'));
  for (const scene of SCENES) assert(page.includes(`id="${scene.target}"`));
  assert(appSource.includes('path="/demos/journey"'));
  assert(appSource.includes('path="/resources/community-monitor"'));
  const paths = (await readdir(resolve(root, "artifacts/zcc-depot/src/components/navigate-2"))).filter(f => /\.(tsx?|css)$/.test(f));
  const publicSource = page + (await Promise.all(paths.map(f => read(`artifacts/zcc-depot/src/components/navigate-2/${f}`)))).join("\n");
  assert(!publicSource.includes("What is Zillow's current median speed-to-lead?"));
  assert(!publicSource.includes("The opportunity is to extend routing beyond simple rotation"));
  assert(!/\bfetch\(|StartOutboundVoiceContact|api\.elevenlabs\.io|process\.env/.test(publicSource));
});

import assert from "node:assert/strict";
import { build } from "esbuild";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const root = new URL("../", import.meta.url).pathname;
const temp = await mkdtemp(join(tmpdir(), "blueprint-check-"));
try {
  await build({
    stdin: { contents: `export * from "./src/lib/blueprint-editor"; export * from "./src/data/demo-blueprint";`, resolveDir: root },
    bundle: true, platform: "node", format: "esm", outfile: join(temp, "check.mjs"),
    tsconfig: join(root, "tsconfig.json"),
  });
  const lib = await import(pathToFileURL(join(temp, "check.mjs")));
  for (const length of [30, 45, 60]) {
    const settings = lib.blueprintDefaults(length);
    assert.equal(settings.edits.length, 7);
    assert.match(settings.painPoints, /Inconsistent speed-to-lead/);
    assert.match(settings.businessOutcomes, /qualified showing appointments/);
    assert.match(settings.useCases, /Spanish-language/);
    assert.deepEqual(lib.validateBlueprint(JSON.parse(JSON.stringify(settings))), settings);
    const stages = lib.buildBlueprintTimeline(length, settings.edits);
    assert.equal(stages.at(-1).endSeconds, length * 60);
  }
  const custom = lib.blueprintDefaults(45);
  assert.deepEqual(custom.edits.map(edit => edit.minutes), [4, 6, 10, 7, 6, 4, 8]);
  assert.deepEqual(custom.edits.map(edit => edit.title), [
    "Align on outcomes", "Customer entry & AI handoff", "Intelligent lead routing & agent context",
    "Voice Copilot & lead follow-up", "Supervisor analytics & operational control",
    "Architecture & technical confidence", "Business value & next steps",
  ]);
  for (const stage of lib.buildBlueprintTimeline(45)) {
    assert.ok(stage.value && stage.presenterCue && stage.proof && stage.transition && stage.links.length);
    assert.ok(stage.links.every(link => !link.href.includes("utm_source")));
  }
  custom.useCases = "";
  custom.edits[0] = { ...custom.edits[0], title: "Customer priorities", minutes: 9 };
  const timeline = lib.buildBlueprintTimeline(45, custom.edits);
  assert.equal(timeline[0].title, "Customer priorities");
  assert.equal(timeline[0].durationSeconds, 540);
  assert.equal(timeline[1].startSeconds, 540);
  for (const stage of timeline) {
    if (stage.timedBeats.length) assert.equal(stage.timedBeats.at(-1).endSeconds, stage.endSeconds);
  }
  const agenda = lib.blueprintToAgenda(custom);
  assert.equal(agenda.company, "");
  assert.equal(agenda.logoPath, null);
  assert.equal(agenda.conversation.split("\n").length, 7);
  assert.match(agenda.conversation, /1\. Customer priorities \(9 min\)/);
  assert.match(agenda.description, /50 minutes/);
  const legacy = { length: custom.length, edits: custom.edits };
  assert.equal(lib.validateBlueprint(legacy).painPoints, "");
  assert.equal(lib.validateBlueprint(legacy).businessOutcomes, "");
  assert.equal(lib.validateBlueprint(legacy).useCases, "");
  custom.painPoints = "Long queues\nDisconnected tools";
  custom.businessOutcomes = "Reduce wait times\nImprove agent productivity";
  custom.useCases = "Specialist routing\nQueue callbacks";
  const restored = lib.validateBlueprint(JSON.parse(JSON.stringify(custom)));
  assert.deepEqual(restored, custom, "Customer context survives browser save and reload");
  const contextualAgenda = lib.blueprintToAgenda(restored);
  assert.equal(contextualAgenda.problems, `Pain points to validate:\n${custom.painPoints}`);
  assert.equal(contextualAgenda.outcomes, custom.businessOutcomes);
  assert.equal(contextualAgenda.conversation, `${agenda.conversation}\n\nUse cases to demonstrate:\n${custom.useCases}`);
  custom.edits.forEach((edit, index) => { edit.presenterCue = `Custom speaker notes for stage ${index + 1}\nSecond line`; });
  const withCues = lib.validateBlueprint(JSON.parse(JSON.stringify(custom)));
  assert.deepEqual(withCues, custom, "All seven presenter cues survive saving and reloading");
  assert.deepEqual(lib.buildBlueprintTimeline(45, withCues.edits).map(stage => stage.presenterCue),
    custom.edits.map(edit => edit.presenterCue));
  assert.deepEqual(lib.blueprintToAgenda(withCues), contextualAgenda, "Presenter cues stay out of the customer agenda");
  const clearedCue = structuredClone(custom);
  clearedCue.edits[0].presenterCue = "";
  assert.equal(lib.buildBlueprintTimeline(45, lib.validateBlueprint(clearedCue).edits)[0].presenterCue, "");
  for (const value of [42, null, {}, "a".repeat(10001)]) {
    const bad = structuredClone(custom); bad.edits[0].presenterCue = value;
    assert.throws(() => lib.validateBlueprint(bad), /presenter cue/);
  }
  for (const key of ["painPoints", "businessOutcomes", "useCases"]) {
    for (const value of [42, {}, "a".repeat(10001)]) {
      assert.throws(() => lib.validateBlueprint({ ...custom, [key]: value }));
    }
  }
  for (const minutes of [0, -1, 1.5, 181, NaN, Infinity]) {
    const bad = structuredClone(custom); bad.edits[0].minutes = minutes;
    assert.throws(() => lib.validateBlueprint(bad));
  }
  const blank = structuredClone(custom); blank.edits[0].title = " ";
  assert.throws(() => lib.validateBlueprint(blank));
  const duplicate = structuredClone(custom); duplicate.edits[1].id = duplicate.edits[0].id;
  assert.throws(() => lib.validateBlueprint(duplicate));
  assert.throws(() => lib.validateBlueprint(null));
  const map = new Map();
  globalThis.sessionStorage = {
    getItem: key => map.get(key) ?? null,
    setItem: (key, value) => map.set(key, value),
  };
  const token = lib.storeBlueprintDraft(custom);
  assert.deepEqual(lib.readBlueprintDraft(token), contextualAgenda);
  assert.notEqual(lib.storeBlueprintDraft(custom), token);
  assert.throws(() => lib.readBlueprintDraft("not-a-token"));
  map.clear();
  assert.throws(() => lib.readBlueprintDraft(token), /unavailable/);
  console.log("Blueprint defaults, validation, custom timeline, conversion, and draft round-trip checks passed.");
} finally {
  await rm(temp, { recursive: true, force: true });
}

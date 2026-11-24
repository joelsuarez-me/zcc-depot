import assert from "node:assert/strict";
import { test } from "node:test";
import React from "react";
import { act, create } from "react-test-renderer";
import Page from "../src/pages/real-time-voice-translation";
import { TRANSLATION_LANGUAGES, TRANSLATION_LINES, TRANSLATION_LIMITS } from "../src/data/voice-translation";
import { DEMO_LANGUAGES, DEMO_DIALOGUE, translationTurn } from "../src/data/voice-translation-demo";
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
function text(node) {
  if (typeof node === "string" || typeof node === "number") return String(node);
  return (node?.children ?? []).map(text).join(" ").replace(/\s+/g, " ");
}
async function mount(hash = "") {
  let timer;
  const location = { hash };
  globalThis.window = { location,
    history: { replaceState(_a, _b, value) { location.hash = value; } },
    addEventListener() {}, removeEventListener() {},
    setTimeout(fn, delay) { timer = { fn, delay }; return 1; }, clearTimeout() { timer = null; },
  };
  globalThis.HTMLElement = class {};
  globalThis.document = { title: "ZCC Depot", body: { style: {} }, activeElement: null,
    addEventListener() {}, removeEventListener() {}, getElementById() {}, fullscreenElement: null };
  let tree;
  await act(async () => { tree = create(React.createElement(Page)); });
  return { tree, timer: () => timer };
}
const button = (tree, label) => tree.root.findAllByType("button").find(node => text(node).trim() === label);
test("ElevenLabs owns every step including the final spoken line and playback speed", async () => {
  globalThis.__voiceEnabled = true;
  const { tree, timer } = await mount("#demo");
  try {
    await act(async () => button(tree, "Play").props.onClick());
    assert.equal(timer(), undefined, "timers cannot outrun narration");
    await act(async () => tree.root.findByProps({ "aria-label": "Playback speed" }).props.onChange({target:{value:"1.5"}}));
    for (let index = 0; index < TRANSLATION_LINES.length; index++) {
      assert.equal(globalThis.__voiceOptions.playing, true);
      assert.equal(globalThis.__voiceOptions.speed, 1.5);
      const turn = translationTurn(index, TRANSLATION_LINES[index].who, "es", "en");
      assert.equal(globalThis.__voiceOptions.text, turn.original);
      await act(async () => globalThis.__voiceOptions.onEnded());
      assert.equal(globalThis.__voiceOptions.playing, true, "final original must not stop before its translation");
      assert.equal(globalThis.__voiceOptions.text, turn.translated);
      await act(async () => globalThis.__voiceOptions.onEnded());
    }
    assert.equal(globalThis.__voiceOptions.playing, false);
    assert.match(text(tree.root.findByProps({ className: "vt-status" })), /Completed/);
  } finally {
    await act(async () => tree.unmount());
    globalThis.__voiceEnabled = false;
  }
});
test("tabs, direct demo entry and language reference preserve a single application page", async () => {
  const { tree } = await mount("#demo");
  assert.equal(tree.root.findByProps({ id: "demo" }).props.hidden, false);
  assert.equal(tree.root.findAllByProps({ className: "vt-presenter" }).length, 0);
  await act(async () => button(tree, "Explore Feature").props.onClick());
  assert.equal(window.location.hash, "#explore");
  const select = tree.root.findByProps({ id: "vt-language" });
  await act(async () => select.props.onChange({ target: { value: "French" } }));
  assert.equal(tree.root.findByProps({ id: "vt-language" }).props.value, "French");
  assert.match(text(tree.toJSON()), /five prepared demo languages/);
  assert.equal(TRANSLATION_LANGUAGES.length, 15);
  await act(async () => tree.unmount());
});
test("all twenty language directions speak original then translation across every call turn", async () => {
  globalThis.__voiceEnabled = true;
  try {
    for (const customer of DEMO_LANGUAGES) for (const agent of DEMO_LANGUAGES) {
      if (customer.code === agent.code) continue;
      const { tree } = await mount("#demo");
      try {
        await act(async () => tree.root.findByProps({ "aria-label": "Customer language" }).props.onChange({ target: { value: customer.code } }));
        await act(async () => tree.root.findByProps({ "aria-label": "Agent language" }).props.onChange({ target: { value: agent.code } }));
        await act(async () => button(tree, "Play").props.onClick());
        for (let step = 0; step < TRANSLATION_LINES.length; step++) {
          const source = TRANSLATION_LINES[step].who === "Customer" ? customer.code : agent.code;
          const target = source === customer.code ? agent.code : customer.code;
          assert.equal(globalThis.__voiceOptions.text, DEMO_DIALOGUE[source][step]);
          assert.equal(globalThis.__voiceOptions.playing, true);
          await act(async () => globalThis.__voiceOptions.onEnded());
          assert.equal(globalThis.__voiceOptions.text, DEMO_DIALOGUE[target][step]);
          assert.equal(globalThis.__voiceOptions.playing, true);
          await act(async () => globalThis.__voiceOptions.onEnded());
        }
        assert.equal(globalThis.__voiceOptions.playing, false);
      } finally { await act(async () => tree.unmount()); }
    }
  } finally { globalThis.__voiceEnabled = false; }
});
test("changing language pauses and resets the call; identical choices swap; translation off speaks originals only", async () => {
  globalThis.__voiceEnabled = true;
  const { tree } = await mount("#demo");
  try {
    await act(async () => button(tree, "Play").props.onClick());
    await act(async () => globalThis.__voiceOptions.onEnded());
    await act(async () => tree.root.findByProps({ "aria-label": "Customer language" }).props.onChange({ target: { value: "en" } }));
    assert.equal(tree.root.findByProps({ "aria-label": "Agent language" }).props.value, "es");
    assert.equal(globalThis.__voiceOptions.playing, false);
    assert.equal(globalThis.__voiceOptions.text, DEMO_DIALOGUE.en[0]);
    await act(async () => button(tree, "Translation: ON").props.onClick());
    await act(async () => button(tree, "Play").props.onClick());
    await act(async () => globalThis.__voiceOptions.onEnded());
    assert.match(text(tree.root.findByProps({ className: "vt-status" })), /Step 2/);
    assert.equal(globalThis.__voiceOptions.text, DEMO_DIALOGUE.es[1]);
  } finally { await act(async () => tree.unmount()); globalThis.__voiceEnabled = false; }
});
test("step controls, translation off, restart and real speed values work", async () => {
  const { tree, timer } = await mount("#demo");
  await act(async () => button(tree, "Next").props.onClick());
  assert.match(text(tree.root.findByProps({ className: "vt-status" })), /Step 2/);
  await act(async () => button(tree, "Translation: ON").props.onClick());
  const dialogue = tree.root.findAllByProps({ className: "vt-dialogue" });
  for (const panel of dialogue) {
    assert.match(text(panel), /Hola, necesito ayuda/);
    assert.match(text(panel), /Of course. Can you provide/);
    assert.doesNotMatch(text(panel), /Hello, I need help/);
  }
  await act(async () => button(tree, "Restart").props.onClick());
  assert.match(text(tree.root.findByProps({ className: "vt-status" })), /Step 1/);
  assert.ok(button(tree, "Translation: ON"));
  await act(async () => tree.root.findByProps({ "aria-label": "Playback speed" }).props.onChange({ target: { value: "2" } }));
  await act(async () => button(tree, "Play").props.onClick());
  assert.equal(timer().delay, 1150);
  await act(async () => timer().fn());
  assert.match(text(tree.root.findByProps({ className: "vt-status" })), /Step 2/);
  await act(async () => button(tree, "Pause").props.onClick());
  assert.equal(timer(), null);
  await act(async () => tree.unmount());
});
test("playback stops at completion and stops when changing tabs", async () => {
  const { tree, timer } = await mount("#demo");
  await act(async () => button(tree, "Play").props.onClick());
  for (let i = 1; i < TRANSLATION_LINES.length; i++) await act(async () => timer().fn());
  assert.equal(timer(), null);
  assert.match(text(tree.root.findByProps({ className: "vt-status" })), /Completed/);
  await act(async () => button(tree, "Play").props.onClick());
  assert.ok(timer());
  await act(async () => button(tree, "Requirements").props.onClick());
  assert.equal(timer(), null);
  assert.equal(tree.root.findByProps({ id: "requirements" }).props.hidden, false);
  assert.equal(TRANSLATION_LIMITS.length, 7);
  await act(async () => tree.unmount());
});

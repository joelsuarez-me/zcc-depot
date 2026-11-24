import assert from "node:assert/strict";
import { test } from "node:test";
import React from "react";
import { act, create } from "react-test-renderer";
import Page from "../src/pages/feature-livesync";
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
function text(node) {
  if (typeof node === "string" || typeof node === "number") return String(node);
  return (node?.children ?? []).map(text).join(" ").replace(/\s+/g, " ");
}
async function mount() {
  let timer;
  globalThis.window = {
    setTimeout(fn, delay) { timer = { fn, delay }; return 1; },
    clearTimeout() { timer = null; },
  };
  globalThis.HTMLElement = class {};
  globalThis.document = { title: "ZCC Depot", body: { style: {} }, activeElement: null,
    addEventListener() {}, removeEventListener() {}, fullscreenElement: null };
  let tree;
  await act(async () => { tree = create(React.createElement(Page)); });
  return { tree, timer: () => timer };
}
const control = (tree, name) => tree.root.findByProps({ "aria-label": name });
const button = (tree, label) => tree.root.findAllByType("button").find(node => text(node).trim() === label);
const status = tree => text(tree.root.findAllByProps({ role: "status" }).find(node => text(node).startsWith("Step ")));
test("spoken review finishes before stopping and never auto-confirms a booking", async () => {
  globalThis.__voiceEnabled = true;
  const { tree, timer } = await mount();
  try {
    await act(async () => control(tree, "Play demo").props.onClick());
    assert.equal(timer(), undefined);
    for (let i = 0; i < 5; i++) {
      assert.equal(globalThis.__voiceOptions.playing, true);
      await act(async () => globalThis.__voiceOptions.onEnded());
    }
    assert.equal(globalThis.__voiceOptions.playing, false);
    assert.match(status(tree), /Step 5 \/ 6 .*Awaiting customer confirmation/);
    assert.ok(button(tree, "Confirm changes"));
    assert.doesNotMatch(text(tree.toJSON()), /Customer confirmed \(simulation\)/);
    await act(async () => button(tree, "Confirm changes").props.onClick());
    assert.equal(globalThis.__voiceOptions.playing, true);
    assert.match(globalThis.__voiceOptions.text, /Your updated reservation is confirmed/);
    await act(async () => globalThis.__voiceOptions.onEnded());
    assert.equal(globalThis.__voiceOptions.playing, false);
  } finally {
    await act(async () => tree.unmount());
    globalThis.__voiceEnabled = false;
  }
});
test("architecture selection and technical details preserve uploaded interactions", async () => {
  const { tree } = await mount();
  const component = tree.root.findAllByType("button").find(node => text(node).includes("Context API"));
  await act(async () => component.props.onClick());
  assert.equal(component.props["aria-pressed"], true);
  assert.match(text(tree.toJSON()), /Provides explicitly shared UI state/);
  await act(async () => button(tree, "Show technical details").props.onClick());
  assert.ok(button(tree, "Hide technical details"));
  assert.match(text(tree.root.findByProps({ className: "ls-technical mt-4 rounded-xl bg-[#203524] p-4 text-xs leading-relaxed text-white" })), /Customer requests a change/);
  await act(async () => tree.unmount());
});
test("playback uses speed and pauses for explicit customer confirmation", async () => {
  const { tree, timer } = await mount();
  await act(async () => control(tree, "Playback speed").props.onChange({ target: { value: "2" } }));
  await act(async () => control(tree, "Play demo").props.onClick());
  assert.equal(timer().delay, 900);
  for (let i = 0; i < 4; i++) await act(async () => timer().fn());
  assert.equal(timer(), null);
  assert.match(status(tree), /Step 5 \/ 6 .*Awaiting customer confirmation/);
  assert.equal(control(tree, "Next step").props.disabled, true);
  const completion = tree.root.findAllByType("button").find(node => text(node).includes("Mock confirmation generated"));
  assert.equal(completion.props.disabled, true);
  assert.ok(button(tree, "Confirm changes"));
  await act(async () => button(tree, "Confirm changes").props.onClick());
  assert.match(status(tree), /Step 6 \/ 6 .*Completed/);
  assert.match(text(tree.toJSON()), /Customer confirmed \(simulation\)/);
  await act(async () => tree.unmount());
});
test("manual edits reset stale approvals and restart restores original fields", async () => {
  const { tree } = await mount();
  for (let i = 0; i < 4; i++) await act(async () => control(tree, "Next step").props.onClick());
  await act(async () => button(tree, "Confirm changes").props.onClick());
  const checkout = tree.root.findAllByType("select").find(node => !node.props["aria-label"]);
  await act(async () => checkout.props.onChange({ target: { value: "Saturday" } }));
  assert.match(status(tree), /Step 1 \/ 6/);
  assert.equal(checkout.props.value, "Saturday");
  assert.doesNotMatch(text(tree.toJSON()), /Customer confirmed \(simulation\)/);
  await act(async () => button(tree, "Ocean View").props.onClick());
  assert.equal(button(tree, "Ocean View").props["aria-pressed"], true);
  await act(async () => control(tree, "Restart demo").props.onClick());
  assert.equal(checkout.props.value, "Friday");
  assert.equal(button(tree, "Standard").props["aria-pressed"], true);
  await act(async () => tree.unmount());
});
test("expanded fallback opens and exits without native fullscreen support", async () => {
  const { tree } = await mount();
  await act(async () => control(tree, "Fullscreen demo").props.onClick());
  assert.equal(tree.root.findByProps({ role: "dialog" }).props["aria-modal"], true);
  assert.equal(document.body.style.overflow, "hidden");
  await act(async () => control(tree, "Exit fullscreen").props.onClick());
  assert.equal(tree.root.findAllByProps({ role: "dialog" }).length, 0);
  assert.notEqual(document.body.style.overflow, "hidden");
  await act(async () => tree.unmount());
});

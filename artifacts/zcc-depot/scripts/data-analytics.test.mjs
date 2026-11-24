import assert from "node:assert/strict";
import { test } from "node:test";
import React from "react";
import { act, create } from "react-test-renderer";
import Page from "../src/pages/feature-data-analytics-integration";
import { PIPELINE_EVENTS } from "../src/data/data-analytics-integration";
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
test("pipeline narration includes its final event before playback stops", async () => {
  globalThis.__voiceEnabled = true;
  const { tree, timer } = await mount("#demo");
  try {
    await act(async () => button(tree, "Run pipeline").props.onClick());
    assert.equal(timer(), undefined);
    for (const event of PIPELINE_EVENTS) {
      assert.equal(globalThis.__voiceOptions.playing, true);
      assert.equal(globalThis.__voiceOptions.text, event);
      await act(async () => globalThis.__voiceOptions.onEnded());
    }
    assert.equal(globalThis.__voiceOptions.playing, false);
  } finally {
    await act(async () => tree.unmount());
    globalThis.__voiceEnabled = false;
  }
});
function text(node) {
  if (typeof node === "string" || typeof node === "number") return String(node);
  return (node?.children ?? []).map(text).join(" ").replace(/\s+/g, " ");
}
async function mount(hash = "#demo", pathname = "/features/data-analytics-integration") {
  let timer;
  const location = { hash, pathname, search: "" };
  globalThis.window = { location,
    history: { replaceState(_a, _b, value) {
      const next = new URL(value, `https://depot.invalid${location.pathname}${location.search}${location.hash}`);
      location.hash = next.hash; location.pathname = next.pathname; location.search = next.search;
    } },
    addEventListener() {}, removeEventListener() {},
    setTimeout(fn, delay) { timer = { fn, delay }; return 1; }, clearTimeout() { timer = null; },
  };
  globalThis.document = { title: "ZCC Depot", getElementById() {} };
  let tree;
  await act(async () => { tree = create(React.createElement(Page)); });
  return { tree, timer: () => timer };
}
const button = (tree, label) => tree.root.findAllByType("button").find(node => text(node).trim() === label);
const field = (tree, id) => tree.root.findByProps({ id: `dai-${id}` });
const progress = tree => tree.root.findByType("progress").props.value;
test("architecture stages and BI selection show matching details", async () => {
  const { tree } = await mount("#explore");
  const node = tree.root.findAllByType("button").find(item => text(item).includes("Govern"));
  await act(async () => node.props.onClick());
  assert.equal(node.props["aria-pressed"], true);
  assert.match(text(tree.root.findByProps({ className: "dai-card dai-detail" })), /least-privilege access/);
  await act(async () => button(tree, "Tableau").props.onClick());
  assert.equal(button(tree, "Tableau").props["aria-pressed"], true);
  assert.match(text(tree.toJSON()), /Analyze curated datasets in Tableau/);
  assert.equal(tree.root.findAllByProps({ className: "dai-source-grid" })[0].findAllByType("a").length, 7);
  await act(async () => tree.unmount());
});
test("direct simulation deep links and tab switching work", async () => {
  const { tree } = await mount("#pipeline-simulation");
  assert.equal(tree.root.findByProps({ id: "demo" }).props.hidden, false);
  await act(async () => button(tree, "Explore Feature").props.onClick());
  assert.equal(window.location.hash, "#explore");
  assert.equal(tree.root.findByProps({ id: "explore" }).props.hidden, false);
  await act(async () => button(tree, "Launch Demo").props.onClick());
  assert.equal(tree.root.findByProps({ id: "demo" }).props.hidden, false);
  await act(async () => tree.unmount());
});
test("standalone trailing-slash links normalize to the native route", async () => {
  const { tree } = await mount("#demo", "/features/data-analytics-integration/");
  assert.equal(window.location.pathname, "/features/data-analytics-integration");
  assert.equal(window.location.hash, "#demo");
  assert.equal(tree.root.findByProps({ id: "demo" }).props.hidden, false);
  await act(async () => tree.unmount());
});
test("run, speed, pause, resume and manual step preserve the timeline", async () => {
  const { tree, timer } = await mount();
  await act(async () => tree.root.findByProps({ "aria-label": "Playback speed" }).props.onChange({ target: { value: "2" } }));
  await act(async () => button(tree, "Run pipeline").props.onClick());
  assert.equal(progress(tree), 1);
  assert.equal(timer().delay, 475);
  await act(async () => timer().fn());
  assert.equal(progress(tree), 2);
  await act(async () => button(tree, "Pause pipeline").props.onClick());
  assert.equal(timer(), null);
  await act(async () => button(tree, "Resume pipeline").props.onClick());
  assert.equal(progress(tree), 2);
  await act(async () => button(tree, "Next event").props.onClick());
  assert.equal(progress(tree), 3);
  assert.equal(timer(), null);
  await act(async () => tree.unmount());
});
test("configuration changes reset events and historical metrics use batch/API", async () => {
  const { tree, timer } = await mount();
  await act(async () => button(tree, "Run pipeline").props.onClick());
  await act(async () => field(tree, "warehouse").props.onChange({ target: { value: "Snowflake" } }));
  assert.equal(progress(tree), 0);
  assert.equal(timer(), null);
  assert.equal(field(tree, "warehouse").props.value, "Snowflake");
  await act(async () => field(tree, "source").props.onChange({ target: { value: "Historical queue metrics" } }));
  assert.equal(field(tree, "pattern").props.value, "Scheduled batch / API");
  assert.equal(field(tree, "pattern").findAllByType("option")[0].props.disabled, true);
  await act(async () => button(tree, "Next event").props.onClick());
  assert.match(text(tree.root.findByProps({ className: "dai-run-status" })), /Historical queue metrics → Scheduled batch \/ API → Snowflake/);
  await act(async () => tree.unmount());
});
test("completion stops playback; reset, tab change and unmount clean timers", async () => {
  const { tree, timer } = await mount();
  await act(async () => button(tree, "Run pipeline").props.onClick());
  for (let index = 1; index < PIPELINE_EVENTS.length; index++) await act(async () => timer().fn());
  assert.equal(progress(tree), PIPELINE_EVENTS.length);
  assert.equal(timer(), null);
  assert.equal(button(tree, "Next event").props.disabled, true);
  await act(async () => button(tree, "Run again").props.onClick());
  assert.equal(progress(tree), 1);
  await act(async () => button(tree, "Reset").props.onClick());
  assert.equal(progress(tree), 0);
  assert.equal(timer(), null);
  await act(async () => button(tree, "Run pipeline").props.onClick());
  await act(async () => button(tree, "Explore Feature").props.onClick());
  assert.equal(timer(), null);
  await act(async () => button(tree, "Launch Demo").props.onClick());
  await act(async () => button(tree, "Resume pipeline").props.onClick());
  assert.ok(timer());
  await act(async () => tree.unmount());
  assert.equal(timer(), null);
});

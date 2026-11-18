import test from "node:test";
import assert from "node:assert/strict";
import React, { act } from "react";
import { create } from "react-test-renderer";
import { AgendaConversation } from "../src/components/agenda-conversation";
import { AgendaDocument } from "../src/components/agenda-document";
import { parseConversation, journeyGeometry, totalMinutes, clampStage } from "../src/lib/conversation-journey";
import { blueprintDefaults, blueprintToAgenda } from "../src/lib/blueprint-editor";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const agenda = () => blueprintToAgenda(blueprintDefaults(45));
test("converted Blueprint has seven ordered, editable stages and separate use cases", () => {
  const parsed = parseConversation(agenda().conversation);
  assert.equal(parsed.stages.length, 7);
  assert.equal(totalMinutes(parsed.stages), 45);
  assert.deepEqual(parsed.stages.map(s => s.minutes), [4, 6, 10, 7, 6, 4, 8]);
  assert.match(parsed.stages[6].title, /Business value/);
  assert.equal(parsed.supplementary[0].heading, "Use cases to demonstrate");
  assert.ok(parsed.supplementary[0].lines.length);
  const changed = parseConversation("1. Custom architecture (9 min)\n2. Custom goals (2 min)\nUse cases:\nA use case");
  assert.equal(changed.stages.length, 2);
  assert.equal(changed.stages[0].title, "Custom architecture");
  assert.equal(totalMinutes(changed.stages), 11);
  assert.deepEqual(changed.supplementary[0].lines, ["A use case"]);
});
test("legacy agendas and unknown durations remain faithful without fabricated stages", () => {
  const legacy = parseConversation("1. Discovery: Ask questions\n2. Custom discussion");
  assert.equal(legacy.stages.length, 2);
  assert.equal(legacy.stages[0].detail, "Ask questions");
  assert.equal(totalMinutes(legacy.stages), null);
  assert.equal(parseConversation("").stages.length, 0);
  assert.equal(clampStage(99, 7), 6);
  assert.equal(clampStage(-2, 7), 0);
  for (const count of [0, 1, 4, 7, 12]) {
    const g = journeyGeometry(count);
    assert.equal(g.points.length, count);
    assert.equal(g.segments.length, Math.max(0, count - 1));
    assert.ok(g.points.every(p => p.x > 0 && p.x < g.width && p.y > 0 && p.y < g.height));
    assert.doesNotMatch(g.full, /NaN|undefined/);
  }
});
test("agenda and map share selection; controls, pause, reset and scoped keyboard work", async () => {
  let root;
  const byId = id => root.root.findByProps({ "data-testid": id });
  const active = id => assert.equal(byId(id).props["aria-current"], "step");
  try {
    await act(async () => { root = create(React.createElement(AgendaConversation, { text: agenda().conversation })); });
    const markers = () => root.root.findAllByProps({ className: "cjm-marker" }).length;
    const absent = id => assert.equal(root.root.findAllByProps({ "data-testid": id }).length, 0);
    assert.equal(markers(), 1, "Only the first selected moment is initially revealed");
    active("button-agenda-stage-1");
    assert.equal(byId("journey-zendesk-logo").findByType("img").props.alt, "Zendesk");
    assert.equal(byId("journey-zendesk-logo").findByType("img").props.src, "/brand/zendesk-logo.svg");
    await act(async () => byId("button-agenda-stage-4").props.onClick());
    active("button-journey-stage-4");
    assert.equal(markers(), 4);
    absent("button-journey-stage-5");
    await act(async () => byId("button-journey-stage-3").props.onClick());
    active("button-agenda-stage-3");
    assert.equal(markers(), 3, "Backward selection removes later moments");
    for (let i = 4; i <= 7; i++) absent(`button-journey-stage-${i}`);
    assert.equal(root.root.findAll(node => /^button-agenda-stage-/.test(node.props["data-testid"] ?? "") && node.type === "button").length, 7);
    await act(async () => byId("button-agenda-stage-6").props.onClick());
    active("button-agenda-stage-6");
    assert.match(byId("journey-detail").findAllByType("p").flatMap(p => p.children.filter(c => typeof c === "string")).join(" "), /Architecture/);
    await act(async () => byId("button-journey-next").props.onClick());
    assert.equal(byId("button-journey-next").props.disabled, true);
    await act(async () => byId("button-journey-prev").props.onClick());
    active("button-agenda-stage-6");
    await act(async () => byId("button-journey-pause").props.onClick());
    assert.equal(byId("button-journey-pause").props["aria-label"], "Resume animation");
    assert.match(byId("journey-map").props.className, /is-still/);
    await act(async () => byId("button-journey-pause").props.onClick());
    assert.equal(byId("button-journey-pause").props["aria-label"], "Pause animation");
    await act(async () => byId("button-journey-reset").props.onClick());
    active("button-agenda-stage-1");
    assert.equal(markers(), 1, "Reset hides all later moments");
    const event = key => ({ key, target: { closest: () => null }, preventDefault() { this.prevented = true; }, stopPropagation() {} });
    const section = root.root.findByType("section");
    await act(async () => section.props.onKeyDown(event("ArrowRight")));
    active("button-agenda-stage-2");
    const input = { ...event("ArrowRight"), target: { closest: () => ({}) } };
    await act(async () => section.props.onKeyDown(input));
    active("button-agenda-stage-2");
    const escape = event("Escape");
    await act(async () => section.props.onKeyDown(escape));
    assert.equal(escape.prevented, undefined, "Existing fullscreen Escape is not intercepted");
    const handled = { ...event("ArrowRight"), defaultPrevented: true };
    await act(async () => section.props.onKeyDown(handled));
    active("button-agenda-stage-2");
    assert.match(JSON.stringify(root.toJSON()), /Use cases to demonstrate/);
  } finally { await act(async () => root?.unmount()); }
});

test("section rail follows all five headers, nested scrolling, click and focus without changing agenda data", async () => {
  const original = { window: globalThis.window, raf: globalThis.requestAnimationFrame, cancel: globalThis.cancelAnimationFrame };
  const listeners = new Map();
  const rootListeners = new Map();
  const tops = [0, 500, 1000, 1500, 2000];
  const sections = tops.map((_, i) => ({
    dataset: {}, getBoundingClientRect: () => ({ top: tops[i] }),
    contains: target => target?.section === i,
  }));
  const rail = {
    querySelectorAll: () => sections,
    addEventListener: (name, handler) => rootListeners.set(name, handler),
    removeEventListener: name => rootListeners.delete(name),
  };
  globalThis.window = {
    innerHeight: 1000,
    addEventListener: (name, handler, options) => listeners.set(name, { handler, options }),
    removeEventListener: name => listeners.delete(name),
  };
  globalThis.requestAnimationFrame = callback => { callback(); return 1; };
  globalThis.cancelAnimationFrame = () => {};
  let root;
  const fields = agenda();
  const before = JSON.stringify(fields);
  try {
    await act(async () => {
      root = create(React.createElement(AgendaDocument, { fields, logoUrl: "", journey: true }), {
        createNodeMock: element => element.props["data-testid"] === "agenda-section-rail" ? rail : null,
      });
    });
    assert.equal(sections[0].dataset.rail, "active");
    assert.equal(listeners.get("scroll").options.capture, true, "Nested presentation scrollers are observed");
    for (let index = 0; index < 5; index++) {
      rootListeners.get("click")({ target: { section: index } });
      assert.deepEqual(sections.map(s => s.dataset.rail),
        sections.map((_, i) => i < index ? "complete" : i === index ? "active" : "upcoming"));
    }
    rootListeners.get("focusin")({ target: { section: 2 } });
    assert.equal(sections[2].dataset.rail, "active");
    tops.forEach((_, i) => { tops[i] -= 1500; });
    listeners.get("scroll").handler();
    assert.equal(sections[3].dataset.rail, "active");
    assert.equal(JSON.stringify(fields), before);
    assert.equal(root.root.findAll(node => node.type === "section" && node.props["data-section-nav"] === true).length, 5);
  } finally {
    await act(async () => root?.unmount());
    assert.equal(listeners.size, 0);
    globalThis.window = original.window;
    globalThis.requestAnimationFrame = original.raf;
    globalThis.cancelAnimationFrame = original.cancel;
  }
});

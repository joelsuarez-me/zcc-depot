import test from "node:test";
import assert from "node:assert/strict";
import React, { act } from "react";
import { create } from "react-test-renderer";
import { AgendaConversation } from "../src/components/agenda-conversation";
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
    assert.equal(root.root.findAllByProps({ className: "cjm-marker" }).length, 7);
    active("button-agenda-stage-1");
    await act(async () => byId("button-agenda-stage-4").props.onClick());
    active("button-journey-stage-4");
    await act(async () => byId("button-journey-stage-6").props.onClick());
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

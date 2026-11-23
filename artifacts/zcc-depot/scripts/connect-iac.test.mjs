import assert from "node:assert/strict";
import { test } from "node:test";
import React from "react";
import { act, create } from "react-test-renderer";
import Page from "../src/pages/architecture-amazon-connect-iac";
import { IAC_SOURCES } from "../src/data/amazon-connect-iac";
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const text = n => typeof n === "string" ? n : (n?.children ?? []).map(text).join(" ");
async function mount() {
  let focused;
  globalThis.window = { location: { pathname: "/architecture/amazon-connect-iac", search: "", hash: "" } };
  globalThis.document = { title: "Original", getElementById(id) { return { focus() { focused = id; } }; } };
  let tree;
  await act(async () => { tree = create(React.createElement(Page)); });
  return { tree, focused: () => focused };
}
test("all six architecture selections and keyboard navigation update the panel", async () => {
  const { tree, focused } = await mount();
  for (const key of ["source", "plan", "gate", "oidc", "role", "connect"]) {
    const button = tree.root.findByProps({ "data-testid": `button-node-${key}` });
    await act(async () => button.props.onClick());
    assert.equal(button.props["aria-selected"], true);
    assert.ok(text(tree.root.findByProps({ "data-testid": "panel-node-detail" })).length > 80);
  }
  await act(async () => tree.root.findByProps({ "data-testid": "button-node-connect" }).props.onKeyDown({ key: "Home", preventDefault() {} }));
  assert.equal(focused(), "iac-node-0");
  assert.equal(tree.root.findByProps({ "data-testid": "button-node-source" }).props["aria-selected"], true);
  await act(async () => tree.unmount());
  assert.equal(document.title, "Original");
});
test("all five delivery stages and both illustrative HCL examples are selectable", async () => {
  const { tree } = await mount();
  for (const key of ["author", "validate", "approve", "apply", "verify"]) {
    const button = tree.root.findByProps({ "data-testid": `button-stage-${key}` });
    await act(async () => button.props.onClick());
    assert.equal(button.props["aria-selected"], true);
    assert.match(text(tree.root.findByProps({ "data-testid": "panel-stage-detail" })), /Stage/);
  }
  await act(async () => tree.root.findByProps({ "data-testid": "button-hcl-flow" }).props.onClick());
  assert.match(text(tree.root.findByProps({ "data-testid": "code-hcl" })), /content\s+= file\(/);
  await act(async () => tree.root.findByProps({ "data-testid": "button-hcl-instance" }).props.onClick());
  assert.match(text(tree.root.findByProps({ "data-testid": "code-hcl" })), /import/);
  assert.equal(tree.root.findAllByType("a").filter(a => IAC_SOURCES.some(([, u]) => u === a.props.href)).length, 7);
  assert.deepEqual(tree.root.findAllByType("section").map(n => n.props.id), ["architecture", "delivery", "examples", "adoption", "positioning", "sources"]);
  await act(async () => tree.unmount());
});

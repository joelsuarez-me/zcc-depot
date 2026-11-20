import assert from "node:assert/strict";
import { test } from "node:test";
import React from "react";
import { act, create } from "react-test-renderer";
import { ResearchFailureNotice } from "../src/components/research-failure-notice.tsx";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
async function mount(props = {}) {
  let tree;
  await act(() => { tree = create(React.createElement(ResearchFailureNotice, {
    message: "Research could not finish.", hasDraft: true,
    onLogin() {}, onRetry() {}, ...props,
  })); });
  return tree;
}
test("phone error text gets its own flexible column and retry sits below it", async () => {
  let retries = 0;
  const tree = await mount({ onRetry: () => retries++ });
  const alert = tree.root.findByProps({ role: "alert" });
  assert.match(alert.props.className, /grid-cols-\[1rem_minmax\(0,1fr\)\]/);
  assert.match(alert.props.className, /sm:grid-cols-\[1rem_minmax\(0,1fr\)_auto\]/);
  const retry = tree.root.findByProps({ "data-testid": "button-retry-research" });
  assert.match(retry.props.className, /col-start-2/);
  assert.match(retry.props.className, /sm:col-start-3 sm:row-start-1/);
  await act(() => retry.props.onClick());
  assert.equal(retries, 1);
  assert.match(JSON.stringify(tree.toJSON()), /unfinished draft is preserved/);
  await act(() => tree.unmount());
});
test("expired sign-in offers login instead of paid retry", async () => {
  let logins = 0;
  const tree = await mount({ status: 401, onLogin: () => logins++ });
  assert.equal(tree.root.findAllByProps({ "data-testid": "button-retry-research" }).length, 0);
  await act(() => tree.root.findByProps({ "data-testid": "button-error-sign-in" }).props.onClick());
  assert.equal(logins, 1);
  await act(() => tree.unmount());
});
test("rate limits cannot be retried immediately and absent drafts have no preservation claim", async () => {
  const tree = await mount({ status: 429, hasDraft: false });
  assert.equal(tree.root.findAllByType("button").length, 0);
  assert.doesNotMatch(JSON.stringify(tree.toJSON()), /unfinished draft is preserved/);
  await act(() => tree.unmount());
});

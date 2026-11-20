import { build } from "esbuild";
import { mkdtemp, rm } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const temp = await mkdtemp(resolve(root, "node_modules/.compliance-check-"));
try {
  await build({
    stdin: {
      resolveDir: root, loader: "tsx",
      contents: `
import assert from "node:assert/strict";
import React from "react";
import { create, act } from "react-test-renderer";
import Page from "./src/pages/resource-compliance";
import { TOPICS, JOURNEY, DEMOS, SOURCES } from "./src/data/compliance";
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
globalThis.document = { title: "Before review" };
async function run() {
  let tree;
  await act(async () => { tree = create(<Page />); });
  const byId = id => tree.root.findByProps({"data-testid": id});
  const nodeText = n => typeof n === "string" ? n : n.children.map(nodeText).join(" ");
  const text = () => nodeText(tree.root);
  assert.equal(TOPICS.length, 12);
  assert.equal(JOURNEY.length, 5);
  assert.equal(SOURCES.length, 8);
  assert.equal(document.title, "Compliance Hub | ZCC Depot");
  await act(async () => byId("input-framework-search").props.onChange({target:{value:"HIPAA"}}));
  assert.equal(tree.root.findAll(n => n.type === "button" && n.props["data-testid"]?.startsWith("button-framework-")).length, 1);
  await act(async () => byId("button-framework-hipaa").props.onClick());
  assert.ok(nodeText(byId("panel-framework-detail")).includes("HIPAA"));
  await act(async () => byId("input-framework-search").props.onChange({target:{value:"no-such-framework"}}));
  assert.ok(byId("text-no-frameworks"));
  await act(async () => byId("button-journey-4").props.onClick());
  assert.ok(nodeText(byId("panel-journey-detail")).includes(JOURNEY[4].name));
  for (const key of Object.keys(DEMOS)) {
    await act(async () => byId("button-demo-" + key).props.onClick());
    await act(async () => byId("button-evaluate").props.onClick());
    assert.ok(text().includes(DEMOS[key].failure));
    for (const [id] of DEMOS[key].checks) {
      await act(async () => byId("checkbox-" + key + "-" + id).props.onChange({target:{checked:true}}));
    }
    await act(async () => byId("button-evaluate").props.onClick());
    assert.ok(text().includes(DEMOS[key].success));
    const [id] = DEMOS[key].checks[0];
    await act(async () => byId("checkbox-" + key + "-" + id).props.onChange({target:{checked:false}}));
    assert.ok(!text().includes(DEMOS[key].success), "Changing inputs clears stale evaluation");
  }
  await act(async () => tree.unmount());
  assert.equal(document.title, "Before review");
  console.log("PASS: topic search/selection, empty search, journey selection, all three scenario pass/fail paths, stale-result reset, title cleanup.");
}
run().catch(e => { console.error(e); process.exitCode = 1; });
`,
    },
    outfile: resolve(temp, "check.cjs"), bundle: true, platform: "node", format: "cjs",
    jsx: "automatic", external: ["react", "react/*", "react-test-renderer"],
    plugins: [{ name: "compliance-kit", setup(b) {
      b.onResolve({ filter: /^@\/components\/kit$/ }, () => ({ path: "kit", namespace: "fixture" }));
      b.onLoad({ filter: /.*/, namespace: "fixture" }, () => ({
        contents: `import React from "react"; const Box=({children,...props})=>React.createElement("div",props,children); export const PageHero=Box, Section=Box, SectionHead=Box, Note=Box; export const Ext=({href,children,testId})=>React.createElement("a",{href,"data-testid":testId},children);`,
        loader: "js",
      }));
    }}],
  });
  const result = spawnSync(process.execPath, [resolve(temp, "check.cjs")], { stdio: "inherit" });
  if (result.status !== 0) process.exitCode = 1;
} finally {
  await rm(temp, { recursive: true, force: true });
}

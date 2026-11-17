import { build } from "esbuild";
import { mkdtemp, rm } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dir = await mkdtemp(resolve(root, "node_modules/.workload-check-"));
try {
  const outfile = resolve(dir, "check.cjs");
  await build({
    stdin: { resolveDir: root, loader: "tsx", sourcefile: "workload-check.tsx", contents: `
import assert from "node:assert/strict";
import React from "react";
import { create, act } from "react-test-renderer";
import { WorkloadLayerDiagrams } from "./src/components/workload-layer-diagrams";
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let count = 0;
const ok = (value, message) => { assert.ok(value, message); count++; };
let view;
act(() => { view = create(<WorkloadLayerDiagrams />); });
const root = view.root;
for (const id of ["telephony","interface","flows","workstation","metrics"]) {
  ok(root.findAllByProps({id}).length === 1, id + " anchor preserved");
  ok(root.findByProps({"data-testid":"link-layer-" + id}).props.href === "#" + id, id + " navigation preserved");
}
const svgs = root.findAll(n => n.type === "svg" && n.props.className === "wl-svg");
ok(svgs.length === 6, "all six diagrams rendered");
const ids = root.findAll(n => n.type === "linearGradient" || n.type === "marker").map(n => n.props.id);
ok(new Set(ids).size === ids.length, "gradient and arrow IDs unique across diagrams");
let nodes = 0;
for (const svg of svgs) {
  const height = Number(svg.props.viewBox.split(" ")[3]);
  for (const node of svg.findAll(n => n.type === "g" && n.props.className === "wl-node")) {
    nodes++;
    const rect = node.findAll(n => n.type === "rect" && n.props.className === "wl-card")[0].props;
    ok(rect.x >= 0 && rect.y >= 0 && rect.x + rect.width <= 760 && rect.y + rect.height <= height, "node inside canvas: " + node.props["aria-label"]);
    for (const text of node.findAllByType("tspan")) {
      ok(text.props.x >= rect.x + 50 && text.props.x < rect.x + rect.width - 8, "text starts inside node");
      ok(text.props.y > rect.y + 8 && text.props.y <= rect.y + rect.height - 7, "wrapped text fits node height: " + text.children.join(""));
    }
  }
}
ok(nodes >= 25, "all workload objects retained");
const button = root.findByProps({"data-testid":"button-workload-motion"});
act(() => button.props.onClick());
ok(root.findAll(n => n.type === "div" && typeof n.props.className === "string" && n.props.className.includes("wl space-y-8 paused")).length === 1, "pause applies to entire workload page");
ok(root.findByProps({"data-testid":"button-workload-motion"}).props["aria-pressed"] === true, "pause state accessible");
act(() => root.findByProps({"data-testid":"button-workload-motion"}).props.onClick());
ok(root.findByProps({"data-testid":"button-workload-motion"}).props["aria-pressed"] === false, "motion resumes");
ok(root.findAll(n => n.props.className === "wl-scroll" && n.props.tabIndex === 0).length === 6, "all diagram scroll regions keyboard accessible");
act(() => view.unmount());
console.log(count + " workload diagram checks passed");
` },
    outfile, bundle: true, platform: "node", format: "cjs", jsx: "automatic",
    external: ["react", "react/*", "react-test-renderer"], loader: { ".css": "empty" },
  });
  const result = spawnSync(process.execPath, [outfile], { cwd: root, encoding: "utf8" });
  process.stdout.write(result.stdout ?? "");
  process.stderr.write(result.stderr ?? "");
  if (result.status !== 0) process.exitCode = result.status ?? 1;
} finally { await rm(dir, { recursive: true, force: true }); }

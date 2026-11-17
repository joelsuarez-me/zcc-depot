import { build } from "esbuild";
import { mkdtemp, rm } from "node:fs/promises";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";

const root = resolve("artifacts/zcc-depot");
const dir = await mkdtemp(resolve(root, "node_modules/.endpoint-check-"));
try {
  await build({
    stdin: { resolveDir: root, loader: "tsx", contents: `
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { act, create } from "react-test-renderer";
import Endpoint from "./src/pages/resource-endpoint-test";
import { NAV, isNavItemActive } from "./src/data/navigation";
import { SITE_MAP, filterSiteMap } from "./src/data/site-map";
import { SEARCH_INDEX } from "./src/data/search";
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
globalThis.document = { title: "Before", querySelector: () => null };
const path = "/resources/tools/amazon-connect-endpoint-test";
const resources = NAV.find(group => group.href === "/resources");
const tools = resources.children.find(item => item.label === "Tools");
assert.equal(tools.href, "/resources#tools");
assert.ok(tools.children.some(item => item.href === path));
assert.ok(isNavItemActive(resources, path));
assert.ok(SEARCH_INDEX.some(item => item.href === path));
assert.ok(SITE_MAP.flatMap(group => group.pages).some(page => page.href === path && page.sections.length === 6));
assert.ok(filterSiteMap("endpoint").flatMap(group => group.pages).some(page => page.href === path));
assert.ok(readFileSync("./src/App.tsx", "utf8").includes('path="' + path + '"'));
assert.ok(readFileSync("./src/pages/resources.tsx", "utf8").includes('href="' + path + '"'));
let tree;
act(() => { tree = create(<Endpoint />); });
assert.equal(document.title, "Amazon Connect Endpoint Test Utility | ZCC Depot");
const iframe = () => tree.root.findByProps({ "data-testid": "iframe-endpoint-test" });
const original = iframe();
assert.equal(original.props.src, "https://tools.connect.aws/endpoint-test/");
assert.equal(new URL(original.props.src).searchParams.has("autoRun"), false);
assert.ok(original.props.title.includes("hosted by AWS"));
assert.ok(original.props.sandbox.includes("allow-downloads"));
assert.ok(original.props.allow.includes("microphone https://tools.connect.aws"));
assert.ok(!original.props.sandbox.includes("allow-top-navigation"));
for (const id of ["overview", "utility", "how-it-works", "manager-value", "results", "sources"]) {
  assert.equal(tree.root.findAll(node => node.type === "section" && node.props.id === id).length, 1);
}
assert.ok(tree.root.findAll(node => node.type === "a" && node.props.href === "https://tools.connect.aws/endpoint-test/").length >= 2);
act(() => tree.root.findByProps({ "data-testid": "button-reload-frame" }).props.onClick());
assert.notEqual(iframe(), original);
act(() => tree.unmount());
assert.equal(document.title, "Before");
console.log("Endpoint utility navigation, search, site-map, metadata, iframe permissions, no-autorun, and reload checks passed.");
` },
    bundle: true, platform: "node", format: "cjs", outfile: resolve(dir, "checks.cjs"),
    jsx: "automatic", external: ["react", "react/jsx-runtime", "react-test-renderer"],
    define: { "import.meta.env.BASE_URL": '"/"' },
    plugins: [{ name: "endpoint-kit-stub", setup(b) {
      b.onResolve({ filter: /^@\/components\/kit$/ }, () => ({ path: "kit", namespace: "stub" }));
      b.onLoad({ filter: /.*/, namespace: "stub" }, () => ({ loader: "js", contents: `
import React from "react";
export const Section=({children,id})=>React.createElement("section",{id},children);
export const SectionHead=({title,lede})=>React.createElement("h2",null,title,lede);
export const PageHero=({title,children})=>React.createElement("header",null,title,children);
export const Note=({children})=>React.createElement("p",null,children);
export const Ext=({children,href})=>React.createElement("a",{href},children);
` }));
    }}],
    logLevel: "warning",
  });
  process.exitCode = spawnSync(process.execPath, [resolve(dir, "checks.cjs")], { cwd: root, stdio: "inherit" }).status ?? 1;
} finally { await rm(dir, { recursive: true, force: true }); }

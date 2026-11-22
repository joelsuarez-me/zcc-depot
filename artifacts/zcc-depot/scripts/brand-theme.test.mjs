import assert from "node:assert/strict";
import { test } from "node:test";
import React, { useEffect, useState } from "react";
import { act, create } from "react-test-renderer";
import { BrandThemeProvider, BRAND_STORAGE_KEY, useBrandTheme, readBrandPreference, initializeBrandTheme } from "../src/lib/brand-theme";
import { BrandModeToggle } from "../src/components/brand-mode-toggle";
import { BRAND_MESSAGE, notifyBrandEmbeds, receiveBrandTheme } from "../src/lib/brand-embed";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let store, listeners, brand, mounts;
function reset() {
  store = new Map();
  listeners = new Map();
  globalThis.localStorage = { getItem: key => store.get(key) ?? null, setItem: (key, value) => store.set(key, value) };
  globalThis.window = {
    location: { origin: "https://depot.example" }, parent: {},
    setTimeout, clearTimeout,
    addEventListener: (type, handler) => listeners.set(type, handler),
    removeEventListener: (type, handler) => { if (listeners.get(type) === handler) listeners.delete(type); },
  };
  globalThis.document = {
    documentElement: { dataset: {}, classList: { add() {}, remove() {} } }, baseURI: "https://depot.example/",
    querySelectorAll: () => [], addEventListener() {}, removeEventListener() {},
  };
  mounts = 0;
}
function DemoState() {
  brand = useBrandTheme();
  const [scene, setScene] = useState(3);
  useEffect(() => { mounts++; }, []);
  return React.createElement("input", { value: scene, onChange: event => setScene(event.target.value) });
}
async function mount() {
  let tree;
  await act(async () => { tree = create(React.createElement(BrandThemeProvider, null,
    React.createElement(DemoState), React.createElement(BrandModeToggle))); });
  return tree;
}

test("defaults safely to Internal; restores only valid explicit preferences", () => {
  reset();
  assert.equal(readBrandPreference(), "internal");
  store.set(BRAND_STORAGE_KEY, "external");
  initializeBrandTheme();
  assert.equal(document.documentElement.dataset.brandMode, "external");
  store.set(BRAND_STORAGE_KEY, "presenter");
  assert.equal(readBrandPreference(), "internal");
  localStorage.getItem = () => { throw Error("blocked"); };
  assert.equal(readBrandPreference(), "internal");
});

test("switching persists independently, updates the root and does not remount or reset demo input", async () => {
  reset();
  store.set("zcc-depot:mode", "presenter");
  const tree = await mount();
  await act(async () => tree.root.findByType("input").props.onChange({ target: { value: "edited scene" } }));
  await act(async () => brand.setBrandMode("external"));
  assert.equal(document.documentElement.dataset.brandMode, "external");
  assert.equal(store.get(BRAND_STORAGE_KEY), "external");
  assert.equal(store.get("zcc-depot:mode"), "presenter");
  assert.equal(tree.root.findByType("input").props.value, "edited scene");
  assert.equal(mounts, 1);
  await act(async () => tree.unmount());
  const restored = await mount();
  assert.equal(brand.brandMode, "external");
  await act(async () => restored.unmount());
});

test("keyboard radio selection and storage-denied feedback work without failing the page", async () => {
  reset();
  const tree = await mount();
  const internal = tree.root.findByProps({ "data-brand-choice": "internal" });
  let prevented = false;
  await act(async () => internal.props.onKeyDown({ key: "ArrowRight", preventDefault() { prevented = true; } }));
  assert.equal(prevented, true);
  assert.equal(brand.brandMode, "external");
  localStorage.setItem = () => { throw Error("quota denied"); };
  await act(async () => brand.setBrandMode("internal"));
  assert.equal(brand.brandMode, "internal");
  assert.equal(brand.persistenceUnavailable, true);
  assert.match(tree.root.findByProps({ role: "status" }).children.join(""), /temporary/);
  await act(async () => tree.unmount());
});

test("storage events synchronize the branding preference without reading presentation state", async () => {
  reset();
  const tree = await mount();
  await act(async () => listeners.get("storage")({ key: BRAND_STORAGE_KEY, newValue: "external" }));
  assert.equal(brand.brandMode, "external");
  await act(async () => listeners.get("storage")({ key: "zcc-depot:mode", newValue: "internal" }));
  assert.equal(brand.brandMode, "external");
  await act(async () => listeners.get("storage")({ key: BRAND_STORAGE_KEY, newValue: null }));
  assert.equal(brand.brandMode, "internal");
  await act(async () => tree.unmount());
});

test("embed notifications go only to same-origin, explicitly controlled frames", () => {
  reset();
  const messages = [];
  function frame(src, srcdoc = false) {
    return { src, getAttribute: name => name === "src" ? src : null, hasAttribute: name => name === "srcdoc" && srcdoc,
      contentWindow: { postMessage: (...args) => messages.push(args) } };
  }
  document.querySelectorAll = () => [frame("https://tools.connect.aws/endpoint-test/"),
    frame("https://depot.example/controlled.html"), frame("https://depot.example/opaque", true), frame("")];
  notifyBrandEmbeds("external");
  assert.deepEqual(messages, [[{ type: BRAND_MESSAGE, mode: "external" }, "https://depot.example"]]);
});

test("embed receiver rejects spoofed origins, unrelated windows and malformed values", () => {
  reset();
  const cleanup = receiveBrandTheme();
  const send = (origin, source, mode) => listeners.get("message")({ origin, source, data: { type: BRAND_MESSAGE, mode } });
  send("https://untrusted.example", window.parent, "external");
  send(window.location.origin, {}, "external");
  send(window.location.origin, window.parent, "presenter");
  assert.equal(document.documentElement.dataset.brandMode, undefined);
  send(window.location.origin, window.parent, "external");
  assert.equal(document.documentElement.dataset.brandMode, "external");
  cleanup();
  assert.equal(listeners.has("message"), false);
});

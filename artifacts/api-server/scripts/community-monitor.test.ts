import assert from "node:assert/strict";
import { after, test } from "node:test";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { once } from "node:events";
import express from "express";
import router from "../src/routes/community-monitor";
import { GetCommunityMonitorStatusResponse } from "@workspace/api-zod";

// Isolated request fixtures exercise the real presenter middleware, without
// changing application authentication or minting sessions.
const app = express();
app.use((req, _res, next) => {
  req.isAuthenticated = (() => req.get("X-Test-Signed-In") === "yes") as typeof req.isAuthenticated;
  next();
});
app.use("/api", router);
const server = app.listen(0, "127.0.0.1");
await once(server, "listening");
after(() => { server.closeAllConnections(); return new Promise<void>(resolve => server.close(() => resolve())); });
const address = server.address();
assert(address && typeof address !== "string");
const url = `http://127.0.0.1:${address.port}/api/community-monitor/status`;

for (const fixture of [
  { name: "anonymous caller", headers: {}, status: 401 },
  { name: "anonymous caller with spoofed presenter header", headers: { "X-Depot-Mode": "presenter" }, status: 401 },
  { name: "signed-in customer", headers: { "X-Test-Signed-In": "yes" }, status: 403 },
  { name: "signed-in caller with wrong mode", headers: { "X-Test-Signed-In": "yes", "X-Depot-Mode": "customer" }, status: 403 },
  { name: "cross-site signed-in presenter", headers: { "X-Test-Signed-In": "yes", "X-Depot-Mode": "presenter", "Sec-Fetch-Site": "cross-site" }, status: 403 },
] as const) {
  test(`denies ${fixture.name} without returning monitor data`, async () => {
    const response = await fetch(url, { headers: fixture.headers as Record<string, string> });
    assert.equal(response.status, fixture.status);
    assert.match(response.headers.get("cache-control")!, /private, no-store/);
    const body = await response.json();
    assert.equal(typeof body.error, "string");
    assert.equal("posts" in body, false);
    assert.equal("recipient" in body, false);
  });
}

test("signed-in presenter receives validated disabled-only status", async () => {
  const response = await fetch(url, { headers: { "X-Test-Signed-In": "yes", "X-Depot-Mode": "presenter" } });
  assert.equal(response.status, 200);
  assert.match(response.headers.get("cache-control")!, /private, no-store/);
  assert.match(response.headers.get("vary")!, /X-Depot-Mode/);
  assert.match(response.headers.get("x-robots-tag")!, /noindex/);
  const data = GetCommunityMonitorStatusResponse.parse(await response.json());
  for (const key of ["connected", "configured", "gmailEnabled", "aiSummaries", "outboundEmailEnabled", "directLinks"] as const) assert.equal(data[key], false, key);
  assert.deepEqual(data.posts, []);
  assert.deepEqual(data.alerts, []);
  assert.equal(data.lastCheck, null);
  assert.equal(data.recipient, null);
  assert.equal(data.frequency, "Not scheduled");
  assert.match(data.warning, /No monitoring or notifications are running/);
});

test("no monitor mutation, mailbox or send endpoint is exposed", async () => {
  for (const suffix of ["", "/send", "/sync", "/configure"]) {
    const response = await fetch(url.replace(/\/status$/, suffix), { method: "POST", headers: { "X-Test-Signed-In": "yes", "X-Depot-Mode": "presenter" } });
    assert.equal(response.status, 404);
  }
});

test("new integration preserves newer routes and navigation", async () => {
  const root = resolve(process.cwd(), "../..");
  const read = (path: string) => readFile(resolve(root, path), "utf8");
  const [app, nav, labels, index, backend, page] = await Promise.all([
    "artifacts/zcc-depot/src/App.tsx", "artifacts/zcc-depot/src/data/navigation.ts",
    "artifacts/zcc-depot/src/data/depot-rooms.ts", "artifacts/api-server/src/routes/index.ts",
    "artifacts/api-server/src/routes/community-monitor.ts", "artifacts/zcc-depot/src/pages/community-monitor.tsx",
  ].map(read));
  assert.match(app, /path="\/resources\/community-monitor" component=\{GatedCommunityMonitor\}/);
  assert.match(app, /const GatedCommunityMonitor = gated\(CommunityMonitor/);
  for (const route of ["/demos/journey", "/architecture/workload-layers", "/resources/objection-handling", "/resources/real-time-dashboards", "/resources/tools/feature-matrix-asset-catalog"]) assert(app.includes(`path="${route}"`), route);
  assert(nav.includes('{ label: "Community Monitor", href: "/resources/community-monitor" }'));
  assert(nav.includes("Demo Journey (coming soon)"));
  assert(nav.includes("flattenNavItems"));
  assert(!nav.includes('href: "/demos#guided-demo"'));
  assert(labels.includes('"/resources/community-monitor": { label: "Community Monitor", parent: "/resources" }'));
  for (const name of ["communityMonitorRouter", "objectionHandlingRouter", "featureCatalogRouter"]) assert(index.includes(`router.use(${name})`));
  assert(!/fetch\(|setInterval|setTimeout|process\.env|googleapis|sendMail|@google\/genai/.test(backend));
  assert(!/Joel\.Suarez|Admin-only|aiSummaries:true/.test(page));
  assert(page.includes("Refresh status only checks this application"));
});

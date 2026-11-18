import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import express from "express";
import ExcelJS from "exceljs";
import { catalogChanges } from "../src/lib/feature-catalog/import-history.ts";
import { importWorkbook, createUploadCatalog } from "../src/lib/feature-catalog/import-workbook.ts";
import { getCatalog, getCatalogHistory, syncCatalog } from "../src/lib/feature-catalog/service.ts";
import router from "../src/routes/feature-catalog.ts";
import { store } from "./catalog-history-mocks.mjs";

async function workbook() {
  const wb = new ExcelJS.Workbook();
  for (const [name, header] of [["Feature Availability", 2], ["Asset Catalog", 1], ["External Logins", 2], ["Storylane Library", 1], ["Reprise Library", 3], ["MaintenanceUpkeep Tracker", 3]]) {
    const ws = wb.addWorksheet(name);
    ws.getRow(header).values = name === "External Logins"
      ? ["System", "External Link", "Username", "Password", "Status", "Demo Account(s)", "Requires 2FA (device approval, etc)"]
      : ["Feature", "Readiness", "Asset"];
    ws.getRow(header + 1).values = name === "External Logins"
      ? ["Demo", "https://example.com/demo", "SyntheticLogin123", "SyntheticSecret123", "Active", "Use approved access", "Yes"]
      : ["Sample", "Yes", { text: "Asset", hyperlink: "https://example.com/asset" }];
  }
  return wb;
}
const bytes = async wb => Buffer.from(await wb.xlsx.writeBuffer());

test("value-free diffs identify tab, row, cell and link changes", async () => {
  const wb = await workbook();
  const sections = await importWorkbook(await bytes(wb));
  const old = structuredClone(sections);
  sections[0].sourceTitle = "SyntheticSecret123";
  sections[0].rows[1].cells[0].text = "SyntheticSecret123";
  sections[0].rows[1].cells[2].links[0] = { url: "https://example.com/changed", label: "SyntheticLogin123" };
  sections[0].rows.push({ id: "new", sourceRow: 99, kind: "data", cells: [{ text: "new", links: [] }] });
  const diff = catalogChanges(old, sections);
  assert.equal(diff.length, 1);
  assert.equal(diff[0].metadataChanged, true);
  assert.deepEqual(diff[0].rows.map(r => [r.sourceRow, r.action]), [[3, "modified"], [99, "added"]]);
  assert.deepEqual(diff[0].rows[0].columns, [1, 3]);
  assert.equal(diff[0].rows[0].links[0].action, "destination-and-label-changed");
  assert.doesNotMatch(JSON.stringify(diff), /Synthetic|https|Sample/);
  assert.equal(catalogChanges(sections, old)[0].rows[1].action, "removed");
  assert.equal(catalogChanges(old, [])[0].action, "removed");
  assert.equal(catalogChanges([], old)[0].action, "added");
  assert.deepEqual(catalogChanges(old, structuredClone(old)), []);
  const linksOnly = structuredClone(old);
  linksOnly[0].rows[1].cells[2].links[0].url = "https://example.com/new";
  assert.equal(catalogChanges(old, linksOnly)[0].rows[0].links[0].action, "destination-changed");
  linksOnly[0].rows[1].cells[2].links[0] = { ...old[0].rows[1].cells[2].links[0], label: "Changed label" };
  assert.equal(catalogChanges(old, linksOnly)[0].rows[0].links[0].action, "label-changed");
  linksOnly[0].rows[1].cells[2].links = [];
  assert.equal(catalogChanges(old, linksOnly)[0].rows[0].links[0].action, "removed");
  assert.equal(catalogChanges(linksOnly, old)[0].rows[0].links[0].action, "added");
  assert.throws(() => catalogChanges([], [{ ...old[0], id: "unreviewed" }]), /Unreviewed/);
});

test("successful imports are durable, atomic, filtered and paginated; checks and failures create no entries", async () => {
  const wb = await workbook();
  store.bytes = await bytes(wb);
  store.snapshot = createUploadCatalog(await importWorkbook(store.bytes));
  const first = await syncCatalog();
  assert.equal(first.syncStatus, "current");
  assert.equal(store.entries.length, 1);
  assert.deepEqual(store.entries[0].changes, []);
  await syncCatalog();
  assert.equal(store.downloads, 1, "unchanged metadata avoids another download");
  assert.equal(store.entries.length, 1);
  // Only credentials change: transformed content and history must not retain them.
  wb.getWorksheet("External Logins").getRow(3).getCell(4).value = "NewSyntheticSecret456";
  store.modified = "2026-11-18T12:01:00.000Z";
  store.bytes = await bytes(wb);
  await syncCatalog();
  assert.deepEqual(store.entries[1].changes, []);
  assert.doesNotMatch(JSON.stringify(store.snapshot) + JSON.stringify(store.entries), /NewSyntheticSecret456|SyntheticLogin123|SyntheticSecret123/);
  wb.getWorksheet("Feature Availability").getRow(3).getCell(2).value = "No";
  store.modified = "2026-11-18T12:02:00.000Z";
  store.bytes = await bytes(wb);
  await Promise.all([syncCatalog(), syncCatalog()]);
  assert.equal(store.entries.length, 3, "concurrent syncs share one import");
  assert.equal(store.entries[2].changes[0].rows[0].sourceRow, 3);
  assert.equal(store.entries[2].changes[0].rows[0].action, "modified");
  const lastGood = (await getCatalog()).sections;
  store.modified = "2026-11-18T12:03:00.000Z";
  wb.getWorksheet("Feature Availability").getRow(3).getCell(2).value = "Not applied";
  store.bytes = await bytes(wb);
  store.failInsert = true;
  assert.equal((await syncCatalog()).syncStatus, "error");
  assert.deepEqual((await getCatalog()).sections, lastGood, "failed audit write rolls snapshot back");
  assert.equal(store.entries.length, 3);
  store.failInsert = false;
  wb.addWorksheet("Unreviewed credentials");
  store.bytes = await bytes(wb);
  assert.equal((await syncCatalog()).syncStatus, "error");
  assert.equal(store.entries.length, 3);
  store.driveStatus = 403;
  assert.equal((await syncCatalog()).syncStatus, "blocked");
  assert.equal(store.entries.length, 3);
  assert.deepEqual((await getCatalog()).sections, lastGood);
  store.driveStatus = 200;
  wb.removeWorksheet("Unreviewed credentials");
  store.bytes = await bytes(wb);
  assert.equal((await syncCatalog()).syncStatus, "current", "a valid update applies automatically after recovery");
  assert.equal(store.entries.length, 4);
  assert.notDeepEqual((await getCatalog()).sections, lastGood);
  const login = wb.getWorksheet("External Logins");
  login.spliceColumns(2, 0, []);
  login.getRow(2).getCell(2).value = "Password";
  login.getRow(3).getCell(2).value = "InsertedSyntheticSecret789";
  const transformed = await importWorkbook(await bytes(wb));
  assert.deepEqual(catalogChanges((await getCatalog()).sections, transformed), [], "inserted credential columns do not produce historical changes");
  assert.doesNotMatch(JSON.stringify(transformed), /InsertedSyntheticSecret789/);
  const entry = store.entries[2];
  store.entries = Array.from({ length: 23 }, (_, i) => ({ ...entry, id: i + 1 }));
  const page = await getCatalogHistory();
  assert.deepEqual(page.entries.map(e => e.id), [23, 22, 21, 20, 19, 18, 17, 16, 15, 14]);
  assert.equal(page.nextBefore, 14);
  assert.equal((await getCatalogHistory(14)).entries[0].id, 13);
  assert.equal((await getCatalogHistory(4)).nextBefore, null);
  assert.equal((await getCatalogHistory(1)).entries.length, 0);
});

test("history endpoint enforces Presenter access, private caching and cursor validation", async t => {
  const app = express();
  app.use((req, _res, next) => { req.isAuthenticated = () => !!req.get("x-test-user"); next(); });
  app.use(router);
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => new Promise(resolve => server.close(resolve)));
  const url = `http://127.0.0.1:${server.address().port}/feature-catalog/history`;
  const allowed = { "x-test-user": "test", "X-Depot-Mode": "presenter" };
  for (const [headers, status] of [
    [{}, 401], [{ "x-test-user": "test", "X-Depot-Mode": "customer" }, 403],
    [{ ...allowed, "Sec-Fetch-Site": "cross-site" }, 403], [allowed, 200],
  ]) {
    const response = await fetch(url, { headers });
    assert.equal(response.status, status);
    assert.match(response.headers.get("cache-control"), /private, no-store/);
    if (status !== 200) assert.equal((await response.json()).entries, undefined);
  }
  for (const value of ["0", "-1", "text", "1.5", "2147483648"]) {
    assert.equal((await fetch(`${url}?before=${value}`, { headers: allowed })).status, 400);
  }
  const page = await (await fetch(`${url}?before=14`, { headers: allowed })).json();
  assert.equal(page.entries[0].id, 13);
});

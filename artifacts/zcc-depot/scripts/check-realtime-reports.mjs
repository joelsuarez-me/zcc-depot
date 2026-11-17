import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import React from "react";
import TestRenderer, { act } from "react-test-renderer";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const packageDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const temp = await mkdtemp(resolve(packageDir, "node_modules/.realtime-check-"));
let renderer;
try {
  const output = resolve(temp, "reports.cjs");
  await build({
    stdin: { contents: 'export * from "./src/lib/realtime-reports"; export * from "./src/components/realtime-dashboards/report-explorer";',
      resolveDir: packageDir, loader: "tsx" },
    outfile: output, bundle: true, platform: "node", format: "cjs", jsx: "automatic",
    external: ["react", "react/*"], loader: { ".css": "empty" },
    define: { "import.meta.env.BASE_URL": '"/"' }, logLevel: "silent",
  });
  const { REPORTS, DASHBOARDS, JOURNEY, searchReports, ReportExplorer, SortableTable, reportHref } = createRequire(import.meta.url)(output);
  const expected = [
    "call-center-health", "call-center-performance-timeline", "calls-overview", "call-journey",
    "agents-overview", "agent-availability-vs-inbound", "queues-overview", "agent-activity-overview",
    "ai-agents", "human-agents", "agent-status-history", "call-monitoring-overview",
    "waiting-calls", "active-calls", "missed-calls", "calls-in-wrap-up", "queue-overview",
    "queue-report", "alerts-activity", "alert-history", "alert-configuration", "team-scoreboard",
    "dashboard-customization", "permissions", "admin-copilot",
  ];
  assert.deepEqual(REPORTS.map(r => r.id).sort(), expected.sort(), "all source report and supporting views");
  assert.equal(new Set(REPORTS.map(r => r.id)).size, REPORTS.length);
  const sum = rows => rows.reduce((a, r) => a + r.value, 0);
  assert.equal(sum(JOURNEY.inboundSplit), JOURNEY.inbound);
  assert.equal(sum(JOURNEY.queued), JOURNEY.inboundSplit.find(r => r.label === "Sent to queue").value);
  assert.equal(sum(JOURNEY.outboundSplit), JOURNEY.outbound);
  for (const r of REPORTS) {
    assert(DASHBOARDS.some(d => d.id === r.dashboard));
    assert(searchReports(r.title).some(x => x.id === r.id), `search finds ${r.id}`);
    assert.equal(new URL(reportHref(r.id), "https://example.com").searchParams.get("report"), r.id);
    if (r.body.kind === "table") for (const row of r.body.rows) for (const col of r.body.columns) {
      assert.notEqual(row[col.key], undefined, `${r.id} column ${col.key} exists`);
    }
  }
  for (const [query, id] of [["automated resolution", "ai-agents"], ["estimated wait", "queue-report"], ["missed calls", "missed-calls"]]) {
    assert(searchReports(query).some(r => r.id === id), query);
  }
  assert.equal(searchReports("zzzz-no-such-report").length, 0);
  let selected = "";
  await act(async () => { renderer = TestRenderer.create(React.createElement(ReportExplorer, { selected: "call-center-overview", onSelect: id => { selected = id; } })); });
  for (const r of REPORTS) {
    const button = renderer.root.findByProps({ "data-testid": `button-report-${r.id}` });
    await act(async () => button.props.onClick());
    assert.equal(selected, r.id);
    await act(async () => renderer.update(React.createElement(ReportExplorer, { selected: r.id, onSelect: id => { selected = id; } })));
    assert(renderer.root.findByProps({ "data-testid": `card-report-${r.id}` }));
  }
  const search = renderer.root.findByProps({ "data-testid": "input-report-search" });
  await act(async () => search.props.onChange({ target: { value: "automated resolution" } }));
  assert(renderer.root.findByProps({ "data-testid": "button-report-ai-agents" }));
  assert(!renderer.root.findAllByProps({ "data-testid": "button-report-queue-report" }).length);
  await act(async () => renderer.unmount());
  renderer = null;
  await act(async () => { renderer = TestRenderer.create(React.createElement(SortableTable, {
    label: "Test rows", columns: [{ key: "name", label: "Name" }, { key: "time", label: "Duration", mono: true }],
    rows: ["00:20", "1:04:12", "02:10", "00:05", "12:00"].map((time, i) => ({ name: `Agent ${i}`, time })),
  })); });
  const duration = renderer.root.findAllByType("th")[1].findByType("button");
  await act(async () => duration.props.onClick());
  assert.equal(renderer.root.findByType("tbody").findAllByType("tr")[0].findAllByType("td")[1].children[0], "1:04:12");
  await act(async () => renderer.root.findByType("input").props.onChange({ target: { value: "no matching row" } }));
  assert.equal(renderer.root.findByType("tbody").findAllByType("tr").length, 0);
  console.log(`PASS: ${REPORTS.length} report/supporting views render and select; catalog search, links, schema, sample totals, table sort/filter pass.`);
} finally {
  if (renderer) await act(async () => renderer.unmount());
  await rm(temp, { recursive: true, force: true });
}

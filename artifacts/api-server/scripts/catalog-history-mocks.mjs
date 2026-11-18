// In-memory SQL/Drive doubles. No production data, workbook, credentials or network.
export const store = {
  snapshot: null, entries: [], nextId: 1, failInsert: false, bytes: null,
  modified: "2026-11-18T12:00:00.000Z", driveStatus: 200, downloads: 0, transaction: null,
};
function result(rows = []) { return { rows }; }
async function query(sql, args = []) {
  if (sql.startsWith("CREATE TABLE")) return result();
  if (sql.startsWith("INSERT INTO feature_catalog_state")) {
    store.snapshot ??= JSON.parse(args[0]);
    return result();
  }
  if (sql.includes("snapshot=snapshot ||")) return result();
  if (sql.includes("pg_try_advisory_lock")) return result([{ locked: args[0] === 739102341 }]);
  if (sql.includes("pg_advisory_unlock")) return result();
  if (sql === "BEGIN") {
    store.transaction = structuredClone({ snapshot: store.snapshot, entries: store.entries });
    return result();
  }
  if (sql === "COMMIT") { store.transaction = null; return result(); }
  if (sql === "ROLLBACK") {
    Object.assign(store, store.transaction);
    store.transaction = null;
    return result();
  }
  if (sql.startsWith("UPDATE feature_catalog_state SET snapshot=$1")) {
    store.snapshot = JSON.parse(args[0]); return result();
  }
  if (sql.startsWith("INSERT INTO feature_catalog_imports")) {
    if (store.failInsert) throw new Error("Synthetic write failure");
    store.entries.push({ id: store.nextId++, imported_at: new Date(args[0]), source_modified_at: args[1] ? new Date(args[1]) : null, changes: JSON.parse(args[2]) });
    return result();
  }
  if (sql.startsWith("SELECT snapshot")) return result([{ snapshot: structuredClone(store.snapshot), link_checks: [], link_check_running: false }]);
  if (sql.includes("FROM feature_catalog_imports")) return result(store.entries.filter(e => args[0] == null || e.id < args[0]).toReversed().slice(0, 11));
  throw new Error(`Unexpected test SQL: ${sql}`);
}
export const pool = { query, connect: async () => ({ query, release() {} }) };
export class ReplitConnectors {
  async proxy(_provider, path) {
    if (store.driveStatus !== 200) return new Response("", { status: store.driveStatus });
    if (path.includes("fields=")) return Response.json({ mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", modifiedTime: store.modified });
    store.downloads++;
    return new Response(store.bytes);
  }
}
export const logger = { warn() {} };

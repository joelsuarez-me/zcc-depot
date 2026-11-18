import { ReplitConnectors } from "@replit/connectors-sdk";
import { createHash } from "node:crypto";
import { pool } from "@workspace/db";
import { GetFeatureCatalogResponse, GetFeatureCatalogHistoryResponse, type FeatureCatalog, type CatalogLinkCheck } from "@workspace/api-zod";
import seed from "./uploaded-catalog.json";
import { importWorkbook, SOURCE_ID, INTERVAL_MINUTES } from "./import-workbook";
import { checkCatalogLink } from "./check-links";
import { logger } from "../logger";
import { catalogChanges } from "./import-history";

const connectors = new ReplitConnectors();
let initialized: Promise<void> | undefined;
let syncing: Promise<FeatureCatalog> | undefined;
let checking: Promise<void> | undefined;
const SYNC_LOCK = 739102341;
const LINK_LOCK = 739102342;

async function ensureStore() {
  initialized ??= (async () => {
    // Additive, idempotent initialization also runs in newly published environments.
    // Only transformed, credential-filtered JSON is stored, never workbook bytes.
    await pool.query(`CREATE TABLE IF NOT EXISTS feature_catalog_state (
      id text PRIMARY KEY, snapshot jsonb NOT NULL, link_checks jsonb NOT NULL DEFAULT '[]',
      link_check_running boolean NOT NULL DEFAULT false, link_check_started_at timestamptz
    )`);
    await pool.query(`CREATE TABLE IF NOT EXISTS feature_catalog_imports (
      id serial PRIMARY KEY, imported_at timestamptz NOT NULL,
      source_modified_at timestamptz, changes jsonb NOT NULL
    )`);
    await pool.query("INSERT INTO feature_catalog_state(id,snapshot) VALUES('main',$1::jsonb) ON CONFLICT(id) DO NOTHING", [JSON.stringify(seed)]);
    // Parser corrections may refresh the shipped upload clone, never a successfully synced live source.
    await pool.query(`UPDATE feature_catalog_state SET snapshot=snapshot || $1::jsonb
      WHERE id='main' AND snapshot->>'origin'='upload' AND snapshot->>'contentHash'<>$2`,
      [JSON.stringify({ sections: seed.sections, contentHash: seed.contentHash, importedAt: seed.importedAt }), seed.contentHash]);
  })().catch(error => { initialized = undefined; throw error; });
  return initialized;
}

function urlsIn(catalog: FeatureCatalog) {
  return [...new Set(catalog.sections.flatMap(s => s.rows.flatMap(r => r.cells.flatMap(c => c.links.map(l => l.url)))))];
}

export async function getCatalog(): Promise<FeatureCatalog> {
  await ensureStore();
  const { rows } = await pool.query("SELECT snapshot,link_checks,link_check_running,link_check_started_at FROM feature_catalog_state WHERE id='main'");
  const row = rows[0];
  const allowed = new Set(urlsIn(row.snapshot));
  return GetFeatureCatalogResponse.parse({
    ...row.snapshot,
    linkChecks: (row.link_checks as CatalogLinkCheck[]).filter(c => allowed.has(c.url)),
    linkCheckRunning: !!row.link_check_running && Date.now() - new Date(row.link_check_started_at).getTime() < 15 * 60_000,
  });
}

async function saveCatalog(catalog: FeatureCatalog) {
  const { linkChecks: _checks, linkCheckRunning: _running, ...snapshot } = catalog;
  await pool.query("UPDATE feature_catalog_state SET snapshot=$1::jsonb WHERE id='main'", [JSON.stringify(snapshot)]);
}

export async function getCatalogHistory(before?: number) {
  await ensureStore();
  const { rows } = await pool.query(
    `SELECT id, imported_at, source_modified_at, changes FROM feature_catalog_imports
     WHERE ($1::integer IS NULL OR id < $1) ORDER BY id DESC LIMIT 11`, [before ?? null],
  );
  const entries = rows.slice(0, 10).map(row => ({
    id: row.id, importedAt: row.imported_at.toISOString(),
    sourceModifiedAt: row.source_modified_at?.toISOString() ?? null, changes: row.changes,
  }));
  return GetFeatureCatalogHistoryResponse.parse({
    entries, nextBefore: rows.length > 10 ? entries.at(-1)!.id : null,
  });
}

class SourceFailure extends Error {
  constructor(public blocked: boolean, message: string) { super(message); }
}

async function driveRead(path: string) {
  const response = await connectors.proxy("google-drive", path, { method: "GET", signal: AbortSignal.timeout(25_000) });
  if (!response.ok) {
    // Never return provider bodies, account identities, tokens or source cells in an error.
    if ([401, 403, 404].includes(response.status)) {
      throw new SourceFailure(true, `Google Drive source unavailable (HTTP ${response.status}). The connected account needs file-reading permission and access to the original workbook. Last good import retained.`);
    }
    throw new SourceFailure(false, `Google Drive check failed (HTTP ${response.status}). Last good import retained.`);
  }
  return response;
}

export async function syncCatalog(): Promise<FeatureCatalog> {
  if (syncing) return syncing;
  syncing = (async () => {
    await ensureStore();
    const client = await pool.connect();
    let locked = false;
    try {
      const lock = await client.query("SELECT pg_try_advisory_lock($1) AS locked", [SYNC_LOCK]);
      locked = lock.rows[0].locked;
      if (!locked) return getCatalog();
      const current = await getCatalog();
      const lastCheckedAt = new Date().toISOString();
      try {
        const metadataResponse = await driveRead(`/drive/v3/files/${SOURCE_ID}?fields=id,name,mimeType,modifiedTime,trashed&supportsAllDrives=true`);
        const metadata = await metadataResponse.json() as { mimeType?: string; modifiedTime?: string; trashed?: boolean };
        if (metadata.trashed) throw new SourceFailure(true, "The original workbook is in the trash. Last good import retained.");
        const sourceModifiedAt = metadata.modifiedTime ?? null;
        if (current.origin === "google-drive" && sourceModifiedAt && sourceModifiedAt === current.sourceModifiedAt) {
          await saveCatalog({ ...current, syncStatus: "current", syncMessage: "Source checked. The catalog matches the last successfully imported source version.", lastCheckedAt });
        } else {
          const native = metadata.mimeType === "application/vnd.google-apps.spreadsheet";
          const supported = native || metadata.mimeType === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
          if (!supported) throw new SourceFailure(false, "The source is not a supported Google Sheet or XLSX workbook. Last good import retained.");
          const download = await driveRead(native
            ? `/drive/v3/files/${SOURCE_ID}/export?mimeType=application%2Fvnd.openxmlformats-officedocument.spreadsheetml.sheet`
            : `/drive/v3/files/${SOURCE_ID}?alt=media&supportsAllDrives=true`);
          const declared = Number(download.headers.get("content-length") ?? 0);
          if (declared > 12_000_000) throw new SourceFailure(false, "Source exceeds the 12 MB limit. Last good import retained.");
          const reader = download.body?.getReader();
          if (!reader) throw new SourceFailure(false, "Source download had no content. Last good import retained.");
          const chunks: Uint8Array[] = [];
          let received = 0;
          try {
            while (true) {
              const next = await reader.read();
              if (next.done) break;
              received += next.value.length;
              if (received > 12_000_000) throw new SourceFailure(false, "Source exceeds the 12 MB limit. Last good import retained.");
              chunks.push(next.value);
            }
          } finally { await reader.cancel(); }
          const sections = await importWorkbook(Buffer.concat(chunks));
          const contentHash = createHash("sha256").update(JSON.stringify(sections)).digest("hex");
          const now = new Date().toISOString();
          const imported = GetFeatureCatalogResponse.parse({
            ...current, sections, contentHash, importedAt: now, origin: "google-drive",
            sourceModifiedAt, lastCheckedAt, lastSyncedAt: now, syncStatus: "current",
            syncMessage: contentHash === current.contentHash ? "Live source verified; no content changes found." : "Source changes validated and automatically applied.",
          });
          const changes = catalogChanges(current.sections, imported.sections);
          const { linkChecks: _checks, linkCheckRunning: _running, ...snapshot } = imported;
          // The same locked connection commits the new snapshot and audit entry together.
          await client.query("BEGIN");
          try {
            await client.query("UPDATE feature_catalog_state SET snapshot=$1::jsonb WHERE id='main'", [JSON.stringify(snapshot)]);
            await client.query(
              "INSERT INTO feature_catalog_imports(imported_at,source_modified_at,changes) VALUES($1,$2,$3::jsonb)",
              [now, sourceModifiedAt, JSON.stringify(changes)],
            );
            await client.query("COMMIT");
          } catch (error) {
            await client.query("ROLLBACK");
            throw error;
          }
          if (contentHash !== current.contentHash) void startLinkChecks().catch(() => logger.warn("Catalog link refresh could not start"));
        }
      } catch (error) {
        await saveCatalog({
          ...current, lastCheckedAt, syncStatus: error instanceof SourceFailure && error.blocked ? "blocked" : "error",
          syncMessage: error instanceof SourceFailure ? error.message
            : "Source could not be imported safely. Check Google Drive access and workbook structure. Last good import retained.",
        });
        logger.warn("Feature catalog source check did not apply an update");
      }
      return getCatalog();
    } finally {
      if (locked) await client.query("SELECT pg_advisory_unlock($1)", [SYNC_LOCK]);
      client.release();
    }
  })().finally(() => { syncing = undefined; });
  return syncing;
}

export async function startLinkChecks(): Promise<void> {
  if (checking) return;
  // Set running state before returning to a browser.
  await ensureStore();
  const client = await pool.connect();
  const lock = await client.query("SELECT pg_try_advisory_lock($1) AS locked", [LINK_LOCK]);
  if (!lock.rows[0].locked) { client.release(); return; }
  await pool.query("UPDATE feature_catalog_state SET link_check_running=true,link_check_started_at=now() WHERE id='main'");
  checking = (async () => {
    try {
      const catalog = await getCatalog();
      const urls = urlsIn(catalog);
      const results: CatalogLinkCheck[] = [];
      let cursor = 0;
      await Promise.all(Array.from({ length: 6 }, async () => {
        while (cursor < urls.length) {
          const url = urls[cursor++];
          results.push(await checkCatalogLink(url));
          if (results.length % 12 === 0) await pool.query("UPDATE feature_catalog_state SET link_checks=$1::jsonb WHERE id='main'", [JSON.stringify(results)]);
        }
      }));
      await pool.query("UPDATE feature_catalog_state SET link_checks=$1::jsonb WHERE id='main'", [JSON.stringify(results)]);
    } catch {
      logger.warn("Feature catalog link check was interrupted");
    } finally {
      await pool.query("UPDATE feature_catalog_state SET link_check_running=false WHERE id='main'");
      await client.query("SELECT pg_advisory_unlock($1)", [LINK_LOCK]);
      client.release();
    }
  })().finally(() => { checking = undefined; });
  void checking.catch(() => logger.warn("Feature catalog link check cleanup failed"));
}

export function startCatalogMonitor() {
  const tick = async () => {
    try {
      const catalog = await getCatalog();
      if (!catalog.lastCheckedAt || Date.now() - Date.parse(catalog.lastCheckedAt) >= INTERVAL_MINUTES * 60_000) await syncCatalog();
      const latest = await getCatalog();
      if (!latest.linkChecks.length && !latest.linkCheckRunning) await startLinkChecks();
    } catch { logger.warn("Feature catalog monitor could not complete a check"); }
  };
  const initial = setTimeout(() => void tick(), 5000);
  initial.unref();
  const timer = setInterval(() => void tick(), INTERVAL_MINUTES * 60_000);
  timer.unref();
}

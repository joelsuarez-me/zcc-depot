import ExcelJS from "exceljs";
import { createHash } from "node:crypto";
import type { FeatureCatalog, CatalogCell, CatalogSection, CatalogRow } from "@workspace/api-zod";
import { publicUrl } from "../demo-research/public-web";

export const SOURCE_ID = "1McshhzayBU2-PFEwALwiEohtwk2yEIDs";
export const SOURCE_URL = `https://docs.google.com/spreadsheets/d/${SOURCE_ID}/edit`;
export const SOURCE_NAME = "Feature Matrix & Asset Catalog for Demo Society";
export const INTERVAL_MINUTES = 15;
export function isCredentialValue(value: string) {
  return value.length >= 3 && !/^(?:n\/?a|none|tbd|yes|no|not applicable|not required|\*+|-+|\?+)$/i.test(value);
}

const TABS = [
  { match: /^feature availabil/i, id: "feature-availability", title: "Feature Availability", header: 2, description: "Compare feature readiness across primary and secondary demo environments." },
  { match: /^asset catalog$/i, id: "asset-catalog", title: "Asset Catalog", header: 1, description: "Find demo environments, supporting assets, industries and sales-cycle guidance." },
  { match: /^external logins$/i, id: "external-logins", title: "External Logins", header: 2, description: "Find external demo systems and their access requirements. Credentials are excluded." },
  { match: /^storylane library/i, id: "storylane-library", title: "Storylane Library", header: 1, description: "Browse guided and self-guided Storylane demonstrations." },
  { match: /^reprise library/i, id: "reprise-library", title: "Reprise Library (Deprecated)", header: 3, description: "Historical demo inventory and migration references. Prefer the Storylane Library." },
  { match: /^maintenanceupkeep tracker/i, id: "maintenance-tracker", title: "Maintenance & Upkeep Tracker", header: 3, description: "Review environment configuration and maintenance checkpoints from the source." },
] as const;

// Source values are untrusted. No scripts, formulas, credentials or document bytes reach clients.
export function safeCatalogUrl(raw: string): string | null {
  try {
    const u = publicUrl(raw.trim());
    if (!["https:", "http:"].includes(u.protocol) || u.username || u.password ||
        (u.port && !["80", "443"].includes(u.port)) || !u.hostname.includes(".") ||
        /(^|\.)(localhost|local|internal|test|invalid)$/i.test(u.hostname) ||
        /(?:password|passwd|token|secret|api[_-]?key|access[_-]?key|signature|credential)/i.test(u.search)) return null;
    return u.href;
  } catch { return null; }
}

function displayValue(value: unknown): string {
  if (value == null) return "";
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  if (typeof value !== "object") return String(value);
  const v = value as Record<string, unknown>;
  if (Array.isArray(v.richText)) return v.richText.map(displayValue).join("");
  if ("text" in v) return displayValue(v.text);
  // Only cached formula results are displayed. Never execute source formulas.
  if ("formula" in v || "sharedFormula" in v) return displayValue(v.result);
  if ("error" in v) return displayValue(v.error);
  return "";
}

function textOf(cell: ExcelJS.Cell): string {
  // Some XLSX writers put richText inside hyperlink.text; ExcelJS .text then returns an object.
  return displayValue(cell.value).trim();
}

export async function importWorkbook(bytes: Buffer): Promise<CatalogSection[]> {
  if (bytes.length > 12_000_000) throw new Error("Workbook exceeds the 12 MB import limit.");
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(bytes as unknown as ExcelJS.Buffer);
  if (wb.worksheets.length !== TABS.length || wb.worksheets.some(s => !TABS.some(t => t.match.test(s.name)))) {
    throw new Error("The workbook tab structure changed. Import paused for a security review; the last good catalog is retained.");
  }
  // Redact known account fields anywhere they recur, without logging or persisting them.
  const credentials = new Set<string>();
  const login = wb.worksheets.find(s => /^external logins$/i.test(s.name));
  const credentialColumns: number[] = [];
  login?.getRow(2).eachCell((cell, col) => {
    if (/(?:password|user.?name|email|api.?key|token|secret)/i.test(textOf(cell))) credentialColumns.push(col);
  });
  login?.eachRow((row, i) => {
    if (i <= 2) return;
    for (const col of credentialColumns) {
      const value = textOf(row.getCell(col)).trim();
      if (isCredentialValue(value)) credentials.add(value);
    }
  });
  const secrets = [...credentials].sort((a, b) => b.length - a.length);
  const redact = (raw: string) => {
    let out = raw;
    for (const secret of secrets) out = out.split(secret).join("[credential omitted]");
    return out.replace(/\b(?:password|passwd|api[\s_-]?key|access[\s_-]?token|secret)\s*[:=]\s*\S+/gi, "[credential omitted]")
      .replace(/https?:\/\/[^\s<>"|]+/g, s => safeCatalogUrl(s) ?? "[unsafe link omitted]")
      .slice(0, 16000);
  };

  return TABS.map(tab => {
    const ws = wb.worksheets.find(s => tab.match.test(s.name))!;
    if (ws.rowCount > 5000 || ws.columnCount > 60) throw new Error("Workbook exceeds the supported row or column limit.");
    // Strict allowlist excludes usernames, passwords AND free-form login notes.
    const cols: number[] = [];
    if (tab.id === "external-logins") {
      // Match approved column names, not positions: inserted columns cannot shift credentials into view.
      ws.getRow(tab.header).eachCell((cell, col) => {
        if (/^(?:system|external link|status|demo account\(s\)|requires 2fa\s*\(device approval, etc\))$/i.test(textOf(cell).replace(/\s+/g, " "))) cols.push(col);
      });
      if (cols.length < 4) throw new Error("External system directory headers changed. Import paused for security review.");
    } else cols.push(...Array.from({ length: ws.columnCount }, (_, i) => i + 1));
    const hidden = new Set<number>();
    // Guard newly inserted credential columns in all other tabs as well.
    ws.getRow(tab.header).eachCell((c, i) => {
      if (/(?:password|username|user name|email|api.?key|token|secret)/i.test(textOf(c))) hidden.add(i);
    });
    const selected = cols.filter(c => !hidden.has(c));
    const rows: CatalogRow[] = [];
    ws.eachRow((row, rowNumber) => {
      const cells: CatalogCell[] = selected.map(col => {
        const cell = row.getCell(col);
        // Excel merges are visual only: output a merged label once, at its master.
        if (cell.isMerged && cell.master.address !== cell.address) return { text: "", links: [] };
        const original = textOf(cell);
        const text = redact(original);
        const targets = new Set<string>();
        if (cell.hyperlink) targets.add(cell.hyperlink);
        for (const match of original.matchAll(/https?:\/\/[^\s<>"|]+/g)) targets.add(match[0].replace(/[),.;]+$/, ""));
        const v = cell.value;
        if (v && typeof v === "object" && "formula" in v) {
          const formulaLink = /^HYPERLINK\("([^"]+)"/i.exec(v.formula ?? "");
          if (formulaLink) targets.add(formulaLink[1]);
        }
        const links = [...targets].map(safeCatalogUrl).filter((u): u is string => !!u)
          .filter(u => !secrets.some(s => u.includes(s)))
          .map((url, i) => ({ url, label: text && !/^https?:/.test(text) ? text.slice(0, 120) : `Open ${new URL(url).hostname}${i ? ` (${i + 1})` : ""}` }));
        return { text, links };
      });
      if (!cells.some(c => c.text || c.links.length)) return;
      const populated = cells.filter(c => c.text || c.links.length);
      const kind = rowNumber === tab.header ? "header" : populated.length === 1 ? (rowNumber < tab.header ? "note" : "group") : "data";
      rows.push({ id: `${tab.id}-row-${rowNumber}`, sourceRow: rowNumber, kind, cells });
    });
    const columns = selected.map(col => redact(textOf(ws.getRow(tab.header).getCell(col))) || `Column ${col}`);
    // Trim wholly unused trailing columns while retaining sparse, meaningful columns.
    let width = columns.length;
    while (width > 1 && rows.every(r => !r.cells[width - 1]?.text && !r.cells[width - 1]?.links.length)) width--;
    for (const row of rows) row.cells = row.cells.slice(0, width);
    return {
      id: tab.id, title: tab.title, sourceTitle: redact(ws.name), description: tab.description,
      columns: columns.slice(0, width), rows,
      deprecated: tab.id === "reprise-library",
      notice: tab.id === "external-logins"
        ? "Usernames, passwords and free-form login notes are deliberately omitted. Use your approved internal access process; do not enter credentials here."
        : tab.id === "reprise-library"
          ? "Deprecated source tab. The workbook says the Reprise partnership ended in summer 2026. Historical links may no longer be available; use Storylane where provided."
          : "Source-reported demo readiness, not a product availability or plan entitlement guarantee.",
    };
  });
}

export function createUploadCatalog(sections: CatalogSection[], importedAt = new Date().toISOString()): FeatureCatalog {
  return {
    sourceUrl: SOURCE_URL, sourceName: SOURCE_NAME, importedAt, origin: "upload",
    contentHash: createHash("sha256").update(JSON.stringify(sections)).digest("hex"), sections,
    syncStatus: "waiting", syncMessage: "Uploaded workbook clone. Waiting for the first Google Drive source check.",
    lastCheckedAt: null, lastSyncedAt: null, sourceModifiedAt: null, autoSyncIntervalMinutes: INTERVAL_MINUTES,
    linkCheckRunning: false, linkChecks: [],
  };
}

import type { CatalogSection, CatalogImportSectionChange, CatalogImportRowChange } from "@workspace/api-zod";
import { isDeepStrictEqual } from "node:util";
import seed from "./uploaded-catalog.json";

const sectionIds = new Set(seed.sections.map(s => s.id));
// JSONB and response validation can reorder object keys without changing content.
const same = isDeepStrictEqual;

/**
 * Compare filtered catalogs by worksheet position, not inferred row identity.
 * Deliberately project only fixed IDs, coordinates and enums: even removed cell
 * text, URLs, column names and source tab names never become historical data.
 */
export function catalogChanges(before: CatalogSection[], after: CatalogSection[]): CatalogImportSectionChange[] {
  const oldSections = new Map(before.map(s => [s.id, s]));
  const newSections = new Map(after.map(s => [s.id, s]));
  const changes: CatalogImportSectionChange[] = [];
  for (const id of new Set([...oldSections.keys(), ...newSections.keys()])) {
    if (!sectionIds.has(id)) throw new Error("Unreviewed catalog section");
    const old = oldSections.get(id), next = newSections.get(id);
    if (same(old, next)) continue;
    const oldRows = new Map(old?.rows.map(r => [r.sourceRow, r]));
    const newRows = new Map(next?.rows.map(r => [r.sourceRow, r]));
    const rows: CatalogImportRowChange[] = [];
    for (const sourceRow of [...new Set([...oldRows.keys(), ...newRows.keys()])].sort((a, b) => a - b)) {
      const prev = oldRows.get(sourceRow), curr = newRows.get(sourceRow);
      if (same(prev, curr)) continue;
      const row: CatalogImportRowChange = {
        sourceRow, action: !prev ? "added" : !curr ? "removed" : "modified", columns: [], links: [],
      };
      for (let c = 0; c < Math.max(prev?.cells.length ?? 0, curr?.cells.length ?? 0); c++) {
        const a = prev?.cells[c], b = curr?.cells[c];
        if (same(a, b)) continue;
        row.columns.push(c + 1);
        for (let l = 0; l < Math.max(a?.links.length ?? 0, b?.links.length ?? 0); l++) {
          const x = a?.links[l], y = b?.links[l];
          if (same(x, y)) continue;
          row.links.push({
            column: c + 1, link: l + 1,
            action: !x ? "added" : !y ? "removed" : x.url !== y.url
              ? x.label !== y.label ? "destination-and-label-changed" : "destination-changed" : "label-changed",
          });
        }
      }
      rows.push(row);
    }
    const { rows: _oldRows, ...oldMeta } = old ?? {};
    const { rows: _newRows, ...newMeta } = next ?? {};
    changes.push({
      sectionId: id as CatalogImportSectionChange["sectionId"],
      action: !old ? "added" : !next ? "removed" : "modified",
      metadataChanged: !same(oldMeta, newMeta), rows,
    });
  }
  return changes;
}

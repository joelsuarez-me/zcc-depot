import { build } from "esbuild";
import { mkdtemp, readFile, writeFile, rm } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const input = process.argv[2];
if (!input) throw new Error("Pass a source XLSX path. Only the sanitized catalog is written.");
const temp = await mkdtemp(path.join(root, "node_modules/.catalog-import-"));
try {
  const entry = path.join(temp, "import.mjs");
  await build({
    entryPoints: [path.join(root, "src/lib/feature-catalog/import-workbook.ts")],
    outfile: entry, bundle: true, platform: "node", format: "esm", packages: "external",
  });
  const { importWorkbook, createUploadCatalog } = await import(pathToFileURL(entry).href);
  const sections = await importWorkbook(await readFile(path.resolve(input)));
  const catalog = createUploadCatalog(sections);
  await writeFile(path.join(root, "src/lib/feature-catalog/uploaded-catalog.json"), JSON.stringify(catalog, null, 2) + "\n");
  console.log(JSON.stringify({ sections: sections.map(s => ({ title: s.title, rows: s.rows.length, columns: s.columns.length })), links: new Set(sections.flatMap(s => s.rows.flatMap(r => r.cells.flatMap(c => c.links.map(l => l.url))))).size }));
} finally {
  await rm(temp, { recursive: true, force: true });
}

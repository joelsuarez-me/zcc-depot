import { build } from "esbuild";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import ExcelJS from "exceljs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const temp = await mkdtemp(path.join(root, "node_modules/.catalog-tests-"));
try {
  const output = path.join(temp, "importer.mjs");
  await build({
    entryPoints: [path.join(root, "src/lib/feature-catalog/import-workbook.ts")], outfile: output,
    bundle: true, format: "esm", platform: "node", packages: "external",
  });
  const { importWorkbook, safeCatalogUrl, isCredentialValue } = await import(pathToFileURL(output).href);
  const source = process.argv[2];
  const seed = JSON.parse(await readFile(path.join(root, "src/lib/feature-catalog/uploaded-catalog.json"), "utf8"));
  assert.equal(seed.sections.length, 6);
  assert(!JSON.stringify(seed.sections).includes("[object Object]"), "Rich text or hyperlink text was not flattened.");
  assert.equal(seed.sections.reduce((n, s) => n + s.rows.length, 0), 377);
  assert.equal(new Set(seed.sections.flatMap(s => s.rows.flatMap(r => r.cells.flatMap(c => c.links.map(l => l.url))))).size, 196);
  for (const s of seed.sections) {
    assert(s.rows.length > 0);
    assert(s.rows.every(r => r.cells.length === s.columns.length));
    assert.equal(new Set(s.rows.map(r => r.id)).size, s.rows.length);
  }
  const logins = seed.sections.find(s => s.id === "external-logins");
  assert.equal(logins.columns.length, 5);
  assert(!logins.columns.some(c => /password|username|email|notes/i.test(c)));
  assert(seed.sections.find(s => s.id === "reprise-library").deprecated);
  for (const unsafe of ["javascript:alert(1)", "file:///etc/passwd", "https://user:pass@example.com", "https://example.com/?token=secret", "http://localhost/test", "http://server.internal/", "http://127.0.0.1", "http://169.254.169.254"]) assert.equal(safeCatalogUrl(unsafe), null);
  assert.equal(safeCatalogUrl("https://example.com/a#b"), "https://example.com/a#b");
  if (source) {
    const bytes = await readFile(path.resolve(source));
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(bytes);
    const actual = await importWorkbook(bytes);
    assert.deepEqual(actual, seed.sections);
    assert(actual[0].columns.some(c => c.includes("ZenCX")), "Environment headings must retain their rich text.");
    const serialized = JSON.stringify(actual);
    // Inspect secrets only in process memory. Assertions never output secret values.
    const loginSheet = wb.worksheets.find(s => /^external logins$/i.test(s.name));
    loginSheet.eachRow((row, i) => {
      if (i <= 2) return;
      for (const col of [3, 4]) {
        const secret = String(row.getCell(col).text ?? "").trim();
        if (isCredentialValue(secret)) assert(!serialized.includes(secret), "A source credential leaked into sanitized output.");
      }
    });
    // A newly inserted password column must not shift sensitive data into allowed positions.
    loginSheet.spliceColumns(2, 0, []);
    loginSheet.getRow(2).getCell(2).value = "Password";
    loginSheet.getRow(3).getCell(2).value = "Synthetic-catalog-test-secret";
    const shifted = await importWorkbook(Buffer.from(await wb.xlsx.writeBuffer()));
    assert(!JSON.stringify(shifted).includes("Synthetic-catalog-test-secret"));
    assert.equal(shifted.find(s => s.id === "external-logins").columns.length, 5);
    // Structure drift must fail closed, not publish an unreviewed new tab.
    wb.addWorksheet("Unexpected credentials");
    await assert.rejects(() => importWorkbook(Buffer.alloc(0)));
    const changed = Buffer.from(await wb.xlsx.writeBuffer());
    await assert.rejects(() => importWorkbook(changed), /tab structure changed/);
  }
  console.log("PASS: six tabs, 377 source rows, 196 unique links, complete cell widths, deprecated state, credential filtering and unsafe link handling.");
} finally { await rm(temp, { recursive: true, force: true }); }

import { build } from "esbuild";
import { mkdtemp, rm } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const packageDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const temporary = await mkdtemp(resolve(packageDir, "node_modules/.brand-tests-"));
try {
  const output = resolve(temporary, "brand-theme.test.cjs");
  await build({
    entryPoints: [resolve(packageDir, "scripts/brand-theme.test.mjs")],
    outfile: output, bundle: true, platform: "node", format: "cjs", jsx: "automatic",
    external: ["react", "react/*", "react-test-renderer"], logLevel: "warning",
  });
  const result = spawnSync(process.execPath, ["--test", output], { cwd: packageDir, stdio: "inherit" });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
} finally {
  await rm(temporary, { recursive: true, force: true });
}

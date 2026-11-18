import { build } from "esbuild";
import { mkdtemp, rm } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const temp = await mkdtemp(resolve(root, "node_modules/.community-monitor-tests-"));
try {
  const output = resolve(temp, "community-monitor.test.mjs");
  await build({
    entryPoints: [resolve(root, "scripts/community-monitor.test.ts")],
    outfile: output, bundle: true, platform: "node", format: "esm", packages: "external",
    plugins: [{ name: "workspace-schemas", setup(builder) {
      builder.onResolve({ filter: /^@workspace\/api-zod$/ }, () => ({
        path: resolve(root, "../../lib/api-zod/src/index.ts"),
      }));
      builder.onResolve({ filter: /^zod(?:\/.*)?$/ }, args => ({
        path: createRequire(resolve(args.resolveDir, "package.json")).resolve(args.path), external: true,
      }));
    } }],
  });
  process.exitCode = spawnSync(process.execPath, ["--test", output], {
    cwd: root, stdio: "inherit",
  }).status ?? 1;
} finally { await rm(temp, { recursive: true, force: true }); }

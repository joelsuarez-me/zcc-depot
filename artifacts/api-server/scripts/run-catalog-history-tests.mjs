import { build } from "esbuild";
import { createRequire } from "node:module";
import { mkdtemp, rm } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(resolve(root, "package.json"));
const temp = await mkdtemp(resolve(root, "node_modules/.catalog-history-tests-"));
try {
  const output = resolve(temp, "history.test.mjs");
  await build({
    entryPoints: [resolve(root, "scripts/catalog-history.test.mjs")], outfile: output,
    bundle: true, platform: "node", format: "esm", packages: "external",
    plugins: [{ name: "isolated-service", setup(builder) {
      builder.onResolve({ filter: /^(?:@workspace\/db|@replit\/connectors-sdk)$|\/logger$/ }, () => ({
        path: resolve(root, "scripts/catalog-history-mocks.mjs"),
      }));
      builder.onResolve({ filter: /^@workspace\// }, args => ({ path: require.resolve(args.path) }));
      builder.onResolve({ filter: /^(?:@|[A-Za-z])/ }, args => ({
        path: createRequire(resolve(args.resolveDir || root, "package.json")).resolve(args.path), external: true,
      }));
    } }], logLevel: "warning",
  });
  process.exitCode = spawnSync(process.execPath, ["--test", output], { cwd: root, stdio: "inherit" }).status ?? 1;
} finally { await rm(temp, { recursive: true, force: true }); }

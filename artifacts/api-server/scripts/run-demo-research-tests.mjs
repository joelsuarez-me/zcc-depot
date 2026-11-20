import { build } from "esbuild";
import { createRequire } from "node:module";
import { mkdtemp, rm } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { spawnSync } from "node:child_process";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(resolve(root, "package.json"));
const temp = await mkdtemp(resolve(root, "node_modules/.demo-research-tests-"));
try {
  const outputs = [];
  for (const name of ["demo-research.test.mjs", "research-format.test.mjs"]) {
    const entry = resolve(root, "scripts", name), output = resolve(temp, name);
    await build({
      entryPoints: [entry], outfile: output, bundle: true, platform: "node", format: "esm", packages: "external",
      define: { "import.meta.url": JSON.stringify(pathToFileURL(entry).href) },
      plugins: [{ name: "workspace-source", setup(builder) {
        // Tests inject research services. Fail immediately if a regression invokes paid generation.
        builder.onResolve({ filter: /^@workspace\/integrations-gemini-ai$/ }, () => ({ path: "ai", namespace: "no-paid-ai" }));
        builder.onLoad({ filter: /.*/, namespace: "no-paid-ai" }, () => ({
          contents: `const forbidden=()=>{throw new Error("Paid generation must not run in tests")}; export const ai={models:{generateContent:forbidden,generateContentStream:forbidden}};`,
          loader: "js",
        }));
        builder.onResolve({ filter: /^@workspace\// }, args => ({ path: require.resolve(args.path) }));
        builder.onResolve({ filter: /^(?:@|[A-Za-z])/ }, args => ({
          path: createRequire(resolve(args.resolveDir || root, "package.json")).resolve(args.path), external: true,
        }));
      } }], logLevel: "warning",
    });
    outputs.push(output);
  }
  const result = spawnSync(process.execPath, ["--test", ...outputs], { cwd: root, stdio: "inherit" });
  process.exitCode = result.status ?? 1;
} finally { await rm(temp, { recursive: true, force: true }); }

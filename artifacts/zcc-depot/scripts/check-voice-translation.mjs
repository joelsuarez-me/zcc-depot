import { build } from "esbuild";
import { mkdtemp, rm } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const dir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const temporary = await mkdtemp(resolve(dir, "node_modules/.translation-tests-"));
try {
  const output = resolve(temporary, "translation.test.cjs");
  await build({
    entryPoints: [resolve(dir, "scripts/voice-translation.test.mjs")], outfile: output,
    bundle: true, platform: "node", format: "cjs", jsx: "automatic",
    external: ["react", "react/*", "react-test-renderer"], loader: { ".css": "empty" },
    plugins: [{ name: "translation-context", setup(builder) {
      builder.onResolve({ filter: /^@\/hooks\/use-simulation-voice$/ }, () => ({ path: "voice", namespace: "fixture" }));
      builder.onResolve({ filter: /^@\/components\/kit$/ }, () => ({ path: "hero", namespace: "fixture" }));
      builder.onResolve({ filter: /^@\/lib\/depot-mode$/ }, () => ({ path: "mode", namespace: "fixture" }));
      builder.onLoad({ filter: /.*/, namespace: "fixture" }, args => ({
        contents: args.path === "voice" ? `export function useSimulationVoice(options){globalThis.__voiceOptions=options;return {enabled:globalThis.__voiceEnabled??false,wanted:false,authenticated:false,voices:[],pause(){},reset(){},login(){},setEnabled(){}};}` : args.path === "hero" ? `import React from "react"; export const PageHero=({title,lede,children})=>React.createElement("header",null,title,lede,children);` : `export const useDepot=()=>({isPresenter:globalThis.__translationPresenter??false});`,
        loader: "js",
      }));
    } }], logLevel: "warning",
  });
  const result = spawnSync(process.execPath, ["--test", output], { cwd: dir, stdio: "inherit" });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
} finally { await rm(temporary, { recursive: true, force: true }); }

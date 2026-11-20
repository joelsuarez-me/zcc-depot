import { build } from "esbuild";
import { mkdtemp, rm } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const temp = await mkdtemp(resolve(root, "node_modules/.zcc-review-tests-"));
try {
  const output = resolve(temp, "review.test.cjs");
  await build({
    entryPoints: [resolve(root, "scripts/zcc-aws-review.test.mjs")], outfile: output,
    bundle: true, platform: "node", format: "cjs", jsx: "automatic",
    external: ["react", "react/*", "react-test-renderer"], logLevel: "warning",
    plugins: [{ name: "review-doubles", setup(builder) {
      builder.onResolve({ filter: /^(@workspace\/api-client-react|@tanstack\/react-query)$/ }, args => ({ path: args.path, namespace: "double" }));
      builder.onLoad({ filter: /.*/, namespace: "double" }, ({ path }) => ({ loader: "js", contents: path === "@tanstack/react-query"
        ? "export const useQueryClient=()=>globalThis.__zccReview.client;"
        : `export const getGetZccAwsReviewQueryKey=()=>["zcc-review"];
           export const useGetZccAwsReview=()=>globalThis.__zccReview.query;
           export const useSaveZccAwsReviewDraft=()=>({isPending:false,mutateAsync:(request)=>globalThis.__zccReview.save(request)});
           export const useCreateZccAwsReviewComment=()=>({mutateAsync:(request)=>globalThis.__zccReview.create(request)});
           export const useUpdateZccAwsReviewComment=()=>({mutateAsync:(request)=>globalThis.__zccReview.update(request)});
           export const useDeleteZccAwsReviewComment=()=>({mutateAsync:(request)=>globalThis.__zccReview.remove(request)});`,
      }));
    } }],
  });
  process.exitCode = spawnSync(process.execPath, ["--test", output], { cwd: root, stdio: "inherit" }).status ?? 1;
} finally { await rm(temp, { recursive: true, force: true }); }

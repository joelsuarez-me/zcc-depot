import { build } from "esbuild";
import { mkdtemp, rm } from "node:fs/promises";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";

const root = resolve("artifacts/zcc-depot");
const temp = await mkdtemp(resolve(root, "node_modules/.zcc-aws-check-"));
try {
  const output = resolve(temp, "check.mjs");
  await build({
    plugins: [{
      name: "isolate-existing-voice-service",
      setup(plugin) {
        plugin.onResolve({ filter: /use-simulation-voice$/ }, () => ({ path: "voice", namespace: "voice-test" }));
        plugin.onResolve({ filter: /simulation-voice-controls$/ }, () => ({ path: "controls", namespace: "voice-test" }));
        plugin.onLoad({ filter: /.*/, namespace: "voice-test" }, ({ path }) => ({
          contents: path === "voice"
            ? "export const useSimulationVoice=()=>({enabled:false,reset(){}});"
            : "export const SimulationVoiceControls=()=>null;",
          loader: "js",
        }));
      },
    }],
    stdin: { resolveDir: root, loader: "tsx", contents: `
import React,{useState} from "react";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {act,create} from "react-test-renderer";
import {ZCC_AWS_TOPICS} from "./src/data/zcc-aws";
import {TopicPlayer,ActivePlayerCtx} from "./src/components/zcc-aws/topic-player";
import {NAV,flattenNavItems} from "./src/data/navigation";
import {SEARCH_INDEX} from "./src/data/search";
import {SITE_MAP,SITE_MAP_SECTIONS} from "./src/data/site-map";
import {ROUTE_LABELS} from "./src/data/depot-rooms";
globalThis.IS_REACT_ACT_ENVIRONMENT=true;
const timers=new Map();let timerId=0;
globalThis.window={setTimeout:fn=>{timers.set(++timerId,fn);return timerId},clearTimeout:id=>timers.delete(id)};
const tick=()=>{const next=[...timers.entries()][0];assert.ok(next,"timer scheduled");timers.delete(next[0]);next[1]()};
let checks=0; const ok=(value,message)=>{assert.ok(value,message);checks++};
const path="/resources/zcc-aws";
ok(readFileSync("./src/App.tsx","utf8").includes('<Route path="/resources/zcc-aws" component={ResourceZccAws}'),"route registered");
ok(flattenNavItems(NAV.find(n=>n.href==="/resources").children).some(n=>n.href===path&&n.label==="ZCC-AWS"),"Resources sidebar link");
ok(ROUTE_LABELS[path].parent==="/resources","breadcrumb parent");
ok(SITE_MAP.some(g=>g.pages.some(p=>p.href===path)),"site map page");
ok(ZCC_AWS_TOPICS.length===12,"12 integration topics");
ok(new Set(ZCC_AWS_TOPICS.map(t=>t.id)).size===12,"unique topic anchors");
for(const topic of ZCC_AWS_TOPICS){
  ok(SITE_MAP_SECTIONS[path].includes(topic.id),"site map anchor "+topic.id);
  ok(SEARCH_INDEX.some(e=>e.href===path+"#"+topic.id),"search entry "+topic.id);
  ok(topic.refs.length>=2&&topic.refs.every(r=>/^https:\\/\\/(support.zendesk.com|www.zendesk.com|docs.aws.amazon.com)\\//.test(r.href)),"official references "+topic.id);
  const nodes=new Set(topic.nodes.map(n=>n.id));const edges=new Set(topic.edges.map(e=>e.id));
  ok(topic.edges.every(e=>nodes.has(e.from)&&nodes.has(e.to)),"edge endpoints "+topic.id);
  ok(topic.steps.every(s=>s.on.length&&s.on.every(n=>nodes.has(n))&&(!s.edge||edges.has(s.edge))),"step targets "+topic.id);
  ok(topic.steps.every(s=>s.t&&s.c),"captions "+topic.id);
}
function Harness({topics=ZCC_AWS_TOPICS}){const [active,setActive]=useState(null);return <ActivePlayerCtx.Provider value={{active,setActive}}>{topics.map(t=><TopicPlayer key={t.id} topic={t}/>)}</ActivePlayerCtx.Provider>}
let tree;await act(()=>{tree=create(<Harness/>)});
ok(tree.root.findAllByProps({role:"img"}).length===12,"all diagrams render");
const initial=JSON.stringify(tree.toJSON());
ok(initial.includes("sample, not real audio")&&initial.includes("closed early access"),"simulation qualifiers render");
const find=id=>tree.root.findByProps({"data-testid":id});
for(const topic of ZCC_AWS_TOPICS){
  await act(()=>find("button-next-"+topic.id).props.onClick());
  ok(find("text-caption-"+topic.id).findByProps({className:"zx-ct"}).children.join("")===topic.steps[1].t,"next "+topic.id);
  await act(()=>find("button-prev-"+topic.id).props.onClick());
  ok(find("button-prev-"+topic.id).props.disabled,"previous bounded "+topic.id);
  await act(()=>find("button-step-"+topic.id+"-"+(topic.steps.length-1)).props.onClick());
  ok(find("button-next-"+topic.id).props.disabled,"last step bounded "+topic.id);
  await act(()=>find("button-reset-"+topic.id).props.onClick());
  ok(find("button-prev-"+topic.id).props.disabled,"reset "+topic.id);
}
await act(()=>find("button-play-platform-deployment").props.onClick());
ok(find("button-play-platform-deployment").props["aria-pressed"],"play");
await act(()=>tick());
ok(!find("button-prev-platform-deployment").props.disabled,"timer advances");
await act(()=>find("button-play-contact-lens").props.onClick());
ok(!find("button-play-platform-deployment").props["aria-pressed"]&&find("button-play-contact-lens").props["aria-pressed"],"only one player runs");
await act(()=>find("button-play-contact-lens").props.onClick());
ok(timers.size===0,"pause cancels timer");
await act(()=>find("button-step-agentic-ai-2").props.onClick());
await act(()=>find("toggle-agentic-scenario-fail").props.onClick());
ok(find("text-caption-agentic-ai").findByProps({className:"zx-cc-text"}).children.join("").includes("No tool runs"),"unverified caller changes caption and path");
await act(()=>find("button-reset-agentic-ai").props.onClick());
ok(find("toggle-agentic-scenario-pass").props["aria-pressed"],"reset restores scenario");
await act(()=>find("toggle-knowledge-path-cp").props.onClick());
await act(()=>find("button-step-knowledge-assist-3").props.onClick());
ok(find("text-caption-knowledge-assist").findByProps({className:"zx-cc-text"}).children.join("").includes("Copilot"),"knowledge path follows engine choice");
await act(()=>find("button-step-ai-summaries-4").props.onClick());
await act(()=>find("button-summary-approve").props.onClick());
await act(()=>find("button-reset-ai-summaries").props.onClick());
await act(()=>find("button-step-ai-summaries-4").props.onClick());
ok(JSON.stringify(tree.toJSON()).includes("Needs review"),"reset clears approval");
await act(()=>tree.unmount());
ok(timers.size===0,"unmount cancels timers");
console.log(checks+" ZCC-AWS integration checks passed");
` },
    bundle: true, platform: "node", format: "esm", outfile: output, packages: "external",
    jsx: "automatic", tsconfig: resolve(root, "tsconfig.json"),
    define: { "import.meta.env.BASE_URL": '"/"' }, logLevel: "warning",
  });
  const result = spawnSync(process.execPath, [output], { cwd: root, stdio: "inherit" });
  process.exitCode = result.status ?? 1;
} finally {
  await rm(temp, { recursive: true, force: true });
}

import { build } from "esbuild";
import { mkdtemp, rm } from "node:fs/promises";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";

const root = resolve("artifacts/zcc-depot");
const dir = await mkdtemp(resolve(root, "node_modules/.category-links-"));
try {
  await build({
    stdin: {
      resolveDir: root, loader: "tsx",
      contents: `
        import React from "react";
        import {create, act} from "react-test-renderer";
        import assert from "node:assert/strict";
        import {FeatureExplorer} from "./src/components/features/feature-explorer";
        import {NAV} from "./src/data/navigation";
        globalThis.IS_REACT_ACT_ENVIRONMENT = true;
        globalThis.HTMLElement = class {};
        globalThis.document = {activeElement:null,getElementById:()=>({scrollIntoView(){}})};
        const listeners = new Map();
        const location = {pathname:"/",search:"?category=voice"};
        const emit = name => [...(listeners.get(name)??[])].forEach(fn=>fn());
        const change = (url,event) => {location.search=new URL(url,"https://example.test").search;emit(event);};
        globalThis.window = {
          location,
          addEventListener(name,fn){if(!listeners.has(name))listeners.set(name,new Set());listeners.get(name).add(fn);},
          removeEventListener(name,fn){listeners.get(name)?.delete(fn);},
          history:{state:null,replaceState(s,t,u){change(u,"replaceState");},pushState(s,t,u){change(u,"pushState");}}
        };
        const links = NAV.find(n=>n.label==="Features").children;
        assert.deepEqual(links.map(n=>n.label),[
          "All Features 37","Voice & Telephony 15","AI & Automation 13","Agent Experience 13",
          "Operations & Workforce 9","Architecture & Integrations 11","Security & Governance 9"
        ]);
        let tree;
        act(()=>{tree=create(<FeatureExplorer/>);});
        const button = id => tree.root.findByProps({"data-testid":"filter-category-"+id});
        const count = () => tree.root.findByProps({"data-testid":"text-feature-count"}).children.join("");
        assert.equal(button("voice").props["aria-pressed"],true);
        assert.equal(count(),"15 of 37");
        for(const link of links){
          act(()=>window.history.pushState(null,"",link.href));
          const category=new URL(link.href,"https://example.test").searchParams.get("category");
          assert.equal(button(category).props["aria-pressed"],true);
          assert.equal(count(),link.label.match(/\\d+$/)[0]+" of 37");
        }
        act(()=>button("agent").props.onClick());
        assert.equal(location.search,"?category=agent");
        act(()=>window.history.pushState(null,"","/?category=security#features"));
        assert.equal(button("security").props["aria-pressed"],true);
        location.search="?category=ai";
        act(()=>emit("popstate"));
        assert.equal(button("ai").props["aria-pressed"],true);
        act(()=>tree.root.findByProps({"data-testid":"button-reset-filters"}).props.onClick());
        assert.equal(count(),"37 of 37");
        assert.equal(location.search,"?category=all");
        act(()=>tree.unmount());
        assert.equal([...listeners.values()].reduce((n,set)=>n+set.size,0),0);
        console.log("Feature category links: exact counts, initial links, same-page navigation, history, reset and cleanup passed.");
      `,
    },
    bundle: true, platform: "node", format: "cjs", jsx: "automatic",
    outfile: resolve(dir, "check.cjs"), loader: { ".css": "empty" },
    define: { "import.meta.env.BASE_URL": '"/"' },
    external: ["react", "react/jsx-runtime", "react-test-renderer"],
    plugins: [{ name: "category-test-boundaries", setup(b) {
      b.onResolve({filter:/^framer-motion$|^\.\/feature-detail$/}, a=>({path:a.path,namespace:"stub"}));
      b.onLoad({filter:/.*/,namespace:"stub"}, a=>({
        contents:a.path==="framer-motion"
          ? 'import React from "react";export const useReducedMotion=()=>true;export const AnimatePresence=({children})=>children;export const motion={div:({children,initial,animate,exit,transition,layout,...p})=>React.createElement("div",p,children)};'
          : 'export const EvidenceChip=()=>null;export const FeatureDetail=()=>null;',
      }));
    }}],
    logLevel: "warning",
  });
  const result = spawnSync(process.execPath, [resolve(dir,"check.cjs")], {stdio:"inherit"});
  process.exitCode = result.status ?? 1;
} finally {
  await rm(dir,{recursive:true,force:true});
}

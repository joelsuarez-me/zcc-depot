import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { BarChart3, Building2, Database, Headset, Network, PhoneIncoming } from "lucide-react";

const NODES = [
  { label: "Zillow Lead", sub: "Buyer inquiry", Icon: Building2 },
  { label: "CRM", sub: "Lead context", Icon: Database },
  { label: "Zendesk Contact Center", sub: "Engagement layer", Icon: Headset },
  { label: "Amazon Connect Routing", sub: "Flows and queues", Icon: Network },
  { label: "Agent Workspace", sub: "Live conversation", Icon: PhoneIncoming },
  { label: "Analytics", sub: "Outcomes", Icon: BarChart3 },
];

export function HeroFlow() {
  const reduce = useReducedMotion();
  const [lit, setLit] = useState(reduce ? NODES.length : 0);
  useEffect(() => {
    if (reduce) return;
    const t = window.setInterval(() => {
      if (document.documentElement.dataset.heroMotion !== "paused") setLit(l => (l >= NODES.length + 2 ? 0 : l + 1));
    }, 900);
    return () => window.clearInterval(t);
  }, [reduce]);
  return (
    <div className="mt-4 w-full" aria-label="Illustrative journey from lead to analytics" role="img" data-testid="hero-flow">
      <ol className="n2-pipe">
        {NODES.map(({ label, sub, Icon }, i) => (
          <li key={label} className={`n2-pipe-node ${i < lit ? "is-lit" : ""}`}>
            <div className="flex items-center gap-2">
              <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-md ${i < lit ? "bg-[#D1F470] text-[#11110D]" : "bg-[#F5F5F2]/10 text-[#D1F470]"} ${i === lit - 1 && !reduce ? "n2-pulse" : ""}`}><Icon className="h-3.5 w-3.5" aria-hidden /></span>
              <span className="mono text-[0.6rem] text-[#F5F5F2]/45">{String(i + 1).padStart(2, "0")}</span>
            </div>
            <div className="mt-1.5 text-[0.78rem] font-semibold leading-tight">{label}</div>
            <div className="text-[0.68rem] text-[#F5F5F2]/55">{sub}</div>
            <div className="n2-pipe-bar" />
          </li>
        ))}
      </ol>
    </div>
  );
}

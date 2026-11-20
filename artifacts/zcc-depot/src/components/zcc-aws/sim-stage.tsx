import { useId } from "react";
import { BarChart3, Bell, Book, Bot, Check, Cloud, Database, Eye, FunctionSquare, Globe, KeyRound, Layers, ListOrdered, Lock, Network, Phone, Shield, Sparkles, Ticket, User, Waves, Workflow, Waypoints, type LucideIcon } from "lucide-react";
import type { IconKey, SimNode, ZccTopic } from "@/data/zcc-aws";

const ICONS: Record<IconKey, LucideIcon> = { phone: Phone, cloud: Cloud, ticket: Ticket, user: User, shield: Shield, key: KeyRound, stack: Layers, flow: Workflow, queue: ListOrdered, wave: Waves, stream: Waypoints, fn: FunctionSquare, bell: Bell, bus: Network, db: Database, spark: Sparkles, book: Book, bot: Bot, globe: Globe, chart: BarChart3, lock: Lock, check: Check, eye: Eye };

const CW = 150, NW = 132, RH = 122, NH = 92, X0 = 14, Y0 = 40;
const box = (nd: SimNode) => ({ x: X0 + nd.c * CW, y: Y0 + nd.r * RH, w: NW, h: NH });

function wrap(text: string, max: number) {
  const out: string[] = []; let cur = "";
  for (const w of text.split(" ")) { const nx = cur ? `${cur} ${w}` : w; if (nx.length > max && cur) { out.push(cur); cur = w; } else cur = nx; }
  if (cur) out.push(cur);
  return out;
}

function edgePath(a: SimNode, b: SimNode) {
  const A = box(a), B = box(b);
  if (a.c === b.c) { const down = b.r > a.r; return `M${A.x + NW / 2} ${down ? A.y + NH : A.y} L${B.x + NW / 2} ${down ? B.y : B.y + NH}`; }
  const right = b.c > a.c;
  const sx = right ? A.x + NW : A.x, sy = A.y + NH / 2, ex = right ? B.x : B.x + NW, ey = B.y + NH / 2;
  if (sy === ey) return `M${sx} ${sy} L${ex} ${ey}`;
  const mx = (sx + ex) / 2;
  return `M${sx} ${sy} C${mx} ${sy}, ${mx} ${ey}, ${ex} ${ey}`;
}

export function SimStage({ topic, step, playKey }: { topic: ZccTopic; step: number; playKey: number }) {
  const uid = useId().replace(/:/g, "");
  const s = topic.steps[step];
  const rows = Math.max(...topic.nodes.map((x) => x.r)) + 1;
  const H = Y0 + rows * RH - 10;
  const byId = Object.fromEntries(topic.nodes.map((x) => [x.id, x]));
  const visited = new Set(topic.steps.slice(0, step).flatMap((x) => x.on));
  const label = `${topic.title} simulation, step ${step + 1} of ${topic.steps.length}: ${s.t}`;
  return (
    <svg viewBox={`0 0 760 ${H}`} className="zx-svg" role="img" aria-label={label}>
      <title>{label}</title>
      <defs>
        <marker id={`${uid}-ah`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 1 L9 5 L0 9z" fill="#5E6E62" /></marker>
        <marker id={`${uid}-ahon`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 1 L9 5 L0 9z" fill={topic.color} /></marker>
        <linearGradient id={`${uid}-g`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFFFE" /><stop offset="1" stopColor="#F4F7EF" /></linearGradient>
      </defs>
      {topic.zones?.map((z) => {
        const x = X0 + z.c0 * CW - 8, y = Y0 + z.r0 * RH - 28, w = (z.c1 - z.c0) * CW + NW + 16, h = (z.r1 - z.r0) * RH + NH + 38;
        return <g key={z.label} aria-hidden><rect x={x} y={y} width={w} height={h} rx={16} fill={z.color} fillOpacity={.05} stroke={z.color} strokeOpacity={.5} className="zx-zone" /><text x={x + 12} y={y + 16} className="zx-zl" fill={z.color}>{z.label}</text></g>;
      })}
      {topic.edges.map((ed) => {
        const d = edgePath(byId[ed.from], byId[ed.to]);
        const on = s.edge === ed.id;
        return <g key={ed.id} aria-hidden>
          <path d={d} className={`zx-e ${ed.dashed ? "dash" : ""} ${on ? "on" : ""}`} style={on ? { stroke: topic.color } : undefined} markerEnd={`url(#${uid}-${on ? "ahon" : "ah"})`} />
          {on && <circle key={`p-${playKey}-${step}`} r={6} fill={topic.color} className="zx-packet" style={{ offsetPath: `path('${d}')` }} />}
        </g>;
      })}
      {topic.nodes.map((nd) => {
        const b = box(nd); const Icon = ICONS[nd.i];
        const on = s.on.includes(nd.id); const past = !on && visited.has(nd.id);
        const tl = wrap(nd.t, 16); const dl = nd.d ? wrap(nd.d, 21) : [];
        return <g key={nd.id} className={`zx-node ${on ? "on" : ""} ${past ? "past" : ""}`} aria-hidden>
          {on && <rect x={b.x - 5} y={b.y - 5} width={NW + 10} height={NH + 10} rx={18} fill="none" stroke={nd.color} strokeWidth={2} className="zx-halo" />}
          <rect x={b.x} y={b.y} width={NW} height={NH} rx={14} fill={`url(#${uid}-g)`} stroke={nd.color} strokeOpacity={on ? 1 : .5} strokeWidth={on ? 2 : 1.3} strokeDasharray={nd.dashed ? "5 4" : undefined} />
          <path d={`M${b.x + 14} ${b.y} h${NW - 28}`} stroke={nd.color} strokeWidth={3} strokeLinecap="round" />
          <rect x={b.x + 10} y={b.y + 10} width={26} height={26} rx={8} fill={nd.color} fillOpacity={on ? .28 : .14} />
          <Icon x={b.x + 15} y={b.y + 15} width={16} height={16} color={nd.color} strokeWidth={2} />
          {past && <circle cx={b.x + NW - 14} cy={b.y + 22} r={5} fill={nd.color} fillOpacity={.7} />}
          <text className="zx-t">{tl.slice(0, 2).map((l, i) => <tspan key={i} x={b.x + 10} y={b.y + 50 + i * 14}>{l}</tspan>)}</text>
          <text className="zx-d">{dl.slice(0, tl.length > 1 ? 1 : 2).map((l, i) => <tspan key={i} x={b.x + 10} y={b.y + 52 + Math.min(tl.length, 2) * 14 + i * 12}>{l}</tspan>)}</text>
        </g>;
      })}
    </svg>
  );
}

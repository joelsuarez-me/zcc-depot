import { createContext, useContext, useId, useState, type ReactNode } from "react";
import { ArrowLeftRight, BarChart3, Cloud, Database, Headphones, Laptop, Monitor, Network, Pause, Phone, Play, Route, Server, type LucideIcon } from "lucide-react";
import "./workload-layer-diagrams.css";

const lime = "#7FB42A";
const cyan = "#2FA5B5";
const violet = "#7E62D6";
const amber = "#C98A22";
const sage = "#3F8F6C";

const ICONS: Record<string, LucideIcon> = { cloud: Cloud, phone: Phone, network: Network, server: Server, agent: Monitor, data: Database, headset: Headphones };
type IconKey = keyof typeof ICONS;

function wrap(text: string, max: number) {
  const out: string[] = [];
  let cur = "";
  for (const w of text.split(" ")) {
    const next = cur ? `${cur} ${w}` : w;
    if (next.length > max && cur) { out.push(cur); cur = w; } else cur = next;
  }
  if (cur) out.push(cur);
  return out;
}

const MarkerCtx = createContext("wl");

function Node({ x, y, w, h, color = lime, title, detail, icon = "cloud", pulse = false, dashed = false }: { x: number; y: number; w: number; h: number; color?: string; title: string; detail?: string; icon?: IconKey; pulse?: boolean; dashed?: boolean }) {
  const Icon = ICONS[icon];
  const avail = w - 66;
  const tl = wrap(title, Math.max(6, Math.floor(avail / 8.1)));
  const dl = detail ? wrap(detail, Math.max(8, Math.floor(avail / 6.3))) : [];
  const total = tl.length * 17 + (dl.length ? 5 + dl.length * 14 : 0);
  const top = y + (h - total) / 2 + 12;
  const gid = `${useContext(MarkerCtx)}-g-${x}-${y}`;
  return <g className="wl-node" aria-label={detail ? `${title}: ${detail}` : title} role="img">
    <defs><linearGradient id={gid} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFFFE" /><stop offset="1" stopColor="#F4F7EF" /></linearGradient></defs>
    <rect x={x} y={y} width={w} height={h} rx={14} fill={`url(#${gid})`} stroke={color} strokeOpacity={.55} strokeWidth={1.4} strokeDasharray={dashed ? "5 4" : undefined} className="wl-card" />
    <path d={`M${x + 14} ${y} h${w - 28}`} stroke={color} strokeWidth={3} strokeLinecap="round" />
    {pulse && <rect x={x + 14} y={y + h / 2 - 16} width={32} height={32} rx={9} fill="none" stroke={color} strokeWidth={2} className="wl-pulse" />}
    <rect x={x + 14} y={y + h / 2 - 16} width={32} height={32} rx={9} fill={color} fillOpacity={.15} />
    <Icon x={x + 20} y={y + h / 2 - 10} width={20} height={20} color={color} strokeWidth={1.9} aria-hidden />
    <text className="wl-t">{tl.map((l, i) => <tspan key={i} x={x + 56} y={top + i * 17}>{l}</tspan>)}</text>
    {dl.length > 0 && <text className="wl-d">{dl.map((l, i) => <tspan key={i} x={x + 56} y={top + tl.length * 17 + 3 + i * 14}>{l}</tspan>)}</text>}
  </g>;
}

function Flow({ d, color = lime, dashed = false }: { d: string; color?: string; dashed?: boolean }) {
  const id = useContext(MarkerCtx);
  const delay = `${-(Array.from(d).reduce((sum, char) => sum + char.charCodeAt(0), 0) % 280) / 100}s`;
  return <g aria-hidden>
    <path d={d} className={`wl-e ${dashed ? "dash" : ""}`} markerEnd={`url(#${id}-ah)`} />
    <circle r={5} fill={color} className="wl-dot" style={{ offsetPath: `path('${d}')`, animationDelay: delay }} />
  </g>;
}

function Boundary({ x, y, w, h, color, fill, label, solid = false }: { x: number; y: number; w: number; h: number; color: string; fill: string; label: string; solid?: boolean }) {
  return <g aria-hidden>
    <rect x={x} y={y} width={w} height={h} rx={18} fill={fill} stroke={color} className={`wl-bnd ${solid ? "solid" : ""}`} />
    <text x={x + 16} y={y + 22} className="wl-bl" fill={color}>{label}</text>
  </g>;
}

function Note({ x, y, children, anchor = "middle", max = 90 }: { x: number; y: number; children: string; anchor?: "start" | "middle" | "end"; max?: number }) {
  return <text className="wl-note" textAnchor={anchor}>{wrap(children, max).map((l, i) => <tspan key={i} x={x} y={y + i * 15}>{l}</tspan>)}</text>;
}

function Diagram({ title, description, label, h, children }: { title: string; description: string; label: string; h: number; children: ReactNode }) {
  const id = useId().replace(/:/g, "");
  return <figure className="wl-frame">
    <figcaption className="wl-cap">
      <p className="text-[.65rem] font-bold uppercase tracking-[.18em] text-[#4E6652]">AWS workload diagram</p>
      <h3 className="mt-1 text-lg font-semibold tracking-tight text-[#17251A]">{title}</h3>
      <p className="mt-1 text-sm leading-relaxed text-[#455349]">{description}</p>
    </figcaption>
    <p className="wl-hint"><ArrowLeftRight size={14} aria-hidden />Swipe sideways to see the full diagram</p>
    <div className="wl-scroll-wrap">
      <div className="wl-scroll" tabIndex={0} aria-label={`${title}; scrolls horizontally on small screens`}>
        <MarkerCtx.Provider value={id}>
          <svg viewBox={`0 0 760 ${h}`} className="wl-svg" role="img" aria-label={label}>
            <title>{label}</title>
            <defs><marker id={`${id}-ah`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 1 L9 5 L0 9z" className="wl-ah" /></marker></defs>
            {children}
          </svg>
        </MarkerCtx.Provider>
      </div>
    </div>
  </figure>;
}

function LayerHead({ n, title, icon: Icon, tint, ink }: { n: string; title: string; icon: LucideIcon; tint: string; ink: string }) {
  return <div className="mb-3 flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl shadow-[inset_0_0_0_1px_rgba(32,53,36,.08)]" style={{ background: tint, color: ink }}><Icon size={18} /></span><div><p className="text-xs font-bold uppercase tracking-[.17em] text-[#4E6652]">Layer {n}</p><h2 className="text-2xl font-semibold tracking-tight text-[#17251A]">{title}</h2></div></div>;
}

export function WorkloadLayerDiagrams() {
  const [paused, setPaused] = useState(false);
  return <div className={`wl space-y-8 ${paused ? "paused" : ""}`}>
    <section className="rounded-[2rem] border border-[#203524]/10 bg-[#203524] p-5 text-[#F5F5F2] md:p-7" aria-labelledby="layers-overview-title">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-[.68rem] font-bold uppercase tracking-[.2em] text-[#C4F36B]">One contact center · five workload layers</p><h2 id="layers-overview-title" className="mt-2 text-2xl font-semibold tracking-tight">A map of responsibility</h2></div>
        <p className="max-w-xl text-sm leading-relaxed text-white/75">Select a layer to jump to its diagram. Together, the layers help teams locate ownership, dependencies, and operational handoffs.</p>
      </div>
      <div className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
        {[
          ["01", "Telephony", "Voice path", "#C4F36B", "telephony"],
          ["02", "Interface / API", "Access + integrations", "#61D4E2", "interface"],
          ["03", "Flows / IVR", "Contact orchestration", "#E9B45D", "flows"],
          ["04", "Agent workstation", "Endpoint + network", "#AA91F6", "workstation"],
          ["05", "Metrics + reporting", "Measure + respond", "#72B99A", "metrics"],
        ].map(([n, label, detail, color, id]) => <a key={id} href={`#${id}`} data-testid={`link-layer-${id}`} className="group/l rounded-2xl border border-white/12 bg-white/[.045] p-4 transition duration-200 hover:-translate-y-0.5 hover:border-white/40 hover:bg-white/[.09] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4F36B]">
          <span className="block h-1 w-8 rounded-full transition-all duration-300 group-hover/l:w-14" style={{ background: color }} />
          <span className="mt-3 block text-[.65rem] font-bold tracking-[.16em]" style={{ color }}>{n}</span><span className="mt-1 block text-sm font-bold text-white">{label}</span><span className="mt-1 block text-xs text-white/65">{detail}</span>
        </a>)}
      </div>
    </section>

    <div className="wl-bar">
      <p>Moving dots trace illustrative signal direction between components.</p>
      <button type="button" className="wl-tool" aria-pressed={paused} onClick={() => setPaused((p) => !p)} data-testid="button-workload-motion">
        {paused ? <Play className="h-3.5 w-3.5" aria-hidden /> : <Pause className="h-3.5 w-3.5" aria-hidden />}{paused ? "Resume motion" : "Pause motion"}
      </button>
    </div>

    <section id="telephony" className="scroll-mt-28 space-y-4">
      <LayerHead n="01" title="Telephony" icon={Phone} tint="#C4F36B40" ink="#355B3A" />
      <Diagram h={214} title="The voice path" description="The telephony layer controls the endpoint reached through the carrier and PSTN into the Amazon Connect instance." label="Voice path from caller through carrier and public telephone network to Amazon Connect">
        <Flow d="M214 96 L278 96" color={amber} />
        <Flow d="M484 96 L548 96" color={cyan} />
        <Node x={24} y={54} w={190} h={84} title="Caller" detail="places a voice call" icon="phone" color={amber} />
        <Node x={280} y={54} w={204} h={84} title="Carrier + PSTN" detail="routes the audio path" color={cyan} icon="network" />
        <Node x={550} y={54} w={186} h={84} title="Amazon Connect" detail="claimed number · contact instance" color={lime} icon="cloud" pulse />
        <Note x={380} y={186}>Number assignment and flow association are configured in the Connect interface</Note>
      </Diagram>
      <Diagram h={276} title="Resilient managed telephony" description="AWS describes redundant network paths and load-balanced media servers across multiple Availability Zones." label="Redundant carriers and paths feed load-balanced media servers across Availability Zones">
        <Boundary x={478} y={20} w={262} h={236} color="#4F7A3A" fill="#EEF5E6" label="AMAZON CONNECT · MULTI-AZ" />
        <Flow d="M194 87 C224 87, 220 122, 248 122" color={cyan} />
        <Flow d="M194 189 C224 189, 220 156, 248 156" color={violet} />
        <Flow d="M430 139 L476 139" color={lime} />
        <Node x={24} y={48} w={170} h={78} title="Carrier A" detail="dedicated path" color={cyan} icon="network" />
        <Node x={24} y={150} w={170} h={78} title="Carrier B" detail="redundant path" color={violet} icon="network" />
        <Node x={250} y={96} w={180} h={86} title="Load balancer" detail="media server fleet" color={lime} icon="server" pulse />
        <Node x={496} y={50} w={110} h={60} title="AZ · 1" color={lime} icon="server" />
        <Node x={614} y={50} w={110} h={60} title="AZ · 2" color={cyan} icon="server" />
        <Node x={496} y={122} w={110} h={60} title="AZ · 3+" color={violet} icon="server" />
        <Note x={496} y={212} anchor="start" max={38}>Faulted endpoints can be removed from rotation</Note>
      </Diagram>
    </section>

    <section id="interface" className="scroll-mt-28 space-y-4">
      <LayerHead n="02" title="Connect Customer interface / API" icon={Laptop} tint="#61D4E233" ink="#28636B" />
      <Diagram h={272} title="People and systems access Connect through interfaces and APIs" description="This layer includes browser-based tools, agent and supervisor access, custom applications, and APIs used by customer-facing chat." label="Agent, supervisor, administrator and customer interfaces connect through browser and API paths">
        <Boundary x={262} y={22} w={262} h={204} color="#21808C" fill="#E9F6F6" label="CONNECT CUSTOMER INTERFACE / API" />
        <Flow d="M214 78 C240 78, 252 108, 280 108" color={violet} />
        <Flow d="M214 188 C240 188, 252 158, 280 158" color={amber} />
        <Flow d="M506 132 L562 132" color={cyan} />
        <Node x={24} y={36} w={190} h={84} title="Agent + supervisor" detail="CCP · metrics · recordings" color={violet} icon="agent" />
        <Node x={24} y={146} w={190} h={84} title="Contact / customer" detail="web chat interface" color={amber} icon="phone" />
        <Node x={282} y={76} w={224} h={112} title="Browser + CCP" detail="Streams · Chat API · Gateway" color={cyan} icon="agent" />
        <Node x={564} y={86} w={174} h={92} title="Connect services" detail="auth · config · contact tools" color={lime} icon="cloud" pulse />
        <Note x={380} y={254}>Custom desktop / CRM paths can use Streams or a configured integration</Note>
      </Diagram>
    </section>

    <section id="flows" className="scroll-mt-28 space-y-4">
      <LayerHead n="03" title="Flows / IVR" icon={Route} tint="#E9B45D38" ink="#805B1B" />
      <Diagram h={296} title="A flow coordinates the customer interaction" description="Flows can collect input, set contact attributes, call integrations, and route contacts to the right queue or agent." label="Customer enters a contact flow which can invoke Lex, Lambda and data resources before routing to an agent">
        <Boundary x={180} y={24} w={222} h={200} color="#9A6614" fill="#FFF6E5" label="CONTACT FLOW / IVR" />
        <Flow d="M150 130 L194 130" color={amber} />
        <Flow d="M386 130 L432 130" color={amber} />
        <Flow d="M576 130 L606 130" color={lime} />
        <path d="M291 224 V250" stroke="#9A6614" strokeWidth={1.5} strokeDasharray="4 4" aria-hidden />
        <Node x={20} y={88} w={130} h={84} title="Customer" detail="voice or chat" color={amber} icon="phone" />
        <Node x={196} y={64} w={190} h={132} title="Prompt · collect · decide" detail="attributes · branches · queues" color={amber} icon="server" pulse />
        <Node x={434} y={88} w={142} h={84} title="Queue" detail="routing profile" color={lime} icon="network" />
        <Node x={608} y={88} w={132} h={84} title="Agent" detail="handles" color={violet} icon="agent" />
        <rect x={180} y={250} width={560} height={32} rx={16} fill="#FFFDF7" stroke="#D9B871" strokeDasharray="4 4" aria-hidden />
        <Note x={460} y={270}>Optional integrations: Lambda · Lex · Kinesis · VPC · databases</Note>
      </Diagram>
    </section>

    <section id="workstation" className="scroll-mt-28 space-y-4">
      <LayerHead n="04" title="Agent workstation" icon={Headphones} tint="#AA91F633" ink="#59439C" />
      <Diagram h={262} title="The endpoint around the agent experience" description="AWS identifies this as customer-managed: device, browser, network, headset, security controls, and the surrounding work environment." label="Agent endpoint components outside the AWS-managed Connect service boundary">
        <Boundary x={20} y={20} w={382} h={224} color="#6A50C4" fill="#F3EFFC" label="CUSTOMER-MANAGED WORKSTATION" />
        <Boundary x={472} y={48} w={268} h={170} color="#4F7A3A" fill="#EEF5E6" label="AMAZON CONNECT INTERFACE" solid />
        <Flow d="M402 133 L490 133" color={violet} />
        <Node x={38} y={50} w={170} h={84} title="Browser / VDI" detail="OS · endpoint security" color={violet} icon="agent" />
        <Node x={216} y={50} w={170} h={84} title="Headset" detail="audio device" color={violet} icon="headset" />
        <Node x={38} y={148} w={170} h={80} title="Local network" color={cyan} icon="network" />
        <Node x={216} y={148} w={170} h={80} title="Environment" detail="ISP · VPN · power · facility" color={violet} icon="server" dashed />
        <Node x={492} y={84} w={230} h={100} title="Contact Control Panel" detail="agent voice + contact controls" color={lime} icon="cloud" pulse />
      </Diagram>
    </section>

    <section id="metrics" className="scroll-mt-28 space-y-4">
      <LayerHead n="05" title="Metrics and reporting" icon={BarChart3} tint="#72B99A33" ink="#2F6D53" />
      <Diagram h={300} title="Metrics move through storage, processing, alerting, and dashboards" description="The layer includes native and third-party services that deliver, store, process, monitor, and visualize operational data." label="Contact center metrics and records flow to storage, data warehouse, monitoring and reporting services">
        <Boundary x={218} y={22} w={284} h={238} color={sage} fill="#EAF5EF" label="DATA + EVENT PIPELINES" />
        <Flow d="M180 144 L216 144" color={lime} />
        <Flow d="M502 120 C524 120, 524 88, 546 88" color={cyan} />
        <Flow d="M502 168 C524 168, 524 204, 546 204" color={sage} />
        <Node x={20} y={100} w={160} h={88} title="Connect metrics" detail="real-time + historical" color={lime} icon="cloud" pulse />
        <Node x={234} y={46} w={126} h={96} title="Amazon S3" detail="recordings · reports" color={amber} icon="data" />
        <Node x={368} y={46} w={120} h={96} title="Kinesis" detail="contact records" color={cyan} icon="network" />
        <Node x={234} y={154} w={254} h={90} title="Redshift / data warehouse" color={violet} icon="data" />
        <Node x={548} y={44} w={192} h={88} title="CloudWatch" detail="metrics + alarms" color={cyan} icon="server" />
        <Node x={548} y={160} w={192} h={88} title="Dashboards" detail="OpenSearch · Kibana" color={sage} icon="data" />
        <Note x={740} y={282} anchor="end">SNS / Lambda can react to configured alarms</Note>
      </Diagram>
    </section>
  </div>;
}

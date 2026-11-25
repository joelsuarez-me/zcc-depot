import { useEffect, useState } from "react";
import { Pause, Play, RotateCcw, UsersRound, PhoneCall, ExternalLink, Download } from "lucide-react";

const ACGR_GUIDE = "https://docs.aws.amazon.com/connect/latest/adminguide/setup-connect-global-resiliency.html";
const REPLICA_GUIDE = "https://docs.aws.amazon.com/connect/latest/adminguide/create-replica-connect-instance.html";
const REQUIREMENTS_GUIDE = "https://docs.aws.amazon.com/connect/latest/adminguide/connect-global-resiliency-requirements.html";

export function AcgrDiagram() {
  const [voiceReplica, setVoiceReplica] = useState(0);
  const [agentsReplica, setAgentsReplica] = useState(0);
  const [running, setRunning] = useState(false);
  const [drillState, setDrillState] = useState("Ready · primary Region handling traffic");

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setVoiceReplica((value) => Math.min(100, value + 10));
      setAgentsReplica((value) => Math.min(100, value + 10));
    }, 260);
    return () => window.clearInterval(timer);
  }, [running]);

  useEffect(() => {
    if (voiceReplica >= 100 && agentsReplica >= 100) {
      setRunning(false);
      setDrillState("Regional shift complete · replica Region at 100%");
    } else if (running) {
      setDrillState(`Shifting · ${voiceReplica}% voice and ${agentsReplica}% agents in replica`);
    } else if (voiceReplica > 0 || agentsReplica > 0) {
      setDrillState(`Configured · ${voiceReplica}% voice and ${agentsReplica}% agents in replica`);
    } else {
      setDrillState("Ready · primary Region handling traffic");
    }
  }, [voiceReplica, agentsReplica, running]);

  const setPreset = (replica: number) => {
    setRunning(false);
    setVoiceReplica(replica);
    setAgentsReplica(replica);
  };

  const reset = () => {
    setRunning(false);
    setVoiceReplica(0);
    setAgentsReplica(0);
    setDrillState("Ready · primary Region handling traffic");
  };

  return (
    <section className="space-y-4" aria-labelledby="acgr-title" data-testid="diagram-acgr">
      <style>{`
        @keyframes acgr-dash { to { stroke-dashoffset: -32; } }
        .acgr-flow { animation: acgr-dash 1.4s linear infinite; }
        .acgr-controls .fx-btn-ghost { color: #F5F5F2; border-color: rgba(255,255,255,.3); }
        .acgr-controls .fx-btn-ghost:hover:not(:disabled) { color: #17231D; }
        @media (prefers-reduced-motion: reduce) { .acgr-flow { animation: none; } }
      `}</style>
      <div className="overflow-hidden rounded-2xl border border-[#203524]/10 bg-[radial-gradient(ellipse_at_top_right,_rgba(209,244,112,0.24),_transparent_42%),linear-gradient(145deg,#111A16,#1E2D25_55%,#17231E)] p-4 text-[#F5F5F2] shadow-[0_20px_60px_rgba(20,39,28,0.18)] md:p-6 [&_.fx-btn-ghost]:border-white/30 [&_.fx-btn-ghost]:text-[#F5F5F2] [&_.fx-btn-ghost:hover]:text-[#17231D]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="eyebrow text-[0.65rem] text-[#D1F470]">AWS GLOBAL RESILIENCY · INTERACTIVE ARCHITECTURE</p>
            <h3 id="acgr-title" className="mt-1 text-xl font-semibold tracking-tight md:text-2xl">Keep customer service available across Regions</h3>
            <p className="mt-1 max-w-3xl text-sm text-[#F5F5F2]/65">A linked Amazon Connect replica, synchronized configuration, and a Traffic Distribution Group (TDG) let teams distribute voice and agent traffic across supported Regions.</p>
            <a href={`${import.meta.env.BASE_URL}docs/ACGR_Customer_Brief.pdf`} download="ACGR_Customer_Brief.pdf" className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-[#D1F470] underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4" data-testid="link-acgr-customer-brief">
              <Download className="h-4 w-4 shrink-0" aria-hidden />Download ACGR customer brief (PDF)
            </a>
          </div>
          <span className="rounded-full border border-[#D1F470]/35 bg-[#D1F470]/10 px-3 py-1 text-xs font-semibold text-[#D1F470]">Conceptual demonstration</span>
        </div>

        <div className="acgr-controls mt-5 grid gap-4 rounded-xl border border-white/10 bg-white/[0.045] p-4 lg:grid-cols-[1fr_1fr]">
          <DistributionControl label="Inbound voice distribution" value={voiceReplica} onChange={(v) => { setRunning(false); setVoiceReplica(v); }} />
          <DistributionControl label="Agent distribution" value={agentsReplica} onChange={(v) => { setRunning(false); setAgentsReplica(v); }} />
          <div className="flex flex-wrap gap-2 lg:col-span-2">
            <button type="button" className={`fx-btn ${voiceReplica === 0 && agentsReplica === 0 ? "fx-btn-ink" : "fx-btn-ghost"}`} onClick={() => setPreset(0)} aria-pressed={voiceReplica === 0 && agentsReplica === 0}>Primary 100 / 0</button>
            <button type="button" className={`fx-btn ${voiceReplica === 50 && agentsReplica === 50 ? "fx-btn-ink" : "fx-btn-ghost"}`} onClick={() => setPreset(50)} aria-pressed={voiceReplica === 50 && agentsReplica === 50}>Balanced 50 / 50</button>
            <button type="button" className={`fx-btn ${voiceReplica === 100 && agentsReplica === 100 ? "fx-btn-ink" : "fx-btn-ghost"}`} onClick={() => setPreset(100)} aria-pressed={voiceReplica === 100 && agentsReplica === 100}>Replica 0 / 100</button>
            <span className="flex-1" />
            {running
              ? <button type="button" className="fx-btn fx-btn-ink" onClick={() => setRunning(false)}><Pause className="h-4 w-4" aria-hidden />Pause shift</button>
              : <button type="button" className="fx-btn fx-btn-ink" onClick={() => { if (voiceReplica >= 100 && agentsReplica >= 100) reset(); setRunning(true); }}><Play className="h-4 w-4" aria-hidden />Run regional shift</button>}
            <button type="button" className="fx-btn fx-btn-ghost" onClick={reset}><RotateCcw className="h-4 w-4" aria-hidden />Reset</button>
          </div>
        </div>

        <p className="sr-only" role="status" aria-live="polite">{drillState}</p>
        <div className="mt-4 overflow-x-auto rounded-xl border border-white/10 bg-[#F7F8F5] p-1 text-[#17231D] md:p-3">
          <svg viewBox="0 0 1120 520" className="block h-auto w-full min-w-[760px]" role="img" aria-labelledby="acgr-svg-title acgr-svg-desc">
            <title id="acgr-svg-title">Amazon Connect Global Resiliency architecture</title>
            <desc id="acgr-svg-desc">Inbound callers reach a Traffic Distribution Group that distributes voice and agents between linked Amazon Connect instances in US East N. Virginia and US West Oregon. Connect configuration synchronizes between Regions.</desc>
            <defs>
              <linearGradient id="acgr-region" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#FFFFFF"/><stop offset="1" stopColor="#EEF3EB"/></linearGradient>
              <linearGradient id="acgr-tdg" x1="0" x2="1"><stop offset="0" stopColor="#EFF7D8"/><stop offset="1" stopColor="#D8EBAB"/></linearGradient>
              <filter id="acgr-glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="4" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
              <marker id="acgr-arrow" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto"><path d="M0,0 L9,4.5 L0,9 z" fill="#526D3A" /></marker>
              <marker id="acgr-arrow-muted" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto"><path d="M0,0 L9,4.5 L0,9 z" fill="#AAB5A8" /></marker>
            </defs>

            {/* Inbound customer traffic */}
            <text x="40" y="182" fill="#526158" fontSize="13" fontWeight="700" letterSpacing="1.6">PUBLIC TELEPHONY</text>
            <rect x="34" y="202" width="190" height="148" rx="20" fill="#FFFFFF" stroke="#DDE4DB" strokeWidth="2" />
            <circle cx="129" cy="247" r="24" fill="#EDF5D9" />
            <g transform="translate(116 234)" fill="none" stroke="#536E39" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 3c-2 2-2 5-1 8 2 5 8 11 13 13 3 1 6 1 8-1l-5-6-4 2-6-6 2-4z" /></g>
            <text x="129" y="294" textAnchor="middle" fill="#17231D" fontSize="16" fontWeight="700">Inbound voice</text>
            <text x="129" y="317" textAnchor="middle" fill="#657067" fontSize="12">Customer calls to a shared number</text>

            {/* Caller-to-TDG route */}
            <path d="M224 276 C270 276 305 276 354 276" fill="none" stroke="#94A28F" strokeWidth="3" markerEnd="url(#acgr-arrow)" />
            <path d="M224 276 C270 276 305 276 354 276" fill="none" stroke="#90C64E" strokeWidth="3" strokeDasharray="7 15" className="acgr-flow" />

            {/* Global TDG control */}
            <text x="500" y="182" textAnchor="middle" fill="#526158" fontSize="13" fontWeight="700" letterSpacing="1.5">GLOBAL DISTRIBUTION</text>
            <rect x="354" y="202" width="292" height="148" rx="22" fill="url(#acgr-tdg)" stroke="#94B458" strokeWidth="2" />
            <rect x="376" y="224" width="54" height="54" rx="14" fill="#DD344C" />
            <image href={`${import.meta.env.BASE_URL}aws-icons/connect.svg`} x="380" y="228" width="46" height="46" />
            <text x="446" y="244" fill="#263526" fontSize="16" fontWeight="700">Traffic Distribution</text>
            <text x="446" y="266" fill="#263526" fontSize="16" fontWeight="700">Group (TDG)</text>
            <text x="500" y="304" textAnchor="middle" fill="#526158" fontSize="12">AWS APIs control regional percentages</text>
            <text x="500" y="326" textAnchor="middle" fill="#384B32" fontSize="12" fontWeight="700">10% increments · shift all at once</text>

            {/* TDG to regional voice paths */}
            <path d="M646 240 C684 240 691 142 730 142" fill="none" stroke="#AAB5A8" strokeWidth="3" opacity={0.35 + (100 - voiceReplica) / 150} markerEnd="url(#acgr-arrow-muted)" />
            {voiceReplica < 100 && <path d="M646 240 C684 240 691 142 730 142" fill="none" stroke="#90C64E" strokeWidth="3" strokeDasharray="7 15" className="acgr-flow" opacity={Math.max(0.2, 1 - voiceReplica / 100)} />}
            <path d="M646 310 C684 310 691 390 730 390" fill="none" stroke="#AAB5A8" strokeWidth="3" opacity={0.35 + voiceReplica / 150} markerEnd="url(#acgr-arrow-muted)" />
            {voiceReplica > 0 && <path d="M646 310 C684 310 691 390 730 390" fill="none" stroke="#90C64E" strokeWidth="3" strokeDasharray="7 15" className="acgr-flow" opacity={Math.max(0.2, voiceReplica / 100)} />}

            {/* Source Region */}
            <rect x="730" y="46" width="354" height="186" rx="20" fill="url(#acgr-region)" stroke="#D6E2D0" strokeWidth="2" />
            <rect x="750" y="66" width="98" height="22" rx="11" fill="#E8F3CF" />
            <text x="799" y="81" textAnchor="middle" fill="#48612C" fontSize="10" fontWeight="800" letterSpacing="1">SOURCE REGION</text>
            <rect x="750" y="101" width="56" height="56" rx="14" fill="#DD344C" />
            <image href={`${import.meta.env.BASE_URL}aws-icons/connect.svg`} x="754" y="105" width="48" height="48" />
            <text x="821" y="121" fill="#17231D" fontSize="17" fontWeight="700">Amazon Connect</text>
            <text x="821" y="143" fill="#526158" fontSize="13">US East · N. Virginia</text>
            <text x="821" y="165" fill="#526158" fontSize="12">Primary instance</text>
            <text x="751" y="192" fill="#536340" fontSize="12" fontWeight="700">VOICE {100 - voiceReplica}%</text>
            <text x="920" y="192" fill="#536340" fontSize="12" fontWeight="700">AGENTS {100 - agentsReplica}%</text>
            <rect x="750" y="202" width="294" height="6" rx="3" fill="#E4E9E1" />
            <rect x="750" y="202" width={294 * (100 - voiceReplica) / 100} height="6" rx="3" fill="#92B64E" />
            <rect x="750" y="213" width="294" height="6" rx="3" fill="#E4E9E1" />
            <rect x="750" y="213" width={294 * (100 - agentsReplica) / 100} height="6" rx="3" fill="#4BA3C7" />

            {/* Replica Region */}
            <rect x="730" y="294" width="354" height="186" rx="20" fill="url(#acgr-region)" stroke="#D6E2D0" strokeWidth="2" />
            <rect x="750" y="314" width="105" height="22" rx="11" fill="#E8F3CF" />
            <text x="802" y="329" textAnchor="middle" fill="#48612C" fontSize="10" fontWeight="800" letterSpacing="1">REPLICA REGION</text>
            <rect x="750" y="349" width="56" height="56" rx="14" fill="#DD344C" />
            <image href={`${import.meta.env.BASE_URL}aws-icons/connect.svg`} x="754" y="353" width="48" height="48" />
            <text x="821" y="369" fill="#17231D" fontSize="17" fontWeight="700">Amazon Connect</text>
            <text x="821" y="391" fill="#526158" fontSize="13">US West · Oregon</text>
            <text x="821" y="413" fill="#526158" fontSize="12">Linked replica instance</text>
            <text x="751" y="440" fill="#536340" fontSize="12" fontWeight="700">VOICE {voiceReplica}%</text>
            <text x="920" y="440" fill="#536340" fontSize="12" fontWeight="700">AGENTS {agentsReplica}%</text>
            <rect x="750" y="449" width="294" height="6" rx="3" fill="#E4E9E1" />
            <rect x="750" y="449" width={294 * voiceReplica / 100} height="6" rx="3" fill="#92B64E" />
            <rect x="750" y="460" width="294" height="6" rx="3" fill="#E4E9E1" />
            <rect x="750" y="460" width={294 * agentsReplica / 100} height="6" rx="3" fill="#4BA3C7" />

            {/* Bidirectional configuration synchronization */}
            <path d="M900 238 L900 286" fill="none" stroke="#65829A" strokeWidth="2.5" strokeDasharray="4 6" markerStart="url(#acgr-arrow-muted)" markerEnd="url(#acgr-arrow-muted)" />
            <rect x="914" y="246" width="164" height="34" rx="9" fill="#F5F7F2" stroke="#DBE2D7" />
            <text x="996" y="260" textAnchor="middle" fill="#46564B" fontSize="10" fontWeight="700">BIDIRECTIONAL</text>
            <text x="996" y="273" textAnchor="middle" fill="#46564B" fontSize="10">configuration sync</text>

            {/* Dependency note */}
            <rect x="30" y="390" width="616" height="90" rx="16" fill="#F3F6EF" stroke="#DFE6DC" />
            <text x="54" y="419" fill="#263526" fontSize="13" fontWeight="700">Plan regional dependencies separately</text>
            <text x="54" y="441" fill="#526158" fontSize="12">SSO, Lambda, Lex, and external integrations may require their own</text>
            <text x="54" y="460" fill="#526158" fontSize="12">regional setup and validation; instance replication does not cover every dependency.</text>
          </svg>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[#F5F5F2]/65" aria-live="polite" data-testid="text-acgr-state">{drillState}. This is a visual simulation; it does not change AWS traffic.</p>
          <div className="flex flex-wrap gap-3 text-xs text-[#F5F5F2]/75">
            <a href={ACGR_GUIDE} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline underline-offset-2">Global Resiliency guide <ExternalLink className="h-3 w-3" aria-hidden /></a>
            <a href={REPLICA_GUIDE} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline underline-offset-2">Replica behavior <ExternalLink className="h-3 w-3" aria-hidden /></a>
            <a href={REQUIREMENTS_GUIDE} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline underline-offset-2">Requirements <ExternalLink className="h-3 w-3" aria-hidden /></a>
          </div>
        </div>
        <p className="mt-3 rounded-lg border border-[#F5F5F2]/10 bg-black/15 px-3 py-2 text-xs leading-relaxed text-[#F5F5F2]/65">AWS reference architecture. ACGR has specific eligibility and supported Region pairs; verify access, Zendesk Contact Center compatibility, and operational ownership with your Zendesk and AWS teams before relying on it for recovery objectives.</p>
      </div>
    </section>
  );
}

function DistributionControl({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return (
    <label className="block space-y-2">
      <span className="flex items-center justify-between gap-2 text-sm font-semibold text-[#F5F5F2]">
        <span className="inline-flex items-center gap-2">{label.startsWith("Inbound") ? <PhoneCall className="h-4 w-4 text-[#D1F470]" aria-hidden /> : <UsersRound className="h-4 w-4 text-[#D1F470]" aria-hidden />}{label}</span>
        <span className="mono text-xs text-[#D1F470]">{100 - value}% / {value}%</span>
      </span>
      <input aria-label={`${label} to replica Region`} type="range" min="0" max="100" step="10" value={value} onChange={(event) => onChange(Number(event.currentTarget.value))} className="h-2 w-full cursor-pointer accent-[#D1F470]" />
      <span className="flex justify-between text-[0.65rem] text-[#F5F5F2]/50"><span>N. Virginia</span><span>Oregon</span></span>
    </label>
  );
}


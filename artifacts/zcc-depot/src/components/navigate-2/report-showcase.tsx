import { Link } from "wouter";
import { useEffect, useState } from "react";
import { Activity, ArrowUpRight, GitBranch, Layers } from "lucide-react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useReducedMotion } from "framer-motion";
import { JOURNEY, REPORTS, type ChartPanel, type Report } from "@/lib/realtime-reports";

const href = (id: string) => `/resources/real-time-dashboards?report=${id}`;
const get = (id: string): Report => {
  const report = REPORTS.find(r => r.id === id);
  if (!report) throw new Error(`Missing dashboard source report: ${id}`);
  return report;
};
const fmt = (v: number, u: ChartPanel["unit"]) => u === "%" ? `${v}%` : u === "s" ? `${Math.floor(v / 60)}:${String(v % 60).padStart(2, "0")}` : String(v);
const tip = { borderRadius: 12, border: "none", background: "#11110D", color: "#F5F5F2", fontSize: 13 };

function Shell({ idx, report, accent, children, extra }: { idx: string; report: Report; accent: string; children: React.ReactNode; extra?: Report }) {
  const Icon = idx === "01" ? Activity : idx === "02" ? GitBranch : Layers;
  return (
    <article className="n2-show" style={{ ["--acc" as string]: accent }} data-testid={`showcase-${report.id}`}>
      <header className="n2-show-head">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="n2-show-idx" aria-hidden><Icon className="h-4 w-4" /></span>
            <span className="n2-show-chip">{report.type}</span>
            {report.window && <span className="n2-show-chip is-win">{report.window}</span>}
            <span className="n2-show-chip is-soon">Coming soon · design concept</span>
          </div>
          <h3 className="mt-3 text-2xl font-semibold tracking-tight md:text-4xl">{report.title}</h3>
          <p className="mt-1 max-w-2xl text-sm text-[#F5F5F2]/70 md:text-base">{report.summary}{extra ? ` Paired with ${extra.title.toLowerCase()}.` : ""}</p>
        </div>
        <Link href={href(report.id)} className="n2-show-link" data-testid={`link-report-${report.id}`}>Open source report<ArrowUpRight className="h-4 w-4" aria-hidden /></Link>
      </header>
      <div className="n2-show-body">{children}</div>
      <p className="n2-show-foot">Fictional sample data from the real-time dashboards design concept. Not connected, not live, no release or availability implied.</p>
    </article>
  );
}

function Timeline() {
  const reduce = useReducedMotion();
  const [paused, setPaused] = useState(() => typeof document !== "undefined" && document.documentElement.dataset.heroMotion === "paused");
  useEffect(() => {
    const observer = new MutationObserver(() => setPaused(document.documentElement.dataset.heroMotion === "paused"));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-hero-motion"] });
    return () => observer.disconnect();
  }, []);
  const r = get("call-center-performance-timeline");
  if (r.body.kind !== "chart") return null;
  const { times, panels } = r.body;
  return (
    <Shell idx="01" report={r} accent="#D1F470">
      <div className="grid gap-4 lg:grid-cols-2">
        {panels.map(p => {
          const data = times.map((t, i) => Object.fromEntries([["t", t], ...p.series.map(s => [s.name, s.values[i]])]));
          return (
            <figure key={p.title} className="n2-show-panel">
              <figcaption className="text-sm font-semibold text-[#F5F5F2]/80">{p.title}</figcaption>
              <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
                {p.series.map(s => <div key={s.name}><div className="text-xs text-[#F5F5F2]/60">{s.name} · {times[0]} to {times[times.length - 1]}</div>
                  <div className="n2-show-big" style={{ color: s.color === "#B5582F" ? "#FF9A6B" : s.color === "#287B87" ? "#6FD3E0" : "#D1F470" }}>{fmt(s.values[0], p.unit)}<span className="mx-2 text-[#F5F5F2]/35">to</span>{fmt(s.values[s.values.length - 1], p.unit)}</div></div>)}
              </div>
              <div className="mt-3 h-56" role="img" aria-label={`${p.title}, sample data`}>
                <ResponsiveContainer><LineChart data={data} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="rgba(245,245,242,.08)" />
                  <XAxis dataKey="t" tick={{ fill: "rgba(245,245,242,.6)", fontSize: 12 }} tickLine={false} axisLine={false} interval={2} />
                  <YAxis domain={[0, p.max]} tickFormatter={v => fmt(v, p.unit)} tick={{ fill: "rgba(245,245,242,.6)", fontSize: 12 }} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={tip} formatter={(v: number) => fmt(v, p.unit)} />
                  {p.series.map(s => <Line key={s.name} dataKey={s.name} type="linear" strokeWidth={3.5} dot={false} strokeDasharray={s.dashed ? "6 4" : undefined}
                    stroke={s.color === "#B5582F" ? "#FF9A6B" : s.color === "#287B87" ? "#6FD3E0" : "#D1F470"} isAnimationActive={!reduce && !paused} animationDuration={1400} />)}
                </LineChart></ResponsiveContainer>
              </div>
            </figure>
          );
        })}
      </div>
    </Shell>
  );
}

function Flow({ title, total, items, warn }: { title: string; total: number; items: { label: string; value: number }[]; warn: (l: string) => boolean }) {
  return (
    <div className="n2-show-panel">
      <div className="flex items-baseline justify-between gap-2"><span className="text-sm font-semibold text-[#F5F5F2]/80">{title}</span><span className="n2-show-big !text-3xl">{total.toLocaleString()}<span className="ml-1 text-sm text-[#F5F5F2]/55">calls</span></span></div>
      <ul className="mt-3 space-y-3">
        {items.map((s, i) => { const pct = total ? (s.value / total) * 100 : 0; return (
          <li key={s.label}>
            <div className="flex justify-between gap-2 text-sm"><span>{s.label}</span><span className="tabular-nums font-semibold">{s.value.toLocaleString()} <span className="text-[#F5F5F2]/55">· {pct.toFixed(1)}%</span></span></div>
            <span className="n2-show-track"><span className="n2-show-fill" style={{ transform: `scaleX(${pct / 100})`, background: warn(s.label) ? "#FF9A6B" : "var(--acc)", animationDelay: `${i * 90}ms` }} /></span>
          </li>); })}
      </ul>
    </div>
  );
}

function Journey() {
  const r = get("call-journey");
  return (
    <Shell idx="02" report={r} accent="#6FD3E0">
      <div className="grid gap-4 lg:grid-cols-3">
        <Flow title="Inbound" total={JOURNEY.inbound} items={JOURNEY.inboundSplit} warn={l => l === "Abandoned"} />
        <Flow title="Sent to queue: outcomes" total={JOURNEY.inboundSplit[1].value} items={JOURNEY.queued} warn={l => l.startsWith("Abandoned")} />
        <Flow title="Outbound" total={JOURNEY.outbound} items={JOURNEY.outboundSplit} warn={l => l === "No answer"} />
      </div>
      <p className="mt-3 text-xs text-[#F5F5F2]/55">Percentages are of each block's total. Window: {r.window}.</p>
    </Shell>
  );
}

function Queues() {
  const ov = get("queue-overview"), rep = get("queue-report");
  if (ov.body.kind !== "kpis" || rep.body.kind !== "table") return null;
  const rows = [...rep.body.rows].sort((a, b) => Number(a.sla) - Number(b.sla));
  return (
    <Shell idx="03" report={rep} accent="#F2C14E" extra={ov}>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {ov.body.metrics.map(m => <div key={m.label} className={`n2-show-kpi ${m.tone === "warn" ? "is-warn" : ""}`}><div className="text-xs text-[#F5F5F2]/65">{m.label}</div><div className="n2-show-big">{m.value}</div>{m.detail && <div className="text-xs text-[#F5F5F2]/55">{m.detail}</div>}</div>)}
      </div>
      <div className="n2-show-panel mt-4">
        <div className="flex flex-wrap justify-between gap-2 text-sm font-semibold text-[#F5F5F2]/80"><span>SLA % by queue, lowest first</span><Link href={href(ov.id)} className="underline-offset-2 hover:underline text-[#F2C14E]" data-testid="link-report-queue-overview">Queue performance overview</Link></div>
        <ul className="mt-3 grid gap-2.5 md:grid-cols-2 md:gap-x-8">
          {rows.map((q, i) => { const sla = Number(q.sla); const low = sla < 70; return (
            <li key={String(q.queue)} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 text-sm">
              <span className="min-w-0 break-words font-semibold">{q.queue}</span>
              <span className={`tabular-nums font-bold ${low ? "text-[#FF9A6B]" : ""}`}>{sla.toFixed(1)}%</span>
              <span className="n2-show-track !mt-0 col-span-2"><span className="n2-show-fill" style={{ transform: `scaleX(${sla / 100})`, background: low ? "#FF9A6B" : "var(--acc)", animationDelay: `${i * 60}ms` }} /></span>
              <span className="col-span-2 text-xs text-[#F5F5F2]/65">{q.inqueue} waiting · Oldest wait {q.oldest}</span>
            </li>); })}
        </ul>
        <p className="mt-3 text-xs text-[#F5F5F2]/60">Coral highlights SLA below 70% for this illustration; this is a display threshold, not a configured service-level target.</p>
      </div>
    </Shell>
  );
}

export function ReportShowcase() {
  return (
    <div className="grid gap-6" data-testid="list-report-showcases">
      <div className="n2-show-disclaimer" role="note">Coming soon design concept. All three dashboards use fictional sample data from the real-time dashboards resource. They are not connected, not live and not generally available.</div>
      <Timeline /><Journey /><Queues />
    </div>
  );
}

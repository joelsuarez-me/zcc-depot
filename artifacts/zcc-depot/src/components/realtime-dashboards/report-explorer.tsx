import { useMemo, useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, Check, Link2, Search, X } from "lucide-react";
import {
  ALERT_FEED, DASHBOARDS, JOURNEY, NAV_ONLY_LABELS, REPORTS, STATUS_HISTORY, searchReports,
  type ChartPanel, type Column, type DashboardId, type Report, type Row,
} from "@/lib/realtime-reports";
import "./realtime.css";

export const REPORT_PATH = "/resources/real-time-dashboards";
export function reportHref(id: string) { return `${REPORT_PATH}?report=${id}`; }

export function ReportExplorer({ selected, onSelect }: { selected: string; onSelect: (id: string) => void }) {
  const [query, setQuery] = useState("");
  const results = useMemo(() => searchReports(query), [query]);
  const dash = DASHBOARDS.find(d => d.id === selected);
  const report = REPORTS.find(r => r.id === selected);
  const activeDash = dash?.id ?? report?.dashboard ?? "call-center-overview";
  const shown: Report[] = dash ? REPORTS.filter(r => r.dashboard === dash.id) : report ? [report] : [];

  return <div className="rt-frame overflow-hidden rounded-[1.4rem] border border-white/10 bg-[#101A15] p-2 shadow-[0_28px_80px_rgba(0,0,0,.35)]" data-testid="realtime-dashboard-preview">
    <div className="grid overflow-hidden rounded-[1rem] bg-[#F5F7F3] lg:grid-cols-[264px_minmax(0,1fr)]">
      <aside className="border-b border-white/10 bg-[#182920] p-3 text-white lg:border-b-0 lg:border-r" aria-label="Report catalog">
        <label className="relative block">
          <span className="sr-only">Search reports and metrics</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/45" aria-hidden />
          <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search reports, metrics, columns"
            data-testid="input-report-search"
            className="w-full rounded-xl border border-white/12 bg-white/[.06] py-2 pl-8 pr-8 text-xs text-white placeholder:text-white/40 outline-none focus:border-[#D1F470]" />
          {query && <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-white/60 hover:text-white"><X className="h-3.5 w-3.5" /></button>}
        </label>
        <p className="mt-2 px-1 text-[10px] text-white/45" aria-live="polite">{query ? `${results.length} of ${REPORTS.length} reports match` : `${REPORTS.length} reports across 4 dashboards + supporting views`}</p>
        <nav className="mt-2 max-h-[340px] space-y-3 overflow-y-auto pr-1 lg:max-h-[760px]" aria-label="Dashboards and reports">
          {DASHBOARDS.map(d => {
            const items = results.filter(r => r.dashboard === d.id);
            if (query && !items.length) return null;
            return <div key={d.id}>
              <button type="button" onClick={() => onSelect(d.id)} aria-current={selected === d.id ? "page" : undefined} data-testid={`button-dashboard-${d.id}`}
                className={`rt-item flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-[11px] font-bold uppercase tracking-[.08em] ${selected === d.id ? "bg-[#D1F470] text-[#11110D]" : activeDash === d.id ? "text-[#D1F470]" : "text-white/70 hover:bg-white/5 hover:text-white"}`}>
                {d.title}<span className="font-mono text-[9px] opacity-60">{REPORTS.filter(r => r.dashboard === d.id).length}</span>
              </button>
              <ul className="mt-0.5 space-y-px border-l border-white/10 pl-2 ml-2">
                {items.map(r => <li key={r.id}><button type="button" onClick={() => onSelect(r.id)} aria-current={selected === r.id ? "page" : undefined} data-testid={`button-report-${r.id}`}
                  className={`rt-item w-full rounded-md px-2 py-1 text-left text-xs ${selected === r.id ? "bg-white/12 text-[#D1F470]" : "text-white/65 hover:bg-white/5 hover:text-white"}`}>
                  {r.title}<span className="ml-1 text-[9px] text-white/35">{r.type}</span></button></li>)}
              </ul>
            </div>;
          })}
          {!results.length && <div className="rounded-xl border border-dashed border-white/15 p-3 text-xs text-white/60">
            <p className="font-semibold text-white/80">No report matches "{query}".</p>
            <p className="mt-1">Try a metric such as SLA, wrap-up, sentiment or abandon.</p>
            {NAV_ONLY_LABELS.some(l => l.toLowerCase().includes(query.toLowerCase())) && <p className="mt-2 text-[#D1F470]">This appears on the board only as a navigation label, with no report body.</p>}
          </div>}
        </nav>
      </aside>

      <div className="min-w-0 p-3 sm:p-5" role="region" aria-label="Selected report">
        <Header selected={selected} title={dash?.title ?? report?.title ?? "Report"} sub={dash ? dash.question : report?.summary ?? ""}
          crumb={DASHBOARDS.find(d => d.id === activeDash)?.title ?? ""} />
        {!shown.length ? <EmptyPick onSelect={onSelect} /> :
          <div className="mt-3 grid gap-3 xl:grid-cols-2" key={selected}>
            {shown.map(r => <ReportCard key={r.id} report={r} compact={!!dash} onSelect={onSelect} />)}
          </div>}
        <p className="mt-4 border-t border-[#17251A]/10 pt-2 text-[10px] text-[#6E7A70]">Design concept · Fictional sample values · Not connected to Zendesk, Amazon Connect or any live contact center · No release or availability implied</p>
      </div>
    </div>
  </div>;
}

function Header({ selected, title, sub, crumb }: { selected: string; title: string; sub: string; crumb: string }) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");
  const copy = async () => {
    const url = `${window.location.origin}${import.meta.env.BASE_URL.replace(/\/$/, "")}${reportHref(selected)}`;
    setCopyError("");
    try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1800); }
    catch { setCopyError("Clipboard unavailable. Copy this page’s address from your browser."); }
  };
  return <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#17251A]/10 pb-3">
    <div className="min-w-0">
      <p className="text-[10px] font-semibold uppercase tracking-[.14em] text-[#607166]">Real-time monitoring <span className="text-[#9AA79B]">/</span> {crumb}</p>
      <h3 className="mt-0.5 text-lg font-semibold tracking-tight text-[#17251A]" data-testid="text-report-title">{title}</h3>
      <p className="mt-0.5 max-w-2xl text-xs text-[#5C6B60]">{sub}</p>
    </div>
    <div className="flex items-center gap-2">
      <span className="rounded-full border border-[#17251A]/12 bg-white px-2.5 py-1 text-[10px] font-semibold text-[#45564A]">Sample data</span>
      <button type="button" onClick={copy} data-testid="button-copy-report-link" className="rt-item inline-flex items-center gap-1 rounded-full bg-[#1E3528] px-2.5 py-1 text-[10px] font-semibold text-[#D1F470] hover:bg-[#2b4a37]">
        {copied ? <Check className="h-3 w-3" aria-hidden /> : <Link2 className="h-3 w-3" aria-hidden />}{copied ? "Link copied" : "Copy link"}
      </button>
      {copyError && <p role="status" className="max-w-48 text-xs text-[#8F3A1E]">{copyError}</p>}
    </div>
  </div>;
}

function EmptyPick({ onSelect }: { onSelect: (id: string) => void }) {
  return <div className="mt-6 rounded-2xl border border-dashed border-[#17251A]/20 bg-white p-6 text-center">
    <p className="text-sm font-semibold text-[#17251A]">That report link does not match this concept.</p>
    <p className="mt-1 text-xs text-[#5C6B60]">Pick a dashboard to continue.</p>
    <div className="mt-3 flex flex-wrap justify-center gap-2">{DASHBOARDS.map(d => <button key={d.id} type="button" onClick={() => onSelect(d.id)} className="rt-item rounded-full bg-[#EAF2E6] px-3 py-1 text-xs font-semibold text-[#355B3A] hover:bg-[#D1F470]">{d.title}</button>)}</div>
  </div>;
}

function ReportCard({ report, compact, onSelect }: { report: Report; compact: boolean; onSelect: (id: string) => void }) {
  const wide = report.body.kind === "table" || report.body.kind === "journey" || !compact;
  return <article className={`rt-card min-w-0 rounded-xl border border-[#17251A]/10 bg-white p-3 ${wide ? "xl:col-span-2" : ""}`} data-testid={`card-report-${report.id}`}>
    <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
      <div className="min-w-0">
        {compact ? <button type="button" onClick={() => onSelect(report.id)} className="text-left text-sm font-semibold text-[#17251A] underline-offset-2 hover:underline">{report.title}</button>
          : <h4 className="text-sm font-semibold text-[#17251A]">{report.title}</h4>}
        {compact && <p className="text-[11px] text-[#6B786E]">{report.summary}</p>}
      </div>
      <span className="flex gap-1 text-[9px] font-semibold uppercase tracking-wide">
        <span className="rounded bg-[#EEF2EC] px-1.5 py-0.5 text-[#4C5D50]">{report.type}</span>
        {report.window && <span className="rounded bg-[#F3F0E6] px-1.5 py-0.5 text-[#6B5A2A]">{report.window}</span>}
      </span>
    </div>
    <Body report={report} />
  </article>;
}

function Body({ report }: { report: Report }) {
  const b = report.body;
  switch (b.kind) {
    case "kpis": return <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
      {b.metrics.map(m => <div key={m.label} className={`rounded-lg border px-2.5 py-2 ${m.tone === "warn" ? "border-[#E7C9A0] bg-[#FFF8EC]" : "border-[#17251A]/8 bg-[#F7F9F6]"}`}>
        <p className="text-[10px] font-semibold text-[#647166]">{m.label}</p>
        <p className="mt-0.5 text-xl font-semibold tracking-tight text-[#17251A]">{m.value}</p>
        {m.detail && <p className="text-[10px] text-[#7A877C]">{m.detail}</p>}
      </div>)}
    </div>;
    case "table": return <>
      <SortableTable columns={b.columns} rows={b.rows} label={report.title} />
      {b.actions && <ConceptActions actions={b.actions} />}
      {b.footnote && <p className="mt-1.5 text-[10px] text-[#6E7A70]">{b.footnote}</p>}
    </>;
    case "chart": return <div className="grid gap-3 md:grid-cols-2">{b.panels.map(p => <LineChart key={p.title} panel={p} times={b.times} />)}</div>;
    case "journey": return <Journey />;
    case "status-history": return <StatusHistory />;
    case "feed": return <Feed />;
    case "doc": return <dl className="grid gap-2 sm:grid-cols-2">{b.points.map(p => <div key={p.title} className="rounded-lg border border-dashed border-[#17251A]/20 bg-[#FAFBF8] p-2.5">
      <dt className="text-xs font-semibold text-[#17251A]">{p.title}</dt><dd className="mt-0.5 text-[11px] leading-relaxed text-[#56655A]">{p.text}</dd></div>)}</dl>;
  }
}

function ConceptActions({ actions }: { actions: string[] }) {
  return <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[10px]">
    <span className="font-semibold text-[#6E7A70]">Concept actions (not functional):</span>
    {actions.map(a => <span key={a} className="rounded-full border border-dashed border-[#17251A]/25 px-2 py-0.5 text-[#56655A]">{a}</span>)}
  </div>;
}

const toneFor = (v: string | number) => {
  const s = String(v);
  if (/^(Negative)$/.test(s)) return "bg-[#FBE7DF] text-[#8F3A1E]";
  if (/^(Positive|Available|Active)$/.test(s)) return "bg-[#E8F6D5] text-[#355B3A]";
  if (/^(On call)$/.test(s)) return "bg-[#E1F3F5] text-[#24616B]";
  if (/^(In wrap-up|Neutral|Paused)$/.test(s)) return "bg-[#F1EEE4] text-[#5E5530]";
  if (/^(On lunch|Away|In a meeting|Draft)$/.test(s)) return "bg-[#F3ECFF] text-[#644D9B]";
  return "";
};

function parseSort(v: string | number) {
  if (typeof v === "number") return v;
  if (/^\d+(:\d+)+/.test(v)) return v.split(/[: ]/).filter(x => /^\d+$/.test(x)).reduce((a, x) => a * 60 + Number(x), 0);
  const n = parseFloat(v); return Number.isNaN(n) ? v.toLowerCase() : n;
}

export function SortableTable({ columns, rows, label }: { columns: Column[]; rows: Row[]; label: string }) {
  const [sort, setSort] = useState<{ key: string; dir: 1 | -1 } | null>(null);
  const [filter, setFilter] = useState("");
  const view = useMemo(() => {
    const f = filter.trim().toLowerCase();
    const list = f ? rows.filter(r => Object.values(r).join(" ").toLowerCase().includes(f)) : [...rows];
    if (sort) list.sort((a, b) => { const x = parseSort(a[sort.key]), y = parseSort(b[sort.key]); return (x < y ? -1 : x > y ? 1 : 0) * sort.dir; });
    return list;
  }, [rows, sort, filter]);
  return <div>
    {rows.length > 4 && <label className="relative mb-1.5 block max-w-xs"><span className="sr-only">Filter rows in {label}</span>
      <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-[#7A877C]" aria-hidden />
      <input value={filter} onChange={e => setFilter(e.target.value)} placeholder="Filter rows" className="w-full rounded-lg border border-[#17251A]/12 bg-[#FAFBF8] py-1 pl-7 pr-2 text-[11px] outline-none focus:border-[#527654]" /></label>}
    <div className="overflow-x-auto rounded-lg border border-[#17251A]/8" tabIndex={0} role="group" aria-label={`${label} table, scrolls horizontally`}>
      <table className="w-full min-w-max text-left text-[11px]">
        <caption className="sr-only">{label} (sample data)</caption>
        <thead className="bg-[#F3F6F1] text-[10px] text-[#5F6E63]"><tr>{columns.map(c => {
          const on = sort?.key === c.key;
          const Icon = on ? (sort!.dir === 1 ? ArrowUp : ArrowDown) : ArrowUpDown;
          return <th key={c.key} scope="col" aria-sort={on ? (sort!.dir === 1 ? "ascending" : "descending") : "none"} className={`px-2 py-1.5 font-semibold ${c.numeric ? "text-right" : ""}`}>
            <button type="button" onClick={() => setSort(on ? { key: c.key, dir: sort!.dir === 1 ? -1 : 1 } : { key: c.key, dir: c.numeric || c.mono ? -1 : 1 })}
              className="rt-item inline-flex items-center gap-1 whitespace-nowrap rounded px-0.5 hover:text-[#17251A]">{c.label}<Icon className={`h-2.5 w-2.5 ${on ? "text-[#17251A]" : "opacity-40"}`} aria-hidden /></button></th>;
        })}</tr></thead>
        <tbody>{view.map((r, i) => <tr key={i} className="rt-row border-t border-[#17251A]/6">{columns.map(c => {
          const v = r[c.key]; const tone = toneFor(v);
          return <td key={c.key} className={`whitespace-nowrap px-2 py-1.5 ${c.numeric ? "text-right tabular-nums" : ""} ${c.mono ? "font-mono text-[10.5px]" : ""} ${c.key === columns[0].key ? "font-semibold text-[#2C3A30]" : "text-[#4A594E]"} ${c.key === "alerts" && Number(v) > 0 ? "font-bold text-[#A2361F]" : ""}`}>
            {tone ? <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${tone}`}>{v}</span> : v}</td>;
        })}</tr>)}</tbody>
      </table>
      {!view.length && <p className="px-3 py-5 text-center text-xs text-[#6E7A70]">No sample rows match "{filter}". <button type="button" className="font-semibold underline" onClick={() => setFilter("")}>Clear filter</button></p>}
    </div>
  </div>;
}

function fmt(v: number, unit: ChartPanel["unit"]) {
  if (unit === "%") return `${v}%`;
  if (unit === "s") return `${Math.floor(v / 60)}:${String(v % 60).padStart(2, "0")}`;
  return String(v);
}

function LineChart({ panel, times }: { panel: ChartPanel; times: string[] }) {
  const W = 320, H = 130, L = 34, B = 18, T = 6, R = 8;
  const x = (i: number) => L + (i * (W - L - R)) / (times.length - 1);
  const y = (v: number) => T + (1 - v / panel.max) * (H - T - B);
  const ticks = [0, panel.max / 2, panel.max];
  return <figure className="min-w-0">
    <figcaption className="flex flex-wrap items-center justify-between gap-1 text-[11px] font-semibold text-[#34453A]">{panel.title}
      <span className="flex flex-wrap gap-2 text-[10px] font-normal text-[#5C6B60]">{panel.series.map(s => <span key={s.name} className="inline-flex items-center gap-1"><span className="h-0.5 w-3" style={{ background: s.color }} />{s.name} {fmt(s.values[s.values.length - 1], panel.unit)}</span>)}</span>
    </figcaption>
    <svg viewBox={`0 0 ${W} ${H}`} className="mt-1 h-auto w-full" role="img" aria-label={`${panel.title}, sample data. ${panel.series.map(s => `${s.name} from ${fmt(s.values[0], panel.unit)} to ${fmt(s.values[s.values.length - 1], panel.unit)}`).join("; ")}.`}>
      {ticks.map(t => <g key={t}><line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke="#E4EAE2" /><text x={L - 4} y={y(t) + 3} textAnchor="end" fontSize="8" fill="#7F8B81">{fmt(t, panel.unit)}</text></g>)}
      {times.map((t, i) => i % 3 === 0 || i === times.length - 1 ? <text key={t} x={x(i)} y={H - 4} textAnchor="middle" fontSize="8" fill="#7F8B81">{t}</text> : null)}
      {panel.series.map(s => <g key={s.name}>
        <polyline fill="none" stroke={s.color} strokeWidth="2" strokeDasharray={s.dashed ? "4 3" : undefined} strokeLinejoin="round" points={s.values.map((v, i) => `${x(i)},${y(v)}`).join(" ")} />
        <circle cx={x(s.values.length - 1)} cy={y(s.values[s.values.length - 1])} r="2.5" fill={s.color} />
      </g>)}
    </svg>
    <details className="text-[10px] text-[#5C6B60]"><summary className="cursor-pointer">Data table</summary>
      <div className="overflow-x-auto"><table className="mt-1 min-w-max"><thead><tr><th className="pr-2 text-left">Time</th>{panel.series.map(s => <th key={s.name} className="pr-2 text-right">{s.name}</th>)}</tr></thead>
        <tbody>{times.map((t, i) => <tr key={t}><td className="pr-2 font-mono">{t}</td>{panel.series.map(s => <td key={s.name} className="pr-2 text-right">{fmt(s.values[i], panel.unit)}</td>)}</tr>)}</tbody></table></div>
    </details>
  </figure>;
}

function Bar({ label, value, total, color }: { label: string; value: number; total: number; color: string }) {
  const pct = (value / total) * 100;
  return <div className="grid grid-cols-[minmax(110px,150px)_1fr_auto] items-center gap-2 text-[11px]">
    <span className="truncate text-[#34453A]">{label}</span>
    <span className="h-2 overflow-hidden rounded-full bg-[#EEF1EC]"><span className="rt-bar block h-full rounded-full" style={{ width: `${Math.max(pct, 0.8)}%`, background: color }} /></span>
    <span className="w-24 text-right tabular-nums text-[#4A594E]">{value.toLocaleString()} · {pct.toFixed(1)}%</span>
  </div>;
}

function Journey() {
  const queued = JOURNEY.inboundSplit[1].value;
  const Block = ({ title, total, children }: { title: string; total: string; children: ReactNode }) => <div className="rounded-lg bg-[#F7F9F6] p-2.5">
    <p className="mb-1.5 flex justify-between text-[11px] font-semibold text-[#17251A]">{title}<span className="tabular-nums text-[#5C6B60]">{total}</span></p><div className="space-y-1.5">{children}</div></div>;
  return <div className="grid gap-2 lg:grid-cols-3">
    <Block title="Inbound" total={`${JOURNEY.inbound.toLocaleString()} calls`}>{JOURNEY.inboundSplit.map(s => <Bar key={s.label} {...s} total={JOURNEY.inbound} color={s.label === "Abandoned" ? "#B5582F" : s.label === "AI resolved" ? "#287B87" : "#4D7952"} />)}</Block>
    <Block title="Sent to queue: outcomes" total={`${queued.toLocaleString()} calls`}>{JOURNEY.queued.map(s => <Bar key={s.label} {...s} total={queued} color={s.label.startsWith("Abandoned") ? "#B5582F" : "#4D7952"} />)}</Block>
    <Block title="Outbound" total={`${JOURNEY.outbound} calls`}>{JOURNEY.outboundSplit.map(s => <Bar key={s.label} {...s} total={JOURNEY.outbound} color={s.label === "No answer" ? "#9B712D" : "#4D7952"} />)}</Block>
    <p className="text-[10px] text-[#6E7A70] lg:col-span-3">Percentages are of each block's total. AI resolved is the board's "Self-served by AI" outcome. Inbound branches sum to 1,284; queue outcomes sum to 1,040.</p>
  </div>;
}

function StatusHistory() {
  const [tab, setTab] = useState<"Status" | "Tickets" | "Alerts">("Status");
  return <div>
    <div className="mb-2 flex flex-wrap items-center gap-3 rounded-lg bg-[#F7F9F6] p-2 text-[11px]">
      <span className="grid h-8 w-8 place-items-center rounded-full bg-[#E9F0E6] text-[10px] font-bold text-[#355B3A]">PR</span>
      <span><span className="block font-semibold text-[#17251A]">Priya Raman</span><span className="text-[#6B786E]">Billing and invoicing · from the human agents report</span></span>
      <span className="ml-auto rounded-full bg-[#F3ECFF] px-2 py-0.5 text-[10px] font-semibold text-[#644D9B]">On lunch · 1:04:12</span>
    </div>
    <div role="tablist" aria-label="Agent detail" className="mb-2 flex gap-1">{(["Status", "Tickets", "Alerts"] as const).map(t =>
      <button key={t} role="tab" type="button" aria-selected={tab === t} onClick={() => setTab(t)} className={`rt-item rounded-full px-2.5 py-1 text-[11px] font-semibold ${tab === t ? "bg-[#1E3528] text-[#D1F470]" : "bg-[#EEF2EC] text-[#4C5D50] hover:bg-[#E2EADF]"}`}>{t}</button>)}</div>
    <div role="tabpanel" aria-label={tab}>
      {tab === "Status" && <ol className="space-y-1">{STATUS_HISTORY.map((s, i) => <li key={i} className="rt-row grid grid-cols-[110px_1fr_auto] items-center gap-2 rounded-md px-2 py-1 text-[11px]">
        <span className={`w-fit rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${toneFor(s.status) || "bg-[#EEF2EC] text-[#4C5D50]"}`}>{s.status}</span>
        <span className="font-mono text-[10.5px] text-[#5C6B60]">{s.at}</span><span className="font-mono text-[10.5px] text-[#34453A]">{s.duration}</span></li>)}</ol>}
      {tab === "Tickets" && <SortableTable label="Agent tickets" columns={[{ key: "ticket", label: "Ticket ID", mono: true }, { key: "intent", label: "Intent" }, { key: "talk", label: "Talk time", mono: true }]}
        rows={[{ ticket: "#48170", intent: "Partner onboarding (missed)", talk: "00:00" }, { ticket: "#48152", intent: "Invoice correction", talk: "06:14" }, { ticket: "#48139", intent: "Refund status", talk: "04:02" }]} />}
      {tab === "Alerts" && <p className="rounded-lg border border-[#E7C9A0] bg-[#FFF8EC] p-2 text-[11px] text-[#6B4A16]">Agent On lunch &gt; 1h triggered at 14:21:48 (sample). Matches the configured alert in Alert management.</p>}
    </div>
  </div>;
}

function Feed() {
  const [tab, setTab] = useState<"Alerts" | "Updates">("Alerts");
  const [dismissed, setDismissed] = useState<string[]>([]);
  const items = ALERT_FEED.filter(a => (tab === "Alerts" ? a.scope !== "Update" : a.scope === "Update") && !dismissed.includes(a.ticket));
  return <div>
    <div role="tablist" aria-label="Activity feed" className="mb-2 flex items-center gap-1">{(["Alerts", "Updates"] as const).map(t =>
      <button key={t} role="tab" type="button" aria-selected={tab === t} onClick={() => setTab(t)} className={`rt-item rounded-full px-2.5 py-1 text-[11px] font-semibold ${tab === t ? "bg-[#1E3528] text-[#D1F470]" : "bg-[#EEF2EC] text-[#4C5D50] hover:bg-[#E2EADF]"}`}>{t}</button>)}
      {!!dismissed.length && <button type="button" onClick={() => setDismissed([])} className="ml-auto text-[10px] font-semibold text-[#355B3A] underline">Restore {dismissed.length} hidden</button>}
    </div>
    <ul className="space-y-1.5">{items.map(a => <li key={a.ticket} className="rt-row grid grid-cols-[42px_1fr_auto] items-start gap-2 rounded-lg border border-[#17251A]/8 p-2 text-[11px]">
      <span className="font-mono text-[10.5px] text-[#6E7A70]">{a.time}</span>
      <span><span className="font-semibold text-[#17251A]">{a.type}</span> <span className="font-mono text-[10px] text-[#5C6B60]">{a.ticket}</span><span className="block text-[#56655A]">{a.summary}</span></span>
      <span className="flex gap-1"><span className="rounded-full border border-dashed border-[#17251A]/25 px-1.5 py-0.5 text-[10px] text-[#6E7A70]" title="Concept only">Listen</span>
        <button type="button" onClick={() => setDismissed(d => [...d, a.ticket])} className="rt-item rounded-full bg-[#EEF2EC] px-1.5 py-0.5 text-[10px] font-semibold text-[#4C5D50] hover:bg-[#D1F470]" aria-label={`Hide ${a.type} alert from this preview`}>Dismiss</button></span>
    </li>)}</ul>
    {!items.length && <p className="rounded-lg border border-dashed border-[#17251A]/20 p-4 text-center text-[11px] text-[#6E7A70]">Nothing left in {tab}. Dismiss only hides items in this preview.</p>}
  </div>;
}

export function DashboardIndex({ onSelect }: { onSelect: (id: DashboardId | string) => void }) {
  return <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
    {DASHBOARDS.slice(0, 4).map((d, i) => <article key={d.id} className="rt-card rounded-2xl border border-[#203524]/10 bg-[#FBFBF8] p-4">
      <div className="flex items-center justify-between"><span className="font-mono text-xs text-[#203524]/45">0{i + 1}</span><span className="text-[10px] font-semibold uppercase tracking-wide text-[#4C5D50]">{d.short}</span></div>
      <h3 className="mt-2 text-base font-semibold tracking-tight text-[#17251A]">{d.title}</h3>
      <p className="mt-1 text-xs leading-relaxed text-[#11110D]/60">{d.question}</p>
      <ul className="mt-2 space-y-0.5">{REPORTS.filter(r => r.dashboard === d.id).map(r => <li key={r.id}>
        <a href={`${import.meta.env.BASE_URL.replace(/\/$/, "")}${reportHref(r.id)}#preview`} onClick={e => { e.preventDefault(); onSelect(r.id); }} className="text-xs text-[#355B3A] underline-offset-2 hover:underline">{r.title}</a></li>)}</ul>
    </article>)}
  </div>;
}

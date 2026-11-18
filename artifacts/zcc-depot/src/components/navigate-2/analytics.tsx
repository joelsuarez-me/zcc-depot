import { useEffect, useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useReducedMotion } from "framer-motion";
import { analyticsFor, SAMPLE_LEADS } from "./model";
import { ResetBtn, SimFlag, SimFrame, useCountUp } from "./shared";

const C = ["#203524", "#17494D", "#9DBB4A", "#E9A23B", "#8C9282"];
const tip = { borderRadius: 12, border: "1px solid rgba(17,17,13,.1)", background: "#FBFBF8", fontSize: 12 };

function Kpi({ label, value, suffix = "", decimals = 0, testId }: { label: string; value: number; suffix?: string; decimals?: number; testId: string }) {
  const v = useCountUp(value);
  return (
    <div className="n2-card !p-4">
      <div className="text-xs text-[#11110D]/60">{label}</div>
      <div className="mt-1 text-2xl font-semibold tabular-nums md:text-3xl" data-testid={testId}>{v.toFixed(decimals)}{suffix}</div>
    </div>
  );
}

export function Analytics() {
  const reduce = useReducedMotion();
  const [gen, setGen] = useState(0);
  const [loading, setLoading] = useState(false);
  const a = useMemo(() => analyticsFor(SAMPLE_LEADS), []);
  useEffect(() => { if (!loading) return; const t = window.setTimeout(() => setLoading(false), 450); return () => window.clearTimeout(t); }, [loading]);
  const reset = () => { setLoading(true); setGen(g => g + 1); };
  return (
    <SimFrame title="Supervisor analytics" testId="sim-analytics" flag={<SimFlag>Sample data · 100 seeded leads</SimFlag>} actions={<ResetBtn label="Reset Demo Data" onClick={reset} testId="button-an-reset" />}>
      {loading ? (
        <div className="grid gap-3" aria-busy="true" data-testid="state-an-loading">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{Array.from({ length: 8 }).map((_, i) => <div key={i} className="n2-skel h-20" />)}</div>
          <div className="n2-skel h-56" />
        </div>
      ) : (
        <div key={gen}>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Kpi label="Total leads received" value={a.total} testId="kpi-total" />
            <Kpi label="Median speed-to-lead" value={a.medianSpeed} suffix="s" testId="kpi-speed" />
            <Kpi label="Lead connection rate" value={a.connectionRate} suffix="%" decimals={1} testId="kpi-connection" />
            <Kpi label="Routing accuracy" value={a.routingAccuracy} suffix="%" decimals={1} testId="kpi-routing" />
            <Kpi label="Missed opportunities" value={a.missed} testId="kpi-missed" />
            <Kpi label="Agents available" value={a.available} testId="kpi-available" />
            <Kpi label="Callback completion" value={a.callbackCompletion} suffix="%" decimals={1} testId="kpi-callback" />
            <Kpi label="Qualified appointments" value={a.appointments} testId="kpi-appointments" />
          </div>
          <div className="mt-4 grid gap-3 lg:grid-cols-2">
            <div className="n2-card">
              <h4 className="text-sm font-semibold">Lead distribution and performance by agent</h4>
              <div className="mt-2 h-60"><ResponsiveContainer><BarChart data={a.agentStats} margin={{ top: 6, right: 6, left: -20, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="rgba(17,17,13,.08)" /><XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={11} /><YAxis domain={[0, "auto"]} allowDecimals={false} tickLine={false} axisLine={false} fontSize={11} />
                <Tooltip contentStyle={tip} /><Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="leads" name="Leads" fill={C[0]} radius={[5, 5, 0, 0]} isAnimationActive={!reduce} /><Bar dataKey="connected" name="Connected" fill={C[1]} radius={[5, 5, 0, 0]} isAnimationActive={!reduce} /><Bar dataKey="appointments" name="Appointments" fill={C[2]} radius={[5, 5, 0, 0]} isAnimationActive={!reduce} />
              </BarChart></ResponsiveContainer></div>
            </div>
            <div className="n2-card">
              <h4 className="text-sm font-semibold">Routing outcome breakdown</h4>
              <div className="mt-2 h-60"><ResponsiveContainer><PieChart>
                <Pie data={a.outcomes} dataKey="value" nameKey="name" innerRadius="55%" outerRadius="85%" paddingAngle={2} stroke="#FBFBF8" isAnimationActive={!reduce}>{a.outcomes.map((_, i) => <Cell key={i} fill={C[i % C.length]} />)}</Pie>
                <Tooltip contentStyle={tip} formatter={(v: number) => [`${v} leads`, ""]} /><Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart></ResponsiveContainer></div>
            </div>
          </div>
          <div className="n2-card mt-3">
            <h4 className="text-sm font-semibold">Lead-to-appointment funnel</h4>
            <ol className="mt-3 space-y-2" data-testid="list-funnel">
              {a.funnel.map((f, i) => {
                const pct = a.funnel[0].value ? (f.value / a.funnel[0].value) * 100 : 0;
                return (
                  <li key={f.name} className="grid grid-cols-[7.5rem_minmax(0,1fr)_3.5rem] items-center gap-3 text-sm">
                    <span className="truncate">{f.name}</span>
                    <span className="h-7 overflow-hidden rounded-lg bg-[#11110D]/6"><span className="block h-full origin-left rounded-lg transition-transform duration-700 motion-reduce:transition-none" style={{ transform: `scaleX(${pct / 100})`, background: C[i % C.length] }} /></span>
                    <span className="mono text-right">{f.value}</span>
                  </li>
                );
              })}
            </ol>
          </div>
          <p className="mt-3 text-xs text-[#11110D]/55">Illustrative sample data generated from a fixed seed. Every chart reads the same 100-lead dataset. Not customer data and not a benchmark.</p>
        </div>
      )}
    </SimFrame>
  );
}

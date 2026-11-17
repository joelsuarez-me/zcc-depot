import { useCallback, useEffect, useRef } from "react";
import { ArrowDownRight } from "lucide-react";
import { useLocation, useSearch } from "wouter";
import { Note, PageHero, Section, SectionHead } from "@/components/kit";
import { DashboardIndex, REPORT_PATH, ReportExplorer, reportHref } from "@/components/realtime-dashboards/report-explorer";
import { DASHBOARDS, NAV_ONLY_LABELS, REPORTS, findReport } from "@/lib/realtime-reports";

const DEFAULT_VIEW = "call-center-overview";

function scrollToReport() {
  const target = window.matchMedia("(max-width: 1023px)").matches
    ? document.querySelector<HTMLElement>('[aria-label="Selected report"]')
    : document.getElementById("preview");
  target?.scrollIntoView({ block: "start" });
}

export default function ResourceRealtimeDashboards() {
  const search = useSearch();
  const [, navigate] = useLocation();
  const param = new URLSearchParams(search).get("report");
  const selected = param ?? DEFAULT_VIEW;
  const scrolled = useRef(false);

  useEffect(() => {
    const previous = document.title;
    const r = findReport(param) ?? DASHBOARDS.find(d => d.id === param);
    document.title = `${r ? `${r.title} · ` : ""}Real-time Dashboards (Coming Soon) | ZCC Depot`;
    return () => { document.title = previous; };
  }, [param]);

  useEffect(() => {
    if (param && !scrolled.current) {
      scrolled.current = true;
      requestAnimationFrame(scrollToReport);
    }
  }, [param]);

  const select = useCallback((id: string) => {
    navigate(reportHref(id));
    requestAnimationFrame(() => {
      const el = document.getElementById("preview");
      if (window.matchMedia("(max-width: 1023px)").matches || (el && el.getBoundingClientRect().top < -200)) scrollToReport();
    });
  }, [navigate]);

  return <>
    <PageHero eyebrow="Resources · Coming soon" title={<>Real-time <span className="serif italic text-[#D1F470]">Dashboards</span></>}
      lede="A design concept for voice-only real-time monitoring: four dashboards, every report and list from the concept board, and the alerting and sharing ideas around them.">
      <a href="#preview" className="rounded-full bg-[#D1F470] px-5 py-3 text-sm font-semibold text-[#11110D]">Explore the reports<ArrowDownRight className="ml-2 inline h-4 w-4" aria-hidden /></a>
      <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white/85"><span className="h-2 w-2 rounded-full bg-[#D1F470]" />Design concept</span>
    </PageHero>

    <Section tone="ink" id="preview">
      <SectionHead dark permalinkId="preview" eyebrow="Interactive concept preview" title={<>Every report on the board.<br /><span className="text-[#D1F470]">One link each.</span></>}
        lede={`Search ${REPORTS.length} reports and lists by name, metric or column. Each selection has its own link that survives reload. All people, numbers and tickets are sample data.`} />
      <ReportExplorer selected={selected} onSelect={select} />
      <p className="mt-2 text-xs leading-relaxed text-white/55">Link format: <span className="font-mono text-white/75">{REPORT_PATH}?report=&lt;report-id&gt;</span>. Monitoring, status and routing actions are labeled as concepts and do nothing here.</p>
    </Section>

    <Section tone="white" id="dashboard-views">
      <SectionHead permalinkId="dashboard-views" eyebrow="Four dashboards, one drill-down model" title="See where attention is needed"
        lede="Call center overview is the health snapshot. If something turns red, a supervisor drills into agents, calls or queues." />
      <DashboardIndex onSelect={select} />
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <div className="rounded-2xl border border-[#203524]/10 bg-[#F5F5F2] p-4">
          <h3 className="text-sm font-semibold text-[#17251A]">Supporting views</h3>
          <ul className="mt-1.5 flex flex-wrap gap-1.5">{REPORTS.filter(r => r.dashboard === "supporting").map(r =>
            <li key={r.id}><button type="button" onClick={() => select(r.id)} className="room-tag is-link">{r.title}</button></li>)}</ul>
        </div>
        <div className="rounded-2xl border border-dashed border-[#203524]/20 p-4" data-testid="text-nav-only-labels">
          <h3 className="text-sm font-semibold text-[#17251A]">Navigation-only labels in the source</h3>
          <p className="mt-1 text-xs leading-relaxed text-[#11110D]/60">These appear only as app navigation on the board, with no report body, so they are not illustrated here: {NAV_ONLY_LABELS.join(", ")}.</p>
        </div>
      </div>
      <Note>This is a design concept of a possible future dashboard experience. It does not indicate release, availability, metric definitions or refresh behavior, and it is not connected to any live system. Alerts, Slack or email recipients, role changes and call monitoring actions are described, not performed.</Note>
    </Section>
  </>;
}

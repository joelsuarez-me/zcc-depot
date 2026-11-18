import { useEffect, useState } from "react";
import { getGetCommunityMonitorStatusQueryKey, useGetCommunityMonitorStatus, type CommunityMonitorStatus } from "@workspace/api-client-react";
import { Activity, ExternalLink, Inbox, RefreshCw, ShieldAlert, ShieldCheck, Mail, AlertTriangle } from "lucide-react";
import { PageHero } from "@/components/kit";
import { RoomSection } from "@/components/room-kit";

const panel = "min-w-0 rounded-2xl border border-[#11110D]/15 bg-white p-5 shadow-sm";
const fmt = (value: string | null) => value ? new Date(value).toLocaleString() : "Never";
const tabs = [{ id: "activity", label: "Recent posts" }, { id: "alerts", label: "Alert history" }, { id: "settings", label: "Configuration" }] as const;

export default function CommunityMonitor() {
  const [tab, setTab] = useState<(typeof tabs)[number]["id"]>("activity");
  const q = useGetCommunityMonitorStatus({
    query: { queryKey: getGetCommunityMonitorStatusQueryKey(), retry: false, staleTime: 0, gcTime: 0 },
    request: { credentials: "include", headers: { "X-Depot-Mode": "presenter" } },
  });
  useEffect(() => {
    const priorTitle = document.title;
    document.title = "Community Monitor | ZCC Depot";
    const contents = [
      ["description", "Community Monitor setup for authorized presenters. Gmail, AI summaries and outbound email remain disabled until configured."],
      ["og:title", "Community Monitor | ZCC Depot"],
      ["og:description", "Community monitoring setup and configuration status."],
      ["robots", "noindex, nofollow, noarchive"],
    ].map(([key, value]) => {
      const attribute = key.startsWith("og:") ? "property" : "name";
      const found = document.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
      const el = found ?? document.createElement("meta");
      const previous = el.content;
      if (!found) { el.setAttribute(attribute, key); document.head.appendChild(el); }
      el.content = value;
      return { el, previous, created: !found };
    });
    return () => {
      document.title = priorTitle;
      contents.forEach(({ el, previous, created }) => { if (created) el.remove(); else el.content = previous; });
    };
  }, []);
  const data = q.isError ? undefined : q.data;
  const errorStatus = (q.error as { status?: number } | null)?.status;
  const error = errorStatus === 401 ? "Your session has ended. Sign in again to access the monitor."
    : errorStatus === 403 ? "Signed-in Presenter access is required. Return to Presenter Mode to continue."
    : "Unable to retrieve monitor status. Try refreshing; monitoring remains disabled.";

  return <>
    <PageHero eyebrow="Resources · Community Monitor" title="Community Monitor" lede="Review community notification setup in one place. Gmail monitoring, AI summaries and email alerts are disabled until approved connections are configured.">
      <a className="room-chip" href="#monitor-dashboard">Open dashboard</a>
      <a className="room-chip" href="https://www.linkedin.com/groups/12777365" target="_blank" rel="noopener noreferrer">Open LinkedIn group <ExternalLink size={14} aria-hidden /></a>
    </PageHero>
    <div className="mx-auto max-w-7xl px-5 md:px-8">
      <RoomSection id="monitor-dashboard" eyebrow="Community intelligence" title="LinkedIn Community Monitor" lede="Authorized email notifications only. This is not a LinkedIn API or scraping integration; email notifications may not cover every group post.">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2" role="status">
            <span className={`inline-block h-3 w-3 rounded-full ${data?.connected ? "bg-emerald-600" : "bg-amber-600"}`} aria-hidden />
            <strong>{q.isPending ? "Checking status…" : q.isError ? "Status unavailable" : data?.connected ? "Connected" : "Setup required"}</strong>
          </div>
          <button type="button" onClick={() => void q.refetch()} disabled={q.isFetching} className="depot-btn depot-btn-outline" data-testid="button-refresh-monitor"><RefreshCw size={15} aria-hidden />{q.isFetching ? "Checking…" : "Refresh status"}</button>
        </div>
        {q.isError && <div role="alert" className="mb-4 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-900" data-testid="monitor-error">{error}</div>}
        {data && <>
          <div className="mb-5 flex gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950" role="note" data-testid="monitor-disabled-notice"><AlertTriangle className="shrink-0" size={19} aria-hidden /><p>{data.warning}</p></div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[{ icon: Inbox, label: "Detected posts", value: String(data.posts.length) }, { icon: Mail, label: "Alert records", value: String(data.alerts.length) }, { icon: Activity, label: "Last check", value: fmt(data.lastCheck) }, { icon: ShieldCheck, label: "Group ID", value: data.groupId }].map(k =>
              <div key={k.label} className={panel}><k.icon size={21} className="mb-3 text-[#168767]" aria-hidden /><p className="text-xs uppercase tracking-wide text-[#11110D]/65">{k.label}</p><p className="mt-1 break-words text-xl font-semibold">{k.value}</p></div>)}
          </div>
          <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Monitor sections">
            {tabs.map(t => <button type="button" key={t.id} aria-pressed={tab === t.id} aria-controls="monitor-content" onClick={() => setTab(t.id)} className={`rounded-full px-5 py-2 text-sm font-semibold ${tab === t.id ? "bg-[#11110D] text-white" : "border border-[#11110D]/20 bg-white"}`} data-testid={`monitor-${t.id}`}>{t.label}</button>)}
          </div>
          <div id="monitor-content" className="mt-4">
            {tab === "activity" && <div className="space-y-3">{data.posts.length === 0
              ? <div className={panel}><Inbox size={28} className="mb-3 opacity-50" aria-hidden /><h3 className="font-semibold">No verified posts yet</h3><p className="mt-2 text-sm text-[#11110D]/70">Once configured, only approved mailbox notifications verified as belonging to this group will appear here.</p></div>
              : data.posts.map(post => <article className={panel} key={post.id}><div className="flex flex-wrap items-center justify-between gap-2"><strong>{post.author || "Author not available"}</strong><span className="text-xs text-[#11110D]/60">{fmt(post.receivedAt)}</span></div><p className="my-3 text-sm">{post.summary || post.excerpt || "No excerpt available"}</p><p className="mb-2 text-xs text-[#11110D]/60">{post.status}</p>{safePostUrl(post.url) ? <a className="text-sm font-semibold text-[#086d54] underline" href={post.url!} rel="noopener noreferrer" target="_blank">View original post <ExternalLink size={13} className="inline" aria-hidden /></a> : <span className="text-xs text-[#11110D]/60">Direct post URL unavailable</span>}</article>)}</div>}
            {tab === "alerts" && <div className={panel}><h3 className="mb-3 font-semibold">Delivery history</h3>{data.alerts.length === 0 ? <p className="text-sm text-[#11110D]/70">No alerts have been sent. Outbound email is disabled until approved delivery is configured.</p> : <div className="space-y-3">{data.alerts.map(a => <div className="flex flex-wrap justify-between gap-2 border-b pb-2 text-sm" key={a.id}><span>Post {a.postId}</span><span>{a.status} · {fmt(a.at)}</span></div>)}</div>}</div>}
            {tab === "settings" && <Configuration data={data} />}
          </div>
        </>}
      </RoomSection>
    </div>
  </>;
}

function Configuration({ data }: { data: CommunityMonitorStatus }) {
  const rows = [["Source", data.source], ["LinkedIn group", data.groupId], ["Notification recipient", data.recipient || "Not configured"], ["Frequency", data.frequency], ["Gmail monitoring", data.gmailEnabled ? "Enabled" : "Disabled"], ["AI summaries", data.aiSummaries ? "Enabled" : "Disabled"], ["Outbound email", data.outboundEmailEnabled ? "Enabled" : "Disabled"], ["Direct post links", data.directLinks ? "Enabled" : "Disabled"]];
  return <div className="grid gap-4 md:grid-cols-2">
    <div className={panel}><h3 className="mb-4 font-semibold">Monitor settings</h3>{rows.map(([label, value]) => <div className="flex flex-wrap justify-between gap-2 border-b py-3 text-sm" key={label}><span className="text-[#11110D]/65">{label}</span><strong className="break-all">{value}</strong></div>)}</div>
    <div className={panel}><ShieldAlert className="mb-3 text-[#168767]" aria-hidden /><h3 className="font-semibold">Secure integration required</h3><p className="mt-2 text-sm leading-6 text-[#11110D]/75">An administrator must configure approved mailbox access, storage, AI summarization and email delivery server-side. Never paste tokens into this page. Refresh status only checks this application; it does not read Gmail or send email.</p><div className="mt-4 rounded-lg bg-[#f3f6f1] p-3 text-xs">Signed-in presenters only · No scraping · No fabricated posts</div></div>
  </div>;
}

function safePostUrl(value: string | null): boolean {
  if (!value) return false;
  try { const url = new URL(value); return url.protocol === "https:" && (url.hostname === "linkedin.com" || url.hostname === "www.linkedin.com") && !url.username && !url.password; } catch { return false; }
}

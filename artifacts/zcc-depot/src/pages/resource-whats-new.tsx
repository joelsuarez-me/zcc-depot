import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, BellRing, CalendarDays, CircleCheck, CircleX, ExternalLink, RefreshCw, Rss, X } from "lucide-react";
import { getGetWhatsNewQueryKey, getWhatsNew, useGetWhatsNew, type WhatsNewFeed, type WhatsNewSource } from "@workspace/api-client-react";
import { PageHero, Section, SectionHead } from "@/components/kit";
import "./resource-whats-new.css";

const GROUP_URL = "https://www.linkedin.com/groups/12777365/";
const RELEASES_URL = "https://docs.aws.amazon.com/connect/latest/adminguide/amazon-connect-release-notes.html";
const SEEN_UPDATE_KEY = "zcc-depot-whats-new-seen-update";

const initialFeed: WhatsNewFeed = {
  checkedAt: null,
  sourceLinks: { aws: RELEASES_URL, linkedin: GROUP_URL },
  sources: {
    aws: { state: "checking", lastSyncedAt: null, detail: "Checking the AWS documentation feed." },
    linkedin: { state: "not-connected", lastSyncedAt: null, detail: "LinkedIn group posts are not connected to this app. Open the group to view its latest posts." },
  },
  updates: [],
};

function formatDate(date: string | null) {
  if (!date) return "Date not provided";
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime()) ? "Date not provided" : new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" }).format(parsed);
}

function formatTime(date: string | null) {
  if (!date) return "Not synced yet";
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime()) ? "Not synced yet" : new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(parsed);
}

function SourceStatus({ name, state, detail, lastSyncedAt }: WhatsNewSource & { name: string }) {
  const isConnected = state === "connected";
  const isChecking = state === "checking";
  return <div className={`wn-source-status ${isConnected ? "is-connected" : isChecking ? "is-checking" : "is-disconnected"}`}>
    <span className="wn-status-dot" aria-hidden="true">{isConnected ? <CircleCheck /> : isChecking ? <Rss /> : <CircleX />}</span>
    <span className="wn-status-copy"><strong>{name}</strong><span className="wn-status-label">{isConnected ? "Connected" : isChecking ? "Checking" : state === "not-connected" ? "Not connected" : "Connection issue"}</span><small>{detail}</small>
      {lastSyncedAt && <small>Last synced {formatTime(lastSyncedAt)}</small>}
    </span>
  </div>;
}

export default function ResourceWhatsNew() {
  const [seenUpdate, setSeenUpdate] = useState<string | null>(() => {
    try { return window.localStorage.getItem(SEEN_UPDATE_KEY); } catch { return null; }
  });
  const refreshRequested = useRef(false);
  const query = useGetWhatsNew(undefined, { query: {
    queryKey: getGetWhatsNewQueryKey(),
    queryFn: ({ signal }) => {
      const refresh = refreshRequested.current;
      refreshRequested.current = false;
      return getWhatsNew(refresh ? { refresh: true } : undefined, { signal });
    },
    refetchInterval: 5 * 60 * 1000,
    retry: false,
  } });
  const feed = query.data ?? initialFeed;
  const aws = query.isError ? { ...feed.sources.aws, state: "error" as const, detail: feed.updates.length ? "Could not check for updates. Showing the last loaded entries." : "Could not load the feed. Try again or open AWS release notes." } : feed.sources.aws;
  const { aws: releasesUrl, linkedin: groupUrl } = feed.sourceLinks;
  const newest = feed.updates[0];
  const latestNotice = newest && newest.id !== seenUpdate ? newest : null;

  useEffect(() => {
    const previousTitle = document.title;
    document.title = "What's New? | ZCC Depot";
    const description = "Follow the latest Amazon Connect release notes and community updates, with live source status.";
    const meta = document.head.querySelector<HTMLMetaElement>('meta[name="description"]');
    const oldDescription = meta?.content;
    if (meta) meta.content = description;
    return () => { document.title = previousTitle; if (meta && oldDescription !== undefined) meta.content = oldDescription; };
  }, []);

  function refresh() {
    if (query.isFetching) return;
    refreshRequested.current = true;
    void query.refetch();
  }

  const acknowledge = () => {
    if (!latestNotice) return;
    setSeenUpdate(latestNotice.id);
    try { window.localStorage.setItem(SEEN_UPDATE_KEY, latestNotice.id); } catch { /* The notice still dismisses when storage is unavailable. */ }
  };

  return <div className="wn-page">
    <div className="wn-hero-shell">
      <PageHero eyebrow="Guides & Resources · Amazon Connect updates" title={<>What's New? <span className="serif italic text-[#D1F470]">Stay current.</span></>}
        lede="See what’s changing in Amazon Connect through AWS’s official documentation feed, with community updates one click away.">
        <a href="#latest-updates" className="rounded-full bg-[#D1F470] px-5 py-3 text-sm font-semibold text-[#11110D]">Explore latest updates <ArrowUpRight className="ml-2 inline h-4 w-4" aria-hidden /></a>
        <a href={releasesUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/5 px-5 py-3 text-sm font-semibold text-white">AWS release notes <ExternalLink className="h-4 w-4" aria-hidden /></a>
      </PageHero>
      {latestNotice && <aside className="wn-update-popup" aria-labelledby="wn-popup-title" aria-describedby="wn-popup-copy">
        <div className="wn-popup-top"><span className="wn-popup-icon"><BellRing aria-hidden="true" /></span><span className="wn-popup-label">New Amazon Connect update</span><button type="button" onClick={acknowledge} className="wn-popup-close" aria-label="Dismiss update notice"><X aria-hidden="true" /></button></div>
        <h2 id="wn-popup-title">{latestNotice.title}</h2>
        <p id="wn-popup-copy">{latestNotice.summary || "A new entry has been added to the AWS documentation feed."}</p>
        <a href={latestNotice.link} target="_blank" rel="noreferrer" onClick={acknowledge} className="wn-popup-link">Read this update <ArrowUpRight aria-hidden="true" /></a>
      </aside>}
    </div>

    <Section tone="white" className="wn-status-section">
      <div className="wn-status-bar" role="group" aria-label="Source connection status">
        <SourceStatus name="AWS documentation feed" {...aws} />
        <SourceStatus name="LinkedIn group" state={feed.sources.linkedin.state} detail={feed.sources.linkedin.detail} lastSyncedAt={feed.sources.linkedin.lastSyncedAt} />
      </div>
    </Section>

    <Section tone="paper" id="latest-updates">
      <SectionHead permalinkId="latest-updates" eyebrow="Amazon Connect updates" title="The latest updates, in one place." lede="New entries come from AWS’s official documentation RSS feed. Open the linked AWS article for full details and availability." />
      <div className="wn-feed-tools">
        <p><Rss aria-hidden="true" /> AWS RSS sync · refreshes every 15 minutes</p>
        <button type="button" onClick={refresh} disabled={query.isFetching} className="wn-refresh-button"><RefreshCw aria-hidden="true" className={query.isFetching ? "is-spinning" : ""} />{query.isFetching ? "Refreshing" : "Refresh now"}</button>
      </div>
      <div className="wn-feed-grid" aria-busy={query.isFetching}>
        {feed.updates.length ? feed.updates.map((update, index) => <article className={`wn-update-card ${index === 0 ? "is-latest" : ""}`} key={update.id}>
          <div className="wn-update-meta"><span className="wn-update-tag">{index === 0 ? "Latest" : "AWS update"}</span><span><CalendarDays aria-hidden="true" />{formatDate(update.publishedAt)}</span></div>
          <h3>{update.title}</h3>
          {update.summary && <p>{update.summary}</p>}
          <a href={update.link} target="_blank" rel="noreferrer" className="wn-read-link">Read the update <ArrowUpRight aria-hidden="true" /></a>
        </article>) : <div className="wn-empty-state"><span><Rss aria-hidden="true" /></span><h3>{aws.state === "checking" ? "Checking for updates…" : "AWS updates are temporarily unavailable."}</h3><p>{aws.state === "checking" ? "The page will show the latest entries as soon as the feed responds." : "Try refreshing, or open the AWS release notes directly."}</p><a href={releasesUrl} target="_blank" rel="noreferrer">Open AWS release notes <ArrowUpRight aria-hidden="true" /></a></div>}
      </div>
      <p className="wn-checked-note" role="status">{feed.checkedAt ? `Last checked ${formatTime(feed.checkedAt)} · ${feed.updates.length} recent entries available` : aws.detail}</p>
    </Section>

    <Section tone="white" id="sources">
      <SectionHead permalinkId="sources" eyebrow="Follow the sources" title="More from the Amazon Connect community." lede="AWS release notes sync into this page. The LinkedIn group remains a direct community source until an approved LinkedIn connection is available." />
      <div className="wn-source-cards">
        <a className="wn-source-card" href={releasesUrl} target="_blank" rel="noreferrer"><span className="wn-source-icon aws"><Rss aria-hidden="true" /></span><span><small>Official documentation</small><strong>Amazon Connect release notes</strong><em>Read AWS’s release history</em></span><ArrowUpRight aria-hidden="true" /></a>
        <a className="wn-source-card" href={groupUrl} target="_blank" rel="noreferrer"><span className="wn-source-icon linkedin">in</span><span><small>Community group</small><strong>What's New? on LinkedIn</strong><em>Open LinkedIn to view group posts</em></span><ArrowUpRight aria-hidden="true" /></a>
      </div>
      <p className="wn-source-note">The LinkedIn group is linked here, but its posts do not sync into this page without an approved LinkedIn API connection. The red status indicator reflects that connection state.</p>
    </Section>
  </div>;
}

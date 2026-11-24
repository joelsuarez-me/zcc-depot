import { load } from "cheerio";
import type { WhatsNewFeed, WhatsNewUpdate } from "@workspace/api-zod";

const AWS_RELEASES_URL = "https://docs.aws.amazon.com/connect/latest/adminguide/amazon-connect-release-notes.html";
const AWS_RSS_URL = "https://docs.aws.amazon.com/connect/latest/adminguide/doc-history.xml.rss";
const LINKEDIN_GROUP_URL = "https://www.linkedin.com/groups/12777365/";
const REFRESH_MS = 15 * 60 * 1000;
const MANUAL_REFRESH_COOLDOWN_MS = 30_000;
const REQUEST_TIMEOUT_MS = 12_000;
const MAX_ITEMS = 30;

const payload: WhatsNewFeed = {
  checkedAt: null,
  sourceLinks: { aws: AWS_RELEASES_URL, linkedin: LINKEDIN_GROUP_URL },
  sources: {
    aws: { state: "checking", lastSyncedAt: null, detail: "Checking the AWS documentation feed." },
    linkedin: {
      state: "not-connected",
      lastSyncedAt: null,
      detail: "LinkedIn group posts are not connected to this app. Open the group to view its latest posts.",
    },
  },
  updates: [],
};

let lastAttemptAt: number | null = null;
let poller: NodeJS.Timeout | undefined;
let inFlight: Promise<void> | undefined;

function cleanText(value: string, max = 420) {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

function awsSourceLink(value: string): string | undefined {
  if (!value.trim()) return undefined;
  try {
    const url = new URL(value, AWS_RELEASES_URL);
    if (url.protocol === "https:" && ["docs.aws.amazon.com", "aws.amazon.com"].includes(url.host) && !url.username && !url.password) return url.href;
  } catch { /* An invalid or non-AWS item URL cannot become a page link. */ }
  return undefined;
}

function parseItems(xml: string): WhatsNewUpdate[] {
  const $ = load(xml, { xmlMode: true });
  const items = new Map<string, WhatsNewUpdate>();
  $("rss > channel > item").each((_index, element) => {
    const item = $(element);
    const title = cleanText(item.find("title").first().text(), 180);
    if (!title) return;
    const summaryHtml = item.find("description").first().text();
    const summaryDoc = load(summaryHtml);
    const summary = cleanText(summaryDoc.text());
    const link = summaryDoc("a[href]").toArray().map(anchor => awsSourceLink(summaryDoc(anchor).attr("href") ?? "")).find(Boolean)
      ?? awsSourceLink(item.find("link").first().text()) ?? AWS_RELEASES_URL;
    const guid = item.find("guid").first().text().trim();
    const rawDate = item.find("pubDate").first().text().trim();
    const date = rawDate ? new Date(rawDate) : null;
    const id = guid || `${title}|${rawDate}`;
    if (items.has(id)) return;
    items.set(id, {
      id,
      title,
      summary,
      link,
      publishedAt: date && !Number.isNaN(date.getTime()) ? date.toISOString() : null,
    });
  });
  return [...items.values()].sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? "")).slice(0, MAX_ITEMS);
}

async function refreshWhatsNewFeed(): Promise<void> {
  if (inFlight) return inFlight;
  if (lastAttemptAt !== null && Date.now() - lastAttemptAt < MANUAL_REFRESH_COOLDOWN_MS) return;
  inFlight = (async () => {
    const checkedAt = new Date().toISOString();
    payload.checkedAt = checkedAt;
    lastAttemptAt = Date.now();
    try {
      const response = await fetch(AWS_RSS_URL, {
        headers: { accept: "application/rss+xml, application/xml, text/xml" },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        redirect: "error",
      });
      if (!response.ok) throw new Error(`AWS returned HTTP ${response.status}`);
      const xml = await response.text();
      if (!xml.includes("<rss") || xml.length > 2_000_000) throw new Error("AWS returned an unexpected feed response.");
      const updates = parseItems(xml);
      if (!updates.length) throw new Error("AWS did not return any usable feed entries.");
      payload.updates = updates;
      payload.sources.aws = {
        state: "connected",
        lastSyncedAt: new Date().toISOString(),
        detail: `Synced from AWS's official RSS feed (${updates.length} recent entries).`,
      };
    } catch {
      payload.sources.aws = {
        state: "error",
        lastSyncedAt: payload.sources.aws.lastSyncedAt,
        detail: payload.sources.aws.lastSyncedAt
          ? "AWS could not be reached. Showing the last successful sync."
          : "AWS release notes could not be reached. Try again later or open the source directly.",
      };
    }
  })().finally(() => { inFlight = undefined; });
  return inFlight;
}

export async function getWhatsNewFeed(force = false): Promise<WhatsNewFeed> {
  if (inFlight) await inFlight;
  if (force || lastAttemptAt === null || Date.now() - lastAttemptAt >= REFRESH_MS) await refreshWhatsNewFeed();
  return structuredClone(payload);
}

export function startWhatsNewMonitor() {
  if (poller) return;
  void refreshWhatsNewFeed();
  poller = setInterval(() => { void refreshWhatsNewFeed(); }, REFRESH_MS);
  poller.unref?.();
}


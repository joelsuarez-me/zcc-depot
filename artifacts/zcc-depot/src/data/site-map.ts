import { NAV, NAV_RELATED_PAGES, flattenNavItems, navigationLabel } from "./navigation";
import { ROOMS, ROUTE_LABELS } from "./depot-rooms";
import { SEARCH_INDEX } from "./search";
import { SLIDES } from "./how-it-works";
import { getFeatureById } from "./feature-registry";
import { destinationAccess } from "./access-policy";
import { ZCC_AWS_TOPICS } from "./zcc-aws";

export type SiteAccess = "public" | "presenter";
export type SiteDestination = { title: string; href: string; description: string; keywords: string; access: SiteAccess; external?: boolean };
export type SiteMapPage = SiteDestination & { sections: SiteDestination[] };
export type SiteMapGroup = { id: string; title: string; description: string; pages: SiteMapPage[] };

// Supplemental section anchors for the detailed labs, beyond the shared search index.
// Keep these tied to real section IDs; site-map tests check them against the page source.
export const SITE_MAP_SECTIONS: Record<string, string[]> = {
  "/architecture/amazon-connect-iac": ["architecture", "delivery", "examples", "adoption", "positioning", "sources"],
  "/features/data-analytics-integration": ["explore", "architecture", "destinations", "data-domains", "governance", "demo", "pipeline-simulation", "sources"],
  "/features/livesync": ["explore-feature", "launch-demo", "safety", "sources"],
  "/features/real-time-voice-translation": ["explore", "demo", "architecture", "requirements", "sources"],
  "/": ["overview", "platform", "how-it-works", "features", "quick-connects", "screen-recording"],
  "/architecture": ["data-flow", "components"],
  "/architecture/components": ["map", "sign-in"],
  "/architecture/system-overview": ["system-diagram"],
  "/demos": ["agenda", "guided-demo"],
  "/demos/moments": ["journey"],
  "/navigate-2": ["overview", "zip-routing", "allocation", "broadcast", "follow-up", "workspace", "analytics", "deal-closer", "modernize", "architecture", "sources"],
  "/resources/compete/five9": ["overview", "differentiators", "objections", "discovery", "sources"],
  "/resources/objection-handling": ["playbook", "library", "sources"],
  "/resources/tools/feature-matrix-asset-catalog": ["catalog-status", "feature-availability", "asset-catalog", "external-logins", "storylane-library", "reprise-library", "maintenance-tracker", "link-results"],
  "/demos/nuggets": ["library", "voice-copilot", "voice-qa", "voice-ai-agents", "video-screen-sharing"],
  "/sales": ["use-cases", "outcomes", "guidance"],
  "/sales/use-cases-by-vertical": ["top-use-cases", "industries", "explore", "workspace", "legend"],
  "/sales/contact-center-vs-voice": ["summary", "capabilities", "fit", "discovery", "migration", "faq", "sources"],
  "/pricing": ["bundle", "byoa", "team", "costs", "commercial-notes", "pricing-sources"],
  "/resources": ["library", "tools", "pitch-deck", "faq", "roadmap"],
  "/resources/zcc-aws": ["zcc-aws-index", ...ZCC_AWS_TOPICS.map(topic => topic.id)],
  "/resources/zcc-supervisor": ["overview", "feature-previews", "operating-model", "day-to-day", "live-coaching", "intelligence", "governance", "sources"],
  "/resources/compliance": ["overview", "frameworks", "journey", "lab", "matrix", "sources"],
  "/resources/evolution-of-zendesk": ["eras", "timeline", "sources"],
  "/resources/tools/amazon-connect-endpoint-test": ["overview", "utility", "how-it-works", "manager-value", "results", "sources"],
  "/resources/resporg-number-porting": ["overview", "process", "resporg", "loa", "downloads"],
  "/resources/stir-shaken": ["overview", "attestation", "registration", "limits", "sources"],
  "/resources/ai-agent-voices": ["overview", "zendesk-voices", "provider-catalog", "preview", "sources"],
  "/resources/real-time-dashboards": ["preview", "dashboard-views"],
  "/resources/aws-permissions-summary": ["overview", "permission-explorer", "policy-reading", "sources"],
  "/resources/whats-new": ["latest-updates", "sources"],
  "/resources/contact-flow-agentic-cx-designer": ["overview", "relationship", "outcomes", "build-sequence", "sources"],
  "/resources/agentic-cx-designer-nodes": ["overview", "nodes", "example", "guides"],
  "/resources/how-it-works": SLIDES.map(slide => slide.id),
  "/resources/routing": ["methods", "simulator", "configure", "accuracy"],
  "/resources/callback": ["command-center", "experiences", "simulator", "architecture", "value", "configure", "accuracy"],
  "/resources/outbound-dialers": ["dialing-modes", "compare", "campaign-builder", "segmentation", "suppression", "compliance", "time-zones", "command-center", "multichannel", "answer-detection", "reporting", "zendesk", "industries"],
  "/resources/supervisor-command-center": ["command-center", "queues", "agents", "simulator", "interventions", "contact-flow", "service-level", "occupancy", "alerts", "analytics", "architecture", "zendesk", "playbooks"],
};
export const ROUTING_MAP_METHODS = [
  ["queue", "Queue-based routing"], ["skills", "Skills and proficiency routing"],
  ["priority", "Priority and delay routing"], ["longest", "Longest-available agent"],
  ["vip", "Customer attribute and VIP routing"], ["preferred", "Preferred-agent routing"],
  ["intent", "Intent-based routing"], ["hours", "Time-of-day and business hours"],
  ["overflow", "Overflow and escalation"], ["language", "Language-based routing"],
  ["capacity", "Omnichannel and capacity"], ["external", "Dynamic external-data routing"],
] as const;
const PAGE_HINTS: Record<string, { description: string; keywords: string }> = {
  "/resources/routing": { description: "Explore twelve routing methods and simulate how calls reach an eligible agent.", keywords: "skills proficiency VIP priority queue overflow language capacity Lex CRM Lambda" },
  "/resources/callback": { description: "Explore callback experiences, scheduling, queue behavior and a simulated command center.", keywords: "callbacks virtual hold queued immediate scheduled retry web form API consent" },
  "/resources/outbound-dialers": { description: "Compare dialing modes and explore campaign, segmentation and compliance simulations.", keywords: "predictive progressive preview agentless dialer outbound campaign suppression time zones answering machine detection" },
  "/resources/supervisor-command-center": { description: "Explore queue health, agent states, interventions, alerts and supervisor simulations.", keywords: "supervisor manager command center monitoring service level occupancy escalation coaching playbooks" },
  "/resources/zcc-supervisor": { description: "Executive guide to Zendesk Contact Center and Amazon Connect supervisor tools, daily operations, live coaching and Contact Lens intelligence.", keywords: "supervisor operations queue agent monitoring coaching sentiment alerts workforce" },
  "/resources/how-it-works": { description: "A slide-by-slide technical guide to Amazon Connect and Zendesk Contact Center.", keywords: "detailed how it works technical guide Lex Contact Lens IVR queues architecture integration" },
  "/architecture/system-overview": { description: "Trace data between Zendesk, Amazon Connect and configured customer systems.", keywords: "detailed system overview data flow cloud Cognito Lambda profiles logs recordings" },
};
const SECTION_NAMES: Record<string, string> = {
  nodes: "Node library", example: "Worked example", guides: "AWS guides & support",
  "latest-updates": "Latest Amazon Connect updates",
  roadmap: "Roadmap · confidential",
  "pitch-deck": "Pitch Deck", agenda: "Demo Blueprint", "guided-demo": "Demo Click-Through",
  byoa: "Bring your own Amazon", team: "Contact Center Team", bundle: "Contact Center bundle",
  "sign-in": "Identity and sign-in", map: "Interactive component map", faq: "FAQ",
  configure: "Configuration guides", accuracy: "Technical ground rules", fit: "Interactive fit guide",
  "video-screen-sharing": "Video calling & screen sharing", "voice-qa": "Voice QA",
  "voice-ai-agents": "Voice AI Agents", "voice-copilot": "Voice Copilot",
  "system-diagram": "Detailed system overview and data flow", "data-flow": "System + data flow",
  costs: "Cost components", "commercial-notes": "Terms to confirm", "pricing-sources": "Pricing source references",
  "contact-lens": "Amazon Connect Contact Lens", "amazon-lex": "Amazon Lex", "platform-and-aws": "Zendesk platform and AWS",
  "top-use-cases": "Five cross-industry use cases", "scenario-inbound": "Intelligent inbound call handling", "scenario-ai-assisted": "AI-assisted customer service", "scenario-continuity": "Voice-to-digital continuity", "scenario-productivity": "Agent productivity", "scenario-modernization": "Contact center modernization",
};
const GROUP_DESCRIPTIONS: Record<string, string> = {
  "Platform Overview": "Start with the connected-service story, platform summary, and operating model.",
  Architecture: "Explore system flow, components, integrations, deployment, identity, and data boundaries.",
  Capabilities: "Browse product capabilities and interactive feature demonstrations.",
  "Use Cases": "Explore one combined cross-industry and industry-specific use-case library.",
  "Demo": "Prepare customer research, environments, demo journeys, and presenter materials.",
  "Guides & Resources": "Find operational design guides, telephony references, official docs, and FAQs.",
};
export function siteAccess(href: string): SiteAccess {
  return destinationAccess(href);
}
function labelForId(id: string) {
  return SECTION_NAMES[id] ?? id.split("-").map(word => word === "aws" ? "AWS" : word === "qa" ? "QA" : word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
}
const routePaths = new Set(Object.keys(ROUTE_LABELS).filter(path => path !== "/rooms"));
const anchorsFor = (path: string) => new Set([
  ...(SITE_MAP_SECTIONS[path] ?? []),
  ...(ROOMS.find(room => room.href === path)?.sections.map(section => section.id) ?? []),
  ...(path === "/resources/routing" ? ROUTING_MAP_METHODS.map(([id]) => `method-${id}`) : []),
]);
function validDestination(href: string) {
  const url = new URL(href, "https://depot.invalid");
  if (url.search) {
    const feature = url.searchParams.get("feature");
    return url.pathname === "/" && url.hash === "#features"
      && [...url.searchParams.keys()].length === 1 && !!feature && !!getFeatureById(feature);
  }
  return routePaths.has(url.pathname) && (!url.hash || anchorsFor(url.pathname).has(url.hash.slice(1)));
}
function pageFor(path: string, titleOverride?: string): SiteMapPage {
  const indexed = SEARCH_INDEX.find(entry => entry.group === "Pages" && entry.href === path);
  const room = ROOMS.find(entry => entry.href === path);
  const access = siteAccess(path);
  const title = titleOverride ?? (path === "/" ? "Welcome" : navigationLabel(path) ?? room?.title ?? indexed?.title ?? ROUTE_LABELS[path]?.label ?? path);
  const sections = new Map<string, SiteDestination>();
  const add = (entry: SiteDestination) => {
    const previous = sections.get(entry.href);
    if (previous) {
      previous.keywords += ` ${entry.title} ${entry.description} ${entry.keywords}`;
    } else sections.set(entry.href, entry);
  };
  for (const id of anchorsFor(path)) {
    const href = `${path}#${id}`;
    const roomSection = room?.sections.find(section => section.id === id);
    const title = roomSection?.label
      ?? (path === "/resources/routing" ? ROUTING_MAP_METHODS.find(([key]) => id === `method-${key}`)?.[1] : undefined)
      ?? (path === "/resources/how-it-works" ? SLIDES.find(slide => slide.id === id)?.title : undefined)
      ?? labelForId(id);
    add({ title, href, description: siteAccess(href) === "presenter" ? "Presenter Mode and sign-in required." : `Explore ${title.toLowerCase()}.`, keywords: "", access: siteAccess(href) });
  }
  for (const entry of SEARCH_INDEX) {
    if (entry.external || entry.href === path || new URL(entry.href, "https://depot.invalid").pathname !== path || !validDestination(entry.href)) continue;
    const existing = sections.get(entry.href);
    const restricted = siteAccess(entry.href) === "presenter";
    if (existing && !restricted) existing.description = entry.description;
    add({ title: entry.title, href: entry.href, description: restricted ? "" : entry.description, keywords: restricted ? "" : entry.keywords ?? "", access: siteAccess(entry.href) });
  }
  // Keep detailed official references searchable without duplicating them as top-level pages.
  if (path === "/resources") {
    for (const entry of SEARCH_INDEX.filter(entry => entry.external && entry.group === "Resources")) {
      add({ title: entry.title, href: entry.href, description: entry.description, keywords: entry.keywords ?? "", access: entry.access ?? "public", external: true });
    }
  }
  const navLinks = NAV.flatMap(group => flattenNavItems(group.children)).filter(entry => !entry.children?.length && entry.href.startsWith(`${path}#`));
  for (const entry of navLinks) {
    if (validDestination(entry.href) && sections.has(entry.href)) sections.get(entry.href)!.title = entry.label;
  }
  return {
    title, href: path, access, external: false, sections: [...sections.values()],
    description: access === "presenter" ? "Team workspace. Presenter Mode and sign-in required." : indexed?.description ?? room?.summary ?? PAGE_HINTS[path]?.description ?? `Browse ${title.toLowerCase()}.`,
    keywords: access === "presenter" ? "" : `${indexed?.keywords ?? ""} ${PAGE_HINTS[path]?.keywords ?? ""}`,
  };
}

export function buildSiteMap(): SiteMapGroup[] {
  const groups: SiteMapGroup[] = [];
  for (const nav of NAV) {
    const links = [...flattenNavItems(nav.children), ...(NAV_RELATED_PAGES[nav.label] ?? [])];
    const paths = new Set([nav.href, ...links.filter(child => !child.external).map(child => child.href)].map(href => href.split("#")[0] || "/"));
    const pages = [...paths].filter(path => routePaths.has(path)).map(path => pageFor(path, path === "/" && nav.label === "Capabilities" ? "Capabilities" : undefined));
    // A cross-category fragment shortcut (e.g. Sales Presentation) belongs in
    // this group's overview, not a duplicate copy of the entire Resources page.
    for (const entry of links) {
      const [path, hash] = entry.href.split("#");
      if (entry.external || !hash || !validDestination(entry.href) || (path || "/") === (nav.href.split("#")[0] || "/")) continue;
      const overview = pages.find(page => page.href === nav.href.split("#")[0]) ?? pages[0];
      overview?.sections.push({ title: entry.label, href: entry.href, description: "Open this section.", keywords: "", access: siteAccess(entry.href) });
    }
    for (const entry of links) {
      if (entry.external) pages.push({ title: entry.label, href: entry.href, description: "External enablement resource. Its own access requirements may apply.", keywords: "", access: "public", external: true, sections: [] });
    }
    if (pages.length) groups.push({ id: nav.label.toLowerCase().replace(/\s+/g, "-"), title: nav.label, description: GROUP_DESCRIPTIONS[nav.label] ?? "", pages });
  }
  const covered = new Set(groups.flatMap(group => group.pages.map(page => page.href)));
  // A new registered page must remain discoverable even before it gets its own menu link.
  const remaining = [...routePaths].filter(path => !covered.has(path));
  if (remaining.length) groups.push({ id: "more-pages", title: "More pages", description: "Additional destinations in the Depot.", pages: remaining.map(path => pageFor(path)) });
  return groups;
}

export const SITE_MAP = buildSiteMap();
export function normalizeSiteQuery(value: string) {
  return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}
const matches = (text: string, words: string[]) => words.every(word => normalizeSiteQuery(text).includes(word));
export function filterSiteMap(query: string, groups: SiteMapGroup[] = SITE_MAP): SiteMapGroup[] {
  const words = normalizeSiteQuery(query).split(/\s+/).filter(Boolean);
  if (!words.length) return groups;
  return groups.map(group => {
    const wholeGroup = matches(`${group.title} ${group.description}`, words);
    return { ...group, pages: group.pages.flatMap(page => {
      const wholePage = wholeGroup || matches(`${page.title} ${page.description} ${page.keywords} ${page.href}`, words);
      const sections = wholePage ? page.sections : page.sections.filter(section => matches(`${section.title} ${section.description} ${section.keywords} ${section.href}`, words));
      return wholePage || sections.length ? [{ ...page, sections }] : [];
    }) };
  }).filter(group => group.pages.length);
}
export function siteMapCounts(groups: SiteMapGroup[] = SITE_MAP) {
  const pages = new Set<string>(), sections = new Set<string>();
  for (const group of groups) for (const page of group.pages) {
    if (!page.external) pages.add(page.href);
    for (const section of page.sections) sections.add(section.href);
  }
  return { groups: groups.length, pages: pages.size, sections: sections.size };
}

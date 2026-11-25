import { LINKS } from "./content";
import { COMPETITORS } from "./competitors";
import { FEATURE_REGISTRY, getCategoryCounts } from "./feature-registry";
import { FEATURE_CATEGORIES } from "./feature-types";

export type SubNavItem = { label: string; href: string; external?: boolean; logo?: string; icon?: "compass"; children?: readonly SubNavItem[] };
export type NavItem = { href: string; label: string; children?: SubNavItem[] };

// Used by the Overview content; intentionally not listed in the main menu.
export const HOW_IT_WORKS_GUIDE: SubNavItem = {
  label: "How it works (Detailed)",
  href: "/resources/how-it-works",
};

// Pages linked from within a menu's content rather than listed as submenu items.
export const NAV_RELATED_PAGES: Record<string, SubNavItem[]> = { "Demo": [...COMPETITORS] };

export const NAV: NavItem[] = [
  {
    href: "/", label: "Welcome", children: [
      { label: "Platform", href: "/#platform" },
      { label: "How It Works", href: "/#how-it-works" },
      { label: "Executive Overview", href: "/rooms/executive-overview" },
    ],
  },
  {
    href: "/architecture", label: "Architecture", children: [
      { label: "System & Data Flow", href: "/architecture#data-flow" },
      { label: "Amazon Connect Infrastructure as Code", href: "/architecture/amazon-connect-iac" },
      { label: "Architecture Explorer", href: "/rooms/architecture-integrations", children: [
        { label: "Platform Components", href: "/architecture/components" },
        { label: "Detailed System Flow", href: "/architecture/system-overview" },
        { label: "Workload Layers", href: "/architecture/workload-layers" },
      ] },
    ],
  },
  {
    href: "/#features", label: "Features", children: [
      { label: `All Features ${FEATURE_REGISTRY.length}`, href: "/?category=all#features" },
      ...FEATURE_CATEGORIES.map(category => ({
        label: `${category.label} ${getCategoryCounts()[category.id]}`,
        href: `/?category=${category.id}#features`,
      })),
      { label: "Real-Time Voice Translation", href: "/features/real-time-voice-translation" },
      { label: "LiveSync", href: "/features/livesync" },
      { label: "Data & Analytics Integration", href: "/features/data-analytics-integration" },
    ],
  },
  {
    href: "/sales", label: "Sales", children: [
      { label: "Solution Brief", href: "/sell-sheet" },
      { label: "Pitch Deck", href: "/resources#pitch-deck" },
      { label: "Pricing & Packaging", href: "/pricing" },
      { label: "Contact Center vs. Voice", href: "/sales/contact-center-vs-voice" },
      { label: "Competitive Intelligence", href: "/resources/compete" },
    ],
  },
  {
    href: "/sales/use-cases-by-vertical", label: "Use Cases", children: [
      { label: "Cross-Industry Scenarios", href: "/sales/use-cases-by-vertical#top-use-cases" },
      { label: "Industry Library", href: "/sales/use-cases-by-vertical#industries" },
      { label: "Search Use Cases", href: "/sales/use-cases-by-vertical#explore" },
    ],
  },
  {
    href: "/demos", label: "Demo", children: [
      { label: "Demo Moments", href: "/demos/moments" },
      { label: "Demo Blueprint", href: "/demos#agenda" },
      { label: "Demo Environment", href: "/demos/instance-details" },
      { label: "Demo Research", href: "/demos/brief" },
      { label: "Demo Agenda", href: "/agenda" },
      { label: "Demo Journey (coming soon)", href: "/demos/journey" },
      { label: "Demo Now", href: "/navigate-2", icon: "compass" },
    ],
  },
  {
    href: "/resources", label: "Guides & Resources", children: [
      { label: "Community Monitor", href: "/resources/community-monitor" },
      { label: "Reference Library", href: "/resources#library" },
      { label: "Operational Guides", href: "/resources#library" },
      { label: "What's New?", href: "/resources/whats-new" },
      { label: "ZCC-AWS", href: "/resources/zcc-aws" },
      { label: "ZCC Supervisor", href: "/resources/zcc-supervisor" },
      { label: "AWS Permissions Summary", href: "/resources/aws-permissions-summary" },
      { label: "Contact Flow to Agentic CX Designer", href: "/resources/contact-flow-agentic-cx-designer" },
      { label: "Agentic CX Designer Nodes", href: "/resources/agentic-cx-designer-nodes" },
      { label: "Compliance Hub", href: "/resources/compliance" },
      { label: "Tools", href: "/resources#tools", children: [
        { label: "Amazon Connect Endpoint Test Utility", href: "/resources/tools/amazon-connect-endpoint-test" },
        { label: "Feature Matrix & Asset Catalog", href: "/resources/tools/feature-matrix-asset-catalog" },
      ] },
      { label: "Telephony & Number Management", href: "/resources#library", children: [
        { label: "Country Coverage", href: "/resources/amazon-connect-coverage" },
        { label: "RespOrg & Number Porting", href: "/resources/resporg-number-porting" },
        { label: "STIR/SHAKEN", href: "/resources/stir-shaken" },
      ] },
      { label: "AI Agent Voices", href: "/resources/ai-agent-voices" },
      { label: "Real-time Dashboards (Coming Soon)", href: "/resources/real-time-dashboards" },
      { label: "Evolution of Zendesk", href: "/resources/evolution-of-zendesk" },
      { label: "Objection Handling", href: "/resources/objection-handling" },
      { label: "Zendesk Contact Center Hub", href: LINKS.contactCenterHub, external: true },
      { label: "Frequently Asked Questions", href: "/resources#faq" },
      { label: "Product Roadmap · Confidential", href: "/resources#roadmap" },
      { label: "Site Map", href: "/site-map" },
    ],
  },
];

export function flattenNavItems(items: readonly SubNavItem[] = []): SubNavItem[] {
  return items.flatMap(item => [item, ...flattenNavItems(item.children ?? [])]);
}

const hrefPath = (href: string) => href.split("#")[0] || "/";

export function isNavItemActive(item: NavItem, location: string, hash = "") {
  const groups = NAV;
  const fragmentOwner = hash
    ? groups.find(group => [group.href, ...flattenNavItems(group.children).map(child => child.href)].some(href => {
        const fragment = href.indexOf("#");
        return fragment >= 0 && hrefPath(href) === location && href.slice(fragment) === hash;
      }))
    : undefined;
  if (fragmentOwner) return item.href === fragmentOwner.href;
  const routeOwner = groups.find(group => flattenNavItems(group.children).some(child =>
    !child.external && !child.href.includes("#") && hrefPath(child.href) === location));
  if (routeOwner) return item.href === routeOwner.href;
  return groups.find(group => !group.href.includes("#") && hrefPath(group.href) === location)?.href === item.href;
}

/** Shared display labels; keep URL identity independent from menu wording. */
export function navigationLabel(href: string) {
  const children = NAV.flatMap(group => flattenNavItems(group.children));
  return children.find(child => child.href === href)?.label
    ?? NAV.find(group => group.href === href || hrefPath(group.href) === href)?.label;
}

// Native section links support both same-page hashes and cross-page entry.
export function sectionHref(item: SubNavItem) {
  return item.external ? item.href : `${import.meta.env.BASE_URL}${item.href.replace(/^\//, "")}`;
}

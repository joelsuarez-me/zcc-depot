import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, ArrowDown, CloudCog, Link2, RefreshCw, RotateCw, Search, ShieldOff, X } from "lucide-react";
import {
  useGetFeatureCatalog, getGetFeatureCatalogQueryKey, useSyncFeatureCatalog, useCheckFeatureCatalogLinks,
  getGetFeatureCatalogHistoryQueryKey,
  type FeatureCatalog, type CatalogSection, type CatalogLinkCheck, type CatalogLinkCheckStatus,
} from "@workspace/api-client-react";
import { Note, PageHero, Section, SectionHead } from "@/components/kit";
import { useDepot } from "@/lib/depot-mode";
import "@/styles/feature-catalog.css";
import { CatalogImportHistory } from "@/components/catalog-import-history";

const STATUS_LABEL: Record<CatalogLinkCheckStatus, string> = {
  reachable: "Reachable", "sign-in-required": "Sign-in required", broken: "Broken", blocked: "Blocked", unverified: "Unverified",
};
const STATUSES = Object.keys(STATUS_LABEL) as CatalogLinkCheckStatus[];
const SYNC_LABEL = { waiting: "Waiting for first check", current: "Current with source", blocked: "Source check blocked", error: "Source check failed" } as const;

function fmt(ts: string | null | undefined) {
  if (!ts) return "Never";
  const d = new Date(ts);
  return Number.isNaN(d.getTime()) ? ts : d.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

function Hi({ text, q }: { text: string; q: string }) {
  if (!q) return <>{text}</>;
  const parts = text.split(new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "ig"));
  return <>{parts.map((p, i) => (p.toLowerCase() === q.toLowerCase() ? <mark key={i} className="fc-hit">{p}</mark> : p))}</>;
}

function isRedacted(s: CatalogSection) { return /login|credential/i.test(`${s.title} ${s.sourceTitle}`); }

function useMeta() {
  useEffect(() => {
    const prior = document.title;
    const title = "Feature Matrix and Asset Catalog | ZCC Depot";
    const description = "Internal catalog of Zendesk Contact Center demo capabilities and assets, cloned from the source workbook with sync monitoring and link validation.";
    document.title = title;
    const updates = [
      ['meta[name="description"]', description], ['meta[property="og:title"]', title], ['meta[property="og:description"]', description],
      ['meta[name="twitter:title"]', title], ['meta[name="twitter:description"]', description],
    ].map(([sel, v]) => { const el = document.querySelector<HTMLMetaElement>(sel); const c = el?.content; if (el) el.content = v; return { el, c }; });
    return () => { document.title = prior; updates.forEach(({ el, c }) => { if (el && c !== undefined) el.content = c; }); };
  }, []);
}

export default function ResourceFeatureCatalog() {
  useMeta();
  const { auth, isPresenter } = useDepot();
  const allowed = !!auth.user && isPresenter;
  if (!allowed) return null;
  return <CatalogView />;
}

function CatalogView() {
  const qc = useQueryClient();
  const key = getGetFeatureCatalogQueryKey();
  const [running, setRunning] = useState(false);
  const q = useGetFeatureCatalog({ query: { queryKey: key, refetchInterval: running ? 15_000 : 60_000 } });
  const cat = q.data;
  useEffect(() => { setRunning(!!cat?.linkCheckRunning); }, [cat?.linkCheckRunning]);
  const put = (d: FeatureCatalog) => { qc.setQueryData(key, d); };
  const sync = useSyncFeatureCatalog({ mutation: { onSuccess: put, onSettled: () => {
    void qc.invalidateQueries({ queryKey: key });
    void qc.invalidateQueries({ queryKey: getGetFeatureCatalogHistoryQueryKey() });
  } } });
  const check = useCheckFeatureCatalogLinks({ mutation: { onSuccess: put } });
  const [term, setTerm] = useState("");
  const [filter, setFilter] = useState<CatalogLinkCheckStatus | "all">("all");
  const needle = term.trim();

  const checks = useMemo(() => new Map((cat?.linkChecks ?? []).map((c) => [c.url, c])), [cat?.linkChecks]);
  const filtered = useMemo(() => (cat?.sections ?? []).map((s) => {
    const n = needle.toLowerCase();
    const rows = s.rows.filter((r) => {
      const hay = r.cells.map((c) => `${c.text} ${c.links.map((l) => `${l.label} ${l.url}`).join(" ")}`).join(" ").toLowerCase();
      const textOk = !n || hay.includes(n) || `${s.title} ${s.sourceTitle}`.toLowerCase().includes(n);
      const statusOk = filter === "all" || r.cells.some((c) => c.links.some((l) => (checks.get(l.url)?.status ?? "unverified") === filter));
      return textOk && statusOk;
    });
    return { s, rows };
  }), [cat?.sections, needle, filter, checks]);
  const totalHits = filtered.reduce((a, f) => a + f.rows.length, 0);
  const active = !!needle || filter !== "all";

  return (
    <>
      <PageHero eyebrow="Resources · Tools · Internal" title={<>Feature Matrix &amp; <span className="serif italic text-[#D1F470]">Asset Catalog</span></>} lede="The Demo Society workbook, searchable in one place. Browse its six tabs without switching spreadsheets.">
        <a href="#catalog-status" className="rounded-full bg-[#D1F470] px-5 py-3 text-sm font-semibold text-[#11110D]" data-testid="link-jump-status">Sync and link status<ArrowDown className="ml-2 inline h-4 w-4" aria-hidden /></a>
      </PageHero>

      <Section id="catalog-status">
        <SectionHead permalinkId="catalog-status" eyebrow="How this copy stays current" title="A read-only clone, monitored against its source" />
        {q.isLoading ? <div className="grid gap-3"><div className="fc-skel h-40" /><div className="fc-skel h-64" /></div>
          : q.isError || !cat ? (
            <div className="fc-banner is-deprecated flex flex-wrap items-center gap-3" role="alert" data-testid="status-load-error">
              <AlertTriangle className="h-5 w-5" aria-hidden />The catalog could not be loaded.
              <button type="button" className="depot-btn depot-btn-ink" onClick={() => q.refetch()} data-testid="button-retry-load"><RotateCw className="h-4 w-4" aria-hidden />Retry</button>
            </div>
          ) : <StatusCallout cat={cat} syncing={sync.isPending} syncFailed={sync.isError} onSync={() => sync.mutate()} checking={check.isPending || cat.linkCheckRunning} checkFailed={check.isError} onCheck={() => check.mutate()} />}
      </Section>

      {cat && (
        <>
          <Section id="catalog-history" tone="paper">
            <SectionHead permalinkId="catalog-history" eyebrow="Successful imports · Presenter only" title="What changed in each import" />
            <CatalogImportHistory sections={cat.sections} fmt={fmt} />
          </Section>
          <div className="mx-auto max-w-7xl px-5 md:px-8">
            <div className="fc-toolbar" role="search">
              <label className="fc-search"><Search className="h-4 w-4 text-[#203524]" aria-hidden /><span className="sr-only">Search all sections</span>
                <input type="search" value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Search capabilities, assets, links" data-testid="input-catalog-search" />
                {term && <button type="button" onClick={() => setTerm("")} aria-label="Clear search" data-testid="button-clear-search"><X className="h-4 w-4" aria-hidden /></button>}
              </label>
              <select value={filter} onChange={(e) => setFilter(e.target.value as CatalogLinkCheckStatus | "all")} className="room-pill" aria-label="Filter rows by link status" data-testid="select-link-status">
                <option value="all">All link statuses</option>
                {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
              </select>
              <span className="mono text-xs text-[#11110D]/60" aria-live="polite" data-testid="text-result-count">{totalHits} rows</span>
              <nav className="fc-jump w-full" aria-label="Catalog sections">
                {cat.sections.map((s) => <a key={s.id} href={`#${s.id}`} className="room-pill shrink-0 whitespace-nowrap" data-testid={`link-jump-${s.id}`}>{s.title}</a>)}
              </nav>
            </div>
            {active && totalHits === 0 && (
              <div className="fc-banner is-info my-3 flex flex-wrap items-center gap-3" data-testid="status-search-empty">
                No rows match{needle && <> "<strong>{needle}</strong>"</>}{filter !== "all" && <> with {STATUS_LABEL[filter].toLowerCase()} links</>}.
                <button type="button" className="depot-btn depot-btn-ghost" onClick={() => { setTerm(""); setFilter("all"); }} data-testid="button-reset-search">Reset filters</button>
              </div>
            )}
          </div>

          {filtered.map(({ s, rows }, i) => (
            <Section key={s.id} id={s.id} tone={i % 2 ? "paper" : "white"}>
              <SectionHead permalinkId={s.id} eyebrow={`Workbook · ${s.sourceTitle}`} title={s.title} lede={s.description || undefined} />
              {s.deprecated && <div className="fc-banner is-deprecated" data-testid={`status-deprecated-${s.id}`}><strong>Deprecated.</strong> {s.notice || "Kept for reference only. Do not plan new demos on this content."}</div>}
              {isRedacted(s) && <div className="fc-banner is-redacted flex gap-2" data-testid={`status-redacted-${s.id}`}><ShieldOff className="mt-0.5 h-4 w-4 shrink-0 text-[#D1F470]" aria-hidden /><span>Usernames, passwords and other credentials are removed on the server before this page receives the data. Request access through the owning team; never paste credentials here.</span></div>}
              {s.notice && !s.deprecated && <div className="fc-banner is-info">{s.notice}</div>}
              {rows.length === 0 ? <p className="text-sm text-[#11110D]/60">{active ? "No matching rows in this section." : "This tab has no rows."}</p> : (
                <div className="fc-table-wrap" tabIndex={0} role="region" aria-label={`${s.title} table, scrolls horizontally`}>
                  <table className="fc-table" data-testid={`table-${s.id}`}>
                    <thead><tr><th scope="col">Row</th>{s.columns.map((c, ci) => <th key={ci} scope="col">{c}</th>)}</tr></thead>
                    <tbody>
                      {rows.map((r, ri) => (
                        <tr key={r.id} className={`is-${r.kind}`} style={{ animationDelay: `${Math.min(ri, 12) * 25}ms` }} data-testid={`row-${r.id}`}>
                          <td className="fc-rownum">{r.sourceRow}</td>
                          {(r.kind === "group" || r.kind === "note") && r.cells.length <= 1
                            ? <td colSpan={Math.max(1, s.columns.length)}><Cell cell={r.cells[0] ?? { text: "", links: [] }} q={needle} checks={checks} /></td>
                            : Array.from({ length: Math.max(s.columns.length, r.cells.length) }, (_, ci) => <td key={ci}><Cell cell={r.cells[ci] ?? { text: "", links: [] }} q={needle} checks={checks} /></td>)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Section>
          ))}

          <Section id="link-results" tone="white">
            <SectionHead permalinkId="link-results" eyebrow="Link validation" title="Detailed link results" lede="Anonymous checks only. A sign-in gate does not confirm access to the final asset; verify restricted links with your authorized account." />
            <LinkResults checks={cat.linkChecks} filter={filter} setFilter={setFilter} />
            <Note>Source content is never edited from this page. Changes belong in the source workbook; this copy picks them up on the next successful check.</Note>
          </Section>
        </>
      )}
    </>
  );
}

function Cell({ cell, q, checks }: { cell: { text: string; links: { url: string; label: string }[] }; q: string; checks: Map<string, CatalogLinkCheck> }) {
  const safe = cell.links.filter((l) => /^https?:\/\//i.test(l.url));
  const readiness = /^(?:yes|available|enabled|configured)$/i.test(cell.text.trim()) ? "ready"
    : /^(?:yes\*|coming soon|planned)$/i.test(cell.text.trim()) ? "planned"
    : /^(?:no|not started|suspended)$/i.test(cell.text.trim()) ? "not-ready" : "";
  return (
    <>
      {cell.text && <span className={readiness ? `fc-readiness is-${readiness}` : undefined}><Hi text={cell.text} q={q} /></span>}
      {safe.length > 0 && <div>{safe.map((l, i) => {
        const st = checks.get(l.url)?.status ?? "unverified";
        return <a key={i} href={l.url} target="_blank" rel="noopener noreferrer" className="fc-link" title={checks.get(l.url)?.detail}>
          <span className={`fc-dot ${st}`} aria-hidden /><Hi text={l.label || l.url} q={q} /><span className="sr-only"> (link status: {STATUS_LABEL[st]}; opens in a new tab)</span>
        </a>;
      })}</div>}
    </>
  );
}

function StatusCallout({ cat, syncing, syncFailed, onSync, checking, checkFailed, onCheck }: { cat: FeatureCatalog; syncing: boolean; syncFailed: boolean; onSync: () => void; checking: boolean; checkFailed: boolean; onCheck: () => void }) {
  const counts = STATUSES.map((s) => [s, cat.linkChecks.filter((c) => c.status === s).length] as const);
  return (
    <div className="fc-callout on-dark" data-testid="panel-sync-status">
      <div>
        <p className="flex items-center gap-2 text-sm font-semibold"><CloudCog className="h-5 w-5 text-[#D1F470]" aria-hidden />Cloned, monitored, applied automatically</p>
        <p className="mt-2 text-sm leading-relaxed text-white/70">This page renders a credential-filtered copy of the source workbook. While the server runs, it checks the source every {cat.autoSyncIntervalMinutes} minutes and applies a valid changed workbook atomically, so a bad import never replaces good content. If the source cannot be read, the last good copy stays in place and the reason is shown here.</p>
        <p className="mt-3"><span className={`fc-sync is-${cat.syncStatus}`} data-testid="status-sync">{SYNC_LABEL[cat.syncStatus]}</span></p>
        {cat.syncMessage && <p className="mt-2 text-xs text-white/65" role={cat.syncStatus === "current" ? undefined : "status"} data-testid="text-sync-message">{cat.syncMessage}</p>}
        {syncFailed && <p className="mt-2 text-xs text-[#f0b9ab]" role="alert">The check request failed before reaching the source. Try again.</p>}
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className="depot-btn depot-btn-lime" onClick={onSync} disabled={syncing} data-testid="button-sync-source"><RefreshCw className={`h-4 w-4 ${syncing ? "motion-safe:animate-spin" : ""}`} aria-hidden />{syncing ? "Checking source" : "Check source now"}</button>
          <button type="button" className="depot-btn depot-btn-outline" onClick={onCheck} disabled={checking} data-testid="button-check-links"><Link2 className="h-4 w-4" aria-hidden />{checking ? "Checking links" : "Validate links"}</button>
        </div>
        {checkFailed && <p className="mt-2 text-xs text-[#f0b9ab]" role="alert">Link validation could not start. Try again.</p>}
      </div>
      <div>
        <dl className="fc-meta">
          <div className="col-span-2"><dt>Source</dt><dd><a href={cat.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline" data-testid="link-source">{cat.sourceName}</a> <span className="text-white/50">({cat.origin === "google-drive" ? "Google Drive" : "uploaded file"})</span></dd></div>
          <div><dt>Copy imported</dt><dd>{fmt(cat.importedAt)}</dd></div>
          <div><dt>Source modified</dt><dd>{fmt(cat.sourceModifiedAt)}</dd></div>
          <div><dt>Last checked</dt><dd data-testid="text-last-checked">{fmt(cat.lastCheckedAt)}</dd></div>
          <div><dt>Last successful sync</dt><dd data-testid="text-last-synced">{fmt(cat.lastSyncedAt)}</dd></div>
          <div className="col-span-2"><dt>Links {checking && "(check running, refreshing every 15s)"}</dt><dd className="flex flex-wrap gap-x-3 gap-y-1">{counts.map(([s, n]) => <span key={s} className="inline-flex items-center gap-1.5"><span className={`fc-dot ${s}`} aria-hidden />{STATUS_LABEL[s]} {n}</span>)}</dd></div>
        </dl>
      </div>
    </div>
  );
}

function LinkResults({ checks, filter, setFilter }: { checks: CatalogLinkCheck[]; filter: CatalogLinkCheckStatus | "all"; setFilter: (f: CatalogLinkCheckStatus | "all") => void }) {
  const list = checks.filter((c) => filter === "all" || c.status === filter);
  const pill = (v: CatalogLinkCheckStatus | "all", label: ReactNode) => <button key={v} type="button" aria-pressed={filter === v} className={`room-pill ${filter === v ? "is-on" : ""}`} onClick={() => setFilter(v)} data-testid={`button-filter-${v}`}>{label}</button>;
  return (
    <>
      <div className="mb-3 flex flex-wrap gap-2">{pill("all", `All ${checks.length}`)}{STATUSES.map((s) => pill(s, <><span className={`fc-dot ${s}`} aria-hidden />{STATUS_LABEL[s]} {checks.filter((c) => c.status === s).length}</>))}</div>
      {checks.length === 0 ? <p className="text-sm text-[#11110D]/60">No links have been validated yet. Use Validate links above.</p>
        : list.length === 0 ? <p className="text-sm text-[#11110D]/60">No links with this status.</p> : (
          <div className="fc-table-wrap" tabIndex={0} role="region" aria-label="Link validation results">
            <table className="fc-table" data-testid="table-link-results">
              <thead><tr><th scope="col">Status</th><th scope="col">URL</th><th scope="col">Detail</th><th scope="col">Checked</th></tr></thead>
              <tbody>{list.map((c) => (
                <tr key={c.url}><td className="whitespace-nowrap"><span className="inline-flex items-center gap-1.5"><span className={`fc-dot ${c.status}`} aria-hidden />{STATUS_LABEL[c.status]}</span></td>
                  <td><a href={c.url} target="_blank" rel="noopener noreferrer" className="fc-link">{c.url}<span className="sr-only"> (opens in a new tab)</span></a></td>
                  <td>{c.detail}</td><td className="whitespace-nowrap">{fmt(c.checkedAt)}</td></tr>
              ))}</tbody>
            </table>
          </div>
        )}
    </>
  );
}

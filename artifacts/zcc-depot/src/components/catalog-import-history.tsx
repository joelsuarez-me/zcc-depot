import { useState } from "react";
import { useGetFeatureCatalogHistory, getGetFeatureCatalogHistoryQueryKey, type CatalogSection } from "@workspace/api-client-react";

export function CatalogImportHistory({ sections, fmt }: {
  sections: CatalogSection[];
  fmt: (value: string | null | undefined) => string;
}) {
  const [cursors, setCursors] = useState<number[]>([]);
  const before = cursors.at(-1);
  const params = before ? { before } : undefined;
  const history = useGetFeatureCatalogHistory(params, {
    query: { queryKey: getGetFeatureCatalogHistoryQueryKey(params), refetchInterval: 60_000 },
  });
  const names = new Map(sections.map(s => [s.id, s.title]));
  return <div data-testid="panel-import-history">
    <p className="mb-4 text-sm text-[#11110D]/65">
      Successful workbook imports, newest first. Source checks that do not download a workbook and failed imports are not listed.
      History begins with imports made after this feature was enabled; earlier versions cannot be reconstructed.
      Only change locations are retained, never past cell values, credentials or URLs.
      Rows, displayed columns and links are compared by position; inserting or moving rows can change multiple positions.
    </p>
    {history.isLoading ? <p role="status">Loading import history…</p>
      : history.isError ? <div role="alert" className="fc-banner is-deprecated">
        Import history could not be loaded. <button type="button" className="underline" onClick={() => history.refetch()}>Retry history</button>
      </div>
      : <>
        {!history.data?.entries.length && <p className="fc-banner is-info">No successful imports recorded yet. Check the source above; an unchanged source check does not create an import.</p>}
        <div className="grid gap-3">
          {history.data?.entries.map(entry => {
            const rows = entry.changes.flatMap(s => s.rows);
            const links = rows.flatMap(r => r.links);
            return <details key={entry.id} className="rounded-xl border border-[#11110D]/15 bg-white p-4">
              <summary className="cursor-pointer text-sm font-semibold">
                Imported {fmt(entry.importedAt)} · {entry.changes.length
                  ? `${entry.changes.length} tabs, ${rows.length} rows, ${links.length} links changed`
                  : "No catalog content changes"}
              </summary>
              <p className="my-3 text-xs text-[#11110D]/60">Source modified: {fmt(entry.sourceModifiedAt)}</p>
              {entry.changes.length === 0 && <p className="text-sm">The workbook was imported successfully and matched the credential-filtered catalog.</p>}
              {entry.changes.map(section => <div key={section.sectionId} className="mt-4">
                <h3 className="font-semibold">{names.get(section.sectionId) ?? section.sectionId} · {section.action}</h3>
                {section.metadataChanged && <p className="mt-1 text-xs">Tab details or column layout changed.</p>}
                {section.rows.length > 0 && <div className="fc-table-wrap mt-2" tabIndex={0} role="region" aria-label={`${names.get(section.sectionId) ?? section.sectionId} import changes`}>
                  <table className="fc-table">
                    <thead><tr><th scope="col">Source row</th><th scope="col">Change</th><th scope="col">Displayed columns</th><th scope="col">Link changes</th></tr></thead>
                    <tbody>{section.rows.map(row => <tr key={row.sourceRow}>
                      <td>{row.sourceRow}</td><td>{row.action}</td>
                      <td>{row.columns.join(", ") || "Row type changed"}</td>
                      <td>{row.links.length ? <ul>{row.links.map((link, i) => <li key={i}>
                        Column {link.column}, link {link.link}: {link.action.replaceAll("-", " ")}
                      </li>)}</ul> : "None"}</td>
                    </tr>)}</tbody>
                  </table>
                </div>}
              </div>)}
            </details>;
          })}
        </div>
      </>}
    <div className="mt-4 flex flex-wrap items-center gap-3">
      <button type="button" className="room-pill" disabled={!cursors.length || history.isFetching}
        onClick={() => setCursors(v => v.slice(0, -1))}>Newer imports</button>
      <span className="text-xs" aria-live="polite">Page {cursors.length + 1}</span>
      <button type="button" className="room-pill" disabled={!history.data?.nextBefore || history.isFetching || history.isError}
        onClick={() => { if (history.data?.nextBefore) setCursors(v => [...v, history.data.nextBefore!]); }}>Older imports</button>
      <button type="button" className="room-pill" disabled={history.isFetching} onClick={() => {
        setCursors([]);
        void history.refetch();
      }}>Refresh history</button>
    </div>
  </div>;
}

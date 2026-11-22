import { useState } from "react";
import { ResearchMarkdown } from "@/components/research-markdown";
import { renderJourneyCaption, type SavedJourney } from "@/lib/research-moments";

const button = "min-h-11 rounded-full border border-[#bac7ad] px-5 py-2 text-sm font-semibold disabled:opacity-50";

export function JourneyChooser({ entries, activeId, name, dirty, blocked, saved, onNameChange, onSave, onSaveAsNew, onOpen, onNew }: {
  entries: SavedJourney[]; activeId: string | null; name: string; dirty: boolean; blocked: boolean; saved: boolean;
  onNameChange: (name: string) => void; onSave: () => void; onSaveAsNew: () => void;
  onOpen: (entry: SavedJourney) => boolean; onNew: () => void;
}) {
  const [selectedId, setSelectedId] = useState("");
  const [previewId, setPreviewId] = useState("");
  const preview = entries.find(entry => entry.id === previewId);
  return <section aria-label="Customer journey library" className="mx-auto my-5 max-w-5xl rounded-2xl border border-[#bac7ad] bg-[#fbfbf6] p-5 text-[#203a2c] print:hidden">
    <h2 className="text-xl font-semibold">Customer journeys</h2>
    <p className="mt-2 text-sm">Named journeys are saved only in this browser, not to your account. Preview a saved journey before opening it. Starting a sample or applying research never overwrites a saved journey.</p>
    <p role="status" className="my-3 font-semibold" data-testid="status-journey-library">{name} · {dirty ? "Unsaved changes" : activeId ? "Saved in this browser" : "Sample · not saved"}{saved ? " · Saved" : ""}</p>
    <label className="block text-sm font-semibold">Customer journey name
      <input className="my-2 block min-h-11 w-full rounded-lg border bg-white p-3" value={name} maxLength={120} data-testid="input-journey-name" onChange={event => onNameChange(event.target.value)} />
    </label>
    <div className="flex flex-wrap gap-3">
      <button className={`${button} bg-[#203a2c] text-white`} disabled={blocked} data-testid="button-save-named-journey" onClick={onSave}>{activeId ? "Save changes" : "Save new journey"}</button>
      {activeId && <button className={button} disabled={blocked} data-testid="button-save-journey-as-new" onClick={onSaveAsNew}>Save as new journey</button>}
      <button className={button} data-testid="button-new-journey" onClick={onNew}>Start from sample</button>
    </div>
    {entries.length ? <div className="mt-5 border-t pt-4">
      <label className="block text-sm font-semibold">Saved customer journeys
        <select className="my-2 block min-h-11 w-full rounded-lg border bg-white p-3" data-testid="select-saved-journey" value={selectedId} onChange={event => { setSelectedId(event.target.value); setPreviewId(""); }}>
          <option value="">Choose a journey to preview</option>
          {entries.map(entry => <option key={entry.id} value={entry.id}>{entry.name}{entry.id === activeId ? " (open)" : ""}</option>)}
        </select>
      </label>
      <button className={button} disabled={!selectedId} data-testid="button-preview-saved-journey" onClick={() => setPreviewId(selectedId)}>Preview selected journey</button>
    </div> : <p className="mt-4 text-sm" data-testid="text-empty-journey-library">{blocked ? "Saved journeys are unavailable." : "No saved journeys yet. Name and save your first customer journey above."}</p>}
    {preview && <section className="mt-4 min-w-0 break-words rounded-xl border bg-white p-4" aria-label="Saved journey preview" data-testid="panel-saved-journey-preview">
      <h3 className="text-lg font-semibold">{preview.name}</h3>
      <p className="my-2 text-sm">{preview.journey.research ? "PREPARED DATA · Illustrative proposal, not verified configuration. No live action is performed." : "ILLUSTRATIVE JOURNEY · Depends on customer configuration."}</p>
      <p className="text-sm">{preview.updatedAt === new Date(0).toISOString() ? "Imported from your previously saved browser journey." : `Saved ${new Date(preview.updatedAt).toLocaleString()}`}</p>
      <dl className="my-3 space-y-2 text-sm">{(["queue", "intent", "tasks", "destination", "agent"] as const).map(key => <div key={key}><dt className="font-semibold capitalize">{key}</dt><dd>{preview.journey[key]}</dd></div>)}</dl>
      <details><summary data-testid="toggle-saved-journey-captions">Preview all nine moments</summary>
        <ol className="my-3 space-y-3">{preview.journey.moments.map((moment, index) => <li key={index}><strong>{moment.tag} — {renderJourneyCaption(moment.title, preview.journey)}</strong><p>{renderJourneyCaption(moment.detail, preview.journey)}</p></li>)}</ol>
      </details>
      {preview.journey.research && <div className="my-3">
        <p className="font-semibold">{preview.journey.research.companyName} — {preview.journey.research.title}</p>
        <details><summary data-testid="toggle-saved-journey-research">Original research and setup guidance</summary><ResearchMarkdown markdown={preview.journey.research.markdown} /></details>
        <details><summary data-testid="toggle-saved-journey-sources">Original research sources</summary><ResearchMarkdown markdown={preview.journey.research.sources} /></details>
      </div>}
      {dirty && <p className="my-3 text-sm">You have unsaved edits. Save them above before opening, or confirm that you want to discard them.</p>}
      <div className="mt-4 flex flex-wrap gap-3">
        <button className={`${button} bg-[#203a2c] text-white`} data-testid="button-open-saved-journey" onClick={() => { if (onOpen(preview)) { setPreviewId(""); setSelectedId(""); } }}>Open this journey</button>
        <button className={button} data-testid="button-cancel-saved-journey-preview" onClick={() => setPreviewId("")}>Cancel preview</button>
      </div>
    </section>}
  </section>;
}

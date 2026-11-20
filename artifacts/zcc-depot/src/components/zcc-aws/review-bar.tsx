import { AlertTriangle, Check, CircleDashed, Lock, MessageSquare, PanelRight, RefreshCw, Save, Undo2, X } from "lucide-react";
import type { ZccReview } from "./use-zcc-review";

const fmt = (iso: string | null) => { if (!iso) return ""; try { return new Date(iso).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }); } catch { return iso; } };

export function ReviewToggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return <button type="button" role="switch" aria-checked={on} className={`zr-toggle ${on ? "on" : ""}`} onClick={onToggle} data-testid="toggle-review-draft">
    <i aria-hidden /><span>{on ? "Reviewing internal draft" : "Review draft"}</span><Lock aria-hidden />
  </button>;
}

export function ReviewBar({ review, editorOpen, onEditor, onComments, onClose }: { review: ZccReview; editorOpen: boolean; onEditor: () => void; onComments: () => void; onClose: () => void }) {
  const r = review;
  const status = r.phase === "loading" ? { tone: "wait", text: "Loading private draft. Customer content shown below until it arrives." }
    : r.phase === "denied" ? { tone: "bad", text: "Not authorized to open the review draft. Sign in and use Presenter mode." }
    : r.phase === "error" ? { tone: "bad", text: "Could not load the review draft. Nothing below is draft content." }
    : r.phase === "invalid" ? { tone: "bad", text: "The stored draft failed validation and is not shown." }
    : r.saving ? { tone: "wait", text: "Saving..." }
    : r.previewPaused ? { tone: "bad", text: `${r.issues.length} problem${r.issues.length === 1 ? "" : "s"} to fix. Preview paused at last valid state.` }
    : r.dirty ? { tone: "warn", text: r.base?.version ? `Unsaved changes on version ${r.base.version}` : "Unsaved changes. No draft saved yet." }
    : r.base?.version ? { tone: "ok", text: `Saved v${r.base.version} · ${r.base.updatedBy ?? ""} · ${fmt(r.base.updatedAt)}` }
    : { tone: "ok", text: "No saved draft yet. Starting from published content." };
  return <div className="zr-bar" role="region" aria-label="Review draft status" data-testid="bar-review">
    <div className="zr-bar-main">
      <span className="zr-bar-tag"><Lock aria-hidden />Internal draft</span>
      <p className={`zr-status ${status.tone}`} aria-live="polite" data-testid="status-review">
        {status.tone === "ok" ? <Check aria-hidden /> : status.tone === "wait" ? <CircleDashed aria-hidden className="zr-spin" /> : <AlertTriangle aria-hidden />}{status.text}
      </p>
      <div className="zr-bar-actions">
        {r.phase === "ready" && <>
          <button type="button" className="zr-btn ink" disabled={!r.dirty || r.saving || r.previewPaused || r.conflict} onClick={() => void r.save()} data-testid="button-save-draft"><Save aria-hidden />{r.saving ? "Saving" : "Save draft"}</button>
          <button type="button" className="zr-btn" disabled={!r.dirty || !r.base?.json || r.saving} onClick={() => { if (window.confirm("Discard all unsaved edits and return to the last saved draft?")) r.discard(); }} data-testid="button-discard-draft"><Undo2 aria-hidden /><span className="zr-hide-sm">Discard</span></button>
          <button type="button" className={`zr-btn ${editorOpen ? "on" : ""}`} onClick={onEditor} aria-pressed={editorOpen} data-testid="button-open-editor"><PanelRight aria-hidden /><span className="zr-hide-sm">Editor</span></button>
          <button type="button" className="zr-btn" onClick={onComments} data-testid="button-open-comments"><MessageSquare aria-hidden />{r.unresolved}</button>
        </>}
        {(r.phase === "error") && <button type="button" className="zr-btn" onClick={r.retry} data-testid="button-retry-review"><RefreshCw aria-hidden />Retry</button>}
        <button type="button" className="zr-btn" onClick={onClose} data-testid="button-close-review"><X aria-hidden /><span className="zr-hide-sm">Close review</span></button>
      </div>
    </div>
    {r.phase === "invalid" && r.invalid && <div className="zr-banner bad">
      <p>Version {r.invalid.draft.version} by {r.invalid.draft.updatedBy} has {r.invalid.issues.length} problem(s), for example: {r.invalid.issues[0]?.message}</p>
      <div className="zr-row">
        <button type="button" className="zr-btn ink" onClick={r.repairStored} data-testid="button-repair-draft">Open stored draft to repair</button>
        <button type="button" className="zr-btn" onClick={() => { if (window.confirm("Start a new working copy from published content? Saving it will replace the stored draft.")) r.startFromDefaults(); }} data-testid="button-start-defaults">Start from published content</button>
      </div>
    </div>}
    {r.repairing && <div className="zr-banner warn"><p>Repair copy: unsaved. Saving replaces stored version {r.base?.version}.</p></div>}
    {r.conflict && <div className="zr-banner bad" role="alert">
      <p>{r.saveError ?? "A newer version was saved by someone else."} {r.newer ? `Latest is v${r.newer.version} by ${r.newer.updatedBy}.` : "Checking for the latest version..."}</p>
      <div className="zr-row">
        <button type="button" className="zr-btn" disabled={!r.newer} onClick={() => { if (window.confirm("Load the latest saved draft? Your unsaved edits will be discarded.")) r.reloadLatest(); }} data-testid="button-conflict-reload">Load latest, discard mine</button>
        <button type="button" className="zr-btn ink" disabled={!r.newer || r.saving || r.previewPaused} onClick={() => { if (window.confirm(`Replace v${r.newer?.version} with your version? Their changes will be overwritten.`)) r.overwriteWithMine(); }} data-testid="button-conflict-overwrite">Save mine over it</button>
      </div>
    </div>}
    {!r.conflict && r.newer && r.dirty && <div className="zr-banner warn">
      <p>{r.newer.updatedBy} saved v{r.newer.version} at {fmt(r.newer.updatedAt)}. Your edits are based on v{r.base?.version} and are kept.</p>
      <button type="button" className="zr-btn" onClick={() => { if (window.confirm("Load the newer version? Your unsaved edits will be discarded.")) r.reloadLatest(); }} data-testid="button-load-newer">Load newer, discard mine</button>
    </div>}
    {!r.conflict && r.saveError && <div className="zr-banner bad" role="alert"><p>{r.saveError}</p></div>}
    {r.pollFailed && <div className="zr-banner warn"><p>Background refresh failed. Your working copy is kept; changes from others may not appear yet.</p></div>}
    {r.notice && <div className="zr-banner ok"><p>{r.notice}</p><button type="button" className="zr-icon" onClick={() => r.setNotice(null)} aria-label="Dismiss"><X aria-hidden /></button></div>}
  </div>;
}

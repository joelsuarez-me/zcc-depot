import { useState } from "react";
import { ArrowUpRight, Check, MessageSquare, Pencil, RotateCcw, Trash2, X } from "lucide-react";
import type { ZccAwsComment } from "@workspace/api-client-react";
import type { ZccReview } from "./use-zcc-review";

export type Target = { target: string; label: string; quote: string };

const when = (iso: string) => { try { return new Date(iso).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }); } catch { return iso; } };

function CommentItem({ c, review, onJump }: { c: ZccAwsComment; review: ZccReview; onJump?: () => void }) {
  const ek = `edit:${c.id}`;
  const editing = review.drafts[ek] !== undefined;
  const err = review.commentErrors[ek] || review.commentErrors[`res:${c.id}`] || review.commentErrors[`del:${c.id}`];
  const [confirmDel, setConfirmDel] = useState(false);
  return <li className={`zr-cmt ${c.resolved ? "is-resolved" : ""}`} data-testid={`comment-${c.id}`}>
    <div className="zr-cmt-head">
      <b>{c.author}</b>{c.isOwn && <span className="zr-chip">you</span>}<time>{when(c.updatedAt)}</time>
      {c.resolved && <span className="zr-chip ok">resolved</span>}
    </div>
    {onJump && <button type="button" className="zr-cmt-target" onClick={onJump} data-testid={`button-jump-${c.id}`}>{c.label}<ArrowUpRight aria-hidden /></button>}
    {c.quote && <blockquote className="zr-quote" title="Text when the comment was written">{c.quote}</blockquote>}
    {editing ? <>
      <textarea className="zr-input" rows={3} maxLength={4000} value={review.drafts[ek]} onChange={(e) => review.setDraft(ek, e.target.value)} aria-label="Edit comment" data-testid={`input-edit-comment-${c.id}`} />
      <div className="zr-row">
        <button type="button" className="zr-btn ink" disabled={review.pending[ek]} onClick={() => review.saveEdit(c)} data-testid={`button-save-comment-${c.id}`}>{review.pending[ek] ? "Saving..." : "Save"}</button>
        <button type="button" className="zr-btn" onClick={() => review.setDraft(ek, undefined)} data-testid={`button-cancel-comment-${c.id}`}>Cancel</button>
      </div>
      {review.editVersions[c.id] !== undefined && review.editVersions[c.id] !== c.version && <p className="zr-err" role="alert">
        This comment changed after you opened it. Your text is kept.
        {" "}<button type="button" className="zr-link" onClick={() => {
          if (window.confirm("Replace your unsaved comment text with the latest saved comment? Copy your text first if you want to keep it.")) review.beginEdit(c);
        }}>Load latest comment</button>
      </p>}
    </> : <p className="zr-cmt-body">{c.body}</p>}
    {!editing && <div className="zr-row">
      <button type="button" className="zr-link" disabled={review.pending[`res:${c.id}`]} onClick={() => review.setResolved(c, !c.resolved)} data-testid={`button-resolve-${c.id}`}>{c.resolved ? <><RotateCcw aria-hidden />Reopen</> : <><Check aria-hidden />Resolve</>}</button>
      {c.isOwn && <button type="button" className="zr-link" onClick={() => review.beginEdit(c)} data-testid={`button-edit-comment-${c.id}`}><Pencil aria-hidden />Edit</button>}
      {c.isOwn && (confirmDel
        ? <><button type="button" className="zr-link danger" disabled={review.pending[`del:${c.id}`]} onClick={() => { setConfirmDel(false); review.deleteComment(c); }} data-testid={`button-confirm-delete-${c.id}`}>Confirm delete</button><button type="button" className="zr-link" onClick={() => setConfirmDel(false)}>Keep</button></>
        : <button type="button" className="zr-link" onClick={() => setConfirmDel(true)} data-testid={`button-delete-comment-${c.id}`}><Trash2 aria-hidden />Delete</button>)}
    </div>}
    {err && <p className="zr-err" role="alert">{err}</p>}
  </li>;
}

export function CommentThread({ target, review, onClose }: { target: Target; review: ZccReview; onClose: () => void }) {
  const list = review.comments.filter((c) => c.target === target.target);
  const k = `new:${target.target}`;
  return <section className="zr-thread" aria-label={`Comments on ${target.label}`} data-testid="panel-comment-thread">
    <header><MessageSquare aria-hidden /><b>{target.label}</b><button type="button" className="zr-icon" onClick={onClose} aria-label="Close comments" data-testid="button-close-thread"><X aria-hidden /></button></header>
    {target.quote && <blockquote className="zr-quote">{target.quote.slice(0, 400)}{target.quote.length > 400 ? "..." : ""}</blockquote>}
    {list.length ? <ul className="zr-cmts">{list.map((c) => <CommentItem key={c.id} c={c} review={review} />)}</ul> : <p className="zr-muted">No comments on this item yet.</p>}
    <textarea className="zr-input" rows={2} maxLength={4000} placeholder="Internal note for reviewers. Never shown to customers." value={review.drafts[k] ?? ""} onChange={(e) => review.setDraft(k, e.target.value)} aria-label="New comment" data-testid="input-new-comment" />
    <div className="zr-row">
      <button type="button" className="zr-btn ink" disabled={review.pending[k] || !(review.drafts[k] ?? "").trim()} onClick={() => review.createComment(target.target, target.label, target.quote)} data-testid="button-post-comment">{review.pending[k] ? "Posting..." : "Post comment"}</button>
      <span className="zr-muted">{(review.drafts[k] ?? "").length}/4000</span>
    </div>
    {review.commentErrors[k] && <p className="zr-err" role="alert">{review.commentErrors[k]}</p>}
  </section>;
}

export function CommentOverview({ review, onJump }: { review: ZccReview; onJump: (c: ZccAwsComment) => void }) {
  const [filter, setFilter] = useState<"open" | "all">("open");
  const list = review.comments.filter((c) => filter === "all" || !c.resolved);
  return <div className="zr-overview">
    <div className="zr-row between">
      <p className="zr-muted"><b>{review.unresolved}</b> open · {review.comments.length} total</p>
      <div className="zr-seg" role="group" aria-label="Comment filter">
        {(["open", "all"] as const).map((f) => <button key={f} type="button" aria-pressed={filter === f} className={filter === f ? "on" : ""} onClick={() => setFilter(f)} data-testid={`button-filter-${f}`}>{f === "open" ? "Open" : "All"}</button>)}
      </div>
    </div>
    {list.length ? <ul className="zr-cmts">{list.map((c) => <CommentItem key={c.id} c={c} review={review} onJump={() => onJump(c)} />)}</ul>
      : <div className="zr-empty"><MessageSquare aria-hidden /><p>{filter === "open" ? "Nothing open. Use the comment marker beside any field to start a thread." : "No comments yet."}</p></div>}
  </div>;
}

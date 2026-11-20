import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  getGetZccAwsReviewQueryKey, useCreateZccAwsReviewComment, useDeleteZccAwsReviewComment, useGetZccAwsReview,
  useSaveZccAwsReviewDraft, useUpdateZccAwsReviewComment,
  type ZccAwsComment, type ZccAwsDocument, type ZccAwsDraft, type ZccAwsReview,
} from "@workspace/api-client-react";
import { buildDefaultDocument, normalizeDocument, validateDocument, type Issue } from "@/data/zcc-aws-review";

export type ReviewPhase = "idle" | "loading" | "ready" | "denied" | "error" | "invalid";
type Base = { version: number; json: string; updatedAt: string | null; updatedBy: string | null };

export const errStatus = (e: unknown) => (e && typeof e === "object" && "status" in e ? Number((e as { status: unknown }).status) || 0 : 0);
export function errMessage(e: unknown, fallback: string) {
  const data = e && typeof e === "object" && "data" in e ? (e as { data: unknown }).data : null;
  if (data && typeof data === "object" && "error" in data && typeof (data as { error: unknown }).error === "string") return (data as { error: string }).error;
  return fallback;
}
const DENIED = "Your session can no longer open the review draft. Sign in and return to Presenter mode; your unsaved text is kept on this page.";

export function useZccReview(enabled: boolean) {
  const active = useRef({ enabled, epoch: 0 });
  if (active.current.enabled !== enabled) active.current = { enabled, epoch: active.current.epoch + 1 };
  const current = (epoch: number) => active.current.enabled && active.current.epoch === epoch;
  const qc = useQueryClient();
  const key = getGetZccAwsReviewQueryKey();
  const query = useGetZccAwsReview({ query: { queryKey: key, enabled, refetchInterval: 15000, retry: false } });
  const saveM = useSaveZccAwsReviewDraft();
  const createM = useCreateZccAwsReviewComment();
  const updateM = useUpdateZccAwsReviewComment();
  const deleteM = useDeleteZccAwsReviewComment();

  const [base, setBase] = useState<Base | null>(null);
  const [doc, setDoc] = useState<ZccAwsDocument | null>(null);
  const [invalid, setInvalid] = useState<{ draft: ZccAwsDraft; issues: Issue[] } | null>(null);
  const [repairing, setRepairing] = useState(false);
  const [conflict, setConflict] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [denied, setDenied] = useState(false);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [editVersions, setEditVersions] = useState<Record<string, number>>({});
  const [commentErrors, setCommentErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState<Record<string, boolean>>({});

  const dirty = useMemo(() => !!(base && doc && JSON.stringify(doc) !== base.json), [base, doc]);
  const baseRef = useRef(base); baseRef.current = base;
  const dirtyRef = useRef(dirty); dirtyRef.current = dirty;
  const savingRef = useRef(saveM.isPending); savingRef.current = saveM.isPending;
  const invalidRef = useRef(invalid); invalidRef.current = invalid;

  // Leaving review or losing authorization drops every piece of private local state.
  useEffect(() => {
    if (enabled) return;
    setBase(null); setDoc(null); setInvalid(null); setRepairing(false); setConflict(false); setSaveError(null); setNotice(null);
    setSavedAt(null); setDenied(false); setDrafts({}); setEditVersions({}); setCommentErrors({}); setPending({});
  }, [enabled]);

  const adopt = useCallback((remote: ZccAwsDraft | null, announce: boolean) => {
    if (!remote) {
      const d = buildDefaultDocument();
      setBase({ version: 0, json: JSON.stringify(d), updatedAt: null, updatedBy: null }); setDoc(d); setInvalid(null); setRepairing(false); setConflict(false);
      return;
    }
    const d = normalizeDocument(remote.document);
    const issues = validateDocument(d);
    if (issues.length) {
      if (baseRef.current) { setNotice(`Version ${remote.version} from ${remote.updatedBy} failed validation and was not loaded. Your working copy is unchanged.`); return; }
      setInvalid({ draft: remote, issues }); setBase(null); setDoc(null);
      return;
    }
    setBase({ version: remote.version, json: JSON.stringify(d), updatedAt: remote.updatedAt, updatedBy: remote.updatedBy });
    setDoc(d); setInvalid(null); setRepairing(false); setConflict(false); setSaveError(null);
    if (announce) setNotice(`Loaded version ${remote.version}, saved by ${remote.updatedBy}.`);
  }, []);

  useEffect(() => {
    if (!enabled || !query.data) return;
    const remote = query.data.draft;
    const rv = remote?.version ?? 0;
    const b = baseRef.current;
    if (!b) {
      if (invalidRef.current && invalidRef.current.draft.version === rv) return;
      if (repairingRef.current) return;
      adopt(remote, false); return;
    }
    // Never replace local edits; the newer-version banner handles that explicitly.
    if (rv > b.version && !dirtyRef.current && !savingRef.current) adopt(remote, true);
  }, [enabled, query.data, adopt]);
  const repairingRef = useRef(repairing); repairingRef.current = repairing;

  const issues = useMemo(() => (doc ? validateDocument(doc) : []), [doc]);
  const lastValid = useRef<ZccAwsDocument | null>(null);
  if (doc && !issues.length) lastValid.current = doc;
  if (!enabled) lastValid.current = null;

  const remoteDraft = query.data?.draft ?? null;
  const newer = base && remoteDraft && remoteDraft.version > base.version ? remoteDraft : null;
  const qStatus = errStatus(query.error);
  const isDenied = denied || qStatus === 401 || qStatus === 403;
  const phase: ReviewPhase = !enabled ? "idle" : isDenied ? "denied" : invalid ? "invalid" : base && doc ? "ready" : query.error ? "error" : "loading";

  const patchCache = (fn: (old: ZccAwsReview) => ZccAwsReview) => qc.setQueryData<ZccAwsReview>(key, (old) => (old ? fn(old) : old));
  const refresh = () => void qc.invalidateQueries({ queryKey: key });

  const save = async (expectedOverride?: number) => {
    if (!doc || !base || saveM.isPending) return;
    const epoch = active.current.epoch;
    if (validateDocument(doc).length) { setSaveError("Fix the listed problems before saving."); return; }
    const sent = JSON.stringify(doc);
    setSaveError(null);
    try {
      const r = await saveM.mutateAsync({ data: { expectedVersion: expectedOverride ?? base.version, document: doc } });
      if (!current(epoch)) return;
      const nd = normalizeDocument(r.document);
      const nj = JSON.stringify(nd);
      setBase({ version: r.version, json: nj, updatedAt: r.updatedAt, updatedBy: r.updatedBy });
      setDoc((cur) => (cur && JSON.stringify(cur) === sent ? nd : cur));
      setConflict(false); setRepairing(false); setSavedAt(r.updatedAt); setNotice(null);
      patchCache((old) => ({ ...old, draft: r }));
      refresh();
    } catch (e) {
      if (!current(epoch)) return;
      const s = errStatus(e);
      if (s === 409) { setConflict(true); setSaveError(errMessage(e, "Someone saved a newer version first. Your edits are kept and nothing was overwritten.")); refresh(); }
      else if (s === 401 || s === 403) { setDenied(true); setSaveError(DENIED); }
      else setSaveError(errMessage(e, "The draft could not be saved. Your edits are kept; try again."));
    }
  };

  const reloadLatest = () => { adopt(remoteDraft, true); setSaveError(null); };
  const overwriteWithMine = () => { if (remoteDraft) void save(remoteDraft.version); };
  const discard = () => { if (base?.json) { setDoc(JSON.parse(base.json) as ZccAwsDocument); setSaveError(null); } };
  const startFromDefaults = () => {
    if (!invalid) return;
    setBase({ version: invalid.draft.version, json: "", updatedAt: invalid.draft.updatedAt, updatedBy: invalid.draft.updatedBy });
    setDoc(buildDefaultDocument()); setInvalid(null); setRepairing(true);
  };
  const repairStored = () => {
    if (!invalid) return;
    setBase({ version: invalid.draft.version, json: "", updatedAt: invalid.draft.updatedAt, updatedBy: invalid.draft.updatedBy });
    setDoc(normalizeDocument(invalid.draft.document)); setInvalid(null); setRepairing(true);
  };

  // ---------- comments ----------
  const comments = useMemo(() => query.data?.comments ?? [], [query.data]);
  const unresolved = comments.filter((c) => !c.resolved).length;
  const setDraft = (k: string, v: string | undefined) => setDrafts((d) => { const n = { ...d }; if (v === undefined) delete n[k]; else n[k] = v; return n; });
  const beginEdit = (comment: ZccAwsComment) => {
    setEditVersions(previous => ({ ...previous, [comment.id]: comment.version }));
    setDraft(`edit:${comment.id}`, comment.body);
    setCommentErrors(previous => ({ ...previous, [`edit:${comment.id}`]: "" }));
  };
  const clearSubmitted = (key: string, submitted: string) => setDrafts(previous => {
    if (previous[key]?.trim() !== submitted) return previous;
    const next = { ...previous }; delete next[key]; return next;
  });
  const commentsDirty = Object.entries(drafts).some(([k, v]) => {
    if (k.startsWith("edit:")) return comments.find((c) => `edit:${c.id}` === k)?.body !== v;
    return v.trim() !== "";
  });

  const run = async (k: string, fn: () => Promise<void>) => {
    const epoch = active.current.epoch;
    setPending((p) => ({ ...p, [k]: true })); setCommentErrors((e) => ({ ...e, [k]: "" }));
    try { await fn(); if (!current(epoch)) return false; refresh(); return true; } catch (e) {
      if (!current(epoch)) return false;
      const s = errStatus(e);
      const msg = s === 409 ? "This comment changed in another session. The latest version is loading; your text is kept." : s === 401 || s === 403 ? DENIED : errMessage(e, "Request failed. Your text is kept; try again.");
      if (s === 401 || s === 403) setDenied(true);
      if (s === 409) refresh();
      setCommentErrors((x) => ({ ...x, [k]: msg })); return false;
    } finally { if (current(epoch)) setPending((p) => ({ ...p, [k]: false })); }
  };

  const createComment = (target: string, label: string, quote: string) => {
    const epoch = active.current.epoch;
    const k = `new:${target}`; const body = (drafts[k] ?? "").trim();
    if (!body) { setCommentErrors((x) => ({ ...x, [k]: "Write a comment before posting." })); return; }
    if (body.length > 4000) { setCommentErrors((x) => ({ ...x, [k]: "Comments are limited to 4,000 characters." })); return; }
    void run(k, async () => {
      const c = await createM.mutateAsync({ data: { target, label: label.slice(0, 300) || target, quote: quote.slice(0, 2000), body } });
      if (!current(epoch)) return;
      patchCache((old) => ({ ...old, comments: [...old.comments, c] })); clearSubmitted(k, body);
    });
  };
  const saveEdit = (c: ZccAwsComment) => {
    const epoch = active.current.epoch;
    const k = `edit:${c.id}`; const body = (drafts[k] ?? "").trim();
    if (!body) { setCommentErrors((x) => ({ ...x, [k]: "A comment cannot be blank. Delete it instead." })); return; }
    if (body.length > 4000) { setCommentErrors((x) => ({ ...x, [k]: "Comments are limited to 4,000 characters." })); return; }
    void run(k, async () => {
      const r = await updateM.mutateAsync({ commentId: c.id, data: { expectedVersion: editVersions[c.id] ?? c.version, body } });
      if (!current(epoch)) return;
      patchCache((old) => ({ ...old, comments: old.comments.map((x) => (x.id === r.id ? r : x)) }));
      setEditVersions(previous => ({ ...previous, [c.id]: r.version }));
      clearSubmitted(k, body);
    });
  };
  const setResolved = (c: ZccAwsComment, resolved: boolean) => {
    const epoch = active.current.epoch;
    void run(`res:${c.id}`, async () => {
    const r = await updateM.mutateAsync({ commentId: c.id, data: { expectedVersion: c.version, resolved } });
    if (!current(epoch)) return;
    patchCache((old) => ({ ...old, comments: old.comments.map((x) => (x.id === r.id ? r : x)) }));
    });
  };
  const deleteComment = (c: ZccAwsComment) => {
    const epoch = active.current.epoch;
    void run(`del:${c.id}`, async () => {
    await deleteM.mutateAsync({ commentId: c.id, data: { expectedVersion: c.version } });
    if (!current(epoch)) return;
    patchCache((old) => ({ ...old, comments: old.comments.filter((x) => x.id !== c.id) })); setDraft(`edit:${c.id}`, undefined);
    });
  };

  const busy = saveM.isPending || Object.values(pending).some(Boolean);

  return {
    phase, query, doc, setDoc, base, dirty, issues, previewDoc: lastValid.current, previewPaused: !!doc && issues.length > 0,
    invalid, repairing, conflict, newer, notice, setNotice, saveError, savedAt, saving: saveM.isPending, pollFailed: !!(base && query.error && !isDenied),
    save, reloadLatest, overwriteWithMine, discard, startFromDefaults, repairStored, retry: () => void query.refetch(),
    comments, unresolved, drafts, setDraft, editVersions, beginEdit, commentErrors, pending, commentsDirty, createComment, saveEdit, setResolved, deleteComment,
    anyDirty: dirty || commentsDirty, busy,
  };
}

export type ZccReview = ReturnType<typeof useZccReview>;

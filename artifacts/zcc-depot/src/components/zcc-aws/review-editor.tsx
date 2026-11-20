import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, MessageSquare, Plus, RotateCcw, Trash2, X } from "lucide-react";
import type { ZccAwsComment, ZccAwsDocument, ZccAwsNodeI, ZccAwsPageCopy, ZccAwsTopic } from "@workspace/api-client-react";
import { ARTIFACT_COPY_DEFAULTS, ICON_KEYS, PAGE_FIELD_LABELS, ZCC_AWS_PAGE_DEFAULTS, humanizeKey, renameNode, topicLocator, type Issue } from "@/data/zcc-aws-review";
import { CommentOverview, CommentThread, type Target } from "./review-comments";
import type { ZccReview } from "./use-zcc-review";

type FieldCtx = { issues: Map<string, string[]>; counts: Map<string, number>; select: (t: Target) => void; selected: string | null };
const Ctx = createContext<FieldCtx>({ issues: new Map(), counts: new Map(), select: () => {}, selected: null });

function CommentPin({ target, label, quote }: Target) {
  const { counts, select, selected } = useContext(Ctx);
  const n = counts.get(target) ?? 0;
  return <button type="button" className={`zr-pin ${n ? "has" : ""} ${selected === target ? "on" : ""}`} onClick={() => select({ target, label, quote })} aria-label={`Comments on ${label}${n ? `, ${n} open` : ""}`} data-testid={`button-comment-${target}`}>
    <MessageSquare aria-hidden />{n > 0 && <span>{n}</span>}
  </button>;
}

function Errs({ target }: { target: string }) {
  const list = useContext(Ctx).issues.get(target);
  return list?.length ? <>{list.map((m, i) => <p key={i} className="zr-err">{m}</p>)}</> : null;
}

function TextField({ target, label, value, onChange, multiline, max, mono, extra }: { target: string; label: string; value: string; onChange: (v: string) => void; multiline?: boolean; max?: number; mono?: boolean; extra?: ReactNode }) {
  const bad = !!useContext(Ctx).issues.get(target)?.length;
  const props = { className: `zr-input ${mono ? "mono" : ""} ${bad ? "bad" : ""}`, value, onChange: (e: { target: { value: string } }) => onChange(e.target.value), "aria-label": label, "aria-invalid": bad || undefined, "data-testid": `input-${target}` };
  return <div className="zr-field" data-review-target={target}>
    <div className="zr-flabel"><label>{label}</label>{max && value.length > max * 0.8 && <small className={value.length > max ? "over" : ""}>{value.length}/{max}</small>}{extra}<CommentPin target={target} label={label} quote={value} /></div>
    {multiline ? <textarea rows={Math.min(6, Math.max(2, Math.ceil(value.length / 60)))} {...props} /> : <input {...props} />}
    <Errs target={target} />
  </div>;
}

function ColorField({ target, value, onChange }: { target: string; value: string; onChange: (v: string) => void }) {
  return <div className="zr-field" data-review-target={target}>
    <div className="zr-flabel"><label>Color</label></div>
    <div className="zr-color"><input type="color" value={/^#[0-9a-fA-F]{6}$/.test(value) ? value : "#000000"} onChange={(e) => onChange(e.target.value.toUpperCase())} aria-label="Pick color" data-testid={`input-color-${target}`} /><input className="zr-input mono" value={value} onChange={(e) => onChange(e.target.value)} maxLength={7} aria-label="Hex color" /></div>
    <Errs target={target} />
  </div>;
}

function NumSelect({ label, value, max, onChange, testId }: { label: string; value: number; max: number; onChange: (v: number) => void; testId: string }) {
  return <label className="zr-mini-field"><span>{label}</span><select className="zr-input" value={value} onChange={(e) => onChange(Number(e.target.value))} data-testid={testId}>{Array.from({ length: max + 1 }, (_, i) => <option key={i} value={i}>{i}</option>)}</select></label>;
}

function Group({ title, count, children, action, id }: { title: string; count?: number; children: ReactNode; action?: ReactNode; id: string }) {
  return <details className="zr-group" open data-group={id}>
    <summary><span>{title}</span>{count !== undefined && <small>{count}</small>}</summary>
    <div className="zr-group-body">{children}{action}</div>
  </details>;
}

function Card({ title, target, quote, onRemove, onUp, onDown, children, removeLabel }: { title: ReactNode; target: string; quote: string; onRemove?: () => void; onUp?: () => void; onDown?: () => void; children: ReactNode; removeLabel: string }) {
  return <div className="zr-card" data-review-target={target}>
    <div className="zr-card-head"><b>{title}</b>
      {onUp && <button type="button" className="zr-icon" onClick={onUp} aria-label="Move up"><ArrowUp aria-hidden /></button>}
      {onDown && <button type="button" className="zr-icon" onClick={onDown} aria-label="Move down"><ArrowDown aria-hidden /></button>}
      <CommentPin target={target} label={typeof title === "string" ? title : target} quote={quote} />
      {onRemove && <button type="button" className="zr-icon danger" onClick={onRemove} aria-label={removeLabel} data-testid={`button-remove-${target}`}><Trash2 aria-hidden /></button>}
    </div>
    <Errs target={target} />
    {children}
  </div>;
}

const move = <T,>(a: T[], i: number, d: number) => { const j = i + d; if (j < 0 || j >= a.length) return a; const n = a.slice(); [n[i], n[j]] = [n[j], n[i]]; return n; };

function NodeId({ topic, id, onRename }: { topic: ZccAwsTopic; id: string; onRename: (v: string) => void }) {
  const [v, setV] = useState(id);
  useEffect(() => setV(id), [id]);
  const err = v === id ? "" : !/^[a-zA-Z0-9_-]{1,60}$/.test(v) ? "Use 1-60 letters, digits, _ or -." : topic.nodes.some((n) => n.id === v) ? "That id is already used." : "";
  return <label className="zr-mini-field grow"><span>Node id</span>
    <input className={`zr-input mono ${err ? "bad" : ""}`} value={v} onChange={(e) => setV(e.target.value)} onBlur={() => { if (!err && v !== id) onRename(v); else setV(id); }} onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }} data-testid={`input-node-id-${id}`} />
    {err && <small className="zr-err">{err} Press Enter to apply a valid id.</small>}
  </label>;
}

function TopicEditor({ topic, onChange }: { topic: ZccAwsTopic; onChange: (t: ZccAwsTopic) => void }) {
  const L = (...p: (string | number)[]) => topicLocator(topic.id, ...p);
  const set = (patch: Partial<ZccAwsTopic>) => onChange({ ...topic, ...patch });
  const nodeIds = topic.nodes.map((n) => n.id);
  const copy = topic.artifactCopy ?? {};
  const defaults = ARTIFACT_COPY_DEFAULTS[topic.id] ?? {};
  const freeCell = () => { for (let r = 0; r <= 8; r++) for (let c = 0; c <= 4; c++) if (!topic.nodes.some((n) => n.c === c && n.r === r)) return { c, r }; return { c: 0, r: 0 }; };
  const removeNode = (id: string) => {
    const gone = new Set(topic.edges.filter((e) => e.from === id || e.to === id).map((e) => e.id));
    if (!window.confirm(`Remove node "${id}"? ${gone.size} connection(s) and its step highlights are removed with it.`)) return;
    set({ nodes: topic.nodes.filter((n) => n.id !== id), edges: topic.edges.filter((e) => !gone.has(e.id)), steps: topic.steps.map((s) => ({ ...s, on: s.on.filter((x) => x !== id), edge: s.edge && gone.has(s.edge) ? undefined : s.edge })) });
  };
  const setEdge = (i: number, from: string, to: string, dashed?: boolean) => {
    const old = topic.edges[i].id; const id = `${from}>${to}`;
    set({ edges: topic.edges.map((e, j) => (j === i ? { id, from, to, dashed } : e)), steps: topic.steps.map((s) => (s.edge === old ? { ...s, edge: id } : s)) });
  };
  return <div className="zr-topic">
    <Group title="Heading" id="heading">
      <p className="zr-muted">Topic {topic.num} · <span className="mono">#{topic.id}</span> (routing id, fixed)</p>
      <TextField target={L("title")} label="Title" value={topic.title} onChange={(title) => set({ title })} max={200} />
      <TextField target={L("kicker")} label="Kicker" value={topic.kicker} onChange={(kicker) => set({ kicker })} max={400} />
      <TextField target={L("summary")} label="Summary" value={topic.summary} onChange={(summary) => set({ summary })} multiline max={3000} />
      <ColorField target={L("color")} value={topic.color} onChange={(color) => set({ color })} />
    </Group>

    <Group title="Diagram nodes" id="nodes" count={topic.nodes.length} action={<button type="button" className="zr-add" disabled={topic.nodes.length >= 32} onClick={() => { let k = topic.nodes.length + 1; while (nodeIds.includes(`node-${k}`)) k++; set({ nodes: [...topic.nodes, { id: `node-${k}`, ...freeCell(), t: "New node", d: "", i: "spark", color: topic.color, dashed: false }] }); }} data-testid="button-add-node"><Plus aria-hidden />Add node</button>}>
      {topic.nodes.map((n, i) => {
        const up = (p: Partial<typeof n>) => set({ nodes: topic.nodes.map((x, j) => (j === i ? { ...x, ...p } : x)) });
        return <Card key={n.id} title={n.t || n.id} target={L("nodes", n.id)} quote={`${n.t} | ${n.d ?? ""}`} onRemove={topic.nodes.length > 1 ? () => removeNode(n.id) : undefined} removeLabel={`Remove node ${n.id}`}>
          <div className="zr-grid">
            <NodeId topic={topic} id={n.id} onRename={(v) => onChange(renameNode(topic, n.id, v))} />
            <label className="zr-mini-field"><span>Icon</span><select className="zr-input" value={n.i} onChange={(e) => up({ i: e.target.value as ZccAwsNodeI })} data-testid={`select-icon-${n.id}`}>{ICON_KEYS.map((k) => <option key={k} value={k}>{k}</option>)}</select></label>
            <NumSelect label="Column" value={n.c} max={4} onChange={(c) => up({ c })} testId={`select-col-${n.id}`} />
            <NumSelect label="Row" value={n.r} max={8} onChange={(r) => up({ r })} testId={`select-row-${n.id}`} />
            <label className="zr-check"><input type="checkbox" checked={!!n.dashed} onChange={(e) => up({ dashed: e.target.checked })} />Dashed (optional)</label>
          </div>
          <Errs target={L("nodes", n.id, "c")} />
          <TextField target={L("nodes", n.id, "t")} label="Label" value={n.t} onChange={(t) => up({ t })} max={120} />
          <TextField target={L("nodes", n.id, "d")} label="Detail" value={n.d ?? ""} onChange={(d) => up({ d })} max={300} />
          <ColorField target={L("nodes", n.id, "color")} value={n.color} onChange={(color) => up({ color })} />
        </Card>;
      })}
    </Group>

    <Group title="Connections" id="edges" count={topic.edges.length} action={<button type="button" className="zr-add" disabled={topic.edges.length >= 80 || topic.nodes.length < 2} onClick={() => {
      const pair = topic.nodes.flatMap((a) => topic.nodes.filter((b) => b.id !== a.id).map((b) => [a.id, b.id])).find(([a, b]) => !topic.edges.some((e) => e.id === `${a}>${b}`));
      if (pair) set({ edges: [...topic.edges, { id: `${pair[0]}>${pair[1]}`, from: pair[0], to: pair[1], dashed: false }] });
    }} data-testid="button-add-edge"><Plus aria-hidden />Add connection</button>}>
      {topic.edges.map((e, i) => <Card key={`${e.id}-${i}`} title={`${e.from} to ${e.to}`} target={L("edges", e.id)} quote={e.id} removeLabel={`Remove connection ${e.id}`} onRemove={() => set({ edges: topic.edges.filter((_, j) => j !== i), steps: topic.steps.map((s) => (s.edge === e.id ? { ...s, edge: undefined } : s)) })}>
        <div className="zr-grid">
          <label className="zr-mini-field"><span>From</span><select className="zr-input" value={e.from} onChange={(x) => setEdge(i, x.target.value, e.to, e.dashed)} data-testid={`select-edge-from-${i}`}>{nodeIds.map((id) => <option key={id}>{id}</option>)}</select></label>
          <label className="zr-mini-field"><span>To</span><select className="zr-input" value={e.to} onChange={(x) => setEdge(i, e.from, x.target.value, e.dashed)} data-testid={`select-edge-to-${i}`}>{nodeIds.map((id) => <option key={id}>{id}</option>)}</select></label>
          <label className="zr-check"><input type="checkbox" checked={!!e.dashed} onChange={(x) => setEdge(i, e.from, e.to, x.target.checked)} />Dashed</label>
        </div>
      </Card>)}
    </Group>

    <Group title="Zones" id="zones" count={topic.zones?.length ?? 0} action={<button type="button" className="zr-add" disabled={(topic.zones?.length ?? 0) >= 16} onClick={() => set({ zones: [...(topic.zones ?? []), { label: "NEW ZONE", c0: 0, c1: 1, r0: 0, r1: 0, color: topic.color }] })} data-testid="button-add-zone"><Plus aria-hidden />Add zone</button>}>
      {(topic.zones ?? []).map((z, i) => {
        const up = (p: Partial<typeof z>) => set({ zones: (topic.zones ?? []).map((x, j) => (j === i ? { ...x, ...p } : x)) });
        return <Card key={i} title={z.label || `Zone ${i + 1}`} target={L("zones", i)} quote={z.label} removeLabel={`Remove zone ${i + 1}`} onRemove={() => set({ zones: (topic.zones ?? []).filter((_, j) => j !== i) })}>
          <TextField target={L("zones", i, "label")} label="Label" value={z.label} onChange={(label) => up({ label })} max={180} />
          <div className="zr-grid four">
            <NumSelect label="Col from" value={z.c0} max={4} onChange={(c0) => up({ c0 })} testId={`select-zone-c0-${i}`} />
            <NumSelect label="Col to" value={z.c1} max={4} onChange={(c1) => up({ c1 })} testId={`select-zone-c1-${i}`} />
            <NumSelect label="Row from" value={z.r0} max={8} onChange={(r0) => up({ r0 })} testId={`select-zone-r0-${i}`} />
            <NumSelect label="Row to" value={z.r1} max={8} onChange={(r1) => up({ r1 })} testId={`select-zone-r1-${i}`} />
          </div>
          <ColorField target={L("zones", i, "color")} value={z.color} onChange={(color) => up({ color })} />
        </Card>;
      })}
    </Group>

    <Group title="Simulation steps" id="steps" count={topic.steps.length} action={<button type="button" className="zr-add" disabled={topic.steps.length >= 24} onClick={() => set({ steps: [...topic.steps, { t: "New step", c: "", on: [] }] })} data-testid="button-add-step"><Plus aria-hidden />Add step</button>}>
      {topic.steps.map((s, i) => {
        const up = (p: Partial<typeof s>) => set({ steps: topic.steps.map((x, j) => (j === i ? { ...x, ...p } : x)) });
        return <Card key={i} title={`Step ${i + 1}`} target={L("steps", i)} quote={`${s.t} | ${s.c}`} removeLabel={`Remove step ${i + 1}`} onRemove={topic.steps.length > 1 ? () => set({ steps: topic.steps.filter((_, j) => j !== i) }) : undefined}
          onUp={i > 0 ? () => set({ steps: move(topic.steps, i, -1) }) : undefined} onDown={i < topic.steps.length - 1 ? () => set({ steps: move(topic.steps, i, 1) }) : undefined}>
          <TextField target={L("steps", i, "t")} label="Title" value={s.t} onChange={(t) => up({ t })} max={200} />
          <TextField target={L("steps", i, "c")} label="Caption (narrated)" value={s.c} onChange={(c) => up({ c })} multiline max={3000} />
          <div className="zr-field" data-review-target={L("steps", i, "on")}><div className="zr-flabel"><label>Active nodes</label></div>
            <div className="zr-chips">{nodeIds.map((id) => <button key={id} type="button" aria-pressed={s.on.includes(id)} className={s.on.includes(id) ? "on" : ""} onClick={() => up({ on: s.on.includes(id) ? s.on.filter((x) => x !== id) : [...s.on, id] })} data-testid={`toggle-step-${i}-node-${id}`}>{id}</button>)}</div>
            <Errs target={L("steps", i, "on")} />
          </div>
          <label className="zr-mini-field"><span>Animated connection</span><select className="zr-input" value={s.edge ?? ""} onChange={(e) => up({ edge: e.target.value || undefined })} data-testid={`select-step-edge-${i}`}><option value="">None</option>{topic.edges.map((e) => <option key={e.id} value={e.id}>{e.from} to {e.to}</option>)}{s.edge && !topic.edges.some((e) => e.id === s.edge) && <option value={s.edge}>{s.edge} (missing)</option>}</select></label>
          <Errs target={L("steps", i, "edge")} />
        </Card>;
      })}
    </Group>

    <Group title="What to know" id="points" count={topic.points.length} action={<button type="button" className="zr-add" disabled={topic.points.length >= 30} onClick={() => set({ points: [...topic.points, "New point"] })} data-testid="button-add-point"><Plus aria-hidden />Add point</button>}>
      {topic.points.map((p, i) => <div key={i} className="zr-inline">
        <TextField target={L("points", i)} label={`Point ${i + 1}`} value={p} onChange={(v) => set({ points: topic.points.map((x, j) => (j === i ? v : x)) })} multiline max={3000} />
        <button type="button" className="zr-icon danger" onClick={() => set({ points: topic.points.filter((_, j) => j !== i) })} aria-label={`Remove point ${i + 1}`} data-testid={`button-remove-point-${i}`}><Trash2 aria-hidden /></button>
      </div>)}
      <TextField target={L("caution")} label="Caution" value={topic.caution} onChange={(caution) => set({ caution })} multiline max={4000} />
    </Group>

    <Group title="Official references" id="refs" count={topic.refs.length} action={<button type="button" className="zr-add" disabled={topic.refs.length >= 30} onClick={() => set({ refs: [...topic.refs, { label: "New reference", href: "https://" }] })} data-testid="button-add-ref"><Plus aria-hidden />Add reference</button>}>
      {topic.refs.map((r, i) => {
        const up = (p: Partial<typeof r>) => set({ refs: topic.refs.map((x, j) => (j === i ? { ...x, ...p } : x)) });
        return <Card key={i} title={r.label || `Reference ${i + 1}`} target={L("refs", i)} quote={`${r.label} | ${r.href}`} removeLabel={`Remove reference ${i + 1}`} onRemove={() => set({ refs: topic.refs.filter((_, j) => j !== i) })}>
          <TextField target={L("refs", i, "label")} label="Label" value={r.label} onChange={(label) => up({ label })} max={300} />
          <TextField target={L("refs", i, "href")} label="URL (https)" value={r.href} onChange={(href) => up({ href: href.trim() })} mono max={2000} />
          <TextField target={L("refs", i, "note")} label="Note" value={r.note ?? ""} onChange={(note) => up({ note: note || undefined })} max={2000} />
        </Card>;
      })}
    </Group>

    <Group title="Side panel and scenario copy" id="copy" count={Object.keys(defaults).length}>
      <p className="zr-muted">Sample text in the interactive panel. Keys starting with "scenario" are the alternate captions shown when a reviewer switches the panel toggle.</p>
      {Object.keys(defaults).map((k) => <TextField key={k} target={L("artifactCopy", k)} label={humanizeKey(k)} value={copy[k] ?? defaults[k]} max={2000} multiline={(copy[k] ?? defaults[k]).length > 60}
        onChange={(v) => set({ artifactCopy: { ...copy, [k]: v } })}
        extra={copy[k] !== undefined && copy[k] !== defaults[k] ? <button type="button" className="zr-link" onClick={() => set({ artifactCopy: { ...copy, [k]: defaults[k] } })} data-testid={`button-reset-copy-${k}`}><RotateCcw aria-hidden />Published</button> : undefined} />)}
    </Group>
  </div>;
}

export type EditorTab = "page" | "topic" | "comments";

export function ReviewEditor({ review, topicId, setTopicId, tab, setTab, onClose }: { review: ZccReview; topicId: string; setTopicId: (id: string) => void; tab: EditorTab; setTab: (t: EditorTab) => void; onClose: () => void }) {
  const doc = review.doc as ZccAwsDocument;
  const [selected, setSelected] = useState<Target | null>(null);
  const issues = useMemo(() => { const m = new Map<string, string[]>(); review.issues.forEach((i: Issue) => m.set(i.target, [...(m.get(i.target) ?? []), i.message])); return m; }, [review.issues]);
  const counts = useMemo(() => { const m = new Map<string, number>(); review.comments.forEach((c) => { if (!c.resolved) m.set(c.target, (m.get(c.target) ?? 0) + 1); }); return m; }, [review.comments]);
  const topic = doc.topics.find((t) => t.id === topicId) ?? doc.topics[0];
  const setTopic = (t: ZccAwsTopic) => review.setDoc((d) => (d ? { ...d, topics: d.topics.map((x) => (x.id === t.id ? t : x)) } : d));
  const setPage = (k: keyof ZccAwsPageCopy, v: string) => review.setDoc((d) => (d ? { ...d, page: { ...d.page, [k]: v } } : d));
  const topicIssues = (id: string) => review.issues.filter((i) => i.target.startsWith(`topics/${id}/`)).length;

  const reveal = (target: string) => window.setTimeout(() => {
    const el = document.querySelector<HTMLElement>(`[data-review-target="${CSS.escape(target)}"]`);
    if (!el) return;
    let d = el.closest("details"); while (d) { d.open = true; d = d.parentElement?.closest("details") ?? null; }
    el.scrollIntoView({ block: "center", behavior: "smooth" });
    el.classList.remove("zr-flash"); void el.offsetWidth; el.classList.add("zr-flash");
  }, 60);
  const jump = (c: ZccAwsComment) => {
    const m = /^topics\/([^/]+)/.exec(c.target);
    if (m) { setTopicId(m[1]); setTab("topic"); } else setTab("page");
    setSelected({ target: c.target, label: c.label, quote: c.quote });
    reveal(c.target);
  };
  const jumpIssue = (i: Issue) => { const m = /^topics\/([^/]+)/.exec(i.target); if (m) { setTopicId(m[1]); setTab("topic"); } else setTab("page"); reveal(i.target); };

  return <Ctx.Provider value={{ issues, counts, select: setSelected, selected: selected?.target ?? null }}>
    <aside className="zr-drawer" aria-label="Review draft editor" data-testid="panel-review-editor">
      <header className="zr-drawer-head">
        <div className="zr-tabs" role="tablist">
          {(["page", "topic", "comments"] as const).map((t) => <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)} data-testid={`tab-review-${t}`}>{t === "page" ? "Page" : t === "topic" ? "Topics" : <>Comments{review.unresolved > 0 && <span className="zr-badge">{review.unresolved}</span>}</>}</button>)}
        </div>
        <button type="button" className="zr-icon" onClick={onClose} aria-label="Close editor" data-testid="button-close-editor"><X aria-hidden /></button>
      </header>
      {tab === "topic" && <div className="zr-topic-pick">
        <select className="zr-input" value={topic.id} onChange={(e) => setTopicId(e.target.value)} aria-label="Topic" data-testid="select-review-topic">
          {doc.topics.map((t) => { const n = topicIssues(t.id); return <option key={t.id} value={t.id}>{t.num} · {t.title}{n ? ` (${n} to fix)` : ""}</option>; })}
        </select>
      </div>}
      {review.issues.length > 0 && <div className="zr-issues" role="alert">
        <b>{review.issues.length} problem{review.issues.length === 1 ? "" : "s"} block saving. The preview shows the last valid state.</b>
        <ul>{review.issues.slice(0, 6).map((i, k) => <li key={k}><button type="button" onClick={() => jumpIssue(i)}>{i.message}</button></li>)}</ul>
        {review.issues.length > 6 && <small>and {review.issues.length - 6} more</small>}
      </div>}
      <div className="zr-drawer-body" key={`${tab}-${tab === "topic" ? topic.id : ""}`}>
        {tab === "page" && <div className="zr-topic">
          {(Object.keys(ZCC_AWS_PAGE_DEFAULTS) as (keyof ZccAwsPageCopy)[]).map((k) => <TextField key={k} target={`page/${k}`} label={PAGE_FIELD_LABELS[k]} value={doc.page[k]} onChange={(v) => setPage(k, v)} multiline={ZCC_AWS_PAGE_DEFAULTS[k].length > 80} />)}
        </div>}
        {tab === "topic" && <TopicEditor topic={topic} onChange={setTopic} />}
        {tab === "comments" && <CommentOverview review={review} onJump={jump} />}
      </div>
      {selected && <CommentThread target={selected} review={review} onClose={() => setSelected(null)} />}
    </aside>
  </Ctx.Provider>;
}

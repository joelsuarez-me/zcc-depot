import { useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import { ArrowLeft, ArrowRight, Crosshair, Layers3, TrendingUp } from "lucide-react";
import { Ext, Note, Section, SectionHead } from "@/components/kit";
import {
  BLUEPRINT_DESCRIPTION, BLUEPRINT_DISCLAIMER, BLUEPRINT_TIMING_NOTE, DEFAULT_SESSION_LENGTH,
  SESSION_LENGTHS, buildBlueprintTimeline, formatBlueprintTime, type SessionLength,
} from "@/data/demo-blueprint";
import "./demo-blueprint.css";
import { BLUEPRINT_STORAGE_KEY, blueprintDefaults, storeBlueprintDraft, validateBlueprint } from "@/lib/blueprint-editor";
import { useUnsavedShortlist } from "@/lib/unsaved-shortlist";
import { NAVIGATE_BLUEPRINT_NOTICE } from "@/data/navigate-blueprint-content";

const range = (a: number, b: number) => `${formatBlueprintTime(a)}–${formatBlueprintTime(b)}`;
const mins = (s: number) => { const m = s / 60; return `${Number.isInteger(m) ? m : m.toFixed(1)} min`; };

export function DemoBlueprint() {
  const [, navigate] = useLocation();
  const [initial] = useState(() => {
    try {
      const saved = localStorage.getItem(BLUEPRINT_STORAGE_KEY);
      return { settings: saved ? validateBlueprint(JSON.parse(saved)) : blueprintDefaults(DEFAULT_SESSION_LENGTH), error: "" };
    } catch {
      return { settings: blueprintDefaults(DEFAULT_SESSION_LENGTH), error: "Saved blueprint could not be loaded. Defaults are shown; saving may be unavailable in this browser." };
    }
  });
  const [length, setLength] = useState<SessionLength>(initial.settings.length);
  const [edits, setEdits] = useState(initial.settings.edits);
  const [painPoints, setPainPoints] = useState(initial.settings.painPoints);
  const [businessOutcomes, setBusinessOutcomes] = useState(initial.settings.businessOutcomes);
  const [useCases, setUseCases] = useState(initial.settings.useCases);
  const [saved, setSaved] = useState(JSON.stringify(initial.settings));
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(initial.error);
  const [index, setIndex] = useState(0);
  const [cues, setCues] = useState(true);
  const settings = { length, edits, painPoints, businessOutcomes, useCases };
  const dirty = JSON.stringify(settings) !== saved;
  useUnsavedShortlist(dirty, false, "This blueprint has unsaved edits. Leave without saving the blueprint in this browser?");
  const stages = useMemo(() => buildBlueprintTimeline(length, edits.map(edit => ({
    ...edit,
    minutes: Number.isInteger(edit.minutes) && edit.minutes >= 1 && edit.minutes <= 180 ? edit.minutes : 1,
  }))), [length, edits]);
  const s = stages[index];
  const total = stages.reduce((sum, stage) => sum + stage.durationSeconds, 0);
  const activePreset = SESSION_LENGTHS.find(preset => preset === length && edits.every(edit =>
    edit.minutes === blueprintDefaults(preset).edits.find(item => item.id === edit.id)?.minutes));

  function choosePreset(next: SessionLength) {
    if (dirty && !window.confirm("Replace your edited topics and durations with this preset?")) return;
    setLength(next); setEdits(blueprintDefaults(next).edits.map(edit => ({
      ...edit,
      presenterCue: edits.find(item => item.id === edit.id)?.presenterCue,
    }))); setMessage(""); setError("");
  }
  function save() {
    try {
      const valid = validateBlueprint(settings);
      localStorage.setItem(BLUEPRINT_STORAGE_KEY, JSON.stringify(valid));
      setEdits(valid.edits); setSaved(JSON.stringify(valid)); setMessage("Blueprint saved in this browser."); setError("");
    } catch (error) { setError(error instanceof Error ? error.message : "Could not save this blueprint."); }
  }
  function loadNavigateBlueprint() {
    if (!window.confirm("Replace the current Blueprint fields, topics, durations, and presenter cues with the supplied Navigate 2.0 agenda? Your browser-saved Blueprint stays unchanged until you select Save Blueprint.")) return;
    const defaults = blueprintDefaults(DEFAULT_SESSION_LENGTH);
    setLength(defaults.length); setEdits(defaults.edits); setPainPoints(defaults.painPoints);
    setBusinessOutcomes(defaults.businessOutcomes); setUseCases(defaults.useCases); setIndex(0);
    setError(""); setMessage("Navigate 2.0 agenda loaded. Select Save Blueprint to keep it in this browser.");
  }
  function convert() {
    try {
      validateBlueprint(settings);
      const id = storeBlueprintDraft(settings);
      // Navigation retains the tab-scoped draft through the existing Presenter/sign-in gate.
      // The normal unsaved-change guard still protects the source blueprint.
      navigate(`/agenda?blueprint=${id}`);
    } catch (error) { setError(error instanceof Error ? error.message : "Could not prepare the agenda draft."); }
  }

  return (
    <Section className="demo-blueprint-section">
      <SectionHead id="agenda" eyebrow="Demo Blueprint" title="Demo Blueprint" lede={BLUEPRINT_DESCRIPTION} />

      <div className="bp-options flex flex-wrap items-center justify-between gap-2">
        <div role="group" aria-label="Session length" className="inline-flex rounded-full border border-[#11110D]/15 bg-[#FBFBF8] p-1">
          {SESSION_LENGTHS.map((l) => (
            <button key={l} type="button" onClick={() => choosePreset(l)} aria-pressed={l === activePreset} data-testid={`session-${l}`}
              className={`min-h-11 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${l === activePreset ? "bg-[#203524] text-[#D1F470]" : "text-[#11110D]/70 hover:bg-[#203524]/8"}`}>
              {l} min
            </button>
          ))}
        </div>
        <label className="inline-flex min-h-11 cursor-pointer items-center gap-3 text-sm font-medium">
          <input type="checkbox" checked={cues} onChange={(e) => setCues(e.target.checked)} data-testid="blueprint-cues"
            className="h-4 w-4 accent-[#203524]" />
          Show presenter cues
        </label>
      </div>
      <div className="my-3 flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => setEditing(value => !value)} aria-expanded={editing} aria-controls="blueprint-topic-editor" className="min-h-11 rounded-full border border-[#203524]/25 px-4 py-2 text-sm font-semibold" data-testid="blueprint-edit">{editing ? "Close editor" : "Edit topics & durations"}</button>
        <button type="button" onClick={save} className="min-h-11 rounded-full bg-[#203524] px-4 py-2 text-sm font-semibold text-[#D1F470]" data-testid="blueprint-save">Save Blueprint</button>
        <button type="button" onClick={convert} className="min-h-11 rounded-full bg-[#D1F470] px-4 py-2 text-sm font-semibold text-[#203524]" data-testid="blueprint-convert">Convert to Agenda</button>
        <button type="button" onClick={loadNavigateBlueprint} className="min-h-11 rounded-full border border-[#203524]/25 px-4 py-2 text-sm font-semibold" data-testid="blueprint-load-navigate">Load Navigate 2.0 blueprint</button>
        <span className="text-xs text-[#11110D]/65">{dirty ? "Unsaved changes · " : ""}{total / 60} min total · Blueprint saves in this browser only</span>
      </div>
      {error && <p role="alert" className="mb-3 text-sm text-red-800">{error}</p>}
      {message && <p role="status" className="mb-3 text-sm text-[#203524]">{message}</p>}
      <p className="mb-3 rounded-xl border border-[#203524]/15 bg-[#203524]/5 px-3 py-2 text-xs leading-relaxed text-[#203524]">{NAVIGATE_BLUEPRINT_NOTICE}</p>
      <fieldset className="mb-4 min-w-0 rounded-2xl border border-[#203524]/20 bg-[#FBFBF8] p-4">
        <legend className="px-2 text-sm font-semibold">Customer priorities · optional</legend>
        <p id="blueprint-context-help" className="mb-3 text-xs text-[#11110D]/65">Enter one item per line. These details save with your Blueprint and carry into the editable agenda when you select Convert to Agenda.</p>
        <div className="grid min-w-0 gap-3 xl:grid-cols-3">
          <label className="min-w-0 rounded-xl border border-[#203524]/10 bg-white/70 p-3 text-sm font-semibold">
            <span className="mb-2 flex items-center gap-2.5"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#203524]/15 bg-gradient-to-br from-[#F3D7BE] to-[#FFF5E8] text-[#744425] shadow-sm"><Crosshair className="h-5 w-5" aria-hidden="true" /></span>Pain points</span>
            <textarea value={painPoints} maxLength={10000} rows={3} aria-describedby="blueprint-context-help" data-testid="blueprint-pain-points"
              placeholder={"Long customer wait times\nAgents switching between tools"}
              onChange={event => { setPainPoints(event.target.value); setMessage(""); }}
              className="mt-1 w-full resize-y rounded-lg border border-[#203524]/25 bg-white px-3 py-2 text-base font-normal" />
          </label>
          <label className="min-w-0 rounded-xl border border-[#203524]/10 bg-white/70 p-3 text-sm font-semibold">
            <span className="mb-2 flex items-center gap-2.5"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#203524]/15 bg-gradient-to-br from-[#D1F470] to-[#EFF8DC] text-[#203524] shadow-sm"><TrendingUp className="h-5 w-5" aria-hidden="true" /></span>Business outcomes</span>
            <textarea value={businessOutcomes} maxLength={10000} rows={3} aria-describedby="blueprint-context-help" data-testid="blueprint-business-outcomes"
              placeholder={"Reduce customer wait times\nGive agents a connected workspace"}
              onChange={event => { setBusinessOutcomes(event.target.value); setMessage(""); }}
              className="mt-1 w-full resize-y rounded-lg border border-[#203524]/25 bg-white px-3 py-2 text-base font-normal" />
          </label>
          <label className="min-w-0 rounded-xl border border-[#203524]/10 bg-white/70 p-3 text-sm font-semibold">
            <span className="mb-2 flex items-center gap-2.5"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#203524]/15 bg-gradient-to-br from-[#BCE5E3] to-[#ECF8F8] text-[#205354] shadow-sm"><Layers3 className="h-5 w-5" aria-hidden="true" /></span>Use cases</span>
            <textarea value={useCases} maxLength={10000} rows={3} aria-describedby="blueprint-context-help" data-testid="blueprint-use-cases"
              placeholder={"Route customers to the right specialist\nOffer a callback instead of waiting"}
              onChange={event => { setUseCases(event.target.value); setMessage(""); }}
              className="mt-1 w-full resize-y rounded-lg border border-[#203524]/25 bg-white px-3 py-2 text-base font-normal" />
          </label>
        </div>
      </fieldset>
      {editing && <fieldset id="blueprint-topic-editor" className="mb-4 grid gap-3 rounded-2xl border border-[#203524]/20 bg-[#FBFBF8] p-4">
        <legend className="px-2 text-sm font-semibold">Customize all seven stages</legend>
        {edits.map((edit, i) => <div key={edit.id} className="grid grid-cols-[minmax(0,1fr)_6rem] items-end gap-3">
          <label className="min-w-0 text-xs font-medium">{i + 1}. Demo topic
            <input aria-label={`Stage ${i + 1} demo topic`} value={edit.title} maxLength={160} onChange={event => { setEdits(items => items.map(item => item.id === edit.id ? { ...item, title: event.target.value } : item)); setMessage(""); }} className="mt-1 min-h-11 w-full rounded-lg border border-[#203524]/25 bg-white px-3 text-sm" />
          </label>
          <label className="text-xs font-medium">Minutes
            <input aria-label={`Stage ${i + 1} duration in minutes`} type="number" min={1} max={180} step={1} value={Number.isNaN(edit.minutes) ? "" : edit.minutes} onChange={event => { setEdits(items => items.map(item => item.id === edit.id ? { ...item, minutes: event.target.valueAsNumber } : item)); setMessage(""); }} className="mt-1 min-h-11 w-full rounded-lg border border-[#203524]/25 bg-white px-3 text-sm" />
          </label>
        </div>)}
        <p className="text-xs text-[#11110D]/65">Whole minutes, 1–180 per topic. Conversion opens a new editable agenda; it does not save an agenda automatically.</p>
      </fieldset>}
      <p className="mt-2 text-xs text-[#11110D]/60">{BLUEPRINT_TIMING_NOTE}</p>
      <p className="mt-1 text-xs text-[#11110D]/65">Manual stage selection—not a session timer. Presenter cues control visibility, not access.</p>

      <div className="bp-bar mt-3" aria-hidden>
        {stages.map((x, i) => <span key={x.id} className={`bp-bar-seg ${i === index ? "is-on" : ""}`} style={{ flexGrow: x.durationSeconds / total, flexBasis: 0 }} />)}
      </div>
      <div className="mono mt-2 flex justify-between text-xs text-[#11110D]/55" aria-hidden><span>00:00</span><span>{formatBlueprintTime(total)}</span></div>

      <div className="bp-layout mt-3 grid items-start gap-4 lg:grid-cols-12">
        <ol className="bp-stages grid gap-1.5 lg:col-span-5" aria-label="Demo stages">
          {stages.map((x, i) => (
            <li key={x.id}>
              <button type="button" onClick={() => setIndex(i)} aria-pressed={i === index} aria-current={i === index ? "step" : undefined} aria-controls="blueprint-stage-detail"
                data-testid={`blueprint-stage-${x.id}`}
                className={`bp-stage flex min-h-11 w-full items-start gap-2.5 rounded-xl border px-3 py-2 text-left ${i === index ? "bg-[#203524]/8" : "border-[#11110D]/10 bg-[#FBFBF8] hover:bg-[#203524]/5"}`}>
                <span className={`mono grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs ${i === index ? "bg-[#203524] text-[#D1F470]" : "border border-[#11110D]/20"}`}>{x.number}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold leading-snug">{x.title}</span>
                  <span className="mono mt-0.5 flex flex-wrap gap-x-2 text-[0.65rem] text-[#11110D]/65">
                    <span>{range(x.startSeconds, x.endSeconds)}</span><span>{mins(x.durationSeconds)}</span>
                  </span>
                </span>
                {i === index && <span className="sr-only">(selected)</span>}
              </button>
            </li>
          ))}
        </ol>

        <div className="lg:col-span-7">
          <article id="blueprint-stage-detail" tabIndex={0} className="bp-detail rounded-2xl border border-[#11110D]/10 bg-[#FBFBF8] p-4 md:p-5" data-testid="blueprint-detail" aria-labelledby="blueprint-stage-title">
            <div key={`${s.id}-${length}`} className="bp-detail-enter">
            <div className="eyebrow text-[#203524]">Stage {s.number} · {range(s.startSeconds, s.endSeconds)} · {mins(s.durationSeconds)}</div>
            <h3 id="blueprint-stage-title" className="mt-3 text-2xl font-semibold tracking-tight md:text-3xl" aria-live="polite" aria-atomic="true">{s.title}</h3>

            <dl className="mt-3 grid gap-3">
              <div><dt className="eyebrow text-[#11110D]/60">Customer or business value</dt><dd className="mt-1.5 text-lg leading-relaxed">{s.value}</dd></div>
              {cues && <div data-brief-exclude className="min-w-0 rounded-2xl border-l-2 border-[#203524] bg-[#203524]/5 p-4">
                <dt><label htmlFor={`presenter-cue-${s.id}`} className="eyebrow text-[#203524]">Presenter cue</label></dt>
                <dd className="mt-1.5">
                  <textarea id={`presenter-cue-${s.id}`} value={s.presenterCue} maxLength={10000} rows={5}
                    aria-describedby="blueprint-cue-help" data-testid="blueprint-presenter-cue"
                    onChange={event => { setEdits(items => items.map(item => item.id === s.id ? { ...item, presenterCue: event.target.value } : item)); setMessage(""); }}
                    className="w-full min-w-0 resize-y rounded-lg border border-[#203524]/25 bg-white px-3 py-2 text-base leading-relaxed text-[#11110D]/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#203524]" />
                  <p id="blueprint-cue-help" className="mt-1 text-xs text-[#11110D]/65">Edit this stage’s cue, then select Save Blueprint to keep it in this browser. Cues are not included in the converted customer agenda.</p>
                </dd>
              </div>}
              <div className="rounded-2xl bg-[#D1F470] p-4"><dt className="eyebrow text-[#203524]">Proof to show</dt><dd className="mt-1.5 font-medium">{s.proof}</dd></div>
            </dl>

            {s.timedBeats.length > 0 && (
              <div className="mt-6">
                <h4 className="eyebrow text-[#11110D]/60">Demonstration beats</h4>
                <ol className="mt-3 grid gap-2">
                  {s.timedBeats.map((b, bi) => (
                    <li key={b.label} data-testid={`blueprint-beat-${s.id}-${bi}`} className="rounded-xl border border-[#11110D]/10 p-3">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3"><span className="font-semibold">{b.label}</span><span className="mono text-xs text-[#11110D]/65">{range(b.startSeconds, b.endSeconds)}</span></div>
                      <p className="mt-1 text-sm text-[#11110D]/70">{b.description}</p>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {s.productNotes && (
              <div className="mt-6 grid gap-2">
                <h4 className="eyebrow text-[#11110D]/60">Products demonstrated</h4>
                {s.productNotes.map((n) => (
                  <div key={n.label} className="rounded-xl border border-dashed border-[#203524]/30 p-3">
                    <div className="font-semibold">{n.label}</div><p className="mt-1 text-sm text-[#11110D]/70">{n.description}</p>
                  </div>
                ))}
              </div>
            )}

            {cues && <p className="mt-6 text-[#11110D]/75"><span className="eyebrow mr-2 text-[#203524]">Transition</span><span className="italic">“{s.transition}”</span></p>}

            {s.links.length > 0 && (
              <div className="mt-6">
                <h4 className="eyebrow text-[#11110D]/60">Supporting links</h4>
                <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium">
                  {s.links.map((l) => (
                    <li key={l.href + l.label}>
                      {l.href.startsWith("http")
                        ? <Ext href={l.href} className="underline underline-offset-4 hover:text-[#203524]">{l.label}</Ext>
                        : <Link href={l.href} className="inline-flex items-center gap-1 underline underline-offset-4 hover:text-[#203524]">{l.label}<ArrowRight className="h-3.5 w-3.5" aria-hidden /></Link>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            </div>

            <div className="mt-4 flex flex-wrap justify-between gap-2 border-t border-[#11110D]/10 pt-3">
              <button type="button" onClick={() => setIndex((v) => Math.max(0, v - 1))} disabled={index === 0} data-testid="blueprint-prev"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#11110D]/15 px-4 py-2 text-sm font-semibold transition hover:bg-[#203524]/8 disabled:cursor-not-allowed disabled:opacity-40">
                <ArrowLeft className="h-4 w-4" aria-hidden /> Previous
              </button>
              <button type="button" onClick={() => setIndex((v) => Math.min(stages.length - 1, v + 1))} disabled={index === stages.length - 1} data-testid="blueprint-next"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#203524] px-4 py-2 text-sm font-semibold text-[#D1F470] transition hover:bg-[#2b4630] disabled:cursor-not-allowed disabled:opacity-40">
                Next <ArrowRight className="h-4 w-4" aria-hidden />
              </button>
            </div>
          </article>
        </div>
      </div>
      <Note>{BLUEPRINT_DISCLAIMER}</Note>
    </Section>
  );
}

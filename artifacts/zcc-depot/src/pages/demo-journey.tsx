import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { AlertTriangle, ArrowRight, ChevronLeft, ChevronRight, Download, Hammer, Info, Pause, Play, RotateCcw, Upload, Volume2, X } from "lucide-react";
import { PageHero, Section } from "@/components/kit";
import {
  BRANCHES, BRANCH_LABEL, DEFAULT_SCENARIO, EVENT_COUNT, INDUSTRIES, LIMITS, PERSONAS, PERSONA_PROSODY, ROLES, ROLE_LABEL, SENTIMENTS, TEMPLATES, TIERS,
  buildNodes, lineFor, parseJourney, pickVoice, serialize, type Branch, type Persona, type Role, type Scenario,
} from "@/components/demo-journey/model";

type Tab = "design" | "flow" | "voices" | "play";
const TABS: { id: Tab; label: string }[] = [
  { id: "design", label: "Design" }, { id: "flow", label: "Journey Builder" }, { id: "voices", label: "Voice Studio" }, { id: "play", label: "Live Simulation" },
];
const input = "mt-1 w-full rounded-xl border border-[#11110D]/15 bg-[#FBFBF8] px-3 py-2 text-sm text-[#11110D] transition-colors focus:border-[#203524] focus:outline-none";
const lbl = "mt-3 block text-xs font-semibold text-[#11110D]/70";
const panel = "rounded-3xl border border-[#11110D]/10 bg-[#FBFBF8] p-5 md:p-6 min-w-0";
const hasSpeech = () => typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";

function usePageMeta() {
  useEffect(() => {
    const prior = document.title;
    const title = "Demo Journey Studio | ZCC Depot";
    const description = "Design, voice and step through a simulated Zendesk Contact Center customer journey with local browser speech preview and JSON save/import.";
    document.title = title;
    const updates = [['meta[name="description"]', description], ['meta[property="og:title"]', title], ['meta[property="og:description"]', description], ['meta[name="twitter:title"]', title], ['meta[name="twitter:description"]', description]].map(([sel, value]) => {
      const el = document.querySelector<HTMLMetaElement>(sel); const content = el?.content; if (el) el.content = value; return { el, content };
    });
    return () => { document.title = prior; updates.forEach(({ el, content }) => { if (el && content !== undefined) el.content = content; }); };
  }, []);
}

export default function DemoJourney() {
  usePageMeta();
  const [s, setS] = useState<Scenario>(DEFAULT_SCENARIO);
  const [tab, setTab] = useState<Tab>("design");
  const [playing, setPlaying] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [notice, setNotice] = useState<{ kind: "ok" | "error" | "info"; text: string } | null>(null);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  const tabRefs = useRef<Record<Tab, HTMLButtonElement | null>>({ design: null, flow: null, voices: null, play: null });
  const runId = useRef(0);
  const timer = useRef<number | null>(null);
  const sRef = useRef(s); sRef.current = s;
  const voicesRef = useRef(voices); voicesRef.current = voices;

  const nodes = useMemo(() => buildNodes(s.branch), [s.branch]);
  const speechOk = hasSpeech();

  useEffect(() => {
    if (!speechOk) return;
    const load = () => setVoices(window.speechSynthesis.getVoices());
    load();
    window.speechSynthesis.addEventListener?.("voiceschanged", load);
    return () => window.speechSynthesis.removeEventListener?.("voiceschanged", load);
  }, [speechOk]);

  // Single cancellation point for speech + timers.
  const stop = useCallback(() => {
    runId.current++;
    if (timer.current !== null) { window.clearTimeout(timer.current); timer.current = null; }
    if (hasSpeech()) window.speechSynthesis.cancel();
    setPlaying(false); setSpeaking(false);
  }, []);

  useEffect(() => () => stop(), [stop]);
  useEffect(() => {
    const vis = () => { if (document.hidden) stop(); };
    document.addEventListener("visibilitychange", vis);
    return () => document.removeEventListener("visibilitychange", vis);
  }, [stop]);

  /** Speak line i; calls done() exactly once on end, error, or timed fallback. */
  const speakLine = useCallback((i: number, id: number, done: () => void) => {
    const cur = sRef.current; const text = lineFor(cur, i);
    const fallbackMs = Math.max(3200, Math.min(9000, text.length * 65));
    let finished = false;
    const finish = () => { if (finished || id !== runId.current) return; finished = true; if (timer.current !== null) { window.clearTimeout(timer.current); timer.current = null; } setSpeaking(false); done(); };
    if (!hasSpeech() || !text.trim()) { timer.current = window.setTimeout(finish, fallbackMs); return; }
    const role = buildNodes(cur.branch)[i].role; const persona = cur.voices[role];
    const u = new SpeechSynthesisUtterance(text);
    u.rate = PERSONA_PROSODY[persona].rate; u.pitch = PERSONA_PROSODY[persona].pitch;
    const v = pickVoice(voicesRef.current, role, persona); if (v) { u.voice = v; u.lang = v.lang; }
    u.onend = finish;
    u.onerror = e => {
      if (id !== runId.current || e.error === "canceled" || e.error === "interrupted") return;
      setNotice({ kind: "error", text: `Browser speech failed (${e.error}). Continuing silently on a timer.` });
      timer.current = window.setTimeout(finish, 1200);
    };
    // Safety net if the engine never reports end.
    timer.current = window.setTimeout(finish, fallbackMs + text.length * 40 + 4000);
    window.speechSynthesis.cancel(); setSpeaking(true); window.speechSynthesis.speak(u);
  }, []);

  const narrate = () => {
    if (!speechOk) { setNotice({ kind: "info", text: "Browser speech is unavailable here. Playback still works silently." }); return; }
    stop(); const id = runId.current; speakLine(s.index, id, () => {});
  };

  const autoplay = () => {
    if (playing) { stop(); return; }
    stop(); const id = runId.current; setPlaying(true);
    const tick = (i: number) => speakLine(i, id, () => {
      if (i >= EVENT_COUNT - 1) { if (id === runId.current) { setPlaying(false); } return; }
      setS(p => ({ ...p, index: i + 1 }));
      tick(i + 1);
    });
    tick(sRef.current.index);
  };

  const goTab = (t: Tab, focus = false) => { stop(); setNotice(null); setTab(t); if (focus) tabRefs.current[t]?.focus(); };
  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const n = TABS.length; let j = -1;
    if (e.key === "ArrowRight") j = (i + 1) % n; else if (e.key === "ArrowLeft") j = (i - 1 + n) % n; else if (e.key === "Home") j = 0; else if (e.key === "End") j = n - 1;
    if (j >= 0) { e.preventDefault(); goTab(TABS[j].id, true); }
  };

  const patch = (p: Partial<Scenario>) => setS(prev => ({ ...prev, ...p }));
  const setLine = (i: number, v: string) => setS(p => ({ ...p, lines: { ...p.lines, [i]: v.slice(0, LIMITS.line) } }));
  const setBranch = (b: Branch) => {
    stop();
    setS(p => { const lines = { ...p.lines }; delete lines[5]; return { ...p, branch: b, lines }; });
    setNotice({ kind: "ok", text: `${BRANCH_LABEL[b]} selected. Playback is paused. This outcome appears at event 6; the other dialogue edits are unchanged.` });
  };
  const step = (d: number) => { stop(); setS(p => ({ ...p, index: d > 0 ? (p.index + 1) % EVENT_COUNT : Math.max(0, p.index - 1) })); };

  const loadTemplate = (i: number) => {
    const t = TEMPLATES[i]; stop();
    setS(p => ({ ...p, industry: t.industry, intent: t.intent, prompt: t.prompt, lines: {}, index: 0 }));
    setNotice({ kind: "info", text: `Loaded the ${t.industry} starter. Custom dialogue was reset to defaults.` });
  };
  const build = () => {
    const edited = Object.keys(s.lines).length;
    stop(); setS(p => ({ ...p, lines: {}, index: 0 })); setTab("flow");
    setNotice({ kind: "info", text: edited ? `Journey rebuilt. ${edited} custom dialogue ${edited === 1 ? "line was" : "lines were"} reset to defaults.` : "Journey built from your scenario." });
  };

  const save = () => {
    const blob = new Blob([serialize(s)], { type: "application/json" });
    const url = URL.createObjectURL(blob); const a = document.createElement("a");
    a.href = url; a.download = "zcc-demo-journey.json"; document.body.appendChild(a); a.click(); a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 500);
    setNotice({ kind: "ok", text: "Saved zcc-demo-journey.json to your device. Nothing was uploaded." });
  };
  const onFile = async (f: File | undefined) => {
    if (!f) return;
    stop();
    try {
      const res = parseJourney(f.size > 256 * 1024 ? "" : await f.text(), f.size);
      if (!res.ok) { setNotice({ kind: "error", text: `Import rejected: ${res.error} Your current journey is unchanged.` }); return; }
      setS(res.scenario); setTab("design");
      setNotice({ kind: "ok", text: `Imported ${f.name}.${res.warnings.length ? " " + res.warnings.join(" ") : ""}` });
    } catch { setNotice({ kind: "error", text: "Import rejected: the file could not be read. Your current journey is unchanged." }); }
    finally { if (fileRef.current) fileRef.current.value = ""; }
  };

  const node = nodes[s.index];
  const sel = nodes[s.selected];
  const voiceName = (r: Role) => pickVoice(voices, r, s.voices[r])?.name;

  return (
    <>
      <PageHero eyebrow="Demos · Journey" title={<>Demo Journey <span className="serif italic text-[#D1F470]">Studio.</span></>} lede="Turn a customer story into an interactive contact center walkthrough. Design the flow, tune the voices, and step through a clearly labelled simulation.">
        <span className="room-chip" data-testid="status-level">Hybrid simulation</span>
        <button type="button" onClick={save} className="depot-btn depot-btn-lime" data-testid="button-save-json"><Download className="h-4 w-4" aria-hidden />Save JSON</button>
        <button type="button" onClick={() => fileRef.current?.click()} className="depot-btn depot-btn-outline" data-testid="button-import-json"><Upload className="h-4 w-4" aria-hidden />Import JSON</button>
        <input ref={fileRef} type="file" accept="application/json,.json" className="sr-only" tabIndex={-1} aria-label="Import journey JSON file" onChange={e => onFile(e.target.files?.[0])} data-testid="input-import-file" />
      </PageHero>

      <Section>
        <div role="note" aria-label="Demo Journey availability" className="mb-5 flex items-start gap-3 rounded-2xl border border-[#203524]/20 bg-[#D1F470]/25 px-4 py-4 text-[#203524]" data-testid="callout-coming-soon">
          <Info className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
          <div className="min-w-0">
            <h2 className="text-base font-semibold">Coming soon</h2>
            <p className="mt-1 text-sm leading-relaxed">Demo Journey is in development. Explore the preview below; the experience may change before release.</p>
          </div>
        </div>
        <div role="status" aria-live="polite" className="min-h-0">
          {notice && (
            <div className={`mb-4 flex items-start gap-3 rounded-2xl border px-4 py-3 text-sm ${notice.kind === "error" ? "border-[#a2361f]/40 bg-[#f7e6e0] text-[#5c1d10]" : notice.kind === "ok" ? "border-[#203524]/20 bg-[#D1F470]/40" : "border-[#11110D]/10 bg-[#ECECE6]"}`} data-testid="text-notice">
              {notice.kind === "error" ? <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /> : <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />}
              <p className="min-w-0 flex-1 break-words">{notice.text}</p>
              <button type="button" onClick={() => setNotice(null)} className="shrink-0 rounded-full p-1 hover:bg-[#11110D]/10" aria-label="Dismiss message" data-testid="button-dismiss-notice"><X className="h-4 w-4" aria-hidden /></button>
            </div>
          )}
        </div>

        <div role="tablist" aria-label="Studio stages" className="depot-mode is-light mb-5 flex max-w-full overflow-x-auto">
          {TABS.map((t, i) => (
            <button key={t.id} ref={el => { tabRefs.current[t.id] = el; }} role="tab" id={`tab-${t.id}`} aria-selected={tab === t.id} aria-controls={`panel-${t.id}`} tabIndex={tab === t.id ? 0 : -1}
              className={`shrink-0 whitespace-nowrap ${tab === t.id ? "is-on" : ""}`} onClick={() => goTab(t.id)} onKeyDown={e => onTabKey(e, i)} data-testid={`tab-${t.id}`}>{t.label}</button>
          ))}
        </div>

        {tab === "design" && (
          <div role="tabpanel" id="panel-design" aria-labelledby="tab-design" className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
            <div className={panel}>
              <h2 className="text-xl font-semibold tracking-tight">Describe your journey</h2>
              <p className="mt-1 text-sm text-[#11110D]/60">Set the scene. Field changes keep your dialogue edits; only Build resets them.</p>
              <label className={lbl} htmlFor="dj-industry">Industry</label>
              <select id="dj-industry" className={input} value={s.industry} onChange={e => patch({ industry: e.target.value as Scenario["industry"] })} data-testid="select-industry">{INDUSTRIES.map(o => <option key={o}>{o}</option>)}</select>
              <div className="grid gap-3 sm:grid-cols-2">
                <div><label className={lbl} htmlFor="dj-customer">Customer</label><input id="dj-customer" className={input} maxLength={LIMITS.customer} value={s.customer} onChange={e => patch({ customer: e.target.value })} data-testid="input-customer" /></div>
                <div><label className={lbl} htmlFor="dj-tier">Customer tier</label><select id="dj-tier" className={input} value={s.tier} onChange={e => patch({ tier: e.target.value as Scenario["tier"] })} data-testid="select-tier">{TIERS.map(o => <option key={o}>{o}</option>)}</select></div>
              </div>
              <label className={lbl} htmlFor="dj-intent">Customer intent</label>
              <input id="dj-intent" className={input} maxLength={LIMITS.intent} value={s.intent} onChange={e => patch({ intent: e.target.value })} data-testid="input-intent" />
              <label className={lbl} htmlFor="dj-sentiment">Sentiment</label>
              <select id="dj-sentiment" className={input} value={s.sentiment} onChange={e => patch({ sentiment: e.target.value as Scenario["sentiment"] })} data-testid="select-sentiment">{SENTIMENTS.map(o => <option key={o}>{o}</option>)}</select>
              <label className={lbl} htmlFor="dj-prompt">Customer scenario prompt</label>
              <textarea id="dj-prompt" className={`${input} min-h-28`} maxLength={LIMITS.prompt} value={s.prompt} onChange={e => patch({ prompt: e.target.value })} data-testid="input-prompt" />
              <label className={lbl} htmlFor="dj-branch">Resolution path</label>
              <select id="dj-branch" className={input} value={s.branch} onChange={e => setBranch(e.target.value as Branch)} data-testid="select-branch">{BRANCHES.map(b => <option key={b} value={b}>{BRANCH_LABEL[b]}</option>)}</select>
              <button type="button" onClick={build} className="depot-btn depot-btn-ink mt-5 w-full justify-center" data-testid="button-build"><Hammer className="h-4 w-4" aria-hidden />Build journey (resets dialogue edits)</button>
            </div>
            <div className={panel}>
              <div className="rounded-2xl bg-[#11110D] p-5 text-[#F5F5F2]">
                <p className="eyebrow text-[#D1F470]">The customer is the storyteller</p>
                <h2 className="mt-1 text-2xl font-semibold tracking-tight">Every conversation has a journey.</h2>
                <p className="mt-1 text-sm text-[#F5F5F2]/70">Choose a starter story or write your own. The simulation adapts its context, dialogue and outcome.</p>
              </div>
              <h3 className="mt-5 font-semibold">Industry starter journeys</h3>
              <p className="text-sm text-[#11110D]/60">One click loads editable sample data and resets dialogue.</p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {TEMPLATES.map((t, i) => (
                  <button key={t.industry} type="button" onClick={() => loadTemplate(i)} className={`rounded-2xl border p-3 text-left text-sm transition-all hover:-translate-y-0.5 motion-reduce:hover:translate-y-0 ${s.industry === t.industry && s.intent === t.intent ? "border-[#11110D] bg-[#D1F470]" : "border-[#11110D]/10 hover:border-[#11110D]/40"}`} data-testid={`button-template-${i}`}>
                    <span className="block font-semibold">{t.industry}</span><span className="text-[#11110D]/65">{t.intent}</span>
                  </button>
                ))}
              </div>
              <div className="mt-5 rounded-2xl bg-[#ECECE6] p-4">
                <h3 className="font-semibold">Designed for live demos</h3>
                <p className="mt-1 text-sm text-[#11110D]/65">Step through routing decisions, show a simulated agent workspace, and switch between customer and architecture views. No real calls or customer records are used.</p>
                <dl className="mt-3 grid grid-cols-3 gap-2">
                  {[["3", "Speaking roles"], ["7", "Journey events"], ["3", "Branch outcomes"]].map(([n, l]) => <div key={l} className="rounded-xl bg-[#FBFBF8] p-3"><dt className="text-xs text-[#11110D]/60">{l}</dt><dd className="text-2xl font-semibold">{n}</dd></div>)}
                </dl>
              </div>
            </div>
          </div>
        )}

        {tab === "flow" && (
          <div role="tabpanel" id="panel-flow" aria-labelledby="tab-flow" className={panel}>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div><h2 className="text-xl font-semibold tracking-tight">Journey Builder</h2><p className="text-sm text-[#11110D]/60">Select any event to inspect and edit its narration. Changing the outcome resets only the outcome line.</p></div>
              <div className="flex flex-wrap items-center gap-2">
                <label htmlFor="dj-flowbranch" className="sr-only">Flow outcome</label>
                <select id="dj-flowbranch" className={`${input} mt-0 w-auto`} value={s.branch} onChange={e => setBranch(e.target.value as Branch)} data-testid="select-flow-branch">{BRANCHES.map(b => <option key={b} value={b}>{BRANCH_LABEL[b]}</option>)}</select>
                <button type="button" onClick={() => goTab("voices")} className="depot-btn depot-btn-ink" data-testid="button-goto-voices">Configure voices<ArrowRight className="h-4 w-4" aria-hidden /></button>
              </div>
            </div>
            <ol className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
              {nodes.map((n, i) => (
                <li key={i}><button type="button" aria-pressed={s.selected === i} onClick={() => patch({ selected: i })} className={`h-full w-full rounded-2xl border p-3 text-left transition-colors ${s.selected === i ? "border-[#11110D] bg-[#11110D] text-[#F5F5F2]" : "border-[#11110D]/10 hover:border-[#11110D]/40"}`} data-testid={`button-node-${i}`}>
                  <span className={`mono text-[0.65rem] ${s.selected === i ? "text-[#D1F470]" : "text-[#11110D]/50"}`}>Event {i + 1} · {ROLE_LABEL[n.role]}</span>
                  <strong className="mt-1 block text-sm">{n.title}</strong><small className="opacity-70">{n.desc}</small>
                </button></li>
              ))}
            </ol>
            <div className="mt-4 rounded-2xl bg-[#ECECE6] p-4">
              <h3 className="font-semibold">{sel.title}</h3><p className="text-sm text-[#11110D]/60">{sel.arch}</p>
              <label className={lbl} htmlFor="dj-nodeline">Spoken dialogue for event {s.selected + 1}</label>
              <textarea id="dj-nodeline" className={`${input} min-h-24`} maxLength={LIMITS.line} value={lineFor(s, s.selected)} onChange={e => setLine(s.selected, e.target.value)} data-testid="input-node-line" />
              <p className="mt-1 text-xs text-[#11110D]/55">Edits stay in this browser session and are used in playback and Save JSON.</p>
            </div>
          </div>
        )}

        {tab === "voices" && (
          <div role="tabpanel" id="panel-voices" aria-labelledby="tab-voices" className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
            <div className={panel}>
              <h2 className="text-xl font-semibold tracking-tight">Voice Studio</h2>
              <p className="mt-1 text-sm text-[#11110D]/60">Personas adjust your browser's built-in speech rate, pitch and voice. These are local previews, not studio voices.</p>
              <div className="mt-3 space-y-2">
                {ROLES.map(r => (
                  <div key={r} className="rounded-2xl border border-[#11110D]/10 p-3">
                    <label htmlFor={`dj-voice-${r}`} className="text-sm font-semibold">{ROLE_LABEL[r]} persona</label>
                    <select id={`dj-voice-${r}`} className={input} value={s.voices[r]} onChange={e => { stop(); patch({ voices: { ...s.voices, [r]: e.target.value as Persona } }); }} data-testid={`select-voice-${r}`}>{PERSONAS.map(p => <option key={p}>{p}</option>)}</select>
                    <p className="mt-1 text-xs text-[#11110D]/55" data-testid={`text-voice-${r}`}>Rate {PERSONA_PROSODY[s.voices[r]].rate} · pitch {PERSONA_PROSODY[s.voices[r]].pitch}{speechOk ? ` · ${voiceName(r) ?? "default browser voice"}` : " · speech unavailable"}</p>
                  </div>
                ))}
              </div>
              <button type="button" onClick={() => goTab("play")} className="depot-btn depot-btn-ink mt-4 w-full justify-center" data-testid="button-goto-play">Open live simulation<ArrowRight className="h-4 w-4" aria-hidden /></button>
            </div>
            <div className={panel}>
              <h2 className="text-xl font-semibold tracking-tight">Dialogue editor</h2>
              <p className="text-sm text-[#11110D]/60">Review and personalise each line before playing the story.</p>
              <div className="mt-3 space-y-2">
                {nodes.map((n, i) => (
                  <div key={i}>
                    <label htmlFor={`dj-line-${i}`} className="mono text-[0.68rem] uppercase tracking-wider text-[#11110D]/55">{ROLE_LABEL[n.role]} · {n.title}</label>
                    <textarea id={`dj-line-${i}`} className={`${input} min-h-16`} maxLength={LIMITS.line} value={lineFor(s, i)} onChange={e => setLine(i, e.target.value)} data-testid={`input-line-${i}`} />
                  </div>
                ))}
              </div>
              <p className="mt-4 rounded-2xl border border-dashed border-[#11110D]/30 p-3 text-xs text-[#11110D]/65">Future enhancement: studio-quality voices (for example ElevenLabs) would need a secure server-side integration. This page makes no network calls and uses only your browser's speech synthesis.</p>
            </div>
          </div>
        )}

        {tab === "play" && (
          <div role="tabpanel" id="panel-play" aria-labelledby="tab-play" className={panel}>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="min-w-0"><h2 className="text-xl font-semibold tracking-tight">Live Simulation</h2><p className="break-words text-sm text-[#11110D]/60" data-testid="text-play-subtitle">{s.industry} · {s.customer} · {s.intent}</p></div>
              <div className="depot-mode is-light" role="group" aria-label="View">
                <button type="button" aria-pressed={!s.architecture} className={!s.architecture ? "is-on" : ""} onClick={() => patch({ architecture: false })} data-testid="button-customer-view">Customer view</button>
                <button type="button" aria-pressed={s.architecture} className={s.architecture ? "is-on" : ""} onClick={() => patch({ architecture: true })} data-testid="button-architecture-view">Architecture view</button>
              </div>
            </div>
            <div className="mt-4 rounded-2xl bg-[#11110D] p-5 text-[#F5F5F2]" aria-live="polite">
              <p className="eyebrow text-[#D1F470]">Customer experience · Simulated</p>
              <h3 key={s.index} className="mt-1 text-2xl font-semibold tracking-tight motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1" data-testid="text-scene-title">{node.title}</h3>
              <p className="text-sm text-[#F5F5F2]/70">{node.desc}</p>
              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#F5F5F2]/10" role="progressbar" aria-valuemin={1} aria-valuemax={EVENT_COUNT} aria-valuenow={s.index + 1} aria-label="Journey progress">
                <div className="h-full origin-left rounded-full bg-[#D1F470] transition-transform duration-500 motion-reduce:transition-none" style={{ transform: `scaleX(${(s.index + 1) / EVENT_COUNT})` }} />
              </div>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="mono mr-auto text-xs text-[#11110D]/60" data-testid="text-position">Event {s.index + 1} of {EVENT_COUNT}{speaking ? " · speaking" : playing ? " · auto-playing" : ""}</span>
              <button type="button" onClick={() => step(-1)} disabled={s.index === 0} className="depot-btn depot-btn-ghost" data-testid="button-back"><ChevronLeft className="h-4 w-4" aria-hidden />Previous</button>
              <button type="button" onClick={() => step(1)} className="depot-btn depot-btn-ink" data-testid="button-next">{s.index === EVENT_COUNT - 1 ? <><RotateCcw className="h-4 w-4" aria-hidden />Replay</> : <>Next event<ChevronRight className="h-4 w-4" aria-hidden /></>}</button>
              <button type="button" onClick={autoplay} aria-pressed={playing} className="depot-btn depot-btn-lime" data-testid="button-autoplay">{playing ? <><Pause className="h-4 w-4" aria-hidden />Pause</> : <><Play className="h-4 w-4" aria-hidden />Auto-play</>}</button>
              <button type="button" onClick={() => { stop(); patch({ index: 0 }); }} className="depot-btn depot-btn-ghost" data-testid="button-reset"><RotateCcw className="h-4 w-4" aria-hidden />Reset</button>
              <button type="button" onClick={narrate} className="depot-btn depot-btn-ghost" data-testid="button-narrate"><Volume2 className="h-4 w-4" aria-hidden />Narrate line</button>
            </div>
            {!speechOk && <p className="mt-2 text-xs text-[#11110D]/60">Browser speech is unavailable; auto-play advances silently on a timer.</p>}
            <div className="mt-5 grid gap-4 lg:grid-cols-2">
              <div className="min-w-0">
                <h3 className="font-semibold">Live transcript</h3>
                <ol className="mt-2 max-h-80 space-y-2 overflow-y-auto pr-1" data-testid="list-transcript">
                  {nodes.slice(0, s.index + 1).map((n, i) => (
                    <li key={i} className={`rounded-2xl border p-3 text-sm ${i === s.index ? "border-[#11110D] bg-[#D1F470]/50" : "border-[#11110D]/10"}`}>
                      <p className="mono text-[0.65rem] uppercase tracking-wider text-[#11110D]/55">{ROLE_LABEL[n.role]} · {n.title}</p>
                      <p className="mt-1 break-words">{lineFor(s, i)}</p>
                    </li>
                  ))}
                </ol>
                <div className="mt-3 rounded-2xl bg-[#ECECE6] p-4">
                  <h4 className="font-semibold">Presenter intervention</h4>
                  <p className="text-sm text-[#11110D]/60">Change the outcome mid-journey. Playback pauses.</p>
                  <PlayBranch value={s.branch} onApply={setBranch} />
                </div>
              </div>
              <div className="min-w-0">
                <div className="overflow-hidden rounded-2xl border border-[#11110D]/15">
                  <div className="bg-[#203524] px-4 py-2 text-xs font-semibold text-[#D1F470]">Zendesk · Simulated agent workspace</div>
                  <dl className="divide-y divide-[#11110D]/10 text-sm" data-testid="list-agent-workspace">
                    {[["Customer", s.customer], ["Tier", s.tier], ["Intent", s.intent], ["Sentiment", s.sentiment], ["Current state", node.title], ["Context", s.index >= 3 ? "Mock lookup complete" : "Pending"], ["Planned path", BRANCH_LABEL[s.branch]], ["Outcome", s.index >= 5 ? nodes[5].title : "In progress"]].map(([k, v]) => (
                      <div key={k} className="flex justify-between gap-3 px-4 py-2"><dt className="text-[#11110D]/60">{k}</dt><dd className="min-w-0 break-words text-right font-semibold">{v}</dd></div>
                    ))}
                  </dl>
                </div>
                {s.architecture && (
                  <div className="mt-3 rounded-2xl border border-dashed border-[#11110D]/35 p-4" data-testid="panel-architecture">
                    <h4 className="font-semibold">Architecture inspector</h4><p className="text-sm text-[#11110D]/70">{node.arch}</p>
                  </div>
                )}
              </div>
            </div>
            <p className="mt-5 border-l-2 border-[#203524]/30 pl-4 text-xs text-[#11110D]/60">Demo simulation only. Routing, API data, agent workspace and outcomes are illustrative; they do not execute a live Zendesk Contact Center or Amazon Connect interaction.</p>
          </div>
        )}
      </Section>
    </>
  );
}

function PlayBranch({ value, onApply }: { value: Branch; onApply: (b: Branch) => void }) {
  const [v, setV] = useState<Branch>(value);
  useEffect(() => setV(value), [value]);
  return (
    <div className="mt-2 flex flex-wrap gap-2">
      <label htmlFor="dj-playbranch" className="sr-only">Outcome to apply</label>
      <select id="dj-playbranch" className={`${input} mt-0 w-auto min-w-0 flex-1`} value={v} onChange={e => setV(e.target.value as Branch)} data-testid="select-play-branch">{BRANCHES.map(b => <option key={b} value={b}>{BRANCH_LABEL[b]}</option>)}</select>
      <button type="button" onClick={() => onApply(v)} className="depot-btn depot-btn-ghost" data-testid="button-apply-branch">Apply branch</button>
    </div>
  );
}

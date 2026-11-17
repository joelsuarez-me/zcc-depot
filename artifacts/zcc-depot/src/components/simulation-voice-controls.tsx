import type { SimulationVoice } from "@/hooks/use-simulation-voice";

export function SimulationVoiceControls({ voice, speed, onSpeed }: {
  voice: SimulationVoice; speed?: number; onSpeed?: (value: number) => void;
}) {
  return <div className="my-2 rounded-xl border border-[#203524]/20 bg-[#EEF3E4] p-3 text-[#172c20]" data-testid="simulation-voice-controls">
    <div className="flex flex-wrap items-center gap-3 text-xs">
      <label className="flex min-h-9 items-center gap-2 font-semibold"><input type="checkbox" checked={voice.wanted} onChange={e => voice.setEnabled(e.target.checked)} />ElevenLabs voice-over</label>
      {voice.authenticated && voice.wanted && <label className="flex min-w-0 flex-wrap items-center gap-2">Narrator
        <select aria-label="Simulation narrator voice" className="min-h-9 max-w-full rounded-lg border bg-white px-2 text-[#172c20]" value={voice.voiceId} onChange={e => voice.setVoice(e.target.value)}>
          {!voice.voices.length && <option value="">Loading voices…</option>}
          {voice.voices.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
        </select>
      </label>}
      {onSpeed && <label className="flex items-center gap-2">Speed<select aria-label="Playback speed" value={speed} onChange={e => onSpeed(Number(e.target.value))} className="min-h-9 rounded-lg border bg-white px-2">{[.5,.75,1,1.25,1.5,2].map(v => <option key={v} value={v}>{v}×</option>)}</select></label>}
      <span role="status">{!voice.authenticated ? "Sign in for voice-over. Visual playback remains available." : voice.pending ? "Preparing ElevenLabs audio…" : voice.enabled ? "Play starts narration · visuals follow the voice" : "Visual-only playback"}</span>
      {!voice.authenticated && <button type="button" onClick={voice.login} className="min-h-9 rounded-full bg-[#203524] px-4 font-semibold text-white">Sign in for ElevenLabs audio</button>}
    </div>
    <p className="mt-1 text-[11px] leading-relaxed">AI-generated narration, not a real call. Playing sends the displayed simulation caption to ElevenLabs and may use account credits. Do not enter customer or sensitive information in simulations.</p>
    {voice.error && <p role="alert" className="mt-2 text-xs font-semibold text-[#853319]">{voice.error} <button type="button" onClick={voice.retry} className="underline">Reload voices</button> · <button type="button" onClick={() => voice.setEnabled(false)} className="underline">Use visual-only playback</button></p>}
  </div>;
}

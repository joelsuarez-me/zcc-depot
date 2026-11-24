import { useEffect, useRef, useState } from "react";
import { useAuth } from "@workspace/replit-auth-web";
import { createSimulationSpeech, useGetDemoVoices } from "@workspace/api-client-react";
import { initialNarration, NarratedPlayback, voiceError } from "@/lib/narrated-playback";

/** Audio completion owns advancement; timers are disabled while voice is enabled. */
export function useSimulationVoice({ text, playing, speed, onEnded, onPause, segmentKey = text }: {
  text: string; playing: boolean; speed: number; onEnded: () => void; onPause: () => void; segmentKey?: string | number;
}) {
  const auth = useAuth();
  const [wanted, setWanted] = useState(true);
  const [voiceId, setVoiceId] = useState("");
  const enabled = wanted && auth.isAuthenticated;
  const catalog = useGetDemoVoices({ query: { enabled, retry: false, staleTime: 60_000,
    queryKey: ["simulation-voices", auth.user?.id] } });
  const selected = voiceId || catalog.data?.voices[0]?.id || "";
  const noVoices = catalog.data?.voices.length === 0;
  const [snapshot, setSnapshot] = useState(initialNarration);
  const ref = useRef<NarratedPlayback | null>(null);
  const latest = useRef({ onEnded, onPause, catalog, selected });
  latest.current = { onEnded, onPause, catalog, selected };
  const token = useRef(Symbol("simulation"));

  useEffect(() => {
    const audio = new Audio();
    const controller = new NarratedPlayback({
      count: 1, audio,
      loadClip: async (_, signal) => {
        const state = latest.current;
        if (state.catalog.error) throw state.catalog.error;
        if (!state.selected) throw new Error(state.catalog.data ? "No ElevenLabs voices are available. Check the connection and reload voices." : "Voices are loading. Wait a moment and press Play again.");
        return createSimulationSpeech({ text: text.slice(0, 1200), voiceId: state.selected }, { signal, credentials: "include" });
      },
      createUrl: blob => URL.createObjectURL(blob), revokeUrl: url => URL.revokeObjectURL(url),
      onChange: value => { setSnapshot(value); if (value.error) latest.current.onPause(); },
      onFinish: () => latest.current.onEnded(),
    });
    ref.current = controller;
    setSnapshot(initialNarration());
    const stop = (event: Event) => {
      if ((event as CustomEvent).detail !== token.current) { controller.pause(); latest.current.onPause(); }
    };
    const hide = () => { if (document.hidden) { controller.pause(); latest.current.onPause(); } };
    const navigate = () => { controller.pause(); latest.current.onPause(); };
    window.addEventListener("simulation-audio-claim", stop);
    window.addEventListener("pagehide", navigate);
    window.addEventListener("popstate", navigate);
    document.addEventListener("visibilitychange", hide);
    return () => { controller.dispose(); ref.current = null; window.removeEventListener("simulation-audio-claim", stop); window.removeEventListener("pagehide", navigate); window.removeEventListener("popstate", navigate); document.removeEventListener("visibilitychange", hide); };
  }, [text, segmentKey, selected, enabled, auth.user?.id]);

  useEffect(() => { ref.current?.setSpeed(speed); }, [speed, text, segmentKey, selected, enabled]);
  useEffect(() => {
    // A press while the catalog is loading must wait, not fail or advance silently.
    if (enabled && playing && (selected || catalog.error || noVoices)) {
      window.dispatchEvent(new CustomEvent("simulation-audio-claim", { detail: token.current }));
      void ref.current?.play();
    } else ref.current?.pause();
  }, [playing, enabled, text, segmentKey, selected, catalog.error, noVoices]);
  return {
    enabled, wanted, authenticated: auth.isAuthenticated,
    login: auth.login,
    setEnabled(value: boolean) { latest.current.onPause(); setWanted(value); },
    voiceId: selected, voices: catalog.data?.voices ?? [],
    setVoice(id: string) { latest.current.onPause(); setVoiceId(id); },
    pending: snapshot.pending || (enabled && playing && !selected && !catalog.error && !noVoices),
    complete: snapshot.complete,
    pause() { ref.current?.pause(); },
    reset() { ref.current?.reset(); },
    error: snapshot.error ?? (wanted && catalog.error ? voiceError(catalog.error) : null),
    retry() { void catalog.refetch(); },
  };
}
export type SimulationVoice = ReturnType<typeof useSimulationVoice>;

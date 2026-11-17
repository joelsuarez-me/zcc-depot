import { useEffect, useState } from "react";
import { useSimulationVoice } from "@/hooks/use-simulation-voice";

/** Deterministic timed playback over a fixed number of steps. */
export function usePlayback(count: number, intervalMs = 2600, captions: string[] = []) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const advance = () => { if (index >= count - 1) setPlaying(false); else setIndex(i => i + 1); };
  const voice = useSimulationVoice({ text: captions[index] ?? "Illustrative demonstration step.", segmentKey: index, playing, speed, onEnded: advance, onPause: () => setPlaying(false) });
  useEffect(() => {
    if (!playing || voice.enabled) return;
    if (index >= count - 1) { setPlaying(false); return; }
    const t = setTimeout(() => setIndex((i) => Math.min(i + 1, count - 1)), intervalMs / speed);
    return () => clearTimeout(t);
  }, [playing, index, count, intervalMs, speed, voice.enabled]);
  return {
    index, playing, voice, speed, setSpeed,
    play: () => { if (index >= count - 1 && (!voice.enabled || voice.complete)) setIndex(0); setPlaying(true); },
    pause: () => setPlaying(false),
    next: () => { setPlaying(false); setIndex((i) => Math.min(i + 1, count - 1)); },
    prev: () => { setPlaying(false); setIndex((i) => Math.max(i - 1, 0)); },
    reset: () => { voice.reset(); setPlaying(false); setIndex(0); },
  };
}

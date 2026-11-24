---
name: Simulation narration scope
description: Product requirement that ElevenLabs narration applies beyond the demo-nugget library.
---

All pages with simulation playback must offer ElevenLabs AI voice-over, not just the demo-nugget library. Playback speed controls should also affect the spoken narration.

**Why:** The user repeatedly requested ElevenLabs for all Play simulations and specifically identified the queued-callback experience as missing audio.

**How to apply:** Treat narration as part of any new or revised simulation player. Keep spoken steps aligned with the displayed experience, including the final outcome, and make disabled or unavailable audio explicit instead of silently substituting browser text-to-speech.

Demo Journey is an explicit exception: keep ElevenLabs as a future enhancement and preserve its clearly labelled browser speech preview, without API keys or paid API calls.

**Why:** The user explicitly scoped the uploaded Demo Journey integration this way, despite the broader narration requirement.

**How to apply:** Do not connect Demo Journey to the existing ElevenLabs playback system unless the user separately requests that enhancement. Other simulation players retain the broader requirement above.

Voice translation demonstrations should play both the original speech and its translated version in the selected customer/agent languages, not English-only narration.

**Why:** The user explicitly requested audible two-way examples across English, Spanish, Italian and Portuguese, with at least four or five selectable languages.

**How to apply:** Keep captions and spoken languages aligned in both directions. Distinguish prepared multilingual demonstration scripts from actual live translation.

Validate playback speed after loading a fresh audio source, not only during an already-playing clip. Browser media loading can reset `playbackRate` to `defaultPlaybackRate`.

**Why:** Real playback testing found the speed selector retained its value while newly loaded narration played at normal speed; tests with media mocks that never reset playback rate missed it.

**How to apply:** Preserve both playback rates across source changes and make test media simulate the load reset. Step navigation should stop audio immediately so a late completion cannot advance the newly selected step.

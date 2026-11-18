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

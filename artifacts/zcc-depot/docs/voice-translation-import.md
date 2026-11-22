# Real-Time Voice Translation import

The uploaded ZIP contains one standalone HTML page with five tabbed views. It was integrated natively into the existing React application, rather than adding another sidebar/header or publishing a disconnected static site.

## Location

- Page: `/features/real-time-voice-translation`
- Direct simulation: `/features/real-time-voice-translation#demo`
- Left navigation: Features → Real-Time Voice Translation.
- Existing Voice Translation feature card: full demo link points to the new simulation.
- Search, breadcrumbs and site map include the page and its five views.
- Existing feature count is unchanged; this is a detailed page for an existing feature.

## Consistency changes

- Reused the existing application shell, PageHero, button conventions and fonts.
- Replaced the standalone local theme switch with the application's global Internal/External branding.
- Scoped page CSS and used shared brand tokens; no global HTML reset or duplicate navigation.
- Replaced emoji icons with the site's Lucide icon style.
- Preserved the language reference, six-step dialogue, Play/Pause, Previous/Next, Restart, translation toggle, speed selector, waveform, requirements accordions and fullscreen/expanded view.
- Corrected playback rates to actual 0.5×, 1×, 1.5× and 2× timing.
- When translation is off, both perspectives show original speech, rather than leaving one side translated.
- Clarified that the reference-language selector does not rewrite the Spanish/English scripted conversation.
- Presenter cues appear only in Presenter mode.
- No microphone, telephony, live translation, narration or paid API integration was added.
- Fullscreen has an expanded-view fallback, Escape support and keyboard focus containment.

## Source review

Checked November 22, 2026:

- Feature-specific Zendesk EAP Help Center: real-time translation remains early access for eligible native Contact Center accounts, with 15 documented languages, supported-call restrictions, required caller disclosure and recording limitations.
- Zendesk's September 10, 2026 launch announcement describes broader recording options than the feature-specific Help Center. The Requirements view flags that difference; it does not promise a bilingual recording or dual-language transcript.
- Replaced the uploaded unverified YouTube demo with the official Wistia demo linked from the Zendesk announcement.
- All six displayed source URLs returned HTTP 200 during verification. This is a dated check, not continuous link monitoring.

## Checks

- `node artifacts/zcc-depot/scripts/check-voice-translation.mjs`: three component tests passed, covering tab/deep-link state, language reference, controls, translation-off behavior, exact speed timing, completion and timer cleanup.
- Frontend production build passed.
- Desktop overview and phone simulation screenshots rendered without browser runtime errors.
- TypeScript still reports the pre-existing three-item/two-item tuple mismatch at `src/data/feature-registry.ts:196`. No new TypeScript errors were reported.
- No deployment or publishing was performed.

## Application files

New:

- `src/pages/real-time-voice-translation.tsx`
- `src/pages/real-time-voice-translation.css`
- `src/data/voice-translation.ts`
- `scripts/check-voice-translation.mjs`
- `scripts/voice-translation.test.mjs`

Merged additions only:

- `src/App.tsx`
- `src/data/navigation.ts`
- `src/data/depot-rooms.ts`
- `src/data/search.ts`
- `src/data/site-map.ts`
- `src/data/feature-registry.ts`

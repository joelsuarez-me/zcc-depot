# LiveSync integration

Imported from `zcc-livesync-update-only_1795359868647.zip`.
The archive starts at `artifacts/zcc-depot/`; there is no `livesync-ready` wrapper in this upload.

## Access

- Route: `/features/livesync`
- Simulation: `/features/livesync#launch-demo`
- Navigation: Features → LiveSync.
- Search and site map include all four sections.

## Merge safety

The uploaded App and navigation snapshots were shorter than the current files and would have removed newer pages if copied wholesale. Only the LiveSync lazy import, route, breadcrumb metadata and Features child link were merged. The current Features landing destination and category counts were retained.

All pre-existing lines in the five shared files were confirmed preserved in their original order. No nested `artifacts/zcc-depot/artifacts` or `livesync-ready` folder was created. No dependencies, backend services or deployment settings changed.

The supplied page was adapted to the existing PageHero, RoomSection, fonts and shared branding. Page-specific CSS is scoped.

## Simulation corrections

- Automatic playback pauses at review and requires **Confirm changes** to reach completion.
- Manual field edits reset previous approval.
- Completion cannot be selected directly from the activity list.
- The initial customer message is shown once, rather than duplicated as a reply.
- Fullscreen falls back to an expanded view, with Exit, Escape and keyboard focus containment.
- The page remains explicitly local and illustrative, not a live hotel-booking API or a confirmed native Zendesk integration.

## Verification

- Frontend production build passed.
- Four focused component tests passed: architecture/details, playback/speed/confirmation, manual edits/reset, fullscreen fallback.
- Desktop page and mobile simulation screenshots rendered without browser runtime errors.
- All four uploaded AWS reference URLs returned HTTP 200 during the November 22, 2026 link check. This does not validate every product claim.
- TypeScript reported only the existing tuple mismatch in `src/data/feature-registry.ts:196`; no new TypeScript errors were introduced.
- Nothing was published.

## Files

Added:

- `src/pages/feature-livesync.tsx`
- `src/pages/feature-livesync.css`
- `scripts/check-livesync.mjs`
- `scripts/livesync.test.mjs`
- This integration note.

Merged additions only:

- `src/App.tsx`
- `src/data/navigation.ts`
- `src/data/depot-rooms.ts`
- `src/data/search.ts`
- `src/data/site-map.ts`

Run checks with `node artifacts/zcc-depot/scripts/check-livesync.mjs` from the workspace root.

# Data & Analytics Integration import

Imported the page from `zcc-data-analytics-integration-upload_1795362048959.zip` as a native React route instead of a disconnected standalone public HTML page.

## Access

- Route: `/features/data-analytics-integration`
- Direct simulation: `/features/data-analytics-integration#demo`
- Navigation: Features → Data & Analytics Integration.
- Search and site map include the page and its sections.
- Trailing-slash links from the uploaded README normalize to the native route, preserving the correct breadcrumb and active menu.

## Preserved and aligned

- All six selectable architecture stages and their descriptions.
- Power BI, Tableau and Amazon QuickSight reference selectors.
- Original decorative dashboard bars, clearly labeled as non-measured data.
- Data domains, governance checkpoints and seven source links.
- Four simulation configuration fields and the seven-event pipeline.
- The existing application header, sidebar, PageHero, RoomSection, fonts and global branding switch.
- No original shared-file lines were removed or replaced. No new feature-registry entry or category-count change was made.

## Local simulation improvements

- Added Pause/Resume and speed selection alongside Run, Next event and Reset.
- Stops timers on completion, tab change and unmount.
- Configuration changes clear the previous simulated timeline.
- Historical queue metrics select scheduled/API extraction rather than implying a native live metrics event stream.
- Deep links open the appropriate tab; tab controls support keyboard navigation.
- No resources are provisioned, no customer data is exported and no AWS/BI connections are created.

## Verification

- Frontend production build passed.
- Six focused component tests passed: architecture/BI selectors, tab/deep-link behavior, trailing-slash normalization, playback controls/speed, configuration reset, completion/timer cleanup.
- Desktop route and phone simulation previews loaded without browser runtime errors.
- All seven supplied source URLs returned HTTP 200 during the November 22, 2026 link check. A working URL does not establish a prebuilt connector or validate a production design.
- TypeScript reported only the pre-existing tuple mismatch at `src/data/feature-registry.ts:196`.
- Nothing was published.

Run checks from the workspace root:

`node artifacts/zcc-depot/scripts/check-data-analytics.mjs`

# Internal / External branding

## Scope identified before implementation

The application is a React/Vite site using Wouter routing. Its current visual identity combines global Tailwind tokens, shared Depot components, page-specific CSS, SVGs, and literal colors. Customer/Presenter permissions live separately in `src/lib/depot-mode.tsx` and must remain unchanged.

Planned changes:

- `src/lib/brand-theme.tsx`: independent branding preference and persistence, with no route or demo-state changes.
- `src/components/brand-mode-toggle.tsx`: accessible header selector.
- `src/components/depot-shell.tsx`: add the selector to the existing header; retain navigation and presentation controls.
- `src/App.tsx`: install the provider without keying or remounting the router.
- `src/styles/brand-theme.css`: centralized semantic tokens and External-only overrides for existing shell, shared components, diagrams, overlays, and page families.
- `src/main.tsx`: load branding styles.
- `src/lib/brand-embed.ts`: opt-in, same-origin communication for controlled embedded documents.
- Focused branding tests and this document: verification results, limitations, and Marketing review.

No backend, authentication, navigation destinations, source content, or third-party services need to change.

## Verified sources

Checked on 2026-11-22:

- https://www.zendesk.com/company/brand-guidelines/
- https://www.zendesk.com/service/contact-center/

Published palette: Coconut `#FFFFFF`, Licorice `#11110D`, Matcha `#D1F470`, Fern `#203524`, Shamrock `#2D4C33`, Cactus `#A1D78F`, Pineapple `#FEEB7E`, Sesame `#F5F5F2`.

Public guidance calls for intentional simple forms, high contrast, purposeful accents, and unaltered logo proportions/colors. It links the full creative guidelines and animation kit separately.

## Compliance boundaries

External is a visual preference, not public-access approval or a security boundary. It must not change Customer/Presenter mode, authorization, private data, or published status.

The project does not currently contain Marketing-approved corporate font files. Retain its existing system-font stack rather than inventing a proprietary typeface or treating Space Grotesk as approved. Full typography, clear-space measurements, custom illustrations, and motion approval require Marketing review. Do not claim pixel-perfect or 100% brand compliance.

Third-party AWS tools, Storylane demos, and browser PDF viewers keep their own branding. Parent styles must not be injected into those documents. Controlled same-origin embeds can opt into the documented theme protocol.

## Developer contract

Use `useBrandTheme()` for the branding choice, never `useDepot()` or an authorization flag. Do not key the router, pages, demos, or providers by branding mode. Global selection lives on `<html data-brand-mode="internal|external">`, so portals and fullscreen descendants inherit the same tokens.

New components should use the `--brand-*` semantic tokens in `styles/brand-theme.css`. Avoid adding more literal colors to page components. Keep the named palette, component tokens, and External overrides in that one file. Data status colors and vendor logos are not interchangeable with decorative brand accents.

Storage key: `zcc-depot:brand-mode`. Unset, invalid, or unreadable preferences start Internal. A storage write failure leaves the selection working for the session and announces that persistence is unavailable. Cross-tab preference changes are supported without touching presentation state.

### Controlled iframe protocol

There are currently no standalone HTML demo iframes controlled by this app. Existing frames host AWS, Storylane, or a PDF and deliberately do not receive theme messages.

For a future controlled same-origin HTML demo:

1. Give its iframe `data-brand-theme-embed` and a normal same-origin `src`.
2. Load its own theme CSS (parent CSS does not cross the frame boundary).
3. Call `receiveBrandTheme()` from `src/lib/brand-embed.ts` inside that document.
4. The parent sends `{ type: "zcc-depot:brand-theme", mode: "internal" | "external" }` using the exact origin, on load and each change.
5. The receiver accepts only its parent window at its own origin and validates both the message type and mode. Never use wildcard targets or forward credentials or presentation permissions.

## Marketing approval checklist

- [x] Core and secondary palette checked against the public guidelines.
- [x] Internal remains the default; External does not grant access or publish content.
- [x] Existing logo artwork/proportions retained; no invented corporate font.
- [ ] Supply and approve the licensed corporate font files and weight hierarchy.
- [ ] Approve logo sizes, clear space, co-branding, and standalone symbol usage.
- [ ] Review each custom illustration and the existing AI-generated hero image.
- [ ] Approve motion against the complete creative guidelines/animation kit.
- [ ] Review representative page, diagram, chart, mobile, fullscreen, and presentation screenshots.
- [ ] Approve any future change making External the initial customer-facing default.
- [ ] Perform a separate public-content and permissions audit before treating the site as approved external collateral.

## Verification — 2026-11-22

- Six focused tests passed: default/restore, persistence, state preservation, keyboard controls, denied storage, cross-tab changes, and origin-checked embed messages.
- Production frontend build passed. Existing sourcemap and large-chunk warnings remain.
- TypeScript reports one pre-existing error at `src/data/feature-registry.ts:196`: a three-string value supplied to a two-string tuple. The branding files introduced no reported TypeScript errors. That unrelated data contract was not changed.
- Browser verification passed on public Home, Architecture, and Demo Moments routes. External persisted through navigation and refresh; switching retained moment 03 and 25% journey progress without remounting. The expanded map inherited the selected appearance.
- Customer/Presenter selection remained independent. No authentication or private-data flows were changed or exercised.
- Desktop 1440×1000, mobile 390×844, and tablet 768×1024 had accessible branding controls and no horizontal overflow. The new mobile brand buttons were subsequently increased from 36px to 44px high; older unrelated header controls retain their original sizing.
- Browser error and unhandled-rejection collectors recorded no new runtime errors. No narration, paid API calls, server-data writes, deployment, or publishing was performed.
- Comparison screenshots are retained under ignored `generated-artifacts/branding/`.

### Known review limits

The browser pass sampled representative public pages; it was not a visual audit of every page, private presenter screen, or supported browser. Existing raster artwork, meaningful status colors, vendor marks, and some specialized inline illustration colors are intentionally retained. External is Zendesk-aligned, not a certified pixel-perfect reproduction of Zendesk.com.

## Changed application files

- `src/App.tsx`
- `src/main.tsx`
- `src/components/depot-shell.tsx`
- `src/components/brand-mode-toggle.tsx`
- `src/lib/brand-theme.tsx`
- `src/lib/brand-embed.ts`
- `src/styles/brand-theme.css`
- `scripts/brand-theme.test.mjs`
- `scripts/run-brand-theme-tests.mjs`
- `docs/dual-branding.md`

Run focused checks with `node artifacts/zcc-depot/scripts/run-brand-theme-tests.mjs`.

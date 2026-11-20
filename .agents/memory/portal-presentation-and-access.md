---
name: Portal presentation and access
description: User requirements for hero density and internal sales-guide access.
---

Keep interior-page heroes compact. Reserve the landing-page Overview's first browser viewport, with section arrows visible and One Solution below the first screen, but size the dark hero panel to its content rather than stretching its fill.

**Why:** The user requested only the main hero in the initial view, then clarified that its black fill above and below the middle content should be reduced proportionately.

**How to apply:** Center the content-sized landing hero horizontally and vertically within the first viewport's available space; the user explicitly requested this alignment while retaining compact dark fill. Keep the landing title and description close together and the illustration proportionate. Its decorative animation should run continuously by default, not only on hover, with a pause control and reduced-motion support. Keep the always-visible section arrows on the left by default on desktop, including before the first content section. On phones, keep arrows in the header across all routes, including signed-in pages, so they never obscure reading content. Preserve the wider collapsed-menu header treatment for Architecture and Demos.

Keep the gap between each main hero and its first content section compact too; do not recreate a large blank area through first-section padding.

**Why:** The user found the large headers excessive, requested another roughly 50% reduction after the first compacting pass, and identified the blank gap below the landing-page hero as wasted space.

**How to apply:** Preserve compact headers when adding interior pages. The landing stage reserves the viewport below the toolbar and mobile arrow strip, but the dark card uses compact content-sized padding; keep subsequent sections accessible by scrolling and the down arrow.

On iPhone, use smaller, denser heroes, illustrations, cards and spacing so useful content appears sooner. Landscape should use the wider screen rather than retaining the portrait stack.

**Why:** The user repeated the density request specifically for iPhone, citing the oversized Platform Architect Depot hero and asking to rotate horizontally for a wider view.

**How to apply:** Use responsive layout rules rather than scaling the whole page. Preserve readable text, normal pinch zoom, usable touch controls and reserved space for the mobile section arrows.

Show the landing illustration before long optional background copy on phones; keep that copy available on demand rather than expanded above the image.

**Why:** The user again asked to move the main image higher because the introductory paragraph delayed it.

**How to apply:** Preserve the full paragraph in an accessible disclosure, without replacing the existing hero image or animation.

Organize navigation by the visitor's task rather than keeping separate introductory rooms and a generic library. Distinguish demo preparation tools from playable demo experiences.

**Why:** The user approved consolidating Intro and Library into a single Explore the Depot structure to reduce ambiguous categories and duplicate entries.

**How to apply:** Give new pages a clear category in the shared navigation, keep desktop and mobile in sync, and preserve existing URLs when changing labels or placement.

Do not display numerical prefixes before section names, including navigation labels.

**Why:** The user explicitly requested unnumbered section names after earlier numbering passes.

**How to apply:** Keep new section headings and menu names unnumbered. This does not mean removing meaningful prices, statistics, or playback step counts.

The user supplied a Zendesk reference with an inset, rounded dark-green banner
on a white surround, approximately 150px tall on desktop, and requested this
treatment across the interior pages with animation in the background fill. Overview keeps the same branding.

**Why:** This refines their repeated requirement to reduce header height.

**How to apply:** Keep navigation spacing outside the banner; preserve a compact
title/subtitle area. Use the shared rounded-banner treatment on new pages, and
respect reduced-motion settings.

Use the Hope Air Agentic AI hero's orbit-and-glow animation style across the Depot's main hero sections, adapted to Zendesk colors.

**Why:** The user explicitly requested this reference animation on all hero sections.

**How to apply:** Keep motion decorative and behind legible content, preserve compact sizing, and provide pause and reduced-motion behavior.

Every content section needs a direct URL.

**Why:** The user explicitly asked for direct section links.

**How to apply:** Preserve stable fragment IDs and visible permalink controls when adding or moving sections. Keep saved-agenda identifiers in shared URLs, and redirect old section links when content moves.

Keep the twelve Routing diagrams visually aligned with the Architecture diagram while preserving each distinct routing flow.

**Why:** The user explicitly requested a consistent modern presentation after finding the Routing diagrams less polished than Architecture.

**How to apply:** Use the Architecture reference view as the visual benchmark for future Routing changes; do not simplify the scenarios into identical diagrams to achieve consistency.

The Sell Sheet, its source PDF, the full Pricing guide and internal enablement require sign-in and explicit Presenter mode.

**Why:** The PDF is marked Internal Only. The Pricing guide combines public prices with internal packaging guidance and an internal source link. The user explicitly selected signed-in access for both guides.

**How to apply:** Protect content and document bytes on the server, not merely by hiding the page. Public search may link to the sign-in gate but must not include the confidential guide text. Customer mode is the presentation-safe default: speaker notes, competitive positioning, historical roadmaps and internal briefings must not be embedded in frontend bundles or returned to Customer-mode requests. A mode toggle is not authentication; preserve the existing shared signed-in audience rather than claiming an unimplemented employee/domain restriction.

**Why for Presenter mode:** The Depot modernization brief explicitly required Customer/Presenter separation with server-side authorization, not just visual hiding.

Saved demo research reports are shared with all signed-in portal users.

**Why:** The user selected shared signed-in access for the saved-report library.

**How to apply:** Keep report storage, loading and conversion into agendas behind server-side sign-in checks; do not make saved reports public or owner-only.

ZCC-AWS peer-review edits belong to a shared internal draft, not the customer-facing page.
Comments remain internal and are available to signed-in presenters.

**Why:** The user selected “Shared review draft” so peers can edit and comment without changing customer content.

**How to apply:** Keep public content separate from review storage. Any future action
to apply approved copy must be explicit; saving a review draft must never apply it publicly.

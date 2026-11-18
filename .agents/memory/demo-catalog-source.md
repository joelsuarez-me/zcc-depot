---
name: Demo Society catalog source and safety
description: Scope and access expectations for the automatically refreshed feature matrix workbook clone.
---

The Feature Matrix & Asset Catalog mirrors the Demo Society workbook, not a verified Zendesk Contact Center product-entitlement matrix. Keep its source-reported demo readiness distinct from general product availability.

**Why:** The user requested a section per workbook tab and automatic application of source changes. The supplied workbook covers multiple demo environments and includes deprecated material.

**How to apply:** Preserve source labels, historical/deprecated status and demo-environment qualifiers during updates; do not reinterpret a demo configuration as a public feature commitment.

Never expose the original workbook or its account credentials through this site. Keep the transformed catalog behind signed-in Presenter authorization, strip credentials before storage or delivery, and treat unrecognized tab structures as requiring review rather than automatically publishing them.

**Why:** The source includes an External Logins tab with actual credentials. Automatically importing arbitrary future tabs would bypass the original security review.

**How to apply:** Maintain server-side allowlists and credential-removal checks, including tests for inserted columns. Do not add a raw workbook download, public frontend seed, or unrestricted upload/export as a shortcut.

Import history deliberately retains change locations rather than previous cell values or link destinations.

**Why:** Retaining formerly approved values indefinitely could preserve credentials later discovered or removed from the source. A locations-only audit avoids creating a second sensitive-content archive.

**How to apply:** Keep historical comparisons useful through tab identity, row/column/link positions and change categories. Any future request for historical values needs an explicit security decision rather than reusing old snapshots.

Excel rich text may be nested inside a hyperlink's display text rather than represented as a plain string.

**Why:** ExcelJS's display-text accessor returned objects for dozens of cells in this workbook, producing unreadable placeholders after normal string conversion.

**How to apply:** Flatten text runs recursively, including linked rich text, and test actual heading values rather than merely checking the parsed value is a string.

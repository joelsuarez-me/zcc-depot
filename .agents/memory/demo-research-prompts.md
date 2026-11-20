---
name: Demo research prompts
description: Approved live company research using Gemini, without restoring OpenAI.
---

Keep OpenAI out of Demo Researcher. The user originally requested a local prompt
builder, then explicitly requested live on-page company research and PDF export
and approved “Use Gemini through Replit (recommended).”

**Why:** The user approved Gemini through Replit AI Integrations after being told
that no personal API key is required and usage is billed to Replit credits.
The later request supersedes the earlier local-only scope, not the removal of OpenAI.

**How to apply:** Use live search grounding for company reports. Distinguish drafts,
verified evidence, hypotheses, and unknowns; never present model memory as current
research. Generate only on explicit submission, not each field edit. A completed
report can be downloaded as a PDF. The user later requested saved-report history
and conversion to Demo Agenda. Do not reintroduce OpenAI or a personal API-key requirement.

Converting research from Demo Agenda must open an unsaved draft in Edit mode, with an explicit save after review.

**Why:** The user specifically required the ability to edit the converted agenda before saving.

**How to apply:** Preparing or canceling the conversion must not persist a new agenda or change the saved research. Protect any current unsaved agenda before replacing it.

Load the PDF exporter with the research route rather than deferring its module until the download click. Do not automatically reload a tab containing an unsaved report to recover from an asset error.

**Why:** A published version replaced the hashed export asset while an older research tab was still open; clicking Download then fetched missing JavaScript and failed. Reloading can discard unsaved research.

**How to apply:** Keep export dependencies available once the report page has loaded. If recovery requires a refresh, first let users save the report.

Research reports are customer-conversation agendas, not general company dossiers:
match Demo Agenda in both the on-screen report and its PDF.

**Why:** The user explicitly confirmed matching both the agenda's layout and its
sections, rather than applying the visual treatment to the previous research outline.

**How to apply:** Organize grounded research around the upcoming demo conversation,
retain an explicit cited evidence trail, and keep speculative fit separate from
verified facts. Do not copy customer facts from a sample agenda into new reports.

Saved Demo Agenda PDFs must use the executive report format and the naming convention `Demo-Agenda-<Customer Name>-<Current Date>.pdf`.

**Why:** The user requested Print PDF after Save Agenda and explicitly specified this file naming convention.

**How to apply:** Use the export's current calendar date, not the agenda's last-saved date, and require updated drafts to be saved before printing.

Keep the Demo Agenda Print PDF controls easy to discover on phones as well as desktop.

**Why:** The user repeated the Print PDF request after being unable to find the controls in the published phone view.

**How to apply:** Communicate save-first requirements visibly rather than hiding export controls, and explicitly distinguish Preview changes from what is currently published.

Keep Demo Blueprint independent from Navigate 2.0.

**Why:** The user requested removing any links between Demo Blueprint and Navigate 2.0.

**How to apply:** Do not reintroduce Navigate-specific defaults, import actions, or cross-links into Demo Blueprint. Preserve user-saved edits.

Demo Research recommendations should prioritize three customer-relevant use cases that align with Demo Moments and are easy to demonstrate through Zendesk Contact Center UI and Amazon Connect contact flows / agentic CX designer.

**Why:** The user wants scenarios that resonate with the researched customer and can be implemented simply, rather than generic feature suggestions or integration-heavy designs.

**How to apply:** Explain the customer evidence, relevant journey moments, practical setup, prerequisites, and a safe prepared-data fallback. Keep unverified fit and simulated transactions explicitly labeled.

Demo Research PDFs should follow the Zendesk reference supplied on 2026-11-20:
white backgrounds, lime headers, soft-gray cards, topic illustrations and an
abbreviated overview of all three recommended use cases on the first page.
Keep generated sections concise enough to guide a live demo conversation.

**Why:** The user rejected the long, text-heavy research PDF and explicitly
requested the supplied Zendesk template, individual section heroes and shorter text.

**How to apply:** Preserve evidence links, unknowns, configuration caveats and
practical setup/fallback guidance while removing repetition. Do not copy marketing
metrics from the visual template into customer research as established outcomes.

Research-to-journey preparation must preserve the original proposal separately from editable prepared values. Do not infer real queue, agent, or integration configuration from research prose.

**Why:** Customer research describes proposed demonstrations, not verified deployment configuration; converting that prose into apparent live settings would overstate what has been prepared.

**How to apply:** Retain customer fit, citations, setup guidance, fallback and success criteria verbatim alongside the editable journey. Label generated values as prepared placeholders, require preview and explicit application, and confirm before replacing local edits. Never auto-configure AWS or Zendesk.

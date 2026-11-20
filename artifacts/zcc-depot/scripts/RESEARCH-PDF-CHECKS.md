# Research PDF regression checks

All reports are fictional static fixtures. These commands do not request live
research, fetch evidence URLs, or use paid services.

```sh
pnpm --filter @workspace/zcc-depot test:research-export

# Only the long-use-case regression checks:
pnpm --filter @workspace/zcc-depot test:research-export \
  '--test-name-pattern=six-section|wrapping preserves'

# Generate PDFs for visual inspection:
node artifacts/zcc-depot/scripts/generate-research-pdf-samples.mjs
```

The extraction checks require Poppler's `pdftotext` on `PATH`. Missing extraction
tools fail the tests explicitly rather than silently skipping completeness checks.
No additional JavaScript dependencies are needed.

`fixtures/use-case-research.mjs` supplies six content sections, three long use
cases, ordered and nested setup bullets, citations, fallbacks, and unbroken URLs.
The larger variant forces individual paragraphs and source cards across pages.

Checks compare **every original visible block** with extracted PDF text, verify
full selectable URLs in the source appendix separately from link metadata, and
check page numbers, continuation labels, use-case ordering, glyph bounds, readable
body text size, and exact measured wrapping at body and source-card widths.
Only whitespace and known page furniture are ignored during text comparison.
The extracted glyph check allows a 4-point difference from nominal margins for
standard-font metric differences; the measured-line check uses exact jsPDF widths.

Sample PDFs are written to `generated-artifacts/pdf-review/`, excluded from Git
and deployment. Inspect use-case transitions and continued source cards there;
the tests do not require a browser, sign-in, or a research provider.

# Changelog

## HTML v0.4.5 — 2026-12-21
- Unlinked chapter/file rows retain their labels and have empty correspondence, evidence and status cells in both lists and CSV/XLSX. True empty Excel cells. Chapter tests 12/12 passed. VBScript unchanged.

## HTML v0.4.4 — 2026-12-21
- New design chapter → source and source → design lists. Preserve cached DOCX TOC headings/order/page labels, fall back to body headings, distinguish ambiguous/unresolved links and name-only estimates.
- Evidence-linked source/design previews; three XLSX worksheets, current-tab CSV and saved-HTML persistence.
- 11/11 chapter UI tests, 9/9 global keyword regression and 400/400 expected chapter-file associations in each standard DOC/DOCX/mixed dataset. Native browser and actual legacy DOC automatic TOC remain unverified. VBScript unchanged.

## HTML v0.4.3 — 2026-12-21
- Use only the common user-entered terms, with no automatic or reserved keywords added.
- One whole-file range per selected source file; shared global re-search, clear and discard.
- 9/9 simulated DOM tests passed, including DOC/DOCX, saved HTML, CSV/XLSX and cancellation. Native browser test blocked by missing Chromium executable. VBScript unchanged.

## Project v0.8 — In development (preview)
- Project-level development preview: HTML v0.4.5 and VBScript v0.4. Component versions remain independent.
- Windows/Office COM acceptance and native-browser verification of the latest HTML changes remain pending.

## HTML v0.4.2 — 2026-12-21
- Keep the bilingual result-filter label visible while typing.
- Highlight the currently selected traceability row in blue; clear selection when the previews are selected independently.
- Expand bilingual HTML user manuals with practical examples and export/reset instructions.

## HTML v0.4.1 — 2026-12-20
- Fix long file paths and identifiers overlapping adjacent result columns. Constrain link and keyword chip widths and wrap within cells.

## HTML v0.4 — 2026-12-20

- Read-only local folder picker replaces directory-upload input. VBScript and fixtures unchanged.
- Simulated picker and regression tests passed. Native Windows picker verification pending.

## Initial integrated development baseline — 2026-12-20

- HTML edition v0.3: standalone offline tool, editable generated keywords and per-range re-search.
- VBScript edition v0.4: Windows launcher, DOC indexing and Excel/Word-link output.
- Extended test suite v1.0.
- Bilingual project home page, common README, license and notices.
- Existing component releases and test evidence retained; no claim of native-browser or Windows COM acceptance.

Component histories: [HTML](HTML/CHANGELOG.md), [VBScript](VBS/CHANGELOG.md).

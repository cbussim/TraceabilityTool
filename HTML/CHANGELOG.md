# Changelog

## HTML v0.4.6 — 2026-12-21
- Add the containing (deepest) original heading number to keyword results and the design index. Read literal heading numbers, supported DOCX list numbering, and numbers from unambiguously matched cached TOC entries. Leave unavailable numbers blank; binary DOC automatic numbering definitions are not decoded.
- Chapter mapping only (low memory) processes one design plus one source at a time. Retain only correspondence results and bounded evidence excerpts (800 characters plus ellipsis), not full source text, global document index, keyword match rows or full-text previews. Cross-file identifier ownership and cross-file name-only suppression are not applied in this mode; candidate counts can differ. CSV exports the selected mapping, XLSX has only the two correspondence sheets, and saved HTML retains mappings. Repeated file reads may take longer. Peak heap on the target browser and extremely large single files/results remain unverified.
- 21/21 simulated DOM cases and 9/9 manual keyword regressions passed. In each standard DOC, DOCX and mixed variant (20 sources, 20 documents, 400 pages), all 400 expected associations and 20 reverse files were present. Batch mode returned 402 candidates versus 400 in full mode (no cross-file suppression). VBScript unchanged.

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

## HTML v0.4.2 — 2026-12-21
- Keep the bilingual result-filter label visible while typing.
- Highlight the currently selected traceability row in blue; clear selection when the previews are selected independently.
- Expand bilingual HTML user manuals with practical examples and export/reset instructions.

## HTML v0.4.1 — 2026-12-20
- Fix long file paths and identifiers overlapping adjacent result columns. Constrain link and keyword chip widths and wrap within cells.

## v0.4 — 2026-12-20
- Read-only local directory picker replaces the directory-upload input.
- Preserve previous inputs on cancellation, errors or empty folders; no silent upload fallback.
- Simulated directory-selection and existing 400-page/keyword regression passed; Windows native picker pending.

## v0.3 — 2026-12-20
- Edit/add/delete per-range generated keywords; one keyword/phrase per line.
- Re-search the selected range only using the existing index, update previews/results/exports.
- Retain generated terms, discard drafts or restore original terms, and persist applied edits in saved HTML.
- Six of six extended UI-handler cases and full 400-page regression passed in simulated DOM; native browser test blocked by missing Chromium binary.
- Updated bilingual manuals and specifications; saved edited example.

## v0.2 — 2026-12-20
- All source search terms and matched original document spellings visible.
- Yellow marker highlighting; synchronized source/design preview.
- Explicit result column widths with matched terms near the front.
- Localized file and folder selection buttons.
- CSV/XLSX includes keywords and original spelling.
- Bilingual manuals and design specification; reproducible standalone build.
- Matching engine unchanged; 11,311 reference rows equal.

## v0.1
- Initial offline HTML implementation for DOC/DOCX and C/C++/C#.

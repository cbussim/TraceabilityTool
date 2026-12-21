# Changelog

## HTML v0.4.8 — 2026-12-21
- CSV matching reads one source file at a time and searches each registered row term sequentially, including the filename/path if not found in its contents. Removed the compiled multi-pattern matcher and global term lookup. No source text cache or search index is retained in this mode. Duplicate terms across rows are checked independently; no automatic generic or dictionary terms are added.
- Commit the file only after all registered terms are checked. Cancellation discards the unfinished file's pending results; save checkpoint HTML even before the first file completes and resume by selecting the same source files. Completed files are not reread.
- Rename the CSV column and UI from technical terms to search terms (検索語); export SearchTerms.csv and continue accepting old Japanese/English column headers.
- 32/32 simulated DOM cases and 9/9 manual keyword regressions. Standard DOC, DOCX and mixed direct-batch fixtures each retain all 400 expected correspondences. Real Windows/browser peak memory and elapsed time remain unmeasured. VBScript unchanged.

## HTML v0.4.7 — 2026-12-21
- Recommended flow: Create technical-term CSV → Save technical-term CSV → review/edit each row in Excel or a CSV editor → select the reviewed CSV and source folder → Match source files using CSV. The eight columns are design document, record type, heading no., heading, figure/table no., figure/table title, TOC page, and technical terms. Each document’s TOC (or body headings if unavailable) is followed by its figures/tables in body order. Separate terms with a newline or |. Save UTF-8 CSV and keep number columns as text.
- Heuristic technical-term candidates are extracted from headings and figure/table titles (distinctive phrases, acronyms, identifiers and katakana), not dictionary expansion. Review is required; no figure image recognition is performed.
- CSV matching does not reopen design files. It searches only terms registered for each CSV row against the source file path and its contents, including comments. One source file at a time is scanned using a compiled multi-pattern matcher; only correspondence results are retained. Preserve the TOC and figure/table rows, list multiple candidate source files, matched terms and verbatim file/header-comment excerpts. Missing candidates and missing descriptions are blank. Correspondence is not proof of implementation.
- When CSV matching is interrupted, save HTML, reopen it, select the same source folder and start CSV matching again to resume at unprocessed files. The CSV and paths, sizes and modification timestamps must match. There is no automatic recovery from an unsaved browser crash.
- Direct chapter mapping now streams one chapter at a time: Blob range reads and incremental decompression for DOCX; decoded text chunks for DOC while retaining one packed CFB document in memory. A metadata-only pass preserves TOC order. Source descriptors can be reused within an estimated 16 MiB cache budget (not a measured heap limit). Analysis settings select file names, functions/identifiers, specific comments, figure/table names and literals. No generic-word or dictionary-based name guess. Detailed manual search still creates a full index and uses only user-entered terms.
- Target Windows/browser timing and peak heap with production files are unmeasured. Very large individual chapters, documents without headings, old DOC numbering/binary size, and huge output remain limitations.
- 31/31 simulated DOM cases and 9/9 keyword regressions. Each standard 400-page DOC, DOCX and mixed direct-batch fixture: 400/400 expected links, no extra candidates, peak 28 current-chapter rows, 20 source reads. Separate CSV matching, figure/table rows, comment overviews, interruption and saved-HTML resume are tested. VBScript unchanged.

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

## Project v0.8 — In development (preview)
- Project-level development preview: HTML v0.4.7 and VBScript v0.4. Component versions remain independent.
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

# Traceability Tool HTML v0.4.9 (prototype)

## v0.4.9
- Retain the read-only directory picker and add an explicitly confirmed compatible directory input for browsers without that API. The browser may label the dialog Upload; files remain local and no external transmission occurs. Native Windows dialogs have not been verified.

## v0.4.8
- Recommended flow: Create search-term CSV → Save search-term CSV → review/edit each row in Excel or a CSV editor → select the reviewed CSV and source folder → Match source files using CSV. The eight columns are design document, record type, heading no., heading, figure/table no., figure/table title, TOC page, and search terms. Each document’s TOC (or body headings if unavailable) is followed by its figures/tables in body order. Separate terms with a newline or |. Save UTF-8 CSV and keep number columns as text.
- Heuristic search-term candidates are extracted from headings and figure/table titles (distinctive phrases, acronyms, identifiers and katakana), not dictionary expansion. Review is required; no figure image recognition is performed.
- CSV matching does not reopen design files. It searches only terms registered for each CSV row against the source file path and its contents, including comments. Read one source file at a time and search each registered row term sequentially. No search index, multi-pattern matcher or source cache is created; retain only correspondence results. Commit the file only after all its terms finish. Legacy CSV headers (Technical terms) remain accepted. Preserve the TOC and figure/table rows, list multiple candidate source files, matched terms and verbatim file/header-comment excerpts. Missing candidates and missing descriptions are blank. Correspondence is not proof of implementation.
- When CSV matching is interrupted, save HTML, reopen it, select the same source folder and start CSV matching again to resume at unprocessed files. The CSV and paths, sizes and modification timestamps must match. There is no automatic recovery from an unsaved browser crash.
- Direct chapter mapping now streams one chapter at a time: Blob range reads and incremental decompression for DOCX; decoded text chunks for DOC while retaining one packed CFB document in memory. A metadata-only pass preserves TOC order. Source descriptors can be reused within an estimated 16 MiB cache budget (not a measured heap limit). Analysis settings select file names, functions/identifiers, specific comments, figure/table names and literals. No generic-word or dictionary-based name guess. Detailed manual search still creates a full index and uses only user-entered terms.
- Target Windows/browser timing and peak heap with production files are unmeasured. Very large individual chapters, documents without headings, old DOC numbering/binary size, and huge output remain limitations.
- 32/32 simulated DOM cases and 9/9 keyword regressions. Each standard 400-page DOC, DOCX and mixed direct-batch fixture: 400/400 expected links, no extra candidates, peak 28 current-chapter rows, 20 source reads. Separate CSV matching, figure/table rows, comment overviews, interruption and saved-HTML resume are tested.

## v0.4.6
- Add the containing (deepest) original heading number to keyword results and the design index. Read literal heading numbers, supported DOCX list numbering, and numbers from unambiguously matched cached TOC entries. Leave unavailable numbers blank; binary DOC automatic numbering definitions are not decoded.
- Chapter mapping only (low memory) processes one design plus one source at a time. Retain only correspondence results and bounded evidence excerpts (800 characters plus ellipsis), not full source text, global document index, keyword match rows or full-text previews. Cross-file identifier ownership and cross-file name-only suppression are not applied in this mode; candidate counts can differ. CSV exports the selected mapping, XLSX has only the two correspondence sheets, and saved HTML retains mappings. Repeated file reads may take longer. Peak heap on the target browser and extremely large single files/results remain unverified.
- 21/21 simulated DOM cases and 9/9 manual keyword regressions passed. In each standard DOC, DOCX and mixed variant (20 sources, 20 documents, 400 pages), all 400 expected associations and 20 reverse files were present. Batch mode returned 402 candidates versus 400 in full mode (no cross-file suppression).

## v0.4.5
- Keep chapter/file labels in both correspondence lists and leave candidate, evidence and status empty when there is no link (UI, CSV and genuinely blank XLSX cells). 12/12 chapter tests passed.

## v0.4.4 (bidirectional chapter mapping)
- Generate two separate mapping lists as well as the existing manual-keyword results; the lists also work with no user keywords. No automatic words are inserted into the keyword search.
- Design → source files: preserve the readable Word TOC order, chapter numbers, headings and cached TOC page labels. If the TOC is unavailable, reconstruct from body headings with an explicit origin label; include whole-document or unreadable rows when necessary.
- Source files → design: one row for every selected source file, with the corresponding design chapters and evidence. Rows without a candidate keep their chapter/file labels; mapping, evidence and status cells are blank.
- Compare each chapter's own body text (subchapters are separate) with explicit file names/paths, unique function names/identifiers, distinctive string literals/comments, user terms present on both sides, and a combination of source-name/design vocabulary. Shared ambiguous file names or symbol labels are not assigned on their own. Name-only estimates are marked; when direct textual evidence exists, competing name-only file estimates are not assigned. Candidates are not proof of a correct implementation.
- Evidence links open paired previews. XLSX contains the original traceability sheet and the two mapping sheets, with widths, wrapping, frozen headers and filters. CSV exports the active mapping list; saved HTML preserves both lists.
- 11/11 simulated DOM chapter tests and 9/9 manual keyword regressions passed. Standard 20-source/20-document (400-page) fixture: all 400/400 expected chapter-file associations and all 20 reverse files passed in DOC, DOCX and mixed formats. Structured DOCX TOC and ambiguous/unresolved cases were checked separately. Native browser, target Windows and actual automatic TOC fields in legacy DOC remain unverified. Run `node tests/chapter-smoke.cjs` and `node tests/chapter-full.cjs`.

## v0.4.3 (retained keyword behavior)
- Matching uses only user-specified keywords, with no automatic terms, language keywords or dictionary expansion. Enter one term or phrase per line in the single common input.
- Every selected source file is one whole-file range; all selected files use the same terms. No per-function replacement is necessary.
- Specify terms before Generate, or apply and re-search all files against the existing document index. Blank terms do not search. Discard drafts or clear all terms.
- The dictionary supports source summaries and the separate chapter mapping, never automatic keyword insertion. A matching design passage is a candidate, not proof that the keyword occurs in the source or that the design is implemented.
- HTML save/reload, CSV and XLSX preserve the applied terms. Simulated DOM tests: 9/9 passed with DOC and DOCX. Native Chromium executable unavailable; native-browser testing pending. Run `node tests/keyword-smoke.cjs`.
- The earlier versions, examples and automatic-keyword counts below are historical evidence, not current results.

## v0.4.2
Long paths, identifiers and keyword chips wrap within their result columns instead of overlapping adjacent cells. No matching/exports changes.

## v0.4
Folder selection now uses the read-only File System Access API (showDirectoryPicker), replacing the directory-upload input. Subfolders are traversed and only supported file types are read. Use a supported Edge/Chrome browser; a local read-permission prompt may still appear. On unsupported browsers, select individual files instead; there is no automatic upload-input fallback. Cancelled, denied or empty folder selection preserves previous inputs. Simulated picker tests and the 400-page regression passed (11,309 hits, 2 unmatched); the native Windows picker is not yet verified. Replace TraceabilityHTML.html in place; saved example reports retain v0.3 as historical evidence.

## v0.3
Edit the actual generated keywords for a selected source range in the left preview, one word or multi-word phrase per line. Apply & search again uses the existing document index and replaces only that range's results, refreshing totals, highlighting and exports. Other ranges, source files, documents and dictionary remain unchanged. Empty keywords yield an unmatched row; normalization/deduplication is applied. New manual terms use the concept score. Discard drafts or restore the generated terms and search again. Drafts survive range and language changes, but saving is disabled until all drafts are applied or discarded. Saved HTML retains both active and generated terms. Reviews are cleared only for affected candidates that disappear or change matched terms, score or status.
Six of six extended-case keyword operations passed through the actual app handlers in a simulated DOM; 11,311 baseline rows, isolated re-search and exact restoration passed. Example_KeywordEdit.html contains the saved example for comment-free checksum.c/f, adding 排他的論理和 (exclusive OR), 0 to 1 match.
The native browser test could not start because the installed Chromium launcher has no executable. To reproduce: node tests/keyword-smoke.cjs <extended-test-data-folder>. With Playwright and local Chromium installed: node tests/browser-keywords.cjs <extended-test-data-folder>. Evidence: tests/keyword-test-results.json.

## v0.2
The totals remain at the top. The result table prioritizes matched terms and passages and has explicit column widths. Selecting a traceability link updates both previews. The left pane displays all extracted keywords for the chosen source range; the right pane shows each matched keyword and its original spelling. Yellow marks indicate matched terms (first occurrence per term in the selected passage; overlaps are merged). Literal source occurrences are also marked when present. CSV and XLSX include search keywords and original spelling. The matching engine and test fixtures are unchanged.
File and folder selection buttons now follow the Japanese/English switch; the OS dialog uses OS settings. All 13,372 matched keyword instances have original text positions. Simulated DOM covers pair selection, multi-term marks, localized controls, mixed generation and CSV/XLSX. Native v0.2 browser operation remains unverified.

See docs/UserManual_ja.html, docs/UserManual_en.html, docs/DesignSpec_ja.html and docs/DesignSpec_en.html. Run `node build.cjs` to rebuild the standalone app (byte-identical rebuild verified).

Standalone local HTML/JavaScript traceability candidate generator.
Open TraceabilityHTML.html in a modern browser supporting DecompressionStream
(deflate-raw); no Office, WSH, server or external JS dependencies are needed.
Choose source files/folder (.c/.h/.cpp/.hpp/.cs) and design files/folder
(.doc/.docx), then Generate. Review progress, logs, filter candidates and use
the source/design links to navigate extracted input previews. Japanese/English
UI changes the labels, not original document text. Save HTML stores a self-contained
interactive report; CSV and XLSX export the result table without HTML navigation.
The HTML report contains complete source text and extracted design passages;
treat it as confidential where applicable.

TraceabilityReport_Mixed.html contains the actual 20-source, 10 DOC + 10 DOCX
generation result. The testdata directories contain all three fixture choices.
Node.js v24 tests of the same JS engine: each mode produced 9,920 index entries,
11,309 hits and 2 unmatched rows. All 11,311 rows match the comparable v0.4
reference fields, all 11,309 HTML term ranges were verified. 666 uncaptioned-table
hits retain heading context. Simulated DOM tests exercised the input-to-output
flow, progress, localization, filters and navigation. Native browser rendering,
file dialogs and downloading are not yet verified. The logged engine run time is
not a Windows/browser benchmark. Test evidence: tests/test-results.json.
Run node tests/verify.cjs and node tests/ui-smoke.cjs.

Limitations: DOC reads main-story piece table and infers headings/tables from
manual numbering and cell separators; older/encrypted/complex DOCs and Japanese
compressed pieces need more testing. DOCX reads body XML and heading styles;
automatic numbering, page layout, merged/nested tables, footnotes and other
stories require further work. Word layout, image content and Word bookmark
generation are not implemented; navigation is within the HTML report. Existing
v0.4 term-matching limitations remain. PDF is out of scope. Apache-2.0.
See README_ja.md for details.

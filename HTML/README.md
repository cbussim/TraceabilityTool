## Filter Excel candidates in column K only, v1.0

Open [XLSX-Filter.html](XLSX-Filter.html) locally in desktop Edge or Chrome. Select a folder of .xlsx files, optionally including subfolders. Excel temporary files and previous filtered copies are skipped. The default removes .h and .H entries, retaining .hpp. Enter optional names or exact paths one per line. Select an output directory once to save changed workbooks with the suffix _除外後. Duplicate names receive a number.

The filter recognizes the column K header “対応候補ファイル” or “Candidate source files”. The optional override processes column K from row 2 on all sheets. The filter retains Excel rows, other columns including J and L, formulas, and the original files.

## Batch CSV to XLSX conversion (CSV to XLSX v1.2)
Open CSVtoXLSX.html locally in Edge or Chrome on Windows. Select or drop saved *_Traceability.csv files and select the output directory once. No new match run is needed. Check the workbook count, failures, byte sizes and chapter ranges at the end.
Each saved workbook is limited to 2,000,000 bytes. The converter plans chapter groups using approximately 2 MB of source CSV per part, then checks the actual compressed XLSX size. Each part repeats the header, uses a suffix such as _001.xlsx and preserves all columns as text. Existing files are kept and new names get a numeric suffix if needed.
The converter uses the explicit chapter number for figures and tables, including those listed after the entire table of contents. Order within each workbook is preserved. Grouping separated sections may change the order across workbooks.
If a chapter alone exceeds 2,000,000 bytes, only that chapter is split at section boundaries, then subsection boundaries, then individual records and, for exceptionally long records, continuation rows. For a previous partial export, convert the affected source CSV into a fresh folder and keep old partial books separate.
Comma-delimited UTF-8 and Shift_JIS input is supported. Cells longer than 32,767 characters use continuation rows in the same workbook. Input files and completed workbooks remain intact. The main tool's Excel command is unchanged.

# Traceability Tool HTML v0.4.23 · Direct document CSV output

Binary Word (.doc) extraction now reads paragraph styles, inherited and direct outline levels, and automatic list numbers. Headings with no resolved number keep their title in column E and a blank column D. The log reports heading counts per .doc file. Regenerate the matching CSV from affected documents.

Matching CSV extraction reads DOCX outline levels from numbering definitions. When Word headings are present, the body determines heading order and matched TOC entries supply page numbers. Ordinary paragraphs such as “3.2 受信仕様　参照” remain body text. Regenerate the matching CSV for affected documents.

For labels such as 1）Setup or 2) Receive at the start of a line, column D retains the number and closing parenthesis and column E contains the title. This covers typed text and DOCX automatic numbering. Regenerate the input CSV from Word to recover missing entries. Use CSVtoXLSX-Split.html v1.6. Pack consecutive CSV records in input order up to 2,000,000 bytes per XLSX. Chapter and section numbers do not control file boundaries. The splitter keeps the input CSV in row order, including repeated headings and figures or tables at the end. Existing per-document CSVs can be converted directly.

Below a level-three heading, （1）Setup produces （1） in column D and Setup in E, even when the table of contents ends at level three. Circled digits and lettered lists stay in the body. Unstyled paragraphs use length and sentence-ending heuristics. Regenerate the matching CSV from Word to include previously missing headings.

Keep the direct output option checked. Select sources and load the matching CSV. Start matching and choose a new output folder. The final 13-column CSV files appear directly in that folder, one document at a time. Each record contains all matched sources.

A file is committed after the first record, then at most every 25 records, after the next write when at least three seconds have passed, at some processing boundaries, and at document end. Open a copy to inspect results while work continues. Keep inputs and outputs unchanged through export. The saved count is cumulative. Only the final success message confirms completion. Interrupted runs can leave partial files with final names. Direct mode restarts from the beginning and numbers conflicting names. Uncheck the option before running for the older Matches.csv workflow with HTML resume after manual cancellation.

---

## Previous versions and legacy mode

## v0.4.18

The workflow is unchanged. When a cell would exceed 32,767 characters, Excel export uses continuation rows. The reverse sheet repeats the source filename. CSV columns and records stay unchanged.

If a design fails to load, check the log and recreate the matching CSV after correcting the input. Export errors identify the format. On write failure the tool attempts to remove only the empty result CSV it just allocated. It never deletes files chosen in a save dialog. Do not use empty files left by failed saves.

## v0.4.17

Regenerate the matching CSV from the original designs. Importing an old CSV does not apply the new extraction rules.

Extract punctuation-bearing identifiers, short English phrases and additional Japanese compounds. Scan cells separately within the heading line limit. An immediately preceding table caption can use terms from in-scope cells. Matching is lexical. Check the evidence for ambiguous or missing links.

## v0.4.16

Select designs and sources, keep five body lines, create and save TraceabilityInput.csv, then choose “Load the CSV just saved” and run matching. Choose a writable results subfolder for Matches.csv and the individual design CSVs. Regenerate the input from your documents when upgrading. Do not substitute a bundled CSV for this test.

Body extraction includes code identifiers such as TRACE_00001 and readBuffer and additional Japanese technical terms. Column I remains editable. Review the evidence because common terms can also match.

## v0.4.15
- Choose Match CSV and save results, then grant write access to an output folder. Results are saved directly in the chosen folder. Duplicate or existing filenames are numbered, for example Matches_2.csv or Design.docx_2_Traceability.csv. Check the folder name and filenames in the completion message.
- In Design to Source CSVs and workbooks, column A displays the document path only on the first row of each document. Column B retains it on every row. Unhide B in Excel for sorting or filtering. Top-level headings are bold and subheadings are indented on screen and in the workbook. XLSX chapter numbers are text. When editing CSVs in Excel, import the heading or chapter number as text via Data → From Text/CSV to preserve trailing zeros such as 1.10.
- Each matching record and source pair is written to Matches.csv immediately. Multiple matching terms in a pair are recorded together. Browser writes are committed on close. An abnormal exit can discard uncommitted writes.
- On completion, a CSV named OriginalFilename_Traceability.csv is automatically written for each design, preserving unmatched rows. Wait for the saved status. Save CSV remains available for optional ZIP or individual copies.
- Matched rows counts input records with at least one source. Matches counts record-source pairs. The preview shows 75 records per page and abbreviates cells over 2,048 characters. The CSV retains full text.
- Save Excel is optional. Choose a path to stream the forward and reverse sheets into an XLSX from disk. Keep Matches.csv and the document CSVs unchanged until viewing and export are complete. If the Excel cell limit of 32,767 characters or ZIP32 limit is exceeded, export stops with an error. Use the CSVs.
- Stopping retains completed sources in the journal. Save HTML to resume, reopen the report, select the same sources and choose a new output folder.

## v0.4.13
- Create matching CSV opens the save picker first (TraceabilityInput.csv); writes the header and each completed TOC/figure/table row to a file stream, then closes it. No separate save step or all-document CSV row array. If the browser does not support the picker, no extraction starts. Cancelling processing closes the partial CSV; write failures are reported. Column I is Matching keywords; legacy Search terms / Technical terms CSVs remain readable.

## v0.4.12
- In the Design → source files tab, Save CSV exports one CSV per document, named e.g. `Communication.docx_Traceability.csv`. Select a document for a direct download. All documents are downloaded in `Traceability.zip`, preserving relative folders; a single document is saved directly. Reverse and detailed CSV, HTML and Excel exports are unchanged.
- ZIP export builds one document CSV at a time; the archive Blob remains until download. ZIP32 limits apply; select individual documents if exceeded.

## v0.4.11
- Add technical noun candidates from the configured first body lines after each heading (default 5; 0–100; 0 disables body extraction). Stop at the next chapter/section heading. Count nonempty Word paragraphs, explicit line breaks and table rows (legacy DOC table blocks count as one), independent of page wrap.
- Body extraction recognizes electrical, electronic and software nouns using an embedded lexicon. Unlisted terms require manual review/addition. Existing heading and figure/table title candidates remain.
- Search-term CSV now has nine columns: A displays the document name on the first row of each document group, B retains the name on every row for matching. Hide either column in Excel; A is ignored on import. Old eight-column CSVs remain readable. TOC page is preserved.
- See [CSV workflow tests](tests/vocabulary-test-results.json). Native Windows Edge remains untested.

## v0.4.10
- Search-term CSV: newline is the only separator in the same cell. Literal halfwidth and fullwidth pipes are preserved; legacy pipe-separated CSVs need manual migration.

## v0.4.9
- Retain the read-only directory picker and add an explicitly confirmed compatible directory input for browsers without that API. The browser may label the dialog Upload; files remain local and no external transmission occurs. Native Windows dialogs have not been verified.

## v0.4.8
- Recommended flow: Create matching CSV (select destination; writes directly) → review/edit each row in Excel or a CSV editor → select the reviewed matching CSV and source folder → Match source files using CSV. The nine columns are design document (display only, column A), design document (matching key, column B), record type, heading no., heading, figure/table no., figure/table title, TOC page, and search terms. A shows the name on the first row of a document group; B stores the name on each row. Hide either column in Excel. The importer ignores A and supports older eight-column CSVs. Each document’s TOC (or body headings if unavailable) is followed by its figures/tables in body order. Enter one term per line within the same Search terms cell (Alt+Enter in Excel). Halfwidth | and fullwidth ｜ are search characters, not delimiters. In older CSVs, replace only pipes intended as separators with in-cell line breaks. Save UTF-8 CSV and keep number columns as text.
- Heuristic search-term candidates are extracted from headings and figure/table titles (distinctive phrases, acronyms, identifiers and katakana). Additional electrical, electronics and software technical nouns are recognized using an embedded lexicon in the first body lines after each heading (default 5, adjustable 0–100, 0 disables body extraction). Stop at the next heading. Count nonempty paragraphs, explicit breaks and table rows (legacy DOC table blocks count as one); visual line wrapping is excluded. Add unlisted terms manually. Review is required; no figure image recognition is performed.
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

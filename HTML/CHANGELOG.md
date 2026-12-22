# Changelog

## HTML v0.4.23 — 2026-12-22

Word 97–2003形式（.doc）の本文から、見出しスタイル、継承した階層、段落のアウトラインレベル、リストの自動番号を読み取ります。番号を取得できない見出しはD列を空欄にしてE列に名前を残します。照合用CSVの作成後、実行ログで.docごとの見出し件数を確認できます。以前のCSVにない見出しを反映するには、対象の設計書から照合用CSVを作り直してください。

Binary Word (.doc) extraction now reads paragraph styles, inherited and direct outline levels, and automatic list numbers. Headings with no resolved number keep their title in column E and a blank column D. The log reports heading counts per .doc file. Regenerate the matching CSV from affected documents.

## HTML v0.4.22 — 2026-12-22

照合用CSVでは、DOCXの自動番号に指定された見出し階層も読み取ります。Wordの見出しがある場合は本文の順で出力し、対応する目次からページを補います。通常の段落にある「3.2 受信仕様　参照」などの参照文は見出しにしません。変更を反映するには、該当する設計書から照合用CSVを作り直してください。

Matching CSV extraction reads DOCX outline levels from numbering definitions. When Word headings are present, the body determines heading order and matched TOC entries supply page numbers. Ordinary paragraphs such as “3.2 受信仕様　参照” remain body text. Regenerate the matching CSV for affected documents.

## CSVtoXLSX-Split.html v1.6 — 2026-12-22

Excelファイルの実測サイズが2,000,000バイト以内に収まる範囲で元のCSVの行を順に出力します。章や節の切り替わりでは分割しません。

Pack consecutive CSV records in input order up to 2,000,000 bytes per XLSX. Chapter and section numbers do not control file boundaries.

## CSVtoXLSX-Split.html v1.5 — 2026-12-22

分割ツールは元のCSVの行順を維持します。離れた場所にある同じ番号の見出しをまとめず、図表も移動しません。既存の設計書別CSVをそのまま使えます。

The splitter keeps the input CSV in row order, including repeated headings and figures or tables at the end. Existing per-document CSVs can be converted directly.

## HTML v0.4.21 — 2026-12-22

行頭の「1）初期設定」「2) 受信」などは、D列に右括弧付きの番号、E列に見出しを出力します。手入力とDOCXの自動番号に対応し、全角・半角の表記を保ちます。既存のCSVで欠けた番号を反映するにはWordから照合用CSVを作り直してください。分割変換には CSVtoXLSX-Split.html v1.4 を使用してください。

For labels such as 1）Setup or 2) Receive at the start of a line, column D retains the number and closing parenthesis and column E contains the title. This covers typed text and DOCX automatic numbering. Regenerate the input CSV from Word to recover missing entries. Use CSVtoXLSX-Split.html v1.4 to keep the items in their section.

## HTML v0.4.20 — 2026-12-22

第3階層の下にある「（1）初期設定」は第4階層として、D列に「（1）」、E列に「初期設定」を出力します。目次が第3階層まででも本文から補います。①、②、a.、b. などの箇条書きは本文として扱います。見出しスタイルのない段落は長さや文末から判定します。既存のCSVにない見出しを反映するには、設計書から照合用CSVを作り直してください。

Below a level-three heading, （1）Setup produces （1） in column D and Setup in E, even when the table of contents ends at level three. Circled digits and lettered lists stay in the body. Unstyled paragraphs use length and sentence-ending heuristics. Regenerate the matching CSV from Word to include previously missing headings.

## CSV to XLSX v1.2 — 2026-12-22

- Use each caption’s chapter number, group non-contiguous chapter records and split oversized chapters by section, subsection or row instead of skipping them. The workbook limit remains 2,000,000 bytes. Traceability HTML remains v0.4.19.

## CSV to XLSX v1.1 — 2026-12-22

- Split large CSVs into separate workbooks at chapter boundaries. Check the final 2,000,000-byte limit before committing each workbook and report unsaved ranges. Traceability HTML remains v0.4.19.

## HTML v0.4.19 — 2026-12-22

Traceability Tool HTML v0.4.19 · Direct document CSV output
Keep the direct output option checked. Select sources and load the matching CSV. Start matching and choose a new output folder. The final 13-column CSV files appear directly in that folder, one document at a time. Each record contains all matched sources.
A file is committed after the first record, then at most every 25 records, after the next write when at least three seconds have passed, at some processing boundaries, and at document end. Open a copy to inspect results while work continues. Keep inputs and outputs unchanged through export. The saved count is cumulative. Only the final success message confirms completion. Interrupted runs can leave partial files with final names. Direct mode restarts from the beginning and numbers conflicting names. Uncheck the option before running for the older Matches.csv workflow with HTML resume after manual cancellation.

## HTML v0.4.18 — 2026-12-22

- The workflow is unchanged. When a cell would exceed 32,767 characters, Excel export uses continuation rows. The reverse sheet repeats the source filename. CSV columns and records stay unchanged.
- If a design fails to load, check the log and recreate the matching CSV after correcting the input. Export errors identify the format. On write failure the tool attempts to remove only the empty result CSV it just allocated. It never deletes files chosen in a save dialog. Do not use empty files left by failed saves.

## HTML v0.4.17 — 2026-12-22

- Extract punctuation-bearing identifiers, short English phrases and Japanese compounds. Check token boundaries for code-like strings.
- Isolate cell values during extraction and use in-scope terms for the preceding table caption.
- Include unrelated sources, ambiguous substrings and a no-match chapter in the unedited CSV regression.

## HTML v0.4.16 — 2026-12-22

- Reopen the CSV just saved, with no manual file selection. Invalidate stale generated inputs.
- Extract code identifiers and explicitly named terms in body lines. Reuse bounded per-file search results.
- Verify mappings against the unedited generated CSV for the large and standard DOCX regression fixtures.

## HTML v0.4.15 — 2026-12-22
- Write CSVs directly to the selected folder and number colliding file names. Keep optional ZIP folder paths.
- Show design paths once per document in column A and on every row in B. Hide B by default in the Excel mapping. Use bold chapter headings and indent subsections on screen and in XLSX.
- Exercise four-level outline labels, repeated titles, two 10-page tables of contents, 65 sources and 500 records, plus a separate 60,000-match disk test.

## HTML v0.4.14 — private development
- Persist a CSV record per matching source/design pair and merge disk cursors into one CSV per document. Keep only per-source byte positions and row metadata for later reads.
- Replace obsolete counters in CSV mode. Stream XLSX rows and ZIP entries, and page results from disk. Re-export and resume remain available.
- Disk tests: node --expose-gc HTML/tests/disk-smoke.cjs /path/to/unpacked-fixture (10-page fixture with Source and SearchTerms_reviewed.csv). Picker and DOM simulated. Native Windows/Edge still to be verified.

## HTML v0.4.13 — 2026-12-21 (private development)
- Create matching CSV opens the save picker first and streams each completed document heading/figure/table row to disk; remove separate save action and all-document row retention. Column I renamed Matching keywords; legacy headers accepted. Report save completion only after closing the file; commit partial CSV on user stop and abort on write failure.

## HTML v0.4.12 — 2026-12-21 (private development)
- Export design-to-source results as one CSV per design document, preserving the original extension in the output name. Select one document for direct download; all documents are grouped in a ZIP with safe relative paths. Other export formats and tabs are unchanged.
- Generate each CSV separately and avoid a single contiguous ZIP byte array. Verified document isolation, duplicate filenames, DOC/DOCX, path sanitization, and standard/extended data in simulated DOM. Native Windows browser testing remains pending.

## HTML v0.4.11 — 2026-12-21 (private development)
- Add configurable 0–100 post-heading body lines (default 5), domain-specific technical noun extraction, explicit line-break and list handling, and two document-name CSV columns (A display, B matching). Preserve original TOC pages, figure/table rows, legacy CSV compatibility and newline-only term splitting.
- Tested the standard mixed corpus and Extended-v1.0 using production handlers in a simulated DOM; native Windows browser testing remains pending.

## HTML v0.4.10 — 2026-12-21 (private development)
- Use only in-cell newline separators for search-term CSV. Preserve literal ASCII and fullwidth pipes, including A||B. Update bilingual UI, manuals and design specifications. Existing pipe-delimited CSVs require manual migration.

## HTML v0.4.9 — 2026-12-21
- Add explicit local-only compatible folder selection when the read-only directory picker is unavailable or fails. Preserve relative paths, extension filtering and previous selections on cancellation or empty input. The compatibility dialog may display Upload; confirmation explains local-only reading. Native browser regression is pending.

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

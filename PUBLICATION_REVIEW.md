# Publication preflight / OSS公開前点検

Date: 2026-12-20. Scope of original screening: HTML v0.3, VBScript v0.4, extended synthetic fixtures v1.0. This is a technical screening, not a legal opinion or guarantee.

| Check | Finding |
|---|---|
| Origin | Only the three previously prepared tool/fixture packages were selected; no BusSim development tree, production/customer source or documents were copied. |
| License | All three LICENSE files are identical Apache-2.0 texts. Common NOTICE names Traceability Tool contributors; component notices retained. |
| Personal/confidential information | Targeted text and binary string scans for account names, personal names, workstation paths and common secret-token patterns found no matches in the selected packages. |
| OOXML | ZIP-based valid DOCX/XLSX inspected for core metadata, VBA/ActiveX/embedded/external-link parts and external relationship targets. Only synthetic creator labels were identified; none of the listed active/external parts or relationship targets were found. |
| Legacy DOC | Directory entries examined across 76 valid CFB DOC files; no VBA, macros, ObjectPool, ActiveX or Ole10Native stream names found. Targeted raw-string scan found no private identifiers. |
| Error fixtures | Two intentionally invalid Word inputs are plain ASCII error-test text; their names and guides warn they are not actual Word documents. |
| External products | Windows/Word/Excel binaries not bundled. HTML JavaScript implementations are original and have no bundled third-party dependencies. |
| Integrity | Original component SHA256SUMS verified before integration. Root SHA256SUMS separately records the integrated tree. VBS packaging .gitattributes was adjusted to preserve exact CRLF/encoding bytes in Git, and its manifest entry updated; launchers and tool code are unchanged. |
| Outstanding validation | HTML native browser and VBScript Windows/Office COM acceptance are not completed. Advanced matching/Word extraction limitations are documented. |

公開前に、権利保有・所属組織の承認の要否を最終確認し、実環境試験を行うこと。上記は対象ファイルと既知のパターンに対する技術点検であり、機密情報や権利問題が絶対に存在しないことを保証するものではありません。現段階は非公開開発登録用です。

## Project v0.8 development preview

HTML v0.4.2 adds a persistent result filter label and selected-row highlighting, with bilingual manuals. Standard reference comparison and simulated UI/keyword tests passed. Windows Edge v0.4.1 generation, keyword editing and C# results were observed; the new v0.4.2 UI and Windows Office COM acceptance remain unverified on the target PC. The project is a development preview, not a validated production release.

## HTML v0.4.3 update
User-specified common keywords and whole-file processing ranges only. Simulated DOM tests: 9/9 passed (DOC/DOCX, global re-search, cancellation, exports and reload). Native-browser launch failed because Chromium executable was not installed; target Windows acceptance remains pending. Existing historical sample reports are unchanged. VBScript is unchanged.

## HTML v0.4.4 update
Bidirectional chapter/source candidate mappings, evidence previews, local-only TOC/heading extraction and XLSX mapping sheets. Tested 11/11 chapter UI cases, 9/9 manual keyword cases and each standard 400-page DOC/DOCX/mixed variant (400/400 expected associations, 20/20 reverse files); original 20 DOC and 20 DOCX body index text/type/heading/caption records unchanged from v0.4.3. Actual legacy DOC embedded TOC fields and native target Windows/browser remain unverified. No new private/company data; tests use bundled and generated synthetic fixtures only. VBScript unchanged.

## HTML v0.4.5
Unlinked chapter/file rows now show blank correspondence, evidence and status cells in UI/CSV/XLSX. Simulated chapter tests 12/12, verified actual empty Excel cell values via openpyxl. Native browser remains unverified. VBScript unchanged.

## HTML v0.4.6
Add the containing (deepest) original heading number to keyword results and the design index. Read literal heading numbers, supported DOCX list numbering, and numbers from unambiguously matched cached TOC entries. Leave unavailable numbers blank; binary DOC automatic numbering definitions are not decoded. Chapter mapping only (low memory) processes one design plus one source at a time. Retain only correspondence results and bounded evidence excerpts (800 characters plus ellipsis), not full source text, global document index, keyword match rows or full-text previews. Cross-file identifier ownership and cross-file name-only suppression are not applied in this mode; candidate counts can differ. CSV exports the selected mapping, XLSX has only the two correspondence sheets, and saved HTML retains mappings. Repeated file reads may take longer. Peak heap on the target browser and extremely large single files/results remain unverified. 21/21 simulated DOM cases and 9/9 manual keyword regressions passed. In each standard DOC, DOCX and mixed variant (20 sources, 20 documents, 400 pages), all 400 expected associations and 20 reverse files were present. Batch mode returned 402 candidates versus 400 in full mode (no cross-file suppression). Bundled/generated synthetic fixtures only. Native target browser and heap consumption remain unverified. VBScript unchanged.

# TraceabilityTool

**Project v0.8 — In development (preview)**

[日本語](README_ja.md) · [Project homepage](index.html)

An offline tool for finding candidate traceability links between C/C++/C# source code and basic design documents. No source or design document is sent to a server. This project is independent of BusSim.

| Edition | Input | Output |
|---|---|---|
| [HTML v0.4.22](HTML/README.md) | C, C++, C#, .h, .hpp; DOC and DOCX | Interactive HTML, CSV, XLSX |
| [XLSX Filter v1.0](HTML/XLSX-Filter.html) | Folder of .xlsx files | Filtered copies, column K only |
| [VBScript v0.4](VBS/README.md) | C, C++, C#, .h, .hpp; DOC | XLSX, source links, Word bookmark links in copies |

## Quick start

[Download the complete public ZIP](https://github.com/cbussim/TraceabilityTool/archive/refs/heads/main.zip) and extract it locally. Open the HTML edition in Edge or Chrome.
- Open [HTML/TraceabilityHTML.html](HTML/TraceabilityHTML.html) to create and review a CSV. Load that CSV, select the source files and start matching. By default the tool writes final CSV files progressively, one per design, directly in the selected folder. To resume from saved HTML, disable progressive per-design output before starting the run to use the original mode.
- Open [HTML/CSVtoXLSX.html](HTML/CSVtoXLSX.html) for batch conversion. Select existing `*_Traceability.csv` files and choose one destination folder. Version 1.2 keeps each workbook within 2 MB. Only oversized chapters are split by section, subsection and finally row. Explicit figure and table chapter numbers are respected. All columns are text.
- VBScript: On Windows with Windows Script Host and desktop Word and Excel, run `VBS/RunTool.cmd`. Run `VBS/TestSample.cmd` for the bundled standard fixture, or `VBS/TestUnicode.cmd` for the Japanese-path sample. Word bookmark links target copies, not original documents.

## Documentation and examples

| | HTML | VBScript |
|---|---|---|
| User manual | [English](HTML/docs/UserManual_en.html) / [日本語](HTML/docs/UserManual_ja.html) | [English](VBS/docs/UserManual_en.html) / [日本語](VBS/docs/UserManual_ja.html) |
| Design specification | [English](HTML/docs/DesignSpec_en.html) / [日本語](HTML/docs/DesignSpec_ja.html) | [English](VBS/docs/DesignSpec_en.html) / [日本語](VBS/docs/DesignSpec_ja.html) |
| Output example | [400-page report](HTML/TraceabilityReport_Mixed.html), [keyword-edit example](HTML/Example_KeywordEdit.html) | [Excel output](VBS/examples/Traceability_v0.4_400pages.xlsx) |
| Test evidence | [Baseline](HTML/tests/test-results.json), [keyword edit](HTML/tests/keyword-test-results.json) | [Test results](VBS/tests/results/README.md) |

The [extended test data](TestData/Extended-v1.0/README.md) is a separate suite with 33 source files, 17 valid Word documents and 2 deliberately invalid plain-text fixtures. The standard 20-source / 20-design-document datasets remain with each edition for reproducible tests. Do not mix the read-error fixtures with ordinary design documents.

## Verification

From the repository root, with Node.js (v24 was used):
```sh
node HTML/tests/verify.cjs
node HTML/tests/ui-smoke.cjs
node HTML/tests/keyword-smoke.cjs
node HTML/tests/chapter-smoke.cjs
node HTML/tests/chapter-full.cjs
```
The current global-keyword handler tests passed 9/9; chapter UI tests 32/32 and all 400/400 expected chapter-file associations in each DOC/DOCX/mixed 400-page fixture. Batch mode includes all expected associations (400 candidates in each format) and 20 reverse files. The old HTML examples and 11,311 reference rows are historical automatic-keyword evidence. The verify script checks that legacy reference engine. The tests may write test evidence; use a disposable clone if preserving the manifest. Native browser testing remains pending; the available test environment lacked a Chromium executable. VBS tests used a Linux compatibility implementation, not the Windows Office COM runtime. Real Windows end-to-end testing remains pending. See [publication review](PUBLICATION_REVIEW.md).

The results are candidates, not proof of implementation correctness. Rule-based matching can miss semantic equivalents, and complex Word structures have limitations. Treat generated reports as confidential if generated from private inputs.

## License

[Apache-2.0](LICENSE) · [NOTICE](NOTICE). See [contribution guidance](CONTRIBUTING.md) and [security guidance](SECURITY.md).

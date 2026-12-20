# Verification evidence

These recorded results were obtained from the original v0.4 core using a
limited Linux compatibility harness and independent comparison. Word .doc
copies were saved/reopened with LibreOffice. The example spreadsheet was
constructed separately using HYPERLINK formulas. No native Windows WSH or Office
COM end-to-end run was performed.

- `test_cases.csv`: the 20 synthetic source/design pairs and target terms.
- `document_layout_results.csv`: Word sample size and layout verification.
- `index_deep_results.csv` / `index_all.log`: document indices and deep-heading checks.
- `portable_targeted_results.csv` / `qa.log`: expected and actual term behavior;
  PASS means the assertion matched its expectation, not that unsupported
  kana-width equivalence and reserved separators are implemented.
- `regression.log`: applicable 15 earlier regression checks.
- `full_generation_metrics.json`: full 20-source / 20-document result.
- `unicode_metrics.json`: Japanese-path compatibility run result.

To perform native Windows validation, run TestSample.cmd and TestUnicode.cmd.
Inspect log WARN/ERROR, each source type and the Word term links in Office.
The new Unicode launcher reconstructs the same Japanese-path fixture from the
ASCII-named inputs. It has not itself been run under native Windows.

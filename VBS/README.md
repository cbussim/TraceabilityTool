# Traceability Tool v0.4

Offline source-to-basic-design traceability candidate generator for Windows.
Analyzes C, C++, C# and header files against Word 97–2003 binary .doc documents,
and exports an Excel workbook with source links, matched passages, document
headings, tables, numbered figure captions and Word bookmark links.

The tool is independent of BusSim and may be used as a documentation aid for any
supported project. It has not yet been tested on BusSim production documents.

## Documentation

- [User Manual (English)](docs/UserManual_en.html)
- [操作説明書（日本語）](docs/UserManual_ja.html)
- [Design Specification (English)](docs/DesignSpec_en.html)
- [設計書（日本語）](docs/DesignSpec_ja.html)
- [日本語 README](README_ja.md)

HTML documentation is self-contained; no web server, internet connection or
external assets are required to read it.

## Example output

Open [examples/Traceability_v0.4_400pages.xlsx](examples/Traceability_v0.4_400pages.xlsx) from a complete local extraction. Keep the adjacent link targets intact. This is the compatibility-generated example, not native COM output.

## Requirements

Windows Script Host / VBScript; desktop Microsoft Word and Excel with COM
automation; local read/write access. No installation of this tool, compiler,
Python, cloud service, or AI API is required. Use approved local paths and
respect your organization's software and information security policy.

## Quick start

1. Extract the entire package.
2. Double-click TestSample.cmd to run the self-test and 20-source / 20-document fixture.
3. Open the generated .xlsx, inspect the log and review candidate relationships.
4. Run TestUnicode.cmd to create Japanese-named source and .doc copies locally
   (five extensions, five design documents) and run the tool against them.
5. For project data, run RunTool.cmd and supply the source and design paths,
   or use:

```cmd
RunTool.cmd "C:\Work\Source" "C:\Work\Design" "C:\Work\Result\Traceability.xlsx" auto
```

Create the output directory first. Existing output workbooks or _links
directories are not overwritten. The original design documents are indexed
read-only; bookmarks are generated on copies. Native links refer to absolute
source and document-copy paths. See the manual for operational details.

## Verification and known limitations

- Linux compatibility generation: 20 sources, 20 .doc documents (400 pages),
  32 processing candidates, 9,920 index entries, 317,440 pairs, 11,309 hits,
  2 unmatched rows; independent comparison agreed.
- 666 hits in uncaptioned tables retained heading context and bookmark information.
- 21,229 Word bookmarks were checked after saving and reopening copies.
- Japanese filenames and spaces: 5 sources, 5 documents, 2,043 hits,
  4,523 bookmarks and 11,097 hyperlink arguments checked through the compatibility harness.
- Native Windows WSH / Office COM end-to-end execution and actual link clicking
  are **not yet verified**. The new Windows Unicode fixture launcher is also untested
  on Windows. The prior tested tool core is unchanged.
- This is rule-based text matching, not a semantic proof of implementation.
  Half/full-width kana equivalence, certain reserved separator literals,
  OCR, .docx input and complex language constructs are out of scope.

See tests/results/ for recorded evidence and the design documents for the test scope.

## License

Apache License, Version 2.0 ([LICENSE](LICENSE)).
Copyright 2026 Traceability Tool contributors. See [NOTICE](NOTICE).
Microsoft Word, Excel and Windows components are required but are not bundled.
The sample design documents and source code are synthetic examples.
The repository contents are intended for publication after the publisher confirms
the right to release them and any applicable internal approval.

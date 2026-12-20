# トレーサビリティツール v0.4

C/C++/C#ソースコードおよびヘッダーと、Word 97–2003形式の基本設計書（.doc）の
対応候補を作成するWindows向けVBScriptツールです。外部AIやAPIを使用せず、
処理候補・検索語、一致箇所、見出し階層、表・図題とハイパーリンクをExcelに出力します。

BusSimの文書作成支援にも利用できる汎用ツールです。BusSimの実資料での試験は未実施です。

## ドキュメント

- [操作説明書（日本語）](docs/UserManual_ja.html)
- [User Manual (English)](docs/UserManual_en.html)
- [設計書（日本語）](docs/DesignSpec_ja.html)
- [Design Specification (English)](docs/DesignSpec_en.html)

HTMLはローカルで閲覧可能です。外部のCSS・画像・JavaScriptは使用しません。

## 出力例

examples内のExcelを全展開したフォルダーから開けます。隣接のリンク先フォルダーを維持してください。Linux互換生成データに基づく出力例であり、Windows COM出力ではありません。

## 起動

Windows Script Host / VBScriptおよびデスクトップ版Word・Excelが必要です。
ZIPをすべて展開し、TestSample.cmdで基本試験・サンプル生成を行います。
TestUnicode.cmdは日本語・空白を含むフォルダーおよびファイル名のソース5本・
設計書5冊をローカルで作成し、処理を実行します。
実業務ではRunTool.cmdを使用します。

```cmd
RunTool.cmd "C:\Work\Source" "C:\Work\Design" "C:\Work\Result\Traceability.xlsx" auto
```

出力先フォルダーは事前に作成してください。既存ファイルは上書きしません。
原本を編集せずWordブックマークはコピーに作成します。
出力候補はレビューで確定してください。

## 検証状況

Linux互換試験で20ソース・20冊400ページの全件照合（11,309ヒット、未ヒット2件）、
表番号なしの666ヒット、Wordブックマーク21,229個を検証しました。
日本語ファイル名の追加試験（5ソース・5冊）では2,043ヒット、4,523ブックマーク、
11,097リンク引数が一致しました。
Windows WSH・Office COMの実機一貫実行およびクリック操作、新規追加のWindows用日本語名
試験起動スクリプトそのものは未検証です。
半角・全角カタカナの同一視、特定記号を含む完全語、OCR、.docx、複雑な構文解析は制約があります。
詳細は操作説明書・設計書・tests/results/を参照してください。

## ライセンス

Apache License, Version 2.0（[LICENSE](LICENSE)）。
Copyright 2026 Traceability Tool contributors（[NOTICE](NOTICE)）。
Word、Excel、Windows本体は同梱しません。テストデータは架空のサンプルです。
公開前に、公開者が配布権限および必要な組織内承認を確認するものとします。

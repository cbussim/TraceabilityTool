# TraceabilityTool

**プロジェクト v0.8 — 開発中（プレビュー版）**

[English](README.md) · [ホームページ](index.html)

C/C++/C#ソースコードとWord基本設計書のトレーサビリティ候補を生成する、外部通信のないオフラインツールです。BusSimに依存しない独立したツールです。

| 版 | 入力 | 出力 |
|---|---|---|
| [HTML v0.4.15](HTML/README_ja.md) | .c/.h/.cpp/.hpp/.cs、.doc/.docx | HTML・CSV・Excel |
| [VBScript v0.4](VBS/README_ja.md) | .c/.h/.cpp/.hpp/.cs、.doc | Excel、ソースリンク、Wordコピー内ブックマークリンク |

## 操作

[公開版一式をダウンロード（ZIP）](https://github.com/cbussim/TraceabilityTool/archive/refs/heads/main.zip)。展開後、HTML版は Edge または Chrome で開いてください。
- HTML版：ブラウザーで [HTML/TraceabilityHTML.html](HTML/TraceabilityHTML.html) を開き、照合用CSVを作成し、各行のキーワードを確認・編集します。確認済みCSVと全ソースを指定して「CSVでプログラム照合・結果を保存」を押すと、選んだフォルダー直下に明細と設計書別CSVを保存します。設計書は再解析せず、目次とその後ろの図表番号ごとに対応ファイル・コメント概要を表示。中断時はHTML保存し同じソース指定で再開可能。直接章対応／使用者指定語の詳細検索も利用可能です。
- VBScript版：Windows Script Host、デスクトップ版Word・Excelが必要です。`VBS/RunTool.cmd` で起動します。標準試験は `VBS/TestSample.cmd`、日本語パス試験は `VBS/TestUnicode.cmd`。Word原本は変更せず、リンク用コピーを作成します。

## ドキュメント・生成例

| | HTML版 | VBScript版 |
|---|---|---|
| 操作説明書 | [日本語](HTML/docs/UserManual_ja.html)／[英語](HTML/docs/UserManual_en.html) | [日本語](VBS/docs/UserManual_ja.html)／[英語](VBS/docs/UserManual_en.html) |
| 設計書 | [日本語](HTML/docs/DesignSpec_ja.html)／[英語](HTML/docs/DesignSpec_en.html) | [日本語](VBS/docs/DesignSpec_ja.html)／[英語](VBS/docs/DesignSpec_en.html) |
| 生成例 | [400ページ](HTML/TraceabilityReport_Mixed.html)、[検索語編集](HTML/Example_KeywordEdit.html) | [Excel](VBS/examples/Traceability_v0.4_400pages.xlsx) |

## 試験

標準データは20ソース・20設計書（400ページ）。各版で再現できるよう既存の試験データ配置を維持。追加データは [TestData/Extended-v1.0](TestData/Extended-v1.0/README_ja.md) に収録（33ソース、正常Word17本、読み取り異常用2本）。追加データは別個に実行してください。

```sh
node HTML/tests/verify.cjs
node HTML/tests/ui-smoke.cjs
node HTML/tests/keyword-smoke.cjs
node HTML/tests/chapter-smoke.cjs
node HTML/tests/chapter-full.cjs
```

HTML v0.4.8は共通指定語試験9/9、双方向対応表試験32/32合格。400ページ標準データはDOC・DOCX・混在とも400/400章の対応と20/20ファイルの逆引き一致。省メモリーモードでも各400章すべての期待対応、20ファイルの逆引き（各400候補）。旧版自動検索の11,311行一致は過去の証跡（verify.cjsで旧方式を比較）。実ブラウザー試験は実行環境にChromium本体がなく未実施。VBS版はLinux互換生成試験で確認、Windows・Office COMによる一貫実行は未実施。試験スクリプトが作業コピーの証跡を更新する場合があります。配布時のハッシュを保つ場合は別コピーで実行してください。

トレーサビリティ出力は候補であり設計適合を保証しません。検索精度・複雑なWord構造に制約があります。実業務データや生成結果は機密として扱い、公開リポジトリに登録しないでください。

## ライセンス

[Apache-2.0](LICENSE)／[NOTICE](NOTICE)。[公開前点検](PUBLICATION_REVIEW.md)・[貢献ガイド](CONTRIBUTING.md)・[セキュリティ方針](SECURITY.md)。

# TraceabilityTool

**プロジェクト v0.8 — 開発中（プレビュー版）**

[English](README.md) · [ホームページ](index.html)

C/C++/C#ソースコードとWord基本設計書のトレーサビリティ候補を生成する、外部通信のないオフラインツールです。BusSimに依存しない独立したツールです。

| 版 | 入力 | 出力 |
|---|---|---|
| [HTML v0.4.6](HTML/README_ja.md) | .c/.h/.cpp/.hpp/.cs、.doc/.docx | HTML・CSV・Excel |
| [VBScript v0.4](VBS/README_ja.md) | .c/.h/.cpp/.hpp/.cs、.doc | Excel、ソースリンク、Wordコピー内ブックマークリンク |

## 操作

リポジトリ一式をダウンロードまたはクローンし、ローカルに配置します。
- HTML版：`HTML/TraceabilityHTML.html` をブラウザーで開き、ソース・設計書を指定します。全ファイル共通の検索語を手動指定します。各ファイルは全範囲が対象で、自動検索語は追加しません。生成後の全範囲一括再検索も可能です。「設計書→実装ファイル」と「実装ファイル→設計書」タブで章別の候補を根拠付きで表示します。Excelに両表を出力できます。対応先がない行は対応欄等を空白にします。検索結果には元の見出し番号も出力します。大量資料の章対応表作成には「章対応表のみ生成（省メモリー）」を選択してください。1設計書×1ソースずつ処理し、全文データは保存しません。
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

HTML v0.4.6は共通指定語試験9/9、双方向対応表試験21/21合格。400ページ標準データはDOC・DOCX・混在とも400/400章の対応と20/20ファイルの逆引き一致。省メモリーモードでも各400章すべての期待対応、20ファイルの逆引き（各402候補）。旧版自動検索の11,311行一致は過去の証跡（verify.cjsで旧方式を比較）。実ブラウザー試験は実行環境にChromium本体がなく未実施。VBS版はLinux互換生成試験で確認、Windows・Office COMによる一貫実行は未実施。試験スクリプトが作業コピーの証跡を更新する場合があります。配布時のハッシュを保つ場合は別コピーで実行してください。

トレーサビリティ出力は候補であり設計適合を保証しません。検索精度・複雑なWord構造に制約があります。実業務データや生成結果は機密として扱い、公開リポジトリに登録しないでください。

## ライセンス

[Apache-2.0](LICENSE)／[NOTICE](NOTICE)。[公開前点検](PUBLICATION_REVIEW.md)・[貢献ガイド](CONTRIBUTING.md)・[セキュリティ方針](SECURITY.md)。

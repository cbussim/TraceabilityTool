# Contributing / 貢献ガイド

- Use a branch and pull request; describe the change and test evidence. Keep HTML and VBS changes independently identifiable.
- Preserve offline execution. Do not add external services, runtime dependencies or copied assets without review.
- Use only synthetic or explicitly licensed test data. Never include workplace source code, documents, customer information, credentials, personal paths or generated reports from real projects.
- For HTML changes, run the standard regression and keyword-edit tests documented in README. For VBS changes, run the Windows sample and Unicode tests where available. State the actual environment and limitations.
- Update the component changelog, README, documentation and test results as applicable. Keep the Apache-2.0 license and attribution.
- Intended contributions are under the project's Apache-2.0 license; submit only material you are authorized to contribute.

日本語：ブランチ・PRで変更内容と試験結果を提示してください。実業務資料・認証情報を登録しないこと。追加依存や外部通信、第三者資産の導入はレビュー対象です。

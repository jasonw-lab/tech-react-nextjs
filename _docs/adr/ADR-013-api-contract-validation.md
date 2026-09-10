# ADR-013: API契約の正本とランタイム検証

## ステータス

Accepted (2026-07-19)

## 背景

手書きの`types/api.ts`と、利用コードから参照されないOpenAPI生成ファイルの仕組みが併存していた。またTypeScriptの型引数は実行時に消えるため、Backendのフィールド変更やnull許容化をAPI境界で検出できなかった。

## 決定

- 現段階ではリポジトリ内のTypeScript/Zod定義を契約の正本とし、未使用だった`openapi-typescript`生成処理を廃止する。
- 全APIを一度に検証せず、セキュリティまたは業務影響の大きい認証系と取引系からZod検証を適用する。
- 認証トークンとユーザー情報は`types/api.ts`のZod schemaから型を推論し、型とruntime schemaの二重定義を避ける。
- 取引APIはfeature内のschemaを`fetchApi`へ渡し、Client API境界で検証する。
- 検証失敗は502相当のtyped errorとし、endpoint・Zod issuesをSentryへ送る。レスポンスbodyや認証情報は送らない。

## 将来OpenAPIへ移行する条件

BackendのOpenAPIがCIで安定提供され、破壊的変更の互換性チェックをマージゲートにできる場合は、生成コードを正本とする新ADRで本決定を置き換える。生成ファイルを参照しない補助スクリプトだけを再導入してはならない。

## 影響

- 新しい重要APIはZod schemaをAPI境界に追加する。
- 表示専用で影響が限定的なAPIは、費用対効果を見て型のみを許容する。
- schema不一致は画面深部の`undefined`エラーではなく、API境界の監視可能なエラーになる。

## 変更履歴

| 日付       | 内容     |
| ---------- | -------- |
| 2026-07-19 | 初版作成 |

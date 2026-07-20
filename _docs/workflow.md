# 機能単位の段階的実装ワークフロー

- 目的: ADR-011（後方互換 API 拡張）と UI-first 整合レポートに基づく作業を、機能単位・逐次完了で進める
- issue 管理: `_docs/issues.html`（issue の内容と対応状態の正本。機能開発完了後にメンテナンスする）
- 元資料: `_docs/adr/ADR-011-backward-compatible-retail-api-evolution.md`、`_docs/api-modifications.html`

## 基本原則

- 1 機能ずつ完了させる（複数機能の同時進行はしない）
- Vue 版の既存契約を破壊しない（ADR-011 決定1）
- Backend 契約・`docs/api-interface-design.html`（backend 側）・OpenAPI・`_docs/api-modifications.html`・E2E mock は同じ変更で更新する
- 共通ルール `~/ai-rules/ai-common.md` に従う（設計変更時の修正履歴追記、品質確認の実行等）

## 機能ごとの進行フロー

1. **issue 選択**: `_docs/issues.html` の推奨順序に従い、未完了（open）の先頭を選び `in_progress` に更新する
2. **Backend 対応**: smart-dx-backend で API を実装する（`対象側: Backend / 両方` の issue のみ）
3. **Backend e2e テスト**: backend プロジェクト側のテストを実施し全パスを確認する（現行 Vue 契約を固定する結合テストを含む）
4. **Frontend 結合**: Next.js 側の型・API クライアント・mapper・UI の切替、E2E mock の更新
5. **Frontend e2e テスト**: `pnpm test:e2e`（および `pnpm lint` / `pnpm build`）が全パス
6. **判定**:
   - すべて OK → `_docs/issues.html` の該当 issue を `done` にし、サマリーカード・最終更新日・更新履歴を更新。`_docs/api-modifications.html` の該当項目も対応済みに更新 → 次の機能へ
   - 1 つでも NG → 次の機能へ進まず、同機能内で修正を継続する

`対象側: Frontend` の issue（ISSUE-003〜009）は Backend 項目を含まないため、手順2・3（backend 実装・backend e2e）はスキップする。

## 完了定義（DoD）

- Backend e2e テスト全パス（Backend 項目がある issue の場合）
- `pnpm test:e2e` / `pnpm lint` / `pnpm build` 全パス
- 契約ドキュメント・E2E mock・`_docs/api-modifications.html` が同期済み
- `_docs/issues.html` のステータス・サマリーカード・最終更新日・更新履歴が更新済み

## 変更履歴

| 日付 | 改訂者 | 内容 |
|------|--------|------|
| 2026/07/19 | kimi | 初版作成 |

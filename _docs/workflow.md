# 機能単位の段階的実装ワークフロー

- 目的: ADR-011（後方互換 API 拡張）と UI-first 整合レポートに基づく作業を、機能単位で確実に完了させる
- issue 管理: `_docs/issues.html`（issue の内容と対応状態の正本。機能開発完了後にメンテナンスする）
- 元資料: `_docs/adr/ADR-011-backward-compatible-retail-api-evolution.md`、`_docs/api-modifications.html`

## 基本原則

- 機能（issue）単位で作業し、各 issue の完了定義を満たしてから次へ進む
- **複数機能を並行に進める場合は、機能単位で git worktree を作成する**（ブランチ衝突・未コミット混入を防ぐ）
- Backend 作業が必要な issue は backend リポジトリ（smart-dx-backend）にも worktree を作成する
- Vue 版の既存契約を破壊しない（ADR-011 決定1）
- Backend 契約・`docs/api-interface-design.html`（backend 側）・OpenAPI・`_docs/api-modifications.html`・E2E mock は同じ変更で更新する
- 共通ルール `~/ai-rules/ai-common.md` に従う（設計変更時の修正履歴追記、品質確認の実行等）

## 機能ごとの進行フロー（worktree 並行モデル）

1. **issue 選択**: `_docs/issues.html` の推奨順序に従い、未完了（open）を選ぶ（並行実施する場合も issue 単位で担当を分ける）
2. **worktree 作成**: 機能単位で `git worktree add`（frontend は base: `feat/retail-api-integration`、backend は base: `feature/agent`）。未コミット変更を持ち込まない
3. **Backend 対応**（`対象側: Backend / 両方` の issue のみ）: smart-dx-backend 側 worktree で API を実装する
4. **Backend e2e テスト**: backend プロジェクト側のテストを実施し全パスを確認する（現行 Vue 契約を固定する結合テストを含む。Testcontainers 使用のため Docker が必要）
5. **Frontend 結合**: Next.js 側 worktree で型・API クライアント・mapper・UI の切替、E2E mock の更新
6. **機能ゲート（worktree ごとに実施）**: `pnpm lint`・`tsc --noEmit`・`pnpm build`・対象 spec の個別実行（該当 spec がある場合）。並行実行時は `E2E_PORT` / `MOCK_PORT` を worktree ごとに変えてポート衝突を避ける
7. **PR 作成**: issue ごとに PR を作成する（frontend: base `feat/retail-api-integration`、backend: base `feature/agent`）
8. **統合検証（最後に1回）**: 全 feature ブランチを統合検証ブランチにマージし、**全件 `pnpm test:e2e` を1回実行**する
9. **判定**:
   - すべて OK → `_docs/issues.html` の該当 issue を `done` にし、サマリーカード・最終更新日・更新履歴を更新。`_docs/api-modifications.html` の該当項目も対応済みに更新
   - 1 つでも NG → 原因となった機能の worktree で修正を継続し、統合検証をやり直す

`対象側: Frontend` の issue は手順3・4（backend 実装・backend e2e）をスキップする。

## 完了定義（DoD）

- Backend e2e テスト全パス（Backend 項目がある issue の場合）
- 機能ゲート（lint・typecheck・build・対象 spec）全パス
- 統合検証の全件 e2e が全パス
- 契約ドキュメント・E2E mock・`_docs/api-modifications.html` が同期済み
- `_docs/issues.html` のステータス・サマリーカード・最終更新日・更新履歴が更新済み

## 変更履歴

| 日付 | 改訂者 | 内容 |
|------|--------|------|
| 2026/07/19 | kimi | 初版作成 |
| 2026/07/20 | kimi | worktree 並行モデルへ改訂（機能ゲート＋最終統合 e2e の2段構成、ポート割当・PR 手順を明記） |

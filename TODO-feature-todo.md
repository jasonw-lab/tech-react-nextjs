# feature/toto 作業 TODO

## 概要

- ブランチ: `feature/toto`
- ベース: `develop`
- 目的: （ここに本機能の目的を記載）

## タスク

### 設計・準備

- [ ] 要件の最終確認
- [ ] 影響範囲（ルート・API・コンポーネント・DB）の特定
- [ ] 必要に応じて ADR や設計メモを `_docs/adr/` に追加

### 実装

- [ ] Server Component / Client Component の境界決定
- [ ] 必要な Zod スキーマ作成（`features/<domain>/schemas/`）
- [ ] Server 用 API クライアント作成（`features/<domain>/lib/*-api.server.ts`）
- [ ] Client 用 API クライアント作成（`features/<domain>/lib/*-api.client.ts`）
- [ ] UI コンポーネント実装（`features/<domain>/components/`）
- [ ] ページ実装（`app/[locale]/(dashboard)/.../page.tsx`）
- [ ] 国際化メッセージ追加（`messages/ja.json`, `messages/en.json`）

### 品質確認

- [ ] `pnpm lint` パス
- [ ] `pnpm build` パス
- [ ] 手動での動作確認
- [ ] 必要に応じて E2E テスト追加・実行（`pnpm test:e2e`）

### マージ前

- [ ] `git rebase develop` または `git merge develop`
- [ ] コンフリクト解消
- [ ] 最終レビュー対応
- [ ] PR 作成（変更内容・影響範囲・スクショを記載）

## メモ

- （実装中の気づきや参考リンクを追記）

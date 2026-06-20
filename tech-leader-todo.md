# Tech Lead 改善 TODO

## 方針

`README.md` の設計ポイント一覧は 96% となったが、本番運用と品質基盤の観点で深堀りが必要。以下の TODO を順次対応し、テックリード作品としての完成度を上げる。

---

## 優先度：高

### 1. E2E セレクタを data-testid ベースに移行

- [ ] 重要コンポーネントに `data-testid` を付与（login-form、sidebar、header、主要テーブル、フォーム）
- [ ] `e2e/testids.ts` の未使用 ID を整理・削除
- [ ] `e2e/specs/auth.spec.ts` を `data-testid` ベースに書き換え
- [ ] `e2e/specs/dashboard.spec.ts` を `data-testid` ベースに書き換え
- [ ] `e2e/specs/navigation.spec.ts` を `data-testid` ベースに書き換え
- [ ] `e2e/specs/products.spec.ts` を `data-testid` ベースに書き換え
- [ ] `_docs/e2e-test-policy.md` の進捗を更新

### 2. 本番コードの `console.log` を除去または開発限定に

- [ ] `components/providers/web-vitals-provider.tsx`：本番では analytics 送信のみ、ログは開発限定
- [ ] `features/alerts/hooks/use-stomp.ts`：接続/切断/再試行ログを開発限定または削除
- [ ] `features/alerts/hooks/use-alert-subscription.ts`：接続完了ログを開発限定または削除
- [ ] `e2e/mocks/mock-server.ts` のログはモック用途なので許容だが、本番ビルドに含まれないことを確認

### 3. 環境変数の検証を導入

- [ ] `lib/env.ts` を作成し、Zod で必須環境変数を定義
- [ ] `next.config.ts` / `instrumentation.ts` でビルド/起動時に検証
- [ ] 必須項目：`BACKEND_URL`、`NEXT_PUBLIC_WS_ENDPOINT`、`NEXT_PUBLIC_SENTRY_DSN`（任意だが型付け）

---

## 優先度：中

### 4. API クライアントの堅牢性向上

- [ ] `lib/api/client.ts` に timeout オプションを追加
- [ ] `lib/api/client.ts` に retry 戦略を追加（冪等な GET のみ）
- [ ] 401 時の `window.location.href = '/login'` を locale 対応に修正
- [ ] `lib/api/server.ts` の 401 リダイレクトを locale 対応に修正

### 5. 運用・監視基盤を追加

- [ ] `/api/health` Route Handler を追加（Backend 接続確認含む）
- [ ] 構造化ログ用ラッパーを検討（開発時のみ console、本番は Sentry/他）
- [ ] API 呼び出しの基本メトリクス（成功/失敗カウント）を検討

### 6. 設計ポイントの「本番 Ready」化

- [ ] Sentry：`.env.example` の DSN コメントを充実、README にセットアップ手順を追記
- [ ] OpenAPI：サンプル OpenAPI JSON を `_docs/openapi-sample.json` として配置し、バックエンド未起動時のフォールバックを確認
- [ ] OpenAPI：`types/api-generated.d.ts` を生成・コミット
- [ ] Storybook：主要 UI コンポーネント（Input、Select、Dialog、Table 等）のストーリーを追加
- [ ] VRT：主要画面を追加（stores、inventory、alerts 等）

### 7. セキュリティ追加硬化

- [ ] API Route Handler に簡易 Rate Limit を追加（例：per IP 100 req/min）
- [ ] CSP に `report-uri` または `report-to` を追加
- [ ] 状態変更 API（POST/PUT/DELETE）で CSRF トークンを検討

---

## 優先度：低

### 8. アクセシビリティ

- [ ] 主要ページで `aria-label`、`aria-expanded`、`aria-current` を見直し
- [ ] フォーム入力に `aria-describedby` とエラーメッセージ紐付け
- [ ] `@axe-core/playwright` を導入し、E2E にアクセシビリティ自動チェックを追加

### 9. コードベースの負債整理

- [ ] `features/system/components/dict-table-client.tsx` の TODO コメントを解消
- [ ] 未使用 import / 未使用変数の確認
- [ ] `any` 使用箇所の削減

### 10. ドキュメント更新

- [ ] `CONTRIBUTING.md` に E2E セレクタ方針、環境変数セットアップ、Sentry 設定を追記
- [ ] `README.md` の「完了サマリー」に注釈を追加（Sentry/OpenAPI は設定ファイル/スクリプト導入済み、実際の値は別途設定が必要）
- [ ] `AGENTS.md` を最新化

---

## 進捗サマリー

| 優先度 | 項目数 |  完了 | 未完了 |
| ------ | -----: | ----: | -----: |
| 高     |      3 |     0 |      3 |
| 中     |      4 |     0 |      4 |
| 低     |      3 |     0 |      3 |
| **計** | **10** | **0** | **10** |

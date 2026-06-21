# SmartRetail Pro — Next.js Frontend

小売店舗向け DX ソリューション「SmartRetail Pro」の管理画面フロントエンドです。既存 Vue 3 版から Next.js 15 App Router への移行をテーマに、Tech Lead としての設計・実装スキルをデモンストレーションするプロジェクトです。

## 概要

| 項目              | 内容                                     |
| ----------------- | ---------------------------------------- |
| リポジトリ        | `tech-lead-react-demo`                   |
| フレームワーク    | Next.js 15 (App Router) + React 19       |
| 言語              | TypeScript 5 (strict mode)               |
| スタイル          | Tailwind CSS v4                          |
| UI コンポーネント | shadcn/ui + Radix UI                     |
| 対象ユーザー      | 店舗管理者、本部スタッフ、システム管理者 |
| バックエンド      | Spring Boot API（別リポジトリ）          |

## 主要機能

| 機能           | 説明                                            |
| -------------- | ----------------------------------------------- |
| ダッシュボード | KPI、売上トレンド、リアルタイムアラートの可視化 |
| 商品管理       | 商品マスタの CRUD、カテゴリ・在庫連携           |
| 店舗管理       | 店舗情報の登録・編集                            |
| 端末管理       | POS / IoT デバイスの監視と管理                  |
| 在庫管理       | 在庫照会、補充・廃棄処理                        |
| 取引履歴       | 売上明細の検索・閲覧                            |
| アラート       | WebSocket（STOMP）によるリアルタイム通知        |
| システム管理   | ユーザー、ロール、メニュー、部門、辞書、ログ    |

## 技術スタック

| カテゴリ         | 技術                                             |
| ---------------- | ------------------------------------------------ |
| Framework        | Next.js 15, React 19                             |
| 言語             | TypeScript 5                                     |
| スタイル         | Tailwind CSS v4                                  |
| UI               | shadcn/ui, Radix UI, lucide-react                |
| フォーム         | React Hook Form + Zod                            |
| サーバー状態     | TanStack Query v5                                |
| クライアント状態 | Zustand v5                                       |
| 国際化           | next-intl（ja / en）                             |
| リアルタイム     | @stomp/stompjs                                   |
| E2E テスト       | Playwright + MSW                                 |
| 品質             | ESLint, Prettier, husky, lint-staged, commitlint |

## 設計ハイライト

- **Feature-based Vertical Slice**: `features/` ディレクトリでドメインごとに責務を集約
- **Server / Client 境界の明確化**: `page.tsx` は Server Component、フォーム・テーブルは Client Component
- **httpOnly Cookie 認証**: `access_token` / `refresh_token` を httpOnly Cookie で管理
- **API Proxy**: クライアントからバックエンドトークンを隠蔽する `/api/proxy/[...path]`
- **WebSocket 認証**: 短寿命チケットで `accessToken` を直接ブラウザに露出させない
- **CSP / セキュリティヘッダー**: `next.config.ts` で一元設定
- **国際化対応**: `next-intl` による日本語・英語切り替え
- **ADR**: アーキテクチャ決定記録を `_docs/adr/` に 8 件記載

## クイックスタート

```bash
# 依存関係インストール
pnpm install

# 環境変数を設定
cp .env.example .env.local

# 開発サーバー起動（port 3001）
pnpm dev
```

## 主なコマンド

```bash
pnpm dev              # 開発サーバー起動
pnpm build            # 本番ビルド
pnpm start            # 本番サーバー起動
pnpm lint             # ESLint
pnpm lint:fix         # ESLint --fix
pnpm format           # Prettier で整形
pnpm format:check     # Prettier フォーマット確認
pnpm test:e2e         # Playwright E2E テスト
pnpm mock:server      # E2E 用モックサーバー起動
```

## ディレクトリ構成

```
app/
├── [locale]/              # 国際化ルート
│   ├── (auth)/            # 認証不要グループ
│   └── (dashboard)/       # 認証必須グループ
└── api/                   # Route Handlers

features/                  # 機能モジュール（Vertical Slice）
├── auth/
├── products/
├── stores/
├── devices/
├── inventory/
├── transactions/
├── alerts/
└── system/

components/
├── ui/                    # shadcn/ui プリミティブ
├── layout/                # Header, Sidebar
└── providers/             # QueryProvider など

lib/                       # 共通ユーティリティ
├── api/
│   ├── client.ts          # Client Component 用 fetch
│   └── server.ts          # Server Component 用 fetch
├── auth/
├── security/
└── ws/

i18n/                      # next-intl 設定
messages/                  # 翻訳ファイル（ja / en）
e2e/                       # Playwright E2E テスト
_docs/                     # ADR, 設計図, 方針書
```

## ドキュメント

- [Tech Lead ロードマップ](./_docs/tech-lead-roadmap.md)
- [E2E テスト方針書](./_docs/e2e-test-policy.md)
- [アーキテクチャ図](./_docs/architecture.drawio)
- ADR: `_docs/adr/ADR-001` 〜 `ADR-008`

## 移行の背景

本プロジェクトは既存 Vue 3 + Vite 版フロントエンドの Next.js 移行版として開発しています。

| 項目           | Vue 3 版     | Next.js 版（本リポジトリ） |
| -------------- | ------------ | -------------------------- |
| フレームワーク | Vue 3 + Vite | Next.js 15 App Router      |
| UI ライブラリ  | Element Plus | shadcn/ui + Radix UI       |
| 状態管理       | Pinia        | TanStack Query + Zustand   |
| スタイル       | SCSS         | Tailwind CSS v4            |
| レンダリング   | CSR（SPA）   | SSR + RSC（ハイブリッド）  |
| 認証           | localStorage | httpOnly Cookie            |
| テスト         | Playwright   | Playwright + MSW           |

## ライセンス

MIT

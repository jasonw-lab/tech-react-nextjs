# SmartRetail Pro - Frontend Agent Guide

このファイルは、AIコーディングエージェントが本プロジェクトを安全かつ効率的に作業するためのガイドです。人間の開発者が既知とする前提で記載しています。

## プロジェクト概要

SmartRetail Pro は小売店舗向けDXソリューションの管理画面フロントエンドです。既存の Vue3 + Vite 版から Next.js 15 App Router への移行版として開発されています。

- **対象ユーザー**: 店舗管理者、本部スタッフ、システム管理者
- **主要機能**: ダッシュボード、商品管理、店舗管理、端末管理、在庫管理、取引履歴、アラート（WebSocket）、システム管理（ユーザー/ロール/メニュー/部門/辞書/ログ）
- **設計方針**: Feature-based Vertical Slice、Server/Client の明確な境界分離、httpOnly Cookie による認証

## 技術スタック

| カテゴリ          | 技術                                           |
| ----------------- | ---------------------------------------------- |
| フレームワーク    | Next.js 15 (App Router), React 19              |
| 言語              | TypeScript 5 (strict mode)                     |
| スタイル          | Tailwind CSS v4 (`@import 'tailwindcss'` 方式) |
| UI コンポーネント | shadcn/ui + Radix UI + lucide-react            |
| フォーム          | React Hook Form + Zod                          |
| サーバー状態      | TanStack Query v5                              |
| クライアント状態  | Zustand v5                                     |
| 国際化            | next-intl (ja/en)                              |
| リアルタイム通信  | @stomp/stompjs (STOMP over WebSocket)          |
| E2E テスト        | Playwright + MSW (Standalone Mock Server)      |
| 品質              | ESLint + Prettier + husky + commitlint         |
| 監視              | Sentry + /api/health                           |
| ビルドツール      | Next.js 内蔵 (Turbopack/dev)                   |

## ディレクトリ構成

```
app/
├── [locale]/                  # 国際化ルート
│   ├── (auth)/                # 認証不要グループ (login)
│   └── (dashboard)/           # 認証必須グループ
│       ├── page.tsx           # ダッシュボード
│       ├── products/
│       ├── stores/
│       ├── devices/
│       ├── inventory/
│       ├── transactions/
│       ├── alerts/
│       └── system/            # user, role, menu, dept, dict, log
└── api/                       # Route Handlers
    ├── auth/                  # login, logout, refresh, me, captcha, ws-ticket, csrf
    ├── proxy/[...path]/       # Client Component 用 Backend Proxy
    ├── ws/connect/            # WebSocket チケット交換
    ├── health/                # ヘルスチェック
    └── report/                # CSP 違反レポート受信

features/                      # 機能モジュール (Vertical Slice)
├── auth/                      # ログインフォーム
├── products/
├── stores/
├── devices/
├── inventory/
├── transactions/
├── alerts/                    # WebSocket アラート
└── system/                    # システム管理全般
    ├── components/
    ├── hooks/
    ├── lib/*-api.client.ts
    ├── lib/*-api.server.ts
    ├── schemas/
    └── types/

components/
├── ui/                        # shadcn/ui プリミティブ
├── layout/                    # Header, Sidebar, MainContent
├── providers/                 # QueryProvider, ThemeProvider など
└── language-switcher.tsx

lib/
├── api/client.ts              # Client Component 用 fetch ラッパー（timeout / retry / 401 リフレッシュ / locale 対応リダイレクト）
├── api/server.ts              # Server Component 用 Backend 直接 fetch
├── auth/mock-auth.ts          # ローカルモック認証フォールバック
├── env/server.ts              # サーバー環境変数検証（Zod）
├── env/client.ts              # クライアント環境変数検証（Zod）
├── security/                  # レート制限・CSRF 等のセキュリティユーティリティ
├── ws/ticket-store.ts         # WebSocket 短寿命チケットストア
├── format.ts                  # 共通フォーマット関数
└── utils.ts                   # cn などのユーティリティ

store/
└── app-store.ts               # Zustand: サイドバー状態など

messages/
├── ja.json
└── en.json

e2e/
├── specs/                     # Playwright テスト (14 spec)
├── mocks/                     # MSW Standalone Mock Server
│   ├── mock-server.ts
│   └── handlers/
├── fixtures/auth.ts           # ログインヘルパー
├── testids.ts                 # data-testid 定数
└── playwright.config.ts       # 注意: ルートの playwright.config.ts が実際に使用される

_docs/
├── adr/                       # Architecture Decision Records (ADR-000〜013)
├── e2e-test-policy.md         # E2E テスト方針書
├── architecture.drawio
└── security.drawio
```

## ビルド・テスト・開発コマンド

パッケージマネージャは `pnpm` を使用します（Playwright 設定内でも pnpm コマンドを呼び出します）。

```bash
# 開発サーバー (port 3001)
pnpm dev

# 本番ビルド
pnpm build

# 本番サーバー起動 (port 3001)
pnpm start

# テスト用本番サーバー (mock backend 向け)
pnpm start:test

# ESLint
pnpm lint
pnpm lint:fix

# E2E 用モックサーバー (port 8091)
pnpm mock:server

# E2E テスト
pnpm test:e2e          # ヘッドレス
pnpm test:e2e:ui       # UI モード
pnpm test:e2e:headed   #  headed モード
```

**注意**:

- `pnpm test:e2e` はルートの `playwright.config.ts` を使用します。`e2e/playwright.config.ts` も存在しますが、現在有効ではありません。
- E2E 実行時は `webServer` によりモックサーバー（`MOCK_PORT`、既定 8091）と Next.js 本番サーバー（`E2E_PORT`、既定 3002）が自動起動されます。
- `workers: 1` に設定されており、ログイン状態の競合を避けるため逐次実行されます。

## 実行時アーキテクチャとデータフロー

```
Browser (React 19)
    │
    ├─ Server Component ──► lib/api/server.ts ──► Spring Boot Backend API
    │                         (httpOnly Cookie から access_token を取得)
    │
    ├─ Client Component ──► lib/api/client.ts ──► /api/proxy/[...path] ──► Backend API
    │                         (401時に /api/auth/refresh で自動リフレッシュ)
    │
    └─ WebSocket (STOMP) ──► /api/auth/ws-ticket ──► /api/ws/connect ──► STOMP Broker
                              (短寿命チケットで accessToken を隠蔽)
```

### Server/Client 境界

| 場所                    | 種別             | データ取得                                    |
| ----------------------- | ---------------- | --------------------------------------------- |
| `page.tsx`              | Server Component | `fetchFromBackend` で Backend 直接 fetch      |
| `*TableClient`, `*Form` | Client Component | TanStack Query + `/api/proxy/*` Route Handler |
| `AlertListClient`       | Client Component | `useStomp` + WebSocket                        |

### 可観測性

- **ヘルスチェック**: `GET /api/health` でバックエンド接続状態と応答時間を返却します。
- **エラー監視**: Sentry で React レンダリングエラーと API エラーを収集します。
- **Web Vitals**: `useReportWebVitals` で開発時に Core Web Vitals をログ出力します。

### 認証フロー

1. ログイン: `POST /api/auth/login` → `access_token` / `refresh_token` を httpOnly Cookie に設定
2. Server Component: `cookies().get('access_token')` → Backend 直接 fetch
3. Client Component: `/api/proxy/*` → Route Handler 経由で Backend へ転送（自動リフレッシュ付き）
4. WebSocket: 短寿命チケット方式でトークンを隠蔽

### ミドルウェア

`middleware.ts` で以下を処理します:

- `next-intl` による locale ルーティング（`ja` / `en`、default: `ja`、prefix: `as-needed`）
- 静的アセット・API Route のスキップ
- `access_token` Cookie の存在チェック。未認証時は `/{locale}/login?redirect=...` へリダイレクト

## コーディング規約

- **TypeScript**: `strict: true`。`any` の使用は警告対象（`@typescript-eslint/no-explicit-any: warn`）。未使用変数は警告（アンダースコア始まりは許可）。
- **パスエイリアス**: `@/*` を使用します。
- **インデント・引用符**: 2 スペース、シングルクォート、セミコロン付き。
- **コンポーネント**: 名前付き function export。ファイル名はケバブケース（例: `device-form.tsx`）、コンポーネント名は PascalCase。
- **Server/Client**: `page.tsx` は原則 Server Component。`'use client'` は state/effects/forms/ブラウザ API/TanStack Query 使用時のみ付与します。
- **API クライアント**: Server 用と Client 用を分離します。
  - Server: `features/<domain>/lib/*-api.server.ts` → `fetchFromBackend`
  - Client: `features/<domain>/lib/*-api.client.ts` → `fetchApi`
- **バリデーション**: Zod スキーマは `features/<domain>/schemas/` に配置します。
- **フォーマット**: Prettier 導入済み。`pnpm format` で整形、`pnpm format:check` で確認します。pre-commit でも `prettier --write` が走ります。

## テスト戦略

- **E2E 中心 + 薄いユニット層**: `pnpm test:unit`（`tsx --test "**/*.test.ts"`）で `lib/` 配下のユニットテストを実行します。コンポーネントテスト（Testing Library）は未導入です。
- **テストファイル**: `e2e/specs/*.spec.ts`（auth, dashboard, navigation, layout, products, products-crud, stores, devices, inventory, transactions, alerts, system, security-headers, accessibility）。
- **モック**: `e2e/mocks/mock-server.ts` で Standalone HTTP Server を起動し、Backend API を模倣します。
- **ログイン**: `e2e/fixtures/auth.ts` の `login(page)` ヘルパーを使用します。
- **セレクタ方針**: data-testid 定数を一元管理します。本番コードは `lib/testing/testids.ts`、E2E spec は `e2e/testids.ts` から import します。
- **VRT**: ダッシュボード・商品一覧ページでスクリーンショット比較を実施しています。モックデータは決定論的に生成し、快照の安定性を保っています。
- **アクセシビリティ**: `e2e/specs/accessibility.spec.ts` で `@axe-core/playwright` により WCAG 2 AA 違反を検証しています。
- **カバレッジ**: Playwright 実行時に V8 カバレッジを収集し、閾値を設定しています。
- **レポート**: `e2e/playwright-report/`、`e2e/results.json`、`coverage/`、`test-results/`（トレース・スクリーンショット）が生成されます。これらは `.gitignore` 対象です。

## セキュリティ考慮事項

- **Cookie**: `access_token` / `refresh_token` は `httpOnly`、`sameSite: 'lax'`、本番のみ `secure`。localhost では `secure` を無効化しています。
- **CSP/セキュリティヘッダー**: `next.config.ts` で `Content-Security-Policy`（`report-to` / `report-uri` 付き）、`X-Frame-Options: DENY`、`X-Content-Type-Options: nosniff`、`Referrer-Policy`、`Permissions-Policy`、`Strict-Transport-Security` を設定しています。
- **API Proxy**: ブラウザ JavaScript から Backend トークンを隠蔽するため、Client 向け API は `/api/proxy/*` 経由とします。
- **CSRF 対策**: `/api/auth/csrf` による Double Submit Cookie 方式。状態変更リクエストは `x-csrf-token` ヘッダーで検証します。
- **レート制限**: `/api/auth/login` 等に簡易的な IP ベースのレート制限を適用しています（本番スケールでは Redis 等への置き換えを検討）。
- **WebSocket 認証**: `accessToken` を直接ブラウザに返さず、30 秒 TTL の短寿命チケットを介して交換します。
- **入力検証**: Zod スキーマでクライアント・サーバー双方を検証します。
- **機密情報**: 秘密情報は `.env.local` に保持し、コミットしないでください。

## 環境変数

`.env.example` をコピーして `.env.local` を作成します。アプリケーション起動時に `lib/env/server.ts` / `lib/env/client.ts` で Zod スキーマにより検証されます。必須項目が欠けている場合は起動失敗します。

```env
# Backend API URL (Server-side only)
BACKEND_URL=http://localhost:8080/api/v1

# WebSocket エンドポイント (ブラウザに公開)
NEXT_PUBLIC_WS_ENDPOINT=ws://localhost:8091/ws

# モック API モード (true で有効化)
NEXT_PUBLIC_MOCK_API=false

# ローカルモック認証を強制 (任意)
ENABLE_LOCAL_AUTH_MOCK=true

# 本番チケットストア用 Redis URL (任意)
REDIS_URL=redis://localhost:6379
```

E2E 実行時は `E2E_PORT` / `MOCK_PORT` でポートを上書き可能です（既定: 3002 / 8091）。

## コミット・PR ガイドライン

- **コミットメッセージ**: Conventional Commits スタイルを推奨（例: `feat:`, `refactor:`, `docs:`, `chore:`）。
- **コミット内容**: 1 コミット 1 関心事。命令形で記述します。
- **PR**: 変更内容、影響するルート・機能、関連する Issue/ADR を記載。UI 変更はスクリーンショットを添付。
- **必須確認**: `pnpm lint` と `pnpm build` はパスさせてください。E2E に影響する変更は `pnpm test:e2e` も確認してください。
- **進捗の反映**: 実装をコミットした直後と PR を出した直後に、実装計画の作業状況を更新します（次節を参照）。**実装コミットに進捗更新を混ぜないでください。**

## 実装計画と進捗管理

### plan は常に1本だけ

- 実装計画は `_docs/plan/` に **md と HTML を各1本だけ**置きます。現行は `_docs/plan/plan_0905_features.md` と同名の `.html` です。
- 新しい計画に差し替えるときは、**古い md と HTML を削除**します。過去の計画をリポジトリに残しません（履歴は git にあります）。
- ファイル名は `plan_MMDD_対象名.md`。HTML は同じ階層・同じ名前で拡張子だけ `.html` にします。

### 正本と生成物

| ファイル                                | 位置づけ                                                          |
| --------------------------------------- | ----------------------------------------------------------------- |
| `_docs/plan/plan_*.md` の「作業状況」表 | **進捗の正本。人が書き換えるのはここだけ**                        |
| `_docs/plan/plan_*.html`                | 生成物。`scripts/build_plan_html.py` がアンカー内だけを書き換える |
| `scripts/build_plan_html.py`            | 同期スクリプト（`--sync` / `--check`）                            |

HTML の `<style>` / `<script>` は `~/ai-rules/assets/` が正本です。同期スクリプトはこれらに触れません。

### 状態は5値

`未着手` / `着手中` / `レビュー待ち` / `完了` / `保留` のいずれか。同時に「着手中」にできるユニットは1つまで、「保留」はメモにブロック理由が必須です。

### 更新の手順

```bash
# 1. 実装そのものをコミットする（1ユニット1コミット）
git commit -m "fix(system): route system api clients through fetchApi"

# 2. 作業状況表の該当行を書き換えてから同期する
python3 scripts/build_plan_html.py --sync

# 3. 進捗更新は独立したコミットにする
git commit -m "docs(plan): mark U3 done" -- _docs/plan/
```

PR を出した直後も同様に、残っている「着手中」を実態に合わせて `--sync` し、PR 本文の冒頭に現在のサマリー（`完了 4/16 ／ レビュー待ち U3 ／ 保留 なし`）を貼ります。

### 検査

```bash
python3 scripts/build_plan_html.py --check
```

表記ゆれ・記入漏れ・日付形式・進捗の分母超過・**依存ユニットが未完了のまま先に進んでいないか**・**`--sync` のかけ忘れ**を検出します。コミット前に必ず通してください。

## レビュー対応HTMLレポート

- レビュー指摘対応後にHTMLで対応内容を出力する場合は、`p-html.md` のプロンプト形式に従います。
- HTMLはレビュー指摘ファイルと同じフォルダ階層・同じ名前で、拡張子だけ `.html` に変更して出力します（例: `_review/foo.md` → `_review/foo.html`）。
- 左メニューはカテゴリのみの1階層にし、カテゴリ単位で1ページにします。issue単位の移動は右上固定TOCで行います。
- 各issueは `指摘内容` → `対応理由` → `対応方法` → `主要なコード変更（file単位 / 言語別highlight）` の順に縦並びで記載します。
- 変更ファイルは全件表示します。判断に役立つ主要ファイルはBefore/Afterのcode blockを出し、コメントのみ・文書整合・単純なimport/変数名変更・同一方針の横展開などは、ファイルカードと省略理由だけを出します。
- code blockは修正ファイルの種類に合わせて `language-ts` / `language-java` / `language-go` / `language-vue` / `language-html` を指定し、HTML内で言語別ハイライトが効くようにします。

## アセットベース (Asset Base)

- 本ガイドおよびプロジェクト運用における **アセットベース (Asset Base)** とは、外部ディレクトリ `~/ai-prompt/react`（相対パス: `../ai-prompt/react`）を指します。
- **図面および HTML の出力先規約**:
  - **すべての `drawio` ファイルおよび `html` ファイル** は、アセットベース `../ai-prompt/react`（`~/ai-prompt/react`）配下（例: `../ai-prompt/react/tech-leader-demo/` 等）へ出力・管理します。
  - 構成図やシーケンス図等の図面作成において、ユーザーから特に形式の指定がない場合は、**`.drawio` 形式（Draw.io XML）** で作成・出力します。
- ADR ドキュメントや技術検証資料（`tech-leader-demo/tech-leader-demo.html` / `tech-leader-demo.drawio` など）の正本アセットは、このアセットベース配下で管理・更新します。

## ADR 修正ガイドライン

- **ADR HTML の修正**:
  - 今後、ADR の HTML (`.html`) を修正する場合は、アセットベース `../ai-prompt/react` 配下のファイル（`html/` ディレクトリ内）のみを修正します。本プロジェクト内の `_docs/adr/html/` は直接修正しません。
- **ADR Markdown (MD) の修正**:
  - 今後、ADR の Markdown (`.md`) を修正・更新する場合は、本プロジェクト（`_docs/adr/`）とアセットベース `../ai-prompt/react` の**両方の場所**を同期して修正します。

## HTML シーケンス図 (Mermaid) CSS / UI 仕様ガイドライン

HTML レポートやアセットベースのドキュメント内に Mermaid.js によるシーケンス図を埋め込む際は、以下の CSS/UI 仕様を必ず適用してください：

1. **基本構造**:
   - シーケンス図は `<div class="mermaid-box">` で囲み、内部先頭に浮遊オーバーレイツールバー `<div class="mermaid-floating-toolbar" onclick="event.stopPropagation()">` を配置する。
2. **ディスプレイ画面中央配置 (Display Centering)**:
   - コンテナ (`.mermaid-box`) は `margin: 24px auto; display: flex; flex-direction: column; align-items: center; justify-content: center;` によりカード中央へ均等配置する。
   - SVG 内要素 (`.mermaid svg`) は `margin: 0 auto !important; display: block !important;` を指定し、画面表示領域の中心軸に揃える。
3. **浮遊操作ツールバー (Floating Glassmorphism Toolbar)**:
   - `position: absolute; top: 10px; right: 12px; z-index: 20;`
   - すりガラス背景: `background: rgba(255, 255, 255, 0.88); backdrop-filter: blur(10px);`（ダークモード: `rgba(24, 24, 37, 0.88)`）。
   - 内部に `➕ 拡大`, `➖ 縮小`, `🔄 100%`, `倍率表示(100%)` ボタンを配置し、`onclick="event.stopPropagation()"` でモーダル発動を防止する。
4. **左側見切れ（切れ）防止と拡大仕様**:
   - ホバー時 (`scale(1.65)`) および 100% 超過ズーム時 (`scale > 1.0`) は `transform-origin: left top;` に固定する。
   - 200% 以上へ拡大した際も左端が見切れるのを完全に防ぎ、すべて右方向・下方向へ伸ばして標準ブラウザスクロールで閲覧可能にする。
5. **クリック全画面拡大モーダル**:
   - 図面クリック時に全画面モーダル `<div class="mermaid-modal">` を展開し、`inset: 0; z-index: 10000; backdrop-filter: blur(8px);` で画面中央へ拡大表示する。

## 教材・ドキュメント HTML コンテンツ階層構造ガイドライン

`tech-leader-demo.html` や各種ドキュメント HTML 内で日次テーマ・詳細コンテンツを記述・改訂する際は、以下の **2 階層構造 & コード統合ルール** を必ず適用してください：

1. **ページ内コンテンツの 2 階層構造化 (大カテゴリ ➔ サブ項目)**:
   - フラットに多数の見出し（1〜8など）を並べるのではなく、**1階層目（大カテゴリ/大見出し: `<h3>`）** で内容を論理的にまとめ、その配下に **2階層目（サブ項目/小見出し: `<h4>`）** を配置して詳細を展開する。
   - 各セクションは「基本概念・役割」「問題点・トレードオフ」「通信シーケンス（問題 vs 解決）」「実装・判定基準」などの大カテゴリ（`<h3>`）に集約する。
2. **右側固定 TOC (目次) との自動連動**:
   - HTML 内の目次自動生成スクリプト（`build2LevelTocForTheme`）は、`<h3>` を大項目（レベル1）、その間の `<h4>` / `.block-label` をサブ項目（レベル2）として自動抽出しインデント表示する。
   - 見出しタグ（`<h3>`, `<h4>`）には必ず一意な `id` 属性（例: `id="august-c-0817-cat1"`, `id="august-c-0817-cat1-concepts"`）を付与し、TOC からのアンカー遷移と URL ディープリンクを保証する。
3. **代表コードの該当セクション統合（独立章の廃止と直結配置）**:
   - 代表コードブロックを末尾に独立した大カテゴリ（章）として孤立させず、**1〜3 などの該当する概念説明・シーケンス図・トレードオフ解説の直下（`<h4>` サブ項目）に統合配置**する。
     - 例: ヘッダー一覧の直後に `next.config.ts`、Nonce 伝搬シーケンスの直後に `middleware.ts`、レート制限 Lua の直後に `lib/security/rate-limit.ts`、CSRF 割り印基礎の直後に `lib/security/csrf.ts`、ランタイム検証シーケンスの直後に `lib/api/client.ts`。
   - 各コードブロックの前には必ず **【処理フロー】（入力 ➔ 処理 ➔ 出力）の日本語 3 行解説** を付与し、初学者の可読性を担保する。
   - 最終章は「テックリード自己診断チェックリスト / 現場レビュー基準 / 残余リスク管理」などの総括・意思決定基準に専念させる。

## 既知の課題と注意点

- **Prettier / Husky**: Prettier・husky・commitlint は導入済みです。pre-commit 時に `eslint --fix` と `prettier --write` が実行されます。
- **data-testid**: 本番コードは `lib/testing/testids.ts`、E2E spec は `e2e/testids.ts` から import します（本番コードから `@/e2e/testids` を import するのは ESLint で禁止済み）。ログイン・サイドバー等の主要コンポーネントに実装済みです。今後の画面追加時も継続的に付与してください。
- **Playwright 設定**: ルートの `playwright.config.ts` が有効です。`e2e/playwright.config.ts` は現在使用されていません。
- **CI/CD**: `.github/workflows/ci.yml`（main/develop への push）と `pr-check.yml`（PR）を構築済みです。
- **脆弱性スキャン**: `pnpm audit` スクリプトと `.github/dependabot.yml` を導入済みです。Snyk 等の外部サービス連携は未導入です。
- **next.config.ts**: `reactCompiler: false` を明示設定しています（Next.js 16 移行時は `next lint` の廃止に注意）。

## 関連ドキュメント

- `README.md`: プロジェクト概要、技術スタック比較（Vue 版との差分）
- `CLAUDE.md`: 関連リソース（Backend パス等）
- `_docs/plan/plan_0905_features.md`: **現行の実装計画と進捗（正本。常に1本のみ）**
- `_docs/plan/plan_0905_features.html`: 上記の閲覧用 HTML（生成物）
- `_docs/adr/ADR-*.md`: アーキテクチャ決定記録（ADR-000〜013 の14件）
- `_docs/e2e-test-policy.md`: E2E テスト方針書
- `_review/review_*.md`: レビュー指摘と対応記録

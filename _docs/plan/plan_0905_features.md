# 機能単位実装計画 2026-09-05

作成日: 2026-09-05 / 対象ブランチ: `feature/tech_point` / 実装担当: Kimi

このファイルは**単体で着手できる**ように書いてある。着手前に他のドキュメントを読む必要はない。

---

## 背景

`feature/tech_point` ブランチは README の「Tech Lead 設計ポイント」をほぼ消化し、`_review/review_0719_architecture.claude.md` の指摘42〜47も対応済み。残っているのは以下。

1. **未コミットの巨大な差分**が作業ツリーに残っている（規模は変動するので着手時に `git diff --stat HEAD` と `git status --porcelain` で実測すること）
2. **未解消のレビュー指摘**（48, 49, 0710 #5 / #12 / #25）が指摘単位で散在し、機能単位で「何が未完成か」が分からない
3. **調査で新たに判明した不具合**（system 機能の API クライアント、devices/transactions の導線欠落）

これらを機能単位（ユニット U0〜U15）に整理し直したのが本計画。旧 plan（`plan_0619.md` / `tech-leader-todo.md` / `impl.md`）は内容が完了済みのため削除した。

---

## 前提知識

### 技術スタック

| カテゴリ         | 技術                                   |
| ---------------- | -------------------------------------- |
| フレームワーク   | Next.js 15 (App Router)                |
| UI               | shadcn/ui + Radix UI + Tailwind CSS v4 |
| サーバー状態     | TanStack Query v5                      |
| クライアント状態 | Zustand v5                             |
| フォーム         | React Hook Form + Zod                  |
| 国際化           | next-intl（`ja` / `en`、既定は `ja`）  |
| WebSocket        | @stomp/stompjs                         |
| テスト           | Playwright (E2E) + `tsx --test` (unit) |

パッケージマネージャは **pnpm**。

### Server / Client 境界

```
app/[locale]/(dashboard)/<domain>/page.tsx   ← Server Component
  └─ features/<domain>/lib/*-api.server.ts   ← fetchFromBackend でBackend直接fetch
       └─ initialData として *-table-client.tsx に渡す
            └─ features/<domain>/lib/*-api.client.ts  ← fetchApi で /api/proxy 経由
```

- Server Component は `fetchFromBackend`（`lib/api/server.ts`）
- Client Component は `fetchApi`（`lib/api/client.ts`）。**生の `fetch` は使わない**
- 検索条件・ページングは URL が正本（`useTableQueryParams`）

### 再利用する既存部品（新規に作らないこと）

| 部品                                      | 場所                                  | 役割                                                                                                                         |
| ----------------------------------------- | ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `fetchApi`                                | `lib/api/client.ts`                   | CSRF ヘッダ自動付与 / 401 単一フライトリフレッシュ / timeout 30s / GET・HEAD 限定リトライ / `responseSchema` による Zod 検証 |
| `unwrapApiResponse`                       | `lib/api/result.ts`                   | `{code,msg,data}` エンベロープの解除・Zod 検証・Sentry 通知                                                                  |
| `fetchFromBackend`                        | `lib/api/server.ts`                   | Server Component 用の Backend 直接 fetch                                                                                     |
| `useTableQueryParams` / `positiveInteger` | `lib/hooks/use-table-query-params.ts` | テーブルの検索条件を URL に同期する                                                                                          |
| `TESTIDS` / `testId()`                    | `lib/testing/testids.ts`              | E2E セレクタ。**本番コードから `@/e2e/testids` を import するのは ESLint で禁止済み**                                        |
| `clearClientSession`                      | `lib/auth/session-client.ts`          | ログアウト時のクライアント状態破棄                                                                                           |

### i18n の作法

- Client Component: `const t = useTranslations('<namespace>')`
- Server Component: `const t = await getTranslations('<namespace>')`
- 参照実装: `features/auth/components/login-form.tsx:44-45`
- 文言は `messages/ja.json` / `messages/en.json`。**両方に同じキーを追加する**
- ナビゲーションは `@/i18n/navigation` の `Link` / `useRouter` / `usePathname` を使う（`next/link`・`next/navigation` の直接使用は ESLint で禁止済み）

### E2E の作法

- spec: `e2e/specs/*.spec.ts`
- モック API: `e2e/mocks/mock-server.ts`（`apiResponse()` で `{code:'00000',msg,data}` に包む）
- ログインは `e2e/fixtures/auth.ts` の `login(page)` を使う
- セレクタは `data-testid` 優先（`e2e/testids.ts` から import）

---

## ユニット一覧

定義（着手中に書き換えない表）。

| #   | ユニット                     | 種別          | 主対象                                                      | 依存    |
| --- | ---------------------------- | ------------- | ----------------------------------------------------------- | ------- |
| U0  | 作業ツリーの確定             | 整理          | 未コミットの作業ツリー全体                                  | -       |
| U1  | import 配置の是正            | 品質(指摘49)  | `lib/api/result.ts`, `eslint.config.mjs`                    | U0      |
| U2  | E2E 非決定性の解消           | 品質(指摘48)  | `e2e/specs/{dashboard,stores,devices,transactions}.spec.ts` | U0      |
| U3  | system API クライアント統一  | 不具合修正    | `features/system/lib/*-api.client.ts` 6本                   | U0      |
| U4  | 辞書項目（dict items）画面   | 機能追加      | `app/[locale]/(dashboard)/system/dict/[dictCode]/`          | U3      |
| U5  | devices / transactions 導線  | 機能追加      | `components/layout/sidebar.tsx`                             | U0      |
| U6  | i18n: products（基準実装）   | i18n(指摘25)  | `features/products/`                                        | U0      |
| U7  | i18n: stores                 | i18n          | `features/stores/`                                          | U6      |
| U8  | i18n: devices                | i18n          | `features/devices/`                                         | U6      |
| U9  | i18n: inventory              | i18n          | `features/inventory/`                                       | U6      |
| U10 | i18n: transactions           | i18n          | `features/transactions/`                                    | U6      |
| U11 | i18n: alerts                 | i18n          | `features/alerts/`                                          | U6      |
| U12 | i18n: dashboard              | i18n          | `features/dashboard/`                                       | U2, U6  |
| U13 | i18n: system                 | i18n          | `features/system/`（23ファイル・最大）                      | U3, U6  |
| U14 | feature 間 import 境界の強制 | 品質(0710#12) | `eslint.config.mjs`, `features/*/index.ts`                  | U6〜U13 |
| U15 | WS チケットの残リスク明文化  | 設計(0710#5)  | `_docs/adr/ADR-005-stomp-realtime.md`                       | -       |

---

## 作業状況

**この表が進捗の正本。** 更新のタイミングは「実装をコミットした直後」と「PR を出した直後」。手順は下の「更新フロー」を参照。

| #   | 状態   | 進捗 | 更新日 | メモ |
| --- | ------ | ---- | ------ | ---- |
| U0  | 未着手 | 0/12 | -      |      |
| U1  | 未着手 | -    | -      |      |
| U2  | 未着手 | -    | -      |      |
| U3  | 未着手 | 0/6  | -      |      |
| U4  | 未着手 | -    | -      |      |
| U5  | 未着手 | -    | -      |      |
| U6  | 未着手 | -    | -      |      |
| U7  | 未着手 | -    | -      |      |
| U8  | 未着手 | -    | -      |      |
| U9  | 未着手 | -    | -      |      |
| U10 | 未着手 | -    | -      |      |
| U11 | 未着手 | -    | -      |      |
| U12 | 未着手 | -    | -      |      |
| U13 | 未着手 | 0/6  | -      |      |
| U14 | 未着手 | -    | -      |      |
| U15 | 未着手 | -    | -      |      |

### 状態の定義

| 状態         | 意味                                         | 次にすること                       |
| ------------ | -------------------------------------------- | ---------------------------------- |
| 未着手       | 手を付けていない                             | 依存ユニットの完了を待つ           |
| 着手中       | 作業中                                       | メモに「いま何をしているか」を書く |
| レビュー待ち | 実装は済んだが受入条件の確認が終わっていない | 受入条件を上から順に潰す           |
| 完了         | 受入条件をすべて満たし、コミット済み         | 次のユニットへ                     |
| 保留         | ブロックされて進められない                   | **メモにブロック理由を必ず書く**   |

### 記入ルール

- **状態**: 上表の5語のいずれか。それ以外を書かない
- **進捗**: サブタスクがあるユニットのみ `済/全` 形式（U0 は12コミット、U3 は6ファイル、U13 は6機能）。無ければ `-`
- **更新日**: `YYYY-MM-DD`。状態を変えた日
- **メモ**: 着手中なら作業内容、保留ならブロック理由。完了時は空でよい
- 同時に「着手中」にするユニットは**1つまで**。並行して進めない

### 更新フロー

状態更新は**実装コミットに混ぜない**。実装の差分と進捗メモが同じコミットに入ると、レビュー時に本質的な変更が埋もれる。

**1. ユニットに着手するとき**

```bash
# 作業状況表: 該当行を「着手中」にし、更新日とメモ（いま何をしているか）を書く
python3 scripts/build_plan_html.py --sync
git commit -m "docs(plan): start U3" -- _docs/plan/
```

**2. 実装をコミットした直後**

```bash
# まず実装そのものをコミットする（1ユニット1コミット）
git commit -m "fix(system): route system api clients through fetchApi"

# 続けて状態を「レビュー待ち」or「完了」にし、進捗を更新する
python3 scripts/build_plan_html.py --sync
git commit -m "docs(plan): mark U3 done" -- _docs/plan/
```

サブタスクのあるユニット（U0 / U3 / U13）は、途中のコミットごとに進捗だけ進めてよい（`3/12` → `4/12`）。その場合も状態更新は別コミットにする。

**3. PR を出した直後**

- 残っている「着手中」を実態に合わせる（PR に含めたユニットは「レビュー待ち」へ）
- `--sync` してコミットし、PR に push する
- PR 本文の冒頭に現在のサマリーを貼る（例: `完了 4/16 ／ レビュー待ち U3 ／ 保留 なし`）

**4. どのタイミングでも、コミット前に必ず検査する**

```bash
python3 scripts/build_plan_html.py --check
```

`--check` は表記ゆれ・記入漏れ・依存順の違反に加えて、**`--sync` のかけ忘れ（HTML が表と食い違っている状態）** も検出する。

```bash
python3 scripts/build_plan_html.py --sync    # 表を HTML へ反映（prettier 整形まで実行）
```

---

## U0. 作業ツリーの確定

**新規実装を始める前に必ず完了させる。**

### 0-a. まず捨てる変更を戻す（コミットしてはいけない差分）

作業ツリーには**デバッグ用の残骸**が混ざっている。分割コミットの前に戻すこと。

| 対象                                                    | 内容                                                                     | 対応                                                                          |
| ------------------------------------------------------- | ------------------------------------------------------------------------ | ----------------------------------------------------------------------------- |
| `features/products/hooks/use-products.ts`               | `console.log` 10箇所（`[useProducts Hook]` 等）＋未使用 import `Product` | デバッグ行を全て削除し、HEAD の状態に戻す                                     |
| `features/products/components/product-table-client.tsx` | `console.log` 3箇所（`[ProductTableClient]` 等）                         | 同上。ただし `catch (error)` → `console.error` への変更は残してよいか判断する |
| `app/[locale]/(dashboard)/products/page.tsx`            | `{ searchParams }` → `{searchParams}` の整形崩れのみ                     | HEAD に戻す                                                                   |

確認コマンド:

```bash
npx next lint --file features/products/hooks/use-products.ts --file features/products/components/product-table-client.tsx
```

戻す前は `no-console` 警告が13件出る（`eslint.config.mjs` の `no-console` は `allow: ['error']`）。**U1 の受入条件「warning 0」はこれを戻さないと満たせない。**

### 0-b. 分割コミット

残りを以下の粒度で分割コミットする。

| #   | コミットメッセージ                                                     | 含めるファイル                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| --- | ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | `feat(deploy): add standalone build, Dockerfile and liveness endpoint` | `Dockerfile`, `.dockerignore`, `next.config.ts`, `app/api/live/route.ts`, `lib/cache/redis.ts`, `lib/security/rate-limit.ts`, `lib/ws/ticket-store.ts`, **`app/api/ws/connect/route.ts`**（ticket-store の async 化に追随）, `app/api/auth/ws-ticket/route.ts`, `lib/env/server.ts`, `.env.example`, `_docs/adr/ADR-012-container-deployment.md`                                                                                                                 |
| 2   | `fix(api): limit network retry to idempotent methods`                  | `lib/api/client.ts`, `lib/api/client.test.ts`                                                                                                                                                                                                                                                                                                                                                                                                                    |
| 3   | `feat(api): validate auth and transaction responses with Zod`          | `lib/api/result.ts`, **`lib/api/server.ts`**, `types/api.ts`, `lib/auth/current-user.ts`, `lib/auth/refresh.ts`, `lib/auth/refresh.test.ts`, `app/api/auth/{login,me,refresh}/route.ts`, `app/api/proxy/[...path]/route.ts`, `features/transactions/schemas/transaction-schema.ts`, `features/transactions/lib/transaction-api.client.ts`, `_docs/adr/ADR-013-api-contract-validation.md`, `scripts/generate-api-types.ts`（削除）                               |
| 4   | `feat(auth): clear client session on logout and add idle timeout`      | `lib/auth/session-client.ts`, `components/providers/session-lifecycle.tsx`, `components/providers/query-provider.tsx`, `components/layout/header.tsx`, `features/alerts/store/*`                                                                                                                                                                                                                                                                                 |
| 5   | `fix(store): avoid hydration mismatch with skipHydration`              | `components/providers/app-store-hydration.tsx`, `store/app-store.ts`, `components/layout/sidebar.tsx`, `components/layout/main-content.tsx`, **`app/[locale]/(dashboard)/layout.tsx`**（`AppStoreHydration` のマウント）, **`e2e/specs/layout.spec.ts`**（折りたたみ復元・hydration エラー検証）                                                                                                                                                                 |
| 6   | `fix(auth): reject unsafe redirect targets on login`                   | **`features/auth/components/login-form.tsx`**（`getSafeRedirectUrl` によるオープンリダイレクト対策）                                                                                                                                                                                                                                                                                                                                                             |
| 7   | `ci: run unit and e2e tests in pipelines`                              | `.github/workflows/ci.yml`, `.github/workflows/pr-check.yml`, `package.json`, `.codex/agents/test-runner.toml`                                                                                                                                                                                                                                                                                                                                                   |
| 8   | `feat(inventory): add inventory registration page`                     | `app/[locale]/(dashboard)/inventory/new/`, `features/inventory/components/inventory-form.tsx`, `features/inventory/schemas/inventory-schema.ts`, `features/inventory/components/inventory-table-client.tsx`, `lib/testing/testids.ts`, `e2e/specs/inventory.spec.ts`                                                                                                                                                                                             |
| 9   | `test: add unit tests and navigation e2e coverage`                     | `lib/auth/authorization.test.ts`, `lib/auth/session-client.test.ts`, `lib/security/csrf.test.ts`, `lib/security/csrf.ts`, **`e2e/specs/navigation.spec.ts`**                                                                                                                                                                                                                                                                                                     |
| 10  | `docs: update ADR, README and review records`                          | 残りのドキュメント（`_docs/adr/*.md`, `_docs/rule/`, `_docs/architecture_guide.drawio`, `_docs/認証認可.drawio`, **`_docs/architecture_guide_png/`**, **`_docs/stich-code.html`（削除・約10,900行）**, `README.md`, `CONTRIBUTING.md`, `_review/*`, `scripts/build_adr_html.py`, **`.gitignore`**（`_review` の html 許可リスト更新）, **`public/.gitkeep`**, `TODO-feature-todo.md`（削除））。※ `AGENTS.md` は進捗管理ルールの追記時にコミット済みなので対象外 |

補足:

- `pnpm-lock.yaml` は依存を変えたコミット（1・3・7）に含める
- `.next/` `test-results/` `coverage/` が `.gitignore` 済みか確認する
- **上表で帰属が決まらないファイルが残ったら、`docs:` コミットに流し込まず内容を確認して適切なコミットを追加する**（1コミット1関心事）
- 最終的に `git status` にファイルが1件も残らない状態にする

**受入条件**

- `git status` がクリーン
- `pnpm lint` / `pnpm typecheck` / `pnpm test:unit` が通る

---

## U1. import 配置の是正（レビュー指摘49）

`lib/api/result.ts` の末尾（71-72行目付近）に `import * as Sentry from '@sentry/nextjs';` と `import type { z } from 'zod';` がある。ES モジュールの hoisting により動作はするが、依存が一目で分からない。

**実装内容**

- 2つの import をファイル先頭へ移動する
- `eslint.config.mjs` に `import/first` 相当のルールを追加して再発を機械的に防ぐ（`eslint-plugin-import` が未導入なら `pnpm add -D eslint-plugin-import` で導入し、flat config に組み込む）
- `_review/review_0719_architecture.claude.md` の**末尾**に、指摘49の対応ブロックを追記する（形式は本ファイル末尾の「レビュー記録の書式」を参照）

**受入条件**

- `pnpm lint` が warning 0 で通る

**コミット**: `fix(api): move imports to top of result.ts and enforce import/first`

---

## U2. E2E 非決定性の解消（レビュー指摘48）

CI が E2E をマージゲート化したため、既存テストの非決定性が「ときどき赤くなる CI」として顕在化する。対象は4テスト。

### 2-1. dashboard の VRT（`e2e/specs/dashboard.spec.ts:15-21`）

`features/dashboard/components/welcome-message.tsx` の `getGreeting()` が実行時刻で「おはようございます / こんにちは / こんばんは」を切り替える。アラートの相対時刻表示（「N時間前」）も揺れる。

- `page.clock.setFixedTime()` で時刻を固定する（Playwright は `^1.45.0` 導入済みで利用可能）
- 固定しきれない要素は `toHaveScreenshot` の `mask` オプションで除外する
- なお相対時刻の元データ（`e2e/mocks/handlers.ts:213` の `mockAlerts[].createdAt`）は `'2026-05-26T10:00:00'` の**固定文字列**なので、揺れているのはブラウザ側の「現在時刻」だけ。`setFixedTime()` で止まるはず。mock 側に動的な `new Date()` があるのは作成・更新レスポンス（`mock-server.ts:284` 等）で、VRT 対象の一覧表示には効かない
- スナップショットの更新が必要なら `pnpm exec playwright test --update-snapshots` を実行し、**差分画像を目視して意図どおりの差分だけであることを確認する**

### 2-2. フィルタのリセット（`stores.spec.ts:18-26`, `devices.spec.ts:32`, `transactions.spec.ts:33-41`）

リセットクリック後の `toHaveURL` が間欠的にタイムアウトする。原因は `lib/hooks/use-table-query-params.ts` が `startTransition` 内で `router.replace()` を呼ぶため、クリック直後のアサーションと競合すること。

- 検索実行後の URL 反映完了を待ってからリセットをクリックする
- またはリセット後の期待状態を URL だけでなくテーブル内容でも検証する
- **`timeout` の延長で誤魔化さない**

### 共通

- 対応後、`_review/review_0719_architecture.claude.md` の末尾に指摘48の対応ブロックを追記する

**受入条件**

- 対象4テストを**3回連続**で実行して全て green

```bash
CI=true pnpm exec playwright test e2e/specs/dashboard.spec.ts e2e/specs/stores.spec.ts e2e/specs/devices.spec.ts e2e/specs/transactions.spec.ts
```

**コミット**: `test(e2e): fix flaky VRT and filter reset assertions`

---

## U3. system API クライアントの `fetchApi` 統一（不具合修正）

### 問題

`features/system/lib/` の6ファイル（`user-api.client.ts` / `role-api.client.ts` / `menu-api.client.ts` / `dept-api.client.ts` / `dict-api.client.ts` / `log-api.client.ts`）が `fetchApi` を使わず**生の `fetch`** を呼んでいる。他の feature（products / stores / devices / inventory / transactions）は全て `fetchApi` を使っており、system だけが例外。

これにより以下が起きている。

1. **変更系が 403 になる**: `app/api/proxy/[...path]/route.ts:48-55` は GET / HEAD 以外で `x-csrf-token` ヘッダを検証する。生 `fetch` はこのヘッダを付けないため、system 管理画面の作成・更新・削除は `{"error":"Invalid CSRF token","code":"CSRF_INVALID"}` で失敗する
2. **エンベロープが解除されない**: `fetchApi` は `{code,msg,data}` から `data` を取り出して返すが、生 `fetch` の `res.json()` はエンベロープごと返す。型宣言（`Promise<UserPageResult>` 等）と実際の戻り値が食い違っている。特に `features/system/components/menu-table-client.tsx:60` と `dept-table-client.tsx:75` は `useMenus` / `useDepts` の戻り値を `displayData` として `.length` / `.map()` するため、ハイドレーション後に `displayData.map is not a function` で壊れる可能性が高い
3. 401 自動リフレッシュ・timeout・Sentry 通知も効かない

### 実装内容

- 6ファイル全てを `fetchApi` 経由に書き換える。**参照実装: `features/products/lib/product-api.client.ts`**
  - `fetchApi<T>(path, { method, body })` に置き換える。`body` は `JSON.stringify` 不要（`fetchApi` が行う）
  - `headers: {'Content-Type': 'application/json'}` の手書きは不要
  - `if (!res.ok) throw new Error(...)` は不要（`fetchApi` が `ApiError` を投げる）
- 書き換え後、`menu-table-client.tsx` / `dept-table-client.tsx` の `displayData` が配列として扱えることを**実機で確認する**（`pnpm dev:all` で `/system/menu` `/system/dept` を開き、コンソールにエラーが出ないこと）
- `dict-table-client.tsx:75` / `role-table-client.tsx:64` / `user-table-client.tsx:78` / `log-table-client.tsx:81` は `const displayData = initialData` で client hook を使っていない。**このユニットでは挙動を変えない**（検索・ページングは URL 経由の Server 再取得で成立している）。統一の要否は U13 で判断する

### 受入条件

- `/system/user` `/system/role` `/system/menu` `/system/dept` `/system/dict` `/system/log` を開き、ブラウザコンソールにエラーが出ない
- 各画面で作成 → 更新 → 削除を1周し、403 が出ない
- `e2e/specs/system.spec.ts` に「作成が成功する」ケースを最低1つ追加する
  - モック側の POST/PUT/DELETE ハンドラは `/users`（`mock-server.ts:687`）`/roles`（`:785`）`/menus`（`:853`）`/depts`（`:967`）`/dicts`（`:1037`）に**既に存在する**ので追加不要
  - このテストで確かめたい本質は「`fetchApi` が付ける `x-csrf-token` が `/api/auth/csrf` → proxy 検証の経路で正しく通ること」。モック整備ではなく CSRF 経路の疎通を見る
- `pnpm test:e2e` の system.spec が green

**コミット**: `fix(system): route system api clients through fetchApi`

---

## U4. 辞書項目（dict items）画面の実装

`features/system/components/dict-table-client.tsx:266-276` の「Items」ボタンが `{/* TODO: 辞書項目ページ実装後に有効化 ... */}` でコメントアウトされている。API・型・フックは既に揃っている。

### 既存の資産

- 型: `features/system/types/dict.ts` の `DictItem` / `DictItemQuery` / `DictItemForm` / `DictItemPageResult`
- Client API: `features/system/lib/dict-api.client.ts` の `getDictItems` / `getDictItem` / `createDictItem` / `updateDictItem` / `deleteDictItems`（**U3 で `fetchApi` 化した後のもの**）
- フック: `features/system/hooks/use-dict.ts` の dict item 系フック
- 遷移先: `dict-table-client.tsx:118` の `handleOpenDictItems` が `/system/dict/${dict.dictCode}?title=...` へ push する

### 実装内容

- `app/[locale]/(dashboard)/system/dict/[dictCode]/page.tsx` を Server Component として追加
  - `features/system/lib/dict-api.server.ts` に items 取得を追加（`fetchFromBackend('dicts/{dictCode}/items?...')`）
  - 取得結果を `initialData` として Client に渡す
- `features/system/components/dict-item-table-client.tsx` を追加（雛形: `dict-table-client.tsx`）
- `features/system/components/dict-item-dialog.tsx` を追加（雛形: `dict-dialog.tsx`）
- `dict-table-client.tsx` の TODO コメントを解除して Items ボタンを有効化
- `lib/testing/testids.ts` に dict item 用の testId を追加
- `e2e/mocks/mock-server.ts` に `/dicts/:dictCode/items` の GET / POST / PUT / DELETE ハンドラを追加
- `e2e/specs/system.spec.ts` に「辞書項目の一覧表示」「辞書項目の作成」テストを追加

### 受入条件

- 辞書一覧の Items から遷移でき、項目の一覧・作成・編集・削除ができる
- `pnpm test:e2e` の system.spec が green

**コミット**: `feat(system): add dictionary item management page`

---

## U5. devices / transactions のナビゲーション導線

`/devices` と `/transactions` はページ・API・E2E とも揃っているのに、`components/layout/sidebar.tsx:50-56` のメイン項目に入っておらず UI から到達できない（`components/layout/header.tsx:37,40` にはパンくず名だけある）。

### 実装内容

- `sidebar.tsx` のメイン項目配列に以下を追加する。文言キー `navigation.devices`（デバイス管理）/ `navigation.transactions`（取引履歴）は ja/en とも既存
  ```
  { titleKey: 'devices', href: '/devices', icon: <lucide アイコン> },
  { titleKey: 'transactions', href: '/transactions', icon: <lucide アイコン> },
  ```
  - 配置は `inventory` の後、`alerts` の前が自然
  - アイコンは `lucide-react` から（例: `Monitor` / `Receipt`）
- 折りたたみ時のツールチップ、`aria-current`、`SIDEBAR_NAV_LINK` の testId は既存ロジックがそのまま効く。念のため確認する
- `e2e/specs/navigation.spec.ts` にサイドバーから両画面へ遷移するケースを追加
- サイドバー項目が増えるため、`e2e/specs/layout.spec.ts` に VRT スナップショットがあれば更新する

### 受入条件

- サイドバーから両画面へ遷移できる
- `navigation.spec.ts` / `layout.spec.ts` が green

**コミット**: `feat(layout): add devices and transactions to sidebar navigation`

---

## U6〜U13. 機能単位の i18n 適用（レビュー0710 指摘25）

`messages/ja.json` / `en.json` には products〜system の文言が既に揃っているのに、`useTranslations` を使っているのは6ファイルだけで、features 配下の画面はほぼ日本語ハードコードのまま。**1機能＝1コミット**で潰していく。

### 共通手順（U6 の products で型を作り、U7 以降は同じ手順を繰り返す）

1. 対象機能配下の `components/` `hooks/` `schemas/` から日本語リテラルを洗い出す
   ```bash
   grep -rn "[ぁ-んァ-ヶ一-龥]" features/<domain> --include="*.tsx" --include="*.ts"
   ```
2. `messages/ja.json` の該当 namespace に既存キーがあれば**再利用する**（新規に作らない）
3. 不足分のみキーを追加する。**`ja.json` と `en.json` に必ず同じキーを追加する**
4. Client Component は `useTranslations('<namespace>')`、Server Component は `getTranslations` を使う（参照: `features/auth/components/login-form.tsx:44-45`）
5. Zod スキーマのエラーメッセージは `validation` namespace に寄せる。スキーマ定義はモジュールスコープなので翻訳関数を直接呼べない。**U6 でどちらかに方式を決め、U7 以降は踏襲する**
   - (a) スキーマはキー名を返し、component 側で `t()` して表示する
   - (b) スキーマを生成する関数を作り、component 側で `t` を渡して組み立てる
6. **既存 E2E がテキスト照合している文言は、ja の値を現行のハードコード文字列と一字一句同じにする**
   - 例: `stores.spec.ts` の「店舗を登録しました」、`system.spec.ts` の「メニューの追加」、`products.spec.ts` / `inventory.spec.ts` のトースト文言
   - 変えざるを得ない場合は spec も同じコミットで直す

### 既存 namespace のキー数（`messages/ja.json`）

`common` 25 / `auth` 16 / `navigation` 14 / `dashboard` 21 / `products` 17 / `stores` 23 / `inventory` 25 / `devices` 19 / `transactions` 13 / `alerts` 14 / `system` 6サブ / `validation` 6 / `format` 6 / `header` 5 / `table` 4

### ユニットごとの規模と補足

| ユニット | 機能         | 対象ファイル数 | 補足                                                                                                                         |
| -------- | ------------ | -------------: | ---------------------------------------------------------------------------------------------------------------------------- |
| U6       | products     |              7 | **基準実装。方式をここで確定させ、`CONTRIBUTING.md` に「i18n の書き方」節を1つ追記する**                                     |
| U7       | stores       |              7 | ステータス表記（稼働中 / メンテナンス中 / 停止中）のキーは既存                                                               |
| U8       | devices      |              7 | U5 でサイドバーに載るので、そのタイミングで表記の整合を取る                                                                  |
| U9       | inventory    |             10 | U0 でコミットする `inventory-form.tsx` / `inventory-schema.ts` の日本語も対象                                                |
| U10      | transactions |              6 | CSV エクスポートのヘッダ文言も対象                                                                                           |
| U11      | alerts       |              4 | STOMP 接続状態の表示文言を含む                                                                                               |
| U12      | dashboard    |              4 | 挨拶文（`welcome-message.tsx` の `getGreeting()`）は U2 の VRT 時刻固定と整合を取る。**ja の文言は変えない**                 |
| U13      | system       |             23 | 最大。user / role / menu / dept / dict / log でさらに分割コミットしてよい。`system` namespace はサブキーが薄いので追加が多い |

### 各ユニットの受入条件

- 対象機能に日本語リテラルが残っていない（コメントを除く）
- `ja.json` と `en.json` のキー構造が一致する
  ```bash
  node -e "const a=require('./messages/ja.json'),b=require('./messages/en.json');const f=(o,p='')=>Object.entries(o).flatMap(([k,v])=>typeof v==='object'?f(v,p+k+'.'):[p+k]);const A=f(a).sort(),B=f(b).sort();console.log(A.length,B.length,JSON.stringify(A.filter(x=>!B.includes(x))),JSON.stringify(B.filter(x=>!A.includes(x))))"
  ```
- **`en.json` の値が日本語のままコピーされていないこと**（キー構造一致チェックでは検出できない）

  ```bash
  node -e "const a=require('./messages/ja.json'),b=require('./messages/en.json');const w=(o,p='')=>Object.entries(o).flatMap(([k,v])=>typeof v==='object'?w(v,p+k+'.'):[[p+k,v]]);const B=Object.fromEntries(w(b));console.log(w(a).filter(([k,v])=>B[k]===v&&/[ぁ-んァ-ヶ一-龥]/.test(v)).map(([k])=>k))"
  ```

  出力が `[]` になること（固有名詞など意図的に同一にするキーは除外理由をコミットメッセージに書く）

- 対象機能の E2E spec が green
- `/en/...` で画面を開いて英語表示になることを目視確認する

**コミット例**: `refactor(products): move hardcoded strings to i18n messages`

---

## U14. feature 間 import 境界の ESLint 強制（レビュー0710 指摘12）

feature 間の依存が無制限になっており、モジュール境界が壊れる。

### 実装内容

- `eslint.config.mjs` の `no-restricted-imports` に、他 feature の深い階層（`@/features/*/components/*` 等）への import を禁止するパターンを追加する。公開 API（`@/features/<domain>`）経由のみ許可する
- 既存の違反を解消する。**判明している違反**: `features/inventory/components/inventory-form.tsx` が `@/features/stores/hooks/use-stores` と `@/features/products/hooks/use-products` を深い階層で import している
- `index.ts` が無い feature（products / auth / alerts / dashboard）に公開 API として `index.ts` を追加し、他 feature が必要とするものだけを re-export する（既に `index.ts` があるのは devices / inventory / stores / system / transactions）

### スコープの但し書き（重要）

0710 指摘12 は**2論点**を含む。

1. ESLint 境界ルールが feature ごとの手動列挙でスケールしない ← **U14 で対応する**
2. Server/Client 境界のカバレッジに穴がある（Client 専用ルールの target が `app/**/page.tsx` のみで `layout.tsx` や `features/*/components/` が対象外）← **U14 のスコープ外**

(2) の実害は限定的で、`lib/api/server.ts:1` に `import 'server-only'` が入っており（`server-only@^0.0.1` 導入済み）、`features/*/lib/*-api.server.ts` 11本はすべて `fetchFromBackend` 経由なので、Client からの import は**推移的にビルド時エラーになる**。残っている穴は ESLint ルール側の表現力だけ。

したがって:

- U14 の範囲で (2) まで対応する場合は、Client 側から server モジュールへの import を禁止するルールを追加する
- 対応しない場合は、**レビュー記録で指摘12を「✅ 対応完了」にせず、(2) を「⚠️ 要対応（別タスク）」として明記する**

- `_review/review_0710_adr-architecture.claude.md` の末尾に指摘12の対応ブロックを追記する

### 受入条件

- `pnpm lint` が通り、意図的な例外（`eslint-disable`）がゼロ
- `pnpm build` が通る

**コミット**: `refactor(features): enforce cross-feature import boundaries`

---

## U15. WS チケット方式の残リスク明文化（レビュー0710 指摘5）

`app/api/ws/connect/route.ts:22` は短寿命チケットを検証した後に**生の accessToken を JS に返している**。短寿命チケット方式で XSS 耐性を上げたはずが、最終的にトークンが JS から読める状態は残っている。恒久対応には Backend 側（チケットのまま STOMP CONNECT を受け付ける等）の改修が必要で、FE 単独では解消できない。

### 実装内容

- `_docs/adr/ADR-005-stomp-realtime.md` に以下を追記する
  - 現状の残リスク（accessToken が JS に露出する）
  - Backend 側に必要な対応
  - 移行条件（いつ・何が揃ったらチケット方式を完結させるか）
- FE 側でできる緩和が未実施なら `features/alerts/hooks/use-stomp.ts` に適用する
  - トークンを長寿命の変数・state に保持せず、取得後すぐ STOMP の `connectHeaders` に渡す
  - 接続確立後は参照を破棄する
- `_review/review_0710_adr-architecture.claude.md` の末尾に指摘5の対応ブロックを追記する

### 受入条件

- ADR-005 に残リスク・Backend 側必要対応・移行条件が明記されている
- `e2e/specs/alerts.spec.ts` が green

**コミット**: `docs(adr): record remaining ws ticket risk and migration conditions`

---

## 共通ルール

- **ブランチ**: `feature/tech_point` で継続する
- **コミット**: 1ユニット＝1コミット、Conventional Commits 形式
  - AI 生成を示す文言・`Co-Authored-By` は**書かない**
  - author / committer は人間の値のままにする（`git config user.name` / `user.email` を変更しない）
- **スコープ**: 1ユニットの範囲を超える「ついで修正」をしない。気付いた別問題は本ファイル末尾の「追加で見つかった課題」に追記して次ユニット化する
- **レビュー記録**: 既存レビュー指摘に対応したら、`_review/` の**元ファイル末尾**に追記する。**新規レビューファイルは作らない**
- **進捗**: 「作業状況」表を更新して `--sync` する。タイミングと手順は同節の「更新フロー」に従う（実装コミットには混ぜない）
- **plan の本数**: この計画は md と HTML を**各1本だけ**維持する。新しい計画に差し替えるときは古い md / HTML を削除する（複数の plan を並存させない）

### レビュー記録の書式

```markdown
## YYYY/MM/DD HH:MM kimi 対応完了

### 対応状況サマリー

| #   | 指摘内容 | 重大度 | 対応状況    |
| --- | -------- | ------ | ----------- |
| 49  | ...      | Low    | ✅ 対応完了 |

### 各指摘の対応詳細

#### 49. xxx ✅

- 変更内容: ...
- 変更ファイル: `path/to/file:line`
- 判断理由: ...
```

ステータス表記: ✅ 対応完了 / ⚠️ 要対応（別タスク）/ ❌ 対応不要（理由必須）

---

## 検証コマンド

静的チェックとユニットテスト:

```bash
pnpm lint && pnpm typecheck && pnpm test:unit
```

ビルド:

```bash
pnpm build
```

E2E フルスイート（本番ビルド + モックサーバーを自動起動する）:

```bash
pnpm test:e2e
```

単一 spec のみ:

```bash
CI=true pnpm exec playwright test e2e/specs/system.spec.ts
```

VRT スナップショット更新:

```bash
pnpm exec playwright test --update-snapshots
```

手動確認（アプリ:3001 + モック API:8091 を同時起動）:

```bash
pnpm dev:all
```

---

## 追加で見つかった課題

作業中に見つかった、現ユニットの範囲外の問題をここに追記する。

- （未記入）

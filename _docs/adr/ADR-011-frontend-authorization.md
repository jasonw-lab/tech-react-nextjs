# ADR-011: フロントエンド認可境界

## ステータス

Accepted (2026-07-14)

## 背景

認証済みであることと、システム管理機能を利用できることは別の判断である。Backend の認可は最終防衛線だが、フロントエンドも無権限ユーザーに管理画面の導線・画面骨格・操作UIを公開しない。

## 決定

- `UserInfo.roles` と `UserInfo.perms` を認可の入力とする。
- `ADMIN`、`SYSTEM_ADMIN`、`*`、`SYSTEM:*`、`SYSTEM:MANAGE` を持つユーザーだけが `/system/*` を利用できる。
- `app/[locale]/(dashboard)/system/layout.tsx` がServer Componentとして一括判定し、無権限時は403相当の画面を表示する。
- サイドバーも同じ `canManageSystem()` でシステム管理メニューを除外する。
- APIの実際の認可は必ずBackendが行う。フロントエンドの判定はUXと露出抑制のためであり、Backendの代替ではない。

## 影響

- `lib/auth/authorization.ts` がロール/権限の共通判定を提供する。
- 画面内の個別操作に権限制御が必要になった場合は同関数を使うClient Component境界を追加する。
- メニューAPIを利用する動的メニューへ移行する場合も、Server側ルートガードは維持する。

## 変更履歴

| 日付       | 内容 |
| ---------- | ---- |
| 2026-07-14 | 初版 |

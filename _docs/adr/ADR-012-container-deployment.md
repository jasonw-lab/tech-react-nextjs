# ADR-012: コンテナデプロイとスケール方針

## ステータス

Accepted (2026-07-19)

## 背景

本番実行形態、水平スケール時の共有状態、liveness/readinessの責務が未定義だった。特にログインのレート制限とWebSocketワンタイムチケットはプロセスメモリにあり、複数replicaでは一貫性を保証できない。

## 決定

- Next.jsの`output: 'standalone'`とmulti-stage `Dockerfile`を本番配布の正本とする。
- コンテナは非rootユーザーで`server.js`を実行し、`PORT=3001`で待ち受ける。
- `/api/live`を依存サービスへ接続しないliveness、`/api/health`をBackend疎通を含むreadinessとする。オーケストレーターの再起動判定には`/api/live`だけを使う。
- `REDIS_URL`設定時、レート制限とWebSocketチケットをRedisで共有する。Redis障害時は整合性を優先してfail closedとし、replicaごとのメモリへ自動退避しない。
- `REDIS_URL`未設定時はin-memory fallbackを許容するが、デプロイは必ず1 replicaに固定する。2 replica以上へ増やす前にRedisを必須設定する。
- セッションCookie自体はクライアント保持であり、現時点でサーバーセッションストアは持たない。

## Probe契約

| パス          | 用途      | 依存確認    | 正常status         |
| ------------- | --------- | ----------- | ------------------ |
| `/api/live`   | liveness  | なし        | 200                |
| `/api/health` | readiness | Backend API | 200、依存障害時503 |

## 運用上の制約

- Redis未設定の環境で水平スケールしてはならない。
- Redis設定済み環境でRedisへ接続できない場合、ログイン制限判定とWSチケット操作は失敗させる。セキュリティ状態をreplica間で分岐させないためである。
- Backend障害によるreadiness 503をコンテナ再起動の根拠にしない。

## 影響

- ローカル開発と単一replicaの検証環境はRedisなしで動作できる。
- 商用の複数replica構成ではRedisが必須依存になる。
- イメージビルド時に必要な環境変数と、実行時秘密情報は分離して注入する。

## 変更履歴

| 日付       | 内容     |
| ---------- | -------- |
| 2026-07-19 | 初版作成 |

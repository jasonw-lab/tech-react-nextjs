# ADR-009: i18nルーティング設計

## ステータス

Accepted (2026-07-10)

## 背景

実装は `next-intl` と `app/[locale]` セグメントを採用している。ルーティング、middleware、リンク生成、E2E の URL 前提に影響する横断的な決定であるため、ADRとして明文化する。

## 決定

`next-intl` を採用し、ロケールは `ja` / `en`、デフォルトは `ja`、`localePrefix: 'as-needed'` とする。

App Router 配下は以下の構成を正とする。

```text
app/
  [locale]/
    (auth)/
      login/
    (dashboard)/
      products/
      stores/
      devices/
      inventory/
      transactions/
      alerts/
      system/
```

middleware は `next-intl` middleware と認証チェックを合成する。API Route と静的アセットは middleware の認証対象外とし、各 Route Handler 側で必要な検証を行う。

Client Component の画面遷移は `@/i18n/navigation` の `Link` / `useRouter` / `usePathname` / `redirect` を使う。`next/navigation` の `useSearchParams` と `notFound` はロケール非依存のため利用可とする。

### `@/i18n/navigation` を採用する理由

1. **ロケール（`ja` / `en`）の自動維持と補完**
   - `next/navigation` や `next/link` では遷移時に現在のロケール情報が失われ、デフォルト言語にフォールバックしたり手動で URL 先頭に `/${locale}` を付加する必要が生じる。
   - `@/i18n/navigation` のフック・コンポーネントを使用することで、設定された `routing`（`locales`, `defaultLocale`, `localePrefix`）に基づき、現在選択されているロケールが自動的に維持・補完される。
2. **コードの簡素化（ロケール非依存なパス記述）**
   - `Link` や `router.push` に渡すパスを常に `/products` のようなアプリ共通の相対/絶対パスで記述でき、ロケール文字列の結合処理が不要になる。
3. **`usePathname` の戻り値の正規化**
   - `next/navigation` の `usePathname()` はブラウザの表示 URL（例: `/en/products`）を返すが、`@/i18n/navigation` の `usePathname()` はロケール部分を除去した共通パス（例: `/products`）を返す。
   - これにより、サイドバーのアクティブリンク判定などで言語ごとのプレフィックスを考慮せず `pathname === '/products'` とシンプルに記述できる。
4. **ESLint による一元的な誤用防止**
   - `eslint.config.mjs` の `no-restricted-imports` ルールにより `next/link` および `next/navigation` の `useRouter` / `usePathname` のインポートを禁止し、誤ったナビゲーションの実装を仕組みで防止する。

### コードサンプル比較

#### 1. ナビゲーション（`Link` / `useRouter`）

```tsx
// ❌ next/navigation & next/link の場合（ロケール手動管理・脱落リスクあり）
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';

export function HeaderNav() {
  const router = useRouter();
  const locale = useLocale();

  const handleNavigate = () => {
    // 毎回 `/${locale}` を手動で組み立てる必要がある
    router.push(`/${locale}/products`);
  };

  return (
    <nav>
      <Link href={`/${locale}/stores`}>店舗一覧</Link>
      <button onClick={handleNavigate}>商品一覧へ</button>
    </nav>
  );
}

// ⭕️ @/i18n/navigation の場合（自動ロケール維持・直感的なパス記述）
import { Link, useRouter } from '@/i18n/navigation';

export function HeaderNav() {
  const router = useRouter();

  const handleNavigate = () => {
    // ロケール指定不要！自動的に現在のロケール（例: /en/products）へ遷移
    router.push('/products');
  };

  return (
    <nav>
      <Link href="/stores">店舗一覧</Link>
      <button onClick={handleNavigate}>商品一覧へ</button>
    </nav>
  );
}
```

#### 2. アクティブ判定（`usePathname`）

```tsx
// ❌ next/navigation の場合（生URLが返るため判定が複雑）
import { usePathname } from 'next/navigation';
import { useLocale } from 'next-intl';

export function SidebarItem() {
  const rawPathname = usePathname(); // 例: '/en/products'
  const locale = useLocale();

  // ロケールプレフィックスを考慮した判定ロジックが必要
  const isActive = rawPathname === `/${locale}/products` || rawPathname === '/products';

  return <div className={isActive ? 'active' : ''}>商品管理</div>;
}

// ⭕️ @/i18n/navigation の場合（正規化されたパスが返るためシンプル）
import { usePathname } from '@/i18n/navigation';

export function SidebarItem() {
  const pathname = usePathname(); // 例: 言語に関わらず '/products' が返る

  // ロケール非依存でシンプルに判定可能
  const isActive = pathname === '/products';

  return <div className={isActive ? 'active' : ''}>商品管理</div>;
}
```

## 影響

- 非デフォルトロケールでも画面遷移時に locale が維持される。
- ESLint の `no-restricted-imports` で `next/link` と `next/navigation` の `useRouter` / `usePathname` を禁止する。
- `data-testid` は翻訳に依存しないセレクタとして維持する。

## 変更履歴

| 日付       | 内容                                                     |
| ---------- | -------------------------------------------------------- |
| 2026-07-10 | 初版作成                                                 |
| 2026-08-12 | `@/i18n/navigation` 採用理由の詳細とコードサンプルを追記 |

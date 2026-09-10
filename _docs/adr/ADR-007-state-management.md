# ADR-007: 状態管理方針

## ステータス

Accepted (2026-07-10)

## 背景

既存のVue3版フロントエンドではPiniaで全ての状態を一元管理している。Next.js App Router版では、Server ComponentsとClient Componentsの境界が存在し、状態管理の方針を再設計する必要がある。

状態は以下の種類に分類される:

1. **サーバー状態**: APIから取得するデータ（商品一覧、ユーザー情報等）
2. **クライアント状態（グローバル）**: アプリ全体で共有するUI状態（サイドバー開閉、テーマ等）
3. **クライアント状態（ローカル）**: コンポーネント内で完結するUI状態（モーダル開閉等）
4. **フォーム状態**: フォーム入力値・バリデーション
5. **URL状態**: 検索条件、ページネーション

## 検討した選択肢

### 選択肢1: 状態種別ごとに最適なライブラリを選択（採用）

- サーバー状態: TanStack Query
- クライアント状態: Zustand
- フォーム状態: React Hook Form
- URL状態: nuqs or useSearchParams

### 選択肢2: 統一的な状態管理（Redux Toolkit）

- RTK Query + Redux Slicesで全状態を管理

### 選択肢3: React標準のみ

- useState, useReducer, useContext

### 選択肢4: Jotai（アトミック状態管理）

- アトム単位で状態を分割

## 決定

**状態種別ごとに最適なライブラリを選択（選択肢1）を採用する。**

具体的には:

- **サーバー状態**: TanStack Query v5
- **クライアント状態**: Zustand v5
- **フォーム状態**: React Hook Form v7 + Zod
- **URL状態**: `useSearchParams`（読み取り）+ `@/i18n/navigation` の `useRouter`（更新）を `lib/hooks/use-table-query-params.ts` に集約

バージョンは「採用判断時点のメジャーバージョン」を本ADRに記録し、実際に使用する版は `package.json` / `pnpm-lock.yaml` を正本とする（ADR-004と同方針）。

### 採用理由

1. **関心の分離（サーバー状態とクライアント状態の本質的相違）**
   - サーバー状態とクライアント状態は本質的に異なり、求められるライフサイクルやキャッシュ要件が全く異なる。
   - 単一のストア（PiniaやRedux）で一元管理するのではなく、それぞれの特性に最適化されたライブラリとパターンを使い分ける。

2. **サーバー状態のキャッシュ最適化**
   - TanStack Queryはキャッシュ、再検証、楽観的更新を自動化する。
   - Client Component が単独で取得するデータ（詳細・ウィジェット）と mutation を一元管理できる。

3. **バンドルサイズの最小化**
   - Zustand: ~1KB
   - TanStack Query: ~12KB
   - 合計でもRedux Toolkit + RTK Queryより小さい。

4. **App Routerとの相性**
   - Server Component が取得した一覧データと、Client 側の追加取得・mutation を無理なく併用できる。
   - ZustandはClient Component内で自然に動作する。

### サーバー状態 vs クライアント状態の比較と設計ポイント

#### 1. 本質的に異なる具体的な要因

| 比較軸                         | サーバー状態 (Server State)                                                                            | クライアント状態 (Client State)                                                                                  |
| :----------------------------- | :----------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------- |
| **所有権 (Ownership)**         | **リモートサーバー (DB / バックエンド)**<br>フロント側にあるのは一時的なキャッシュ（スナップショット） | **ブラウザ / フロントエンド**<br>フロント側が唯一の正 (Single Source of Truth)                                   |
| **同期性 (Synchronicity)**     | **非同期 (Asynchronous)**<br>ネットワーク通信・遅延を伴う                                              | **同期 (Synchronous)**<br>ユーザー操作に即座に反応してUIが更新される                                             |
| **時間の経過 (Staleness)**     | **外部要因により時間経過で古くなる (Stale)**<br>他ユーザーの操作やバックエンド処理により変化する       | **明示的な操作がない限り変化しない (Fresh)**<br>ユーザーの入力・トグル等の操作によってのみ変更される             |
| **主な課題・管理の関心事**     | キャッシュ無効化 (Invalidation)、自動再検証 (Revalidation)、重複排除、楽観的更新、エラーハンドリング   | UI同期レスポンス、コンポーネント間状態共有、セッション終了時/ログアウト時の安全なリセット、Hydrationハザード回避 |
| **本プロジェクトでの管理手法** | Server Component `fetch` / TanStack Query v5                                                           | Zustand v5 / React `useState` / React Hook Form / URL                                                            |

#### 2. 各状態における具体的な設計ポイント

1. **Server Component と Client Component の境界最適化（RSC境界）**
   - **一覧表示などの初期表示データ**: Server Component (`fetchFromBackend`) でサーバーサイド取得し props で渡す。TanStack Query の無駄な二次フェッチや Hydration オーバーヘッドを回避する。
   - **動的な詳細取得・Mutation**: Client Component + TanStack Query で管理し、リトライや Sentry 送信を一元化する。

2. **Mutation 実行後の画面更新（`router.refresh()` 連携）**
   - Client Component で Mutation（作成・更新・削除）を行った後、`router.refresh()` を呼び出すことで RSC が持つサーバー描画データを安全に最新化する。

3. **二重管理の排除（URL を Single Source of Truth とする設計）**
   - 検索条件やページ番号などの確定した画面状態を Client State (Zustand/useState) に複製保持せず、**URL のみを唯一の正のソース**とする (`useTableQueryParams` フックの活用)。

4. **端末共有・セキュリティ対策（Zustand Store の `reset()` 契約）**
   - クライアント状態（Zustand）はログアウト時にすべての store を完全に初期化する `reset()` 契約を必須とし、共有端末での情報残留を防ぐ。
   - 永続化（persist）の際は Hydration Mismatch を避けるため `skipHydration: true` と `AppStoreHydration` による描画前復元を採用する。

### 状態分類と管理方法

| 状態種別             | 管理方法               | 配置場所                              | 例                               |
| -------------------- | ---------------------- | ------------------------------------- | -------------------------------- |
| サーバー状態(一覧)   | Server Component fetch | `app/[locale]/(dashboard)/*/page.tsx` | 商品一覧、店舗一覧               |
| サーバー状態(その他) | TanStack Query         | `features/*/hooks/`                   | 詳細取得、mutation、局所データ   |
| グローバルUI状態     | Zustand                | `store/`                              | サイドバー開閉                   |
| 機能固有状態         | Zustand                | `features/*/store/`                   | 受信アラート、WS接続状態         |
| ローカルUI状態       | useState               | コンポーネント内                      | モーダル開閉、フィルタ入力中の値 |
| フォーム状態         | React Hook Form        | コンポーネント内                      | 入力値、バリデーション           |
| URL状態              | `useTableQueryParams`  | `lib/hooks/use-table-query-params.ts` | 検索条件、ページ番号             |

### TanStack Query の設計

**適用範囲**: 一覧の初期表示・再表示は Server Component が担当し、TanStack Query は使わない（ADR-003 2026-07-14改訂）。TanStack Query の担当は以下に限定する。

- 詳細取得・ダッシュボードのウィジェットなど、Client Component が単独で取得するデータ
- すべての mutation（作成・更新・削除）。成功後は `router.refresh()` で RSC が持つ一覧データを更新し、Client 側キャッシュを持つクエリのみ `invalidateQueries` する

```typescript
// features/products/hooks/use-products.ts
// Client Component専用（TanStack Query + Client用API）
'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { productApiClient } from '../lib/product-api.client';
import type { Product, ProductQuery, PageResult } from '../types/product';

// Query Keys
export const productKeys = {
  all: ['products'] as const,
  lists: () => [...productKeys.all, 'list'] as const,
  list: (params: ProductQuery) => [...productKeys.lists(), params] as const,
  details: () => [...productKeys.all, 'detail'] as const,
  detail: (id: number) => [...productKeys.details(), id] as const,
};

// 詳細取得
export function useProduct(id: number) {
  return useQuery({
    queryKey: productKeys.detail(id),
    queryFn: () => productApiClient.getById(id),
    enabled: !!id,
  });
}

// 作成
export function useCreateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: productApiClient.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: productKeys.lists() });
    },
  });
}

// 更新
export function useUpdateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateProductDto }) =>
      productApiClient.update(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: productKeys.lists() });
      queryClient.invalidateQueries({ queryKey: productKeys.detail(id) });
    },
  });
}

// 削除
export function useDeleteProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: productApiClient.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: productKeys.lists() });
    },
  });
}
```

### QueryClient の既定設定と可観測性

```typescript
// components/providers/query-provider.tsx（抜粋）
new QueryClient({
  queryCache: new QueryCache({
    onError: (error, query) => {
      // 表示可能なデータがある背景refetchの失敗は通知しない
      if (query.state.data !== undefined) return;
      Sentry.captureException(error, {
        tags: { source: 'react-query' },
        extra: { queryKey: query.queryKey },
      });
    },
  }),
  mutationCache: new MutationCache({
    onError: (error, variables, _context, mutation) => {
      Sentry.captureException(error, {
        tags: { source: 'react-query-mutation' },
        // variables本体は機密情報混入を避けるため送信しない
        extra: { mutationKey: mutation.options.mutationKey, hasVariables: variables !== undefined },
      });
    },
  }),
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      retry: 1,
      refetchOnWindowFocus: false,
      // エラーはError Boundaryへ投げず、useQueryのisError/errorで表示する
      throwOnError: false,
    },
  },
});
```

- 失敗の**表示**は各コンポーネント、失敗の**通知**は QueryCache / MutationCache に一元化する。個別コンポーネントでの Sentry 送信は行わない。
- エンドポイント名を Sentry のタグに載せたい mutation は `meta: { endpoint }` を指定する。
- Client 側 API レスポンスのランタイム検証は `fetchApi` の `responseSchema`（Zod）で行う。適用範囲は ADR-013 を参照する。

### Server Component から Client Component への初期データ受け渡し

**重要**: Server Component用とClient Component用のAPI関数を分離する（ハイブリッドアプローチ）。

```typescript
// features/products/lib/product-api.server.ts
// Server Component専用（Backend直接fetch）
import { fetchFromBackend } from '@/lib/api/server';
import type { Product, ProductQuery, PageResult } from '../types/product';

export const productApiServer = {
  getPage: (params: ProductQuery) =>
    fetchFromBackend<PageResult<Product>>(
      `retail/products/page?pageNum=${params.pageNum}&pageSize=${params.pageSize}`
    ),

  getById: (id: number) => fetchFromBackend<Product>(`retail/products/${id}`),
};
```

```typescript
// features/products/lib/product-api.client.ts
// Client Component専用（Route Handler経由、相対URL）
// fetchApi が Result<T> のunwrap・401リフレッシュ・CSRF再取得を担当する
import { fetchApi } from '@/lib/api/client';
import type { Product, ProductQuery, ProductPageResult } from '../types/product';

const BASE_URL = '/api/proxy/api/v1/retail/products';

export const productApiClient = {
  getPage: (params: ProductQuery): Promise<ProductPageResult> => {
    const searchParams = new URLSearchParams({
      pageNum: String(params.pageNum),
      pageSize: String(params.pageSize),
    });
    if (params.productName) searchParams.set('productName', params.productName);
    return fetchApi<ProductPageResult>(`${BASE_URL}/page?${searchParams}`);
  },

  getById: (id: number) => fetchApi<Product>(`${BASE_URL}/${id}`),

  // create, update, delete も同様（method / body を指定）
};
```

```typescript
// app/[locale]/(dashboard)/products/page.tsx
// URL(searchParams) → Server Component fetch → props の一方向。
// dehydrate / HydrationBoundary は使わない（一覧はClient側で再取得しないため）
import { Suspense } from 'react';
import { productApiServer } from '@/features/products/lib/product-api.server';
import { ProductTableClient } from '@/features/products/components/product-table-client';

interface ProductsPageProps {
  searchParams: Promise<{ page?: string; search?: string; category?: string }>;
}

async function ProductTable({ searchParams }: ProductsPageProps) {
  const params = await searchParams;

  // Client側 serializer と同じキー（page / search / category）を解釈する
  const initialData = await productApiServer.getPage({
    pageNum: Number(params.page) || 1,
    pageSize: 10,
    productName: params.search || undefined,
    categoryId: params.category ? Number(params.category) || undefined : undefined,
  });

  return <ProductTableClient initialData={initialData} />;
}

export default function ProductsPage({ searchParams }: ProductsPageProps) {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">商品管理</h1>
      {/* シェルを先行描画し、データ取得部分だけstreamingする（ADR-003） */}
      <Suspense fallback={<div className="h-80 animate-pulse rounded-md bg-muted" />}>
        <ProductTable searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
```

**ルール**:

- Server Componentから `*.client.ts` / `hooks/` をimportしない
- Server ComponentはBackend直接fetch（ハイブリッドアプローチ、ADR-002参照）
- 一覧データは props で渡し、Client Component は同じ一覧を TanStack Query で取り直さない。検索条件・ページ変更はURL更新（=RSC再実行）で反映し、mutation後は `router.refresh()` を使う
- `page.tsx` のクエリ解析キーと Client 側 serializer のキーは常に一致させる（フィルタ追加時は両方を同時に変更する）

### Zustand の設計

**共通ルール**:

- すべての store は `reset()` を持つ。ログアウト・セッション終了時に `lib/auth/session-client.ts` の `clearClientSession()` が全 store を reset し、persist storage も破棄する（共有端末対策、ADR-002参照）
- persist は「復元されなくても業務が成立するUI設定」に限定する。認証情報・サーバーデータは persist しない
- persist する状態がレイアウトに影響する場合は `skipHydration: true` とし、マウント後に手動 rehydrate する（下記）

```typescript
// store/app-store.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AppState {
  sidebarOpen: boolean;
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  toggleSidebarCollapse: () => void;
  setSidebarOpen: (open: boolean) => void;
  reset: () => void;
}

const initialAppState = {
  sidebarOpen: true,
  sidebarCollapsed: false,
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      ...initialAppState,
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      toggleSidebarCollapse: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      reset: () => set(initialAppState),
    }),
    {
      name: 'app-store',
      partialize: (state) => ({ sidebarCollapsed: state.sidebarCollapsed }),
      // サイドバー幅はレイアウト全体に影響するため、store生成時の自動復元をしない
      skipHydration: true,
    }
  )
);
```

#### persist の hydration 方針

`sidebarCollapsed` はサイドバー幅（`w-16` / `w-64`）とメイン領域のマージンを決めるため、SSR初期値（`false`）とlocalStorage復元値が食い違うと hydration mismatch とレイアウトのちらつきを起こす。

対策として `skipHydration: true` で自動復元を止め、マウント後に rehydrate する専用コンポーネントを dashboard layout に置く。

```tsx
// components/providers/app-store-hydration.tsx
'use client';

const useHydrationEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export function AppStoreHydration() {
  // layout effect なのでブラウザの描画前に復元値が反映される
  useHydrationEffect(() => {
    void useAppStore.persist.rehydrate();
  }, []);

  return null;
}
```

- 初回クライアントレンダリングはSSRと同じ既定値になるため、mismatch は発生しない
- 復元は paint 前の layout effect で行うため、折りたたみ状態のちらつきも発生しない
- SSR時点で復元値が必要になる状態（初期表示の内容そのものが変わる等）が出てきた場合は、Cookie永続化 + Server Componentからの受け渡し（per-request store）へ移行する。localStorage persist ではその要件は満たせない

```typescript
// features/alerts/store/alert-store.ts
import { create } from 'zustand';
import type { Alert } from '../types/alert';

// unreadCount は保持配列からの導出値。加算・減算で持たない
function countUnread(alerts: Alert[]): number {
  return alerts.filter((alert) => !alert.read).length;
}

interface AlertState {
  alerts: Alert[];
  unreadCount: number;
  addAlert: (alert: Alert) => void;
  markAsRead: (id: string) => void;
  setAlerts: (alerts: Alert[]) => void;
  clearAll: () => void;
  reset: () => void;
}

export const useAlertStore = create<AlertState>((set) => ({
  alerts: [],
  unreadCount: 0,

  addAlert: (alert) =>
    set((state) => {
      // STOMP再配信による重複受信を排除してから先頭に積む
      const withoutDuplicate = state.alerts.filter((item) => item.id !== alert.id);
      const alerts = [alert, ...withoutDuplicate].slice(0, 100); // 最新100件

      return { alerts, unreadCount: countUnread(alerts) };
    }),

  markAsRead: (id) =>
    set((state) => {
      const alerts = state.alerts.map((a) => (a.id === id ? { ...a, read: true } : a));

      return { alerts, unreadCount: countUnread(alerts) };
    }),

  // 再接続後のREST再同期で使う（ADR-005）
  setAlerts: (alerts) => set({ alerts, unreadCount: countUnread(alerts) }),

  clearAll: () => set({ alerts: [], unreadCount: 0 }),
  reset: () => set({ alerts: [], unreadCount: 0 }),
}));
```

WebSocketの接続状態（`isConnected` / `reconnectCount`）は `features/alerts/store/connection-store.ts` に分離し、切断バナー・手動再接続UIの表示に使う。サーバーデータではないため TanStack Query では持たない。

### React Hook Form + Zod の設計

```typescript
// features/products/schemas/product-schema.ts
import { z } from 'zod';

export const productFormSchema = z.object({
  productCode: z.string().min(1, '商品コードは必須です'),
  productName: z.string().min(1, '商品名は必須です').max(100),
  categoryId: z.number().min(1, 'カテゴリを選択してください'),
  unitPrice: z.number().min(0, '価格は0以上で入力してください'),
  description: z.string().max(500).optional(),
});

export type ProductFormValues = z.infer<typeof productFormSchema>;
```

```typescript
// features/products/components/product-form.tsx
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { productFormSchema, type ProductFormValues } from '../schemas/product-schema';
import { useCreateProduct, useUpdateProduct } from '../hooks/use-products';
import { Form, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface Props {
  defaultValues?: Partial<ProductFormValues>;
  productId?: number;
  onSuccess?: () => void;
}

export function ProductForm({ defaultValues, productId, onSuccess }: Props) {
  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      productCode: '',
      productName: '',
      categoryId: 0,
      unitPrice: 0,
      description: '',
      ...defaultValues,
    },
  });

  const createMutation = useCreateProduct();
  const updateMutation = useUpdateProduct();

  const onSubmit = async (values: ProductFormValues) => {
    if (productId) {
      await updateMutation.mutateAsync({ id: productId, data: values });
    } else {
      await createMutation.mutateAsync(values);
    }
    onSuccess?.();
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="productCode"
          render={({ field }) => (
            <FormItem>
              <FormLabel>商品コード</FormLabel>
              <Input {...field} />
              <FormMessage />
            </FormItem>
          )}
        />
        {/* ... other fields */}
        <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
          {productId ? '更新' : '作成'}
        </Button>
      </form>
    </Form>
  );
}
```

### URL状態の設計

確定した検索条件・ページ番号はURLだけを single source of truth とする。画面ごとに個別フックを書かず、共通フック `useTableQueryParams` に parse / serialize を渡す形で全一覧に展開する（画面追加時に同じ不具合を複製しないため）。

```typescript
// lib/hooks/use-table-query-params.ts
'use client';

import { useSearchParams, type ReadonlyURLSearchParams } from 'next/navigation';
// 遷移は locale-aware router を使う（ADR-009）
import { usePathname, useRouter } from '@/i18n/navigation';

export function useTableQueryParams<T>(
  parse: (searchParams: ReadonlyURLSearchParams) => T,
  serialize: (params: T) => URLSearchParams
): { params: T; isPending: boolean; push: (next: T) => void; replace: (next: T) => void } {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // URLが唯一の入力。ブラウザバック・リロード・共有URLで同じ状態を復元する
  const params = useMemo(() => parse(searchParams), [parse, searchParams]);

  const navigate = useCallback(
    (next: T, replace: boolean) => {
      const query = serialize(next).toString();
      const href = query ? `${pathname}?${query}` : pathname;

      startTransition(() => {
        if (replace) router.replace(href);
        else router.push(href);
      });
    },
    [pathname, router, serialize]
  );

  return {
    params,
    isPending,
    push: useCallback((next: T) => navigate(next, false), [navigate]),
    replace: useCallback((next: T) => navigate(next, true), [navigate]),
  };
}
```

```typescript
// features/products/components/product-table-client.tsx（抜粋）
function parseProductQuery(searchParams: ReadonlyURLSearchParams): ProductQuery {
  const category = searchParams.get('category');
  return {
    pageNum: positiveInteger(searchParams.get('page'), 1),
    pageSize: 10,
    productName: searchParams.get('search') || undefined,
    categoryId: category ? positiveInteger(category, 1) : undefined,
  };
}

function serializeProductQuery(params: ProductQuery): URLSearchParams {
  const searchParams = new URLSearchParams();
  // 既定値はURLに書かない（正規化して共有URLを安定させる）
  if (params.pageNum > 1) searchParams.set('page', String(params.pageNum));
  if (params.productName) searchParams.set('search', params.productName);
  if (params.categoryId) searchParams.set('category', String(params.categoryId));
  return searchParams;
}

export function ProductTableClient({ initialData }: { initialData: ProductPageResult }) {
  const { params, push, replace, isPending } = useTableQueryParams(
    parseProductQuery,
    serializeProductQuery
  );
  // 入力中のフィルタ値だけがローカル状態。検索実行時にURLへ確定させる
  const [filterValues, setFilterValues] = useState({ productName: params.productName ?? '' });
  // ...
}
```

**ルール**:

- 検索実行・ページ変更は `push`（履歴を残す）、リセットは `replace`（履歴を汚さない）。`window.history` を直接操作しない
- Client Component 側で `useState(initialParams)` に検索条件を保持しない。保持してよいのは入力途中のフォーム値のみ
- `positiveInteger` 等のパーサでURL値を必ず正規化する（不正値でクエリが壊れないようにする）

## 却下した選択肢の理由

### Redux Toolkit + RTK Queryを却下した理由

- **ボイラープレートが多い**: action、reducer、slice、selectorの定義が必要
- **バンドルサイズ**: TanStack Query + Zustandの合計より大きい
- **過剰な設計**: 小〜中規模の管理画面にはオーバーヘッドが大きい
- **App Routerとの相性**: Server ComponentでのprefetchパターンがTanStack Queryの方が成熟

### React標準のみを却下した理由

- **キャッシュ管理の欠如**: サーバー状態のキャッシュ・再検証を自前実装する必要
- **Context地獄**: useContextはリレンダリングの最適化が困難
- **スケーラビリティ**: 規模拡大時にスケールしにくい

### Jotaiを却下した理由

- **学習コスト**: アトミック設計は強力だが習熟が必要
- **Zustandとの比較**: 管理画面のUI状態にはZustandのシンプルさが適している
- **エコシステム**: TanStack Query + Zustandの組み合わせの方が事例が多い

## トレードオフ

### 受け入れるリスク

- 複数のライブラリを併用するため、どれを使うかの判断が必要
- TanStack QueryとZustandの責務境界をチーム全員が理解する必要

### 軽減策

- 明確な判断基準を本ADRでドキュメント化
- Query Keysの命名規則を統一
- features/配下に関連ファイルをコロケーション

## 影響範囲

| カテゴリ       | 影響                                                                                     |
| -------------- | ---------------------------------------------------------------------------------------- |
| Provider設定   | `components/providers/query-provider.tsx`（QueryCache / MutationCache のSentry送信含む） |
| 一覧データ     | `app/[locale]/(dashboard)/*/page.tsx` + `features/*/lib/*-api.server.ts`                 |
| サーバー状態   | `features/*/hooks/use-*.ts`（詳細・mutation。TanStack Query）                            |
| グローバル状態 | `store/app-store.ts`、`components/providers/app-store-hydration.tsx` (Zustand)           |
| 機能固有状態   | `features/*/store/*.ts` (Zustand)                                                        |
| セッション終了 | `lib/auth/session-client.ts`（全storeのreset + persist破棄）                             |
| フォーム       | `features/*/components/*-form.tsx` (React Hook Form)                                     |
| URL状態        | `lib/hooks/use-table-query-params.ts` + 各 `*-table-client.tsx` の parse/serialize       |

## Vue版（Pinia）との比較

| 観点                   | Pinia (Vue) | TanStack Query + Zustand (React) |
| ---------------------- | ----------- | -------------------------------- |
| 一元管理               | ○ 全てPinia | × 種別ごとに分離                 |
| サーバー状態キャッシュ | △ 手動実装  | ◎ 自動                           |
| DevTools               | ○           | ◎ TQ DevTools + Zustand DevTools |
| 学習コスト             | ○           | △ 複数ライブラリ                 |
| バンドルサイズ         | ○           | ◎                                |
| RSC対応                | -           | ◎                                |

## 2026-07-10 改訂

- 採用バージョンは `package.json` / lockfile を正とする。2026-07-10 時点の実装は TanStack Query v5、Zustand v5、React Hook Form v7 を使用する。
- 検索・ページネーションなど共有可能な画面状態は URL 状態を正とする。`useSearchParams` は読み取り、画面遷移とURL更新は ADR-009 に従い `@/i18n/navigation` を使う。
- Zustand の永続化を使う場合は hydration mismatch を避けるため、SSR初期値との差分がレイアウトを大きく変えない状態に限定する。影響が大きい状態は Cookie 永続化または `skipHydration` + 手動 rehydrate を検討する。
- アラートの unreadCount は保持配列から導出し、重複受信や保持上限によるドリフトを避ける。

## 2026-08-11 改訂

レビュー（0710指摘10・17・18、0714指摘32、0719指摘45・46・47）の対応結果を実装に合わせて反映する。

- **一覧の初期データ**: `prefetchQuery` + `HydrationBoundary` の記述を廃止し、ADR-003（2026-07-14改訂）と同じ「Server Component fetch → props」に統一する。一覧をClient側で再取得しない前提のため、`dehydrate` は使わない。mutation後の一覧更新は `router.refresh()` とする。
- **URL状態**: 画面ごとの `use-*-filters.ts` をやめ、共通フック `lib/hooks/use-table-query-params.ts` に parse / serialize を渡す方式を標準とする。確定した検索条件をClient stateに複製しない。
- **Zustand persist**: `skipHydration: true` + `AppStoreHydration` によるマウント後 rehydrate を実装方針として確定する（0710指摘17の hydration mismatch を解消）。SSR時点で復元値が必要になった場合の移行先（Cookie永続化 + per-request store）も明記する。
- **store共通契約**: 全 store に `reset()` を必須とし、ログアウト時に `clearClientSession()` で一括破棄する（共有端末での情報残留対策、ADR-002）。
- **可観測性**: クエリ/ミューテーション失敗のSentry送信は QueryCache / MutationCache に一元化する。mutation の variables 本体は送信しない。
- **バージョン表記**: Zustand を v5 に修正し、実使用版は lockfile を正本とする方針を明記する。
- **ランタイム検証**: Client API の応答検証は `fetchApi` の `responseSchema`（Zod）で行い、適用範囲は ADR-013 に従う。

## 変更履歴

| 日付       | 内容                                                                                                                |
| ---------- | ------------------------------------------------------------------------------------------------------------------- |
| 2026-07-10 | 採用バージョン、URL状態、Zustand hydration、alert-store方針を追記                                                   |
| 2026-08-11 | 一覧の初期データ受け渡し、URL状態共通フック、persist hydration、store reset契約、Sentry送信方針を実装に合わせて改訂 |

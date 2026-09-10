'use client';

import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { useState, type ReactNode } from 'react';
import * as Sentry from '@sentry/nextjs';
import { SessionLifecycle } from './session-lifecycle';

interface QueryProviderProps {
  children: ReactNode;
}

export function QueryProvider({ children }: QueryProviderProps) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        queryCache: new QueryCache({
          onError: (error, query) => {
            // A background refetch with usable data should not create an alert.
            if (query.state.data !== undefined) return;
            Sentry.captureException(error, {
              tags: { source: 'react-query' },
              extra: { queryKey: query.queryKey },
            });
          },
        }),
        mutationCache: new MutationCache({
          onError: (error, variables, _context, mutation) => {
            const endpoint = mutation.meta?.endpoint;
            Sentry.captureException(error, {
              tags: {
                source: 'react-query-mutation',
                ...(typeof endpoint === 'string' ? { endpoint } : {}),
              },
              extra: {
                mutationKey: mutation.options.mutationKey,
                hasVariables: variables !== undefined,
              },
            });
          },
        }),
        defaultOptions: {
          queries: {
            // SSR時のハイドレーションエラーを防ぐ
            staleTime: 60 * 1000, // 1分
            // エラー時のリトライ制限
            retry: 1,
            // 自動リフェッチの設定
            refetchOnWindowFocus: false,
            // クエリエラーをError Boundaryにスローしない
            // エラーはuseQueryのisError/errorで処理する
            throwOnError: false,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <SessionLifecycle />
      {children}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}

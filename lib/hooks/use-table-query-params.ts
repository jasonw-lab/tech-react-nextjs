'use client';

import { useCallback, useMemo, useTransition } from 'react';
import { useSearchParams, type ReadonlyURLSearchParams } from 'next/navigation';
import { usePathname, useRouter } from '@/i18n/navigation';

type QueryParser<T> = (searchParams: ReadonlyURLSearchParams) => T;
type QuerySerializer<T> = (params: T) => URLSearchParams;

interface TableQueryParams<T> {
  params: T;
  isPending: boolean;
  push: (next: T) => void;
  replace: (next: T) => void;
}

/**
 * Keeps table query state in the URL. Draft form values remain local to each
 * filter UI, while submitted filters, pagination, reload and browser history
 * all read from the same source of truth.
 */
export function useTableQueryParams<T>(
  parse: QueryParser<T>,
  serialize: QuerySerializer<T>
): TableQueryParams<T> {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const params = useMemo(() => parse(searchParams), [parse, searchParams]);

  const navigate = useCallback(
    (next: T, replace: boolean) => {
      const query = serialize(next).toString();
      const href = query ? `${pathname}?${query}` : pathname;

      startTransition(() => {
        if (replace) {
          router.replace(href);
        } else {
          router.push(href);
        }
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

export function positiveInteger(value: string | null, fallback: number): number {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

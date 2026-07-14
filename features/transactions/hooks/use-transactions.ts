'use client';

import { useQuery } from '@tanstack/react-query';
import { transactionApiClient } from '../lib/transaction-api.client';
import { buildTransactionQuery } from '../lib/transaction-query';
import type { TransactionQuery, TransactionPageResult } from '../types/transaction';

/**
 * Query Keys for transactions
 */
export const transactionKeys = {
  all: ['transactions'] as const,
  lists: () => [...transactionKeys.all, 'list'] as const,
  list: (params: TransactionQuery) => [...transactionKeys.lists(), params] as const,
  details: () => [...transactionKeys.all, 'detail'] as const,
  detail: (id: number) => [...transactionKeys.details(), id] as const,
};

/**
 * 決済履歴一覧取得フック
 * period 指定時は startDate / endDate に変換して API を呼び出す
 */
export function useTransactions(
  params: TransactionQuery,
  options?: { placeholderData?: TransactionPageResult }
) {
  const apiParams = buildTransactionQuery(params);
  return useQuery({
    queryKey: transactionKeys.list(apiParams),
    queryFn: () => transactionApiClient.getPage(apiParams),
    placeholderData: options?.placeholderData,
    staleTime: 1000 * 60 * 2,
  });
}

/**
 * 決済詳細取得フック
 */
export function useTransaction(id: number) {
  return useQuery({
    queryKey: transactionKeys.detail(id),
    queryFn: () => transactionApiClient.getById(id),
    enabled: !!id,
  });
}

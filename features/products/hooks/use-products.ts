'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { productApiClient } from '../lib/product-api.client';
import type {
  Product,
  ProductQuery,
  ProductPageResult,
  CreateProductDto,
  UpdateProductDto,
} from '../types/product';

/**
 * Query Keys for products
 */
export const productKeys = {
  all: ['products'] as const,
  lists: () => [...productKeys.all, 'list'] as const,
  list: (params: ProductQuery) => [...productKeys.lists(), params] as const,
  details: () => [...productKeys.all, 'detail'] as const,
  detail: (id: number) => [...productKeys.details(), id] as const,
};

/**
 * 商品一覧取得フック
 */
export function useProducts(
  params: ProductQuery,
  options?: { placeholderData?: ProductPageResult }
) {
  const queryKey = productKeys.list(params);
  console.log('[useProducts Hook] Initializing useQuery with key:', queryKey);

  return useQuery({
    queryKey,
    queryFn: async () => {
      console.log('[useProducts Query] Executing queryFn fetch for params:', params);
      const res = await productApiClient.getPage(params);
      console.log('[useProducts Query] Data received successfully:', res);
      return res;
    },
    placeholderData: options?.placeholderData,
    staleTime: 1000 * 60 * 5, // 5分
  });
}

/**
 * 全商品リスト取得フック(セレクトボックス用)
 */
export function useProductOptions() {
  return useQuery({
    queryKey: [...productKeys.all, 'options'] as const,
    queryFn: async () => {
      const result = await productApiClient.getPage({ pageNum: 1, pageSize: 100 });
      return result.list;
    },
    staleTime: 1000 * 60 * 10,
  });
}

/**
 * 商品詳細取得フック
 */
export function useProduct(id: number) {
  return useQuery({
    queryKey: productKeys.detail(id),
    queryFn: () => productApiClient.getById(id),
    enabled: !!id,
  });
}

/**
 * 商品作成Mutation
 */
export function useCreateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateProductDto) => {
      console.log('[useCreateProduct Mutation] Executing mutationFn with data:', data);
      return await productApiClient.create(data);
    },
    onSuccess: () => {
      console.log(
        '[useCreateProduct Mutation] onSuccess triggered → Invalidating productKeys.lists()',
        productKeys.lists()
      );
      queryClient.invalidateQueries({ queryKey: productKeys.lists() });
    },
  });
}

/**
 * 商品更新Mutation
 */
export function useUpdateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: UpdateProductDto }) => {
      console.log(`[useUpdateProduct Mutation] Executing mutationFn for id ${id}:`, data);
      return await productApiClient.update(id, data);
    },
    onSuccess: (_, { id }) => {
      console.log(
        `[useUpdateProduct Mutation] onSuccess triggered for id ${id} → Invalidating lists & detail queryKeys`
      );
      queryClient.invalidateQueries({ queryKey: productKeys.lists() });
      queryClient.invalidateQueries({ queryKey: productKeys.detail(id) });
    },
  });
}

/**
 * 商品削除Mutation
 */
export function useDeleteProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      console.log('[useDeleteProduct Mutation] Executing mutationFn for id:', id);
      const res = await productApiClient.delete(id);
      console.log('[useDeleteProduct Mutation] API DELETE completed for id:', id);
      return res;
    },
    onSuccess: (_, id) => {
      console.log(
        `[useDeleteProduct Mutation] onSuccess triggered for id ${id} → Invalidating productKeys.lists()`,
        productKeys.lists()
      );
      queryClient.invalidateQueries({ queryKey: productKeys.lists() });
    },
  });
}

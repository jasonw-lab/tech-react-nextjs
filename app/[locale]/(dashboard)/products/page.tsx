import { Metadata } from 'next';
import { Suspense } from 'react';
import { productApiServer } from '@/features/products/lib/product-api.server';
import { ProductTableClient } from '@/features/products/components/product-table-client';

export const metadata: Metadata = {
  title: '商品管理',
};

interface ProductsPageProps {
  searchParams: Promise<{
    page?: string;
    search?: string;
    category?: string;
  }>;
}

async function ProductTable({ searchParams }: ProductsPageProps) {
  const params = await searchParams;
  const pageNum = Number(params.page) || 1;
  const productName = params.search || undefined;
  const categoryId = params.category ? Number(params.category) || undefined : undefined;

  const queryParams = {
    pageNum,
    pageSize: 10,
    productName,
    categoryId,
  };

  const initialData = await productApiServer.getPage(queryParams);

  return <ProductTableClient initialData={initialData} />;
}

export default function ProductsPage({ searchParams }: ProductsPageProps) {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">商品管理</h1>
      <Suspense fallback={<div className="h-80 animate-pulse rounded-md bg-muted" />}>
        <ProductTable searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

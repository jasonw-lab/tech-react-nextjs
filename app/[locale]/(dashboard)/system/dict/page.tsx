import { Suspense } from 'react';
import { dictApiServer } from '@/features/system/lib/dict-api.server';
import { DictTableClient } from '@/features/system/components/dict-table-client';
import type { DictQuery } from '@/features/system/types/dict';

interface SearchParams {
  page?: string;
  pageSize?: string;
  keywords?: string;
}

export default async function DictPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const resolvedSearchParams = await searchParams;
  const params: DictQuery = {
    pageNum: parseInt(resolvedSearchParams.page || '1', 10),
    pageSize: parseInt(resolvedSearchParams.pageSize || '10', 10),
    keywords: resolvedSearchParams.keywords,
  };

  const data = await dictApiServer.getPage(params);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dictionary Management</h1>
        <p className="text-muted-foreground">Manage system dictionary data for dropdown options</p>
      </div>

      <Suspense fallback={<div>Loading...</div>}>
        <DictTableClient initialData={data} />
      </Suspense>
    </div>
  );
}

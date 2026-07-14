import { Suspense } from 'react';
import { roleApiServer } from '@/features/system/lib/role-api.server';
import { RoleTableClient } from '@/features/system/components/role-table-client';
import type { RoleQuery } from '@/features/system/types/role';

interface SearchParams {
  page?: string;
  keywords?: string;
}

export default async function RolePage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const resolvedSearchParams = await searchParams;
  const params: RoleQuery = {
    pageNum: parseInt(resolvedSearchParams.page || '1', 10),
    pageSize: 10,
    keywords: resolvedSearchParams.keywords,
  };

  const data = await roleApiServer.getPage(params);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Role Management</h1>
        <p className="text-muted-foreground">Manage system roles and data permissions</p>
      </div>

      <Suspense fallback={<div>Loading...</div>}>
        <RoleTableClient initialData={data} />
      </Suspense>
    </div>
  );
}

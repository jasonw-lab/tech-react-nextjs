'use client';

import { useEffect, useState } from 'react';
import type { ReadonlyURLSearchParams } from 'next/navigation';
import { useRouter } from '@/i18n/navigation';
import { Eye, Download, TrendingUp, Receipt, CreditCard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { DataTable, type Column } from '@/components/ui/data-table';
import { FilterBar, type FilterField } from '@/components/ui/filter-bar';
import { Progress } from '@/components/ui/progress';
import { formatCurrency, formatRelativeTime, formatDateTime } from '@/lib/format';
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip';
import { TESTIDS, testId } from '@/lib/testing/testids';
import { positiveInteger, useTableQueryParams } from '@/lib/hooks/use-table-query-params';
import { useStoreOptions } from '@/features/stores/hooks/use-stores';
import { TransactionDetailDialog } from './transaction-detail-dialog';
import {
  PaymentMethod,
  PaymentMethodLabel,
  PaymentMethodIcon,
  PaymentMethodColor,
  type Transaction,
  type TransactionQuery,
  type TransactionPageResult,
} from '../types/transaction';

interface TransactionTableClientProps {
  initialData: TransactionPageResult;
}

function parseTransactionQuery(searchParams: ReadonlyURLSearchParams): TransactionQuery {
  return {
    pageNum: positiveInteger(searchParams.get('page'), 1),
    pageSize: 20,
    orderNumber: searchParams.get('order') || undefined,
    storeId: searchParams.get('storeId')
      ? positiveInteger(searchParams.get('storeId'), 1)
      : undefined,
    paymentMethod: searchParams.get('method') as TransactionQuery['paymentMethod'] | undefined,
    period: searchParams.get('period') || 'today',
  };
}

function serializeTransactionQuery(params: TransactionQuery): URLSearchParams {
  const searchParams = new URLSearchParams();
  if (params.pageNum > 1) searchParams.set('page', String(params.pageNum));
  if (params.orderNumber) searchParams.set('order', params.orderNumber);
  if (params.storeId) searchParams.set('storeId', String(params.storeId));
  if (params.paymentMethod) searchParams.set('method', params.paymentMethod);
  if (params.period && params.period !== 'today') searchParams.set('period', params.period);
  return searchParams;
}

const periodOptions = [
  { value: 'today', label: '本日' },
  { value: 'yesterday', label: '昨日' },
  { value: '7days', label: '過去7日' },
  { value: '30days', label: '過去30日' },
];

export function TransactionTableClient({ initialData }: TransactionTableClientProps) {
  const router = useRouter();
  const { params, push, replace, isPending } = useTableQueryParams(
    parseTransactionQuery,
    serializeTransactionQuery
  );

  const { data: stores = [] } = useStoreOptions();

  const [filterValues, setFilterValues] = useState({
    storeId: params.storeId ? String(params.storeId) : '',
    paymentMethod: params.paymentMethod || '',
    period: params.period || 'today',
    orderNumber: params.orderNumber || '',
  });
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const displayData = initialData;

  useEffect(() => {
    setFilterValues({
      storeId: params.storeId ? String(params.storeId) : '',
      paymentMethod: params.paymentMethod || '',
      period: params.period || 'today',
      orderNumber: params.orderNumber || '',
    });
  }, [params.orderNumber, params.paymentMethod, params.period, params.storeId]);

  const filterFields: FilterField[] = [
    {
      key: 'storeId',
      label: '店舗',
      type: 'select',
      options: [
        { value: '', label: 'すべての店舗' },
        ...stores.map((s) => ({ value: String(s.id), label: s.storeName })),
      ],
    },
    {
      key: 'paymentMethod',
      label: '決済方法',
      type: 'select',
      options: [
        { value: '', label: 'すべて' },
        ...Object.entries(PaymentMethodLabel).map(([v, l]) => ({
          value: v,
          label: `${PaymentMethodIcon[v as keyof typeof PaymentMethodIcon]} ${l}`,
        })),
      ],
    },
    {
      key: 'period',
      label: '期間',
      type: 'select',
      options: periodOptions,
    },
    {
      key: 'orderNumber',
      label: '決済番号',
      type: 'text',
      placeholder: '例: ORD-0099',
      width: 'w-36',
    },
  ];

  const handleSearch = () => {
    const newParams: TransactionQuery = {
      ...params,
      pageNum: 1,
      orderNumber: filterValues.orderNumber || undefined,
      storeId: filterValues.storeId ? parseInt(filterValues.storeId, 10) : undefined,
      paymentMethod: (filterValues.paymentMethod as TransactionQuery['paymentMethod']) || undefined,
      period: filterValues.period,
    };
    push(newParams);
  };

  const handleReset = () => {
    setFilterValues({
      storeId: '',
      paymentMethod: '',
      period: 'today',
      orderNumber: '',
    });
    const newParams: TransactionQuery = {
      pageNum: 1,
      pageSize: params.pageSize,
      period: 'today',
    };
    replace(newParams);
  };

  const handlePageChange = (page: number) => {
    const newParams = { ...params, pageNum: page };
    push(newParams);
  };

  const handleExportCSV = () => {
    // CSV export logic placeholder
    alert('CSV出力機能は準備中です');
  };

  const columns: Column<Transaction>[] = [
    {
      key: 'orderNumber',
      header: '注文番号',
      width: '150px',
      render: (_, row) => (
        <a
          href="#"
          data-testid={testId(TESTIDS.TRANSACTION_DETAIL_LINK, row.id)}
          className="font-mono text-sm text-primary hover:underline"
          onClick={(e) => {
            e.preventDefault();
            setSelectedTransaction(row);
          }}
        >
          {row.orderNumber}
        </a>
      ),
    },
    {
      key: 'storeName',
      header: '店舗名',
      width: '120px',
      sortable: true,
    },
    {
      key: 'totalAmount',
      header: '金額',
      width: '100px',
      align: 'right',
      sortable: true,
      render: (_, row) => <span className="font-mono">{formatCurrency(row.totalAmount)}</span>,
    },
    {
      key: 'paymentMethod',
      header: '決済方法',
      width: '120px',
      sortable: true,
      render: (_, row) => (
        <div className="flex items-center gap-2">
          <CreditCard className="h-4 w-4 text-muted-foreground" />
          <span>{PaymentMethodLabel[row.paymentMethod]}</span>
        </div>
      ),
    },
    {
      key: 'transactionTime',
      header: '決済日時',
      width: '100px',
      sortable: true,
      render: (_, row) => (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="cursor-help text-sm">{formatRelativeTime(row.transactionTime)}</span>
            </TooltipTrigger>
            <TooltipContent>{formatDateTime(row.transactionTime)}</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ),
    },
    {
      key: 'actions',
      header: '操作',
      width: '80px',
      align: 'center',
      render: (_, row) => (
        <Button
          data-testid={testId(TESTIDS.TRANSACTION_DETAIL_BUTTON, row.id)}
          variant="ghost"
          size="icon"
          onClick={(e) => {
            e.stopPropagation();
            setSelectedTransaction(row);
          }}
          title="詳細"
        >
          <Eye className="h-4 w-4" />
        </Button>
      ),
    },
  ];

  const transactions = displayData?.list || [];
  const totalAmount =
    displayData.summary?.totalAmount ??
    transactions.reduce((sum, transaction) => sum + transaction.totalAmount, 0);
  const totalCount = displayData.summary?.totalCount ?? transactions.length;
  const byPaymentMethod =
    displayData.summary?.byPaymentMethod ??
    Object.values(PaymentMethod).map((method) => {
      const matching = transactions.filter((transaction) => transaction.paymentMethod === method);
      const amount = matching.reduce((sum, transaction) => sum + transaction.totalAmount, 0);
      const count = matching.length;

      return {
        method,
        amount,
        count,
        ratio: totalCount > 0 ? Math.round((count / totalCount) * 100) : 0,
      };
    });

  return (
    <div data-testid={TESTIDS.TRANSACTION_PAGE} className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Total Sales Card */}
        <Card data-testid={TESTIDS.TRANSACTION_SUMMARY_SALES}>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">売り上げ</span>
              <TrendingUp className="h-4 w-4 text-success" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold">{formatCurrency(totalAmount)}</span>
            </div>
          </CardContent>
        </Card>

        {/* Transaction Count Card */}
        <Card data-testid={TESTIDS.TRANSACTION_SUMMARY_COUNT}>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">件数</span>
              <Receipt className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="flex flex-col">
              <span className="text-3xl font-bold">
                {totalCount.toLocaleString()}
                <span className="text-lg font-normal text-muted-foreground ml-1">件</span>
              </span>
              <span className="text-sm text-muted-foreground mt-1">
                表示中: {transactions.length.toLocaleString()}件
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Payment Method Distribution Card */}
        <Card data-testid={TESTIDS.TRANSACTION_SUMMARY_PAYMENT}>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-muted-foreground">決済方法分布</span>
              <span className="text-xs text-muted-foreground">本日計</span>
            </div>
            <div className="space-y-3">
              {byPaymentMethod.map((item) => (
                <div key={item.method} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5">
                      <span>{PaymentMethodIcon[item.method]}</span>
                      <span>{PaymentMethodLabel[item.method]}</span>
                    </span>
                    <span className="font-medium">{item.ratio}%</span>
                  </div>
                  <Progress
                    value={item.ratio}
                    className="h-2"
                    indicatorClassName={`bg-[${PaymentMethodColor[item.method]}]`}
                    style={
                      {
                        '--progress-color': PaymentMethodColor[item.method],
                      } as React.CSSProperties
                    }
                  />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <FilterBar
        fields={filterFields}
        values={filterValues}
        onChange={setFilterValues}
        onSearch={handleSearch}
        onReset={handleReset}
        actions={
          <Button
            data-testid={TESTIDS.TRANSACTION_EXPORT_BUTTON}
            variant="outline"
            onClick={handleExportCSV}
          >
            <Download className="mr-2 h-4 w-4" />
            CSV出力
          </Button>
        }
      />

      {/* Data Table */}
      <DataTable
        dataTestId={TESTIDS.TRANSACTION_TABLE}
        columns={columns}
        data={displayData?.list || []}
        getRowKey={(row) => row.id}
        isLoading={isPending}
        emptyMessage="決済履歴が見つかりません"
        rowClickable
        onRowClick={(row) => setSelectedTransaction(row)}
        pagination={{
          pageNum: params.pageNum,
          pageSize: params.pageSize,
          total: displayData?.total || 0,
          onPageChange: handlePageChange,
        }}
      />

      <TransactionDetailDialog
        transaction={selectedTransaction}
        open={!!selectedTransaction}
        onClose={() => setSelectedTransaction(null)}
      />
    </div>
  );
}

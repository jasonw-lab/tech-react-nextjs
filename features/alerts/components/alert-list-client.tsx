'use client';

import { useMemo, useState } from 'react';
import { Bell, Wifi, Store, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FilterBar, type FilterField } from '@/components/ui/filter-bar';
import { DataTable, type Column } from '@/components/ui/data-table';
import { useAlertSubscription } from '../hooks/use-alert-subscription';
import { useAlertStore } from '../store/alert-store';
import type { Alert, AlertMonitoringSummary, AlertPriority } from '../types/alert';
import { AlertPriorityLabel, AlertPriorityColor } from '../types/alert';
import { cn } from '@/lib/utils';
import { TESTIDS } from '@/lib/testing/testids';

interface AlertListClientProps {
  initialAlerts: Alert[];
  monitoringSummary?: AlertMonitoringSummary;
}

const alertTypeLabels: Record<string, string> = {
  LOW_STOCK: '在庫切れ',
  EXPIRING: '期限切れ間近',
  OVERSTOCK: '在庫過多',
  DEVICE_ERROR: '通信断',
  PAYMENT_ERROR: '決済端末異常',
};

export function AlertListClient({ initialAlerts, monitoringSummary }: AlertListClientProps) {
  // STOMP connection
  const { isConnected, reconnect } = useAlertSubscription();

  // Zustand store
  const realtimeAlerts = useAlertStore((state) => state.alerts);

  // State
  const [selectedPriority, setSelectedPriority] = useState<string>('all');
  const [filterValues, setFilterValues] = useState({
    priority: '',
    status: '',
    category: '',
    storeId: '',
  });

  // Merge initial and realtime alerts
  const allAlerts = useMemo(() => {
    const alertMap = new Map<string, Alert>();

    for (const alert of initialAlerts) {
      alertMap.set(alert.id, {
        ...alert,
        priority: alert.priority || 2,
        status: alert.status || 'unread',
      });
    }
    for (const alert of realtimeAlerts) {
      alertMap.set(alert.id, {
        ...alert,
        priority: alert.priority || 2,
        status: alert.status || 'unread',
      });
    }
    return Array.from(alertMap.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [initialAlerts, realtimeAlerts]);

  // Filter alerts by priority tab
  const filteredAlerts = useMemo(() => {
    let filtered = allAlerts;
    if (selectedPriority !== 'all') {
      const priority = parseInt(selectedPriority) as AlertPriority;
      filtered = filtered.filter((a) => a.priority === priority);
    }
    return filtered;
  }, [allAlerts, selectedPriority]);

  // Count by priority
  const priorityCounts = useMemo(() => {
    return {
      1: allAlerts.filter((a) => a.priority === 1).length,
      2: allAlerts.filter((a) => a.priority === 2).length,
      3: allAlerts.filter((a) => a.priority === 3).length,
      4: allAlerts.filter((a) => a.priority === 4).length,
    };
  }, [allAlerts]);

  const unreadCount = allAlerts.filter((a) => !a.read).length;

  // Filter fields
  const filterFields: FilterField[] = [
    {
      key: 'priority',
      label: '優先度',
      type: 'select',
      options: [
        { value: '', label: 'すべて' },
        { value: '1', label: 'P1' },
        { value: '2', label: 'P2' },
        { value: '3', label: 'P3' },
        { value: '4', label: 'P4' },
      ],
    },
    {
      key: 'status',
      label: '状態',
      type: 'select',
      options: [
        { value: '', label: 'すべて' },
        { value: 'unread', label: '未対応' },
        { value: 'acknowledged', label: '対応中' },
        { value: 'resolved', label: '解決済み' },
      ],
    },
    {
      key: 'category',
      label: '種別',
      type: 'select',
      options: [
        { value: '', label: 'すべて' },
        { value: '通信障害', label: '通信障害' },
        { value: '冷蔵異常', label: '冷蔵異常' },
        { value: '在庫異常', label: '在庫異常' },
        { value: '決済異常', label: '決済異常' },
      ],
    },
    {
      key: 'storeId',
      label: '店舗',
      type: 'select',
      options: [
        { value: '', label: 'すべて' },
        { value: '1', label: '新宿国際通り店' },
        { value: '2', label: '秋田駅前店' },
        { value: '3', label: '銀座中央通り店' },
      ],
    },
  ];

  // Table columns
  const columns: Column<Alert>[] = [
    {
      key: 'checkbox',
      header: '',
      width: '40px',
      render: () => <input type="checkbox" className="rounded border-gray-300" />,
    },
    {
      key: 'priority',
      header: '優先度',
      width: '70px',
      render: (_, row) => (
        <Badge className={AlertPriorityColor[row.priority]}>
          {AlertPriorityLabel[row.priority]}
        </Badge>
      ),
    },
    {
      key: 'category',
      header: '種別',
      width: '100px',
      render: (_, row) => (
        <span className="text-sm">{row.category || alertTypeLabels[row.type]}</span>
      ),
    },
    {
      key: 'status',
      header: '状態',
      width: '80px',
      render: (_, row) => {
        const statusLabels = {
          unread: '未対応',
          acknowledged: '対応中',
          resolved: '解決済',
        };
        const statusColors = {
          unread: 'bg-destructive/10 text-destructive',
          acknowledged: 'bg-warning/10 text-warning',
          resolved: 'bg-success/10 text-success',
        };
        return (
          <span
            className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${statusColors[row.status]}`}
          >
            {statusLabels[row.status]}
          </span>
        );
      },
    },
    {
      key: 'message',
      header: '概要',
      render: (_, row) => (
        <div className="space-y-0.5">
          <p className="text-sm font-medium line-clamp-1">{row.message}</p>
          <p className="text-xs text-muted-foreground">{row.storeName}</p>
        </div>
      ),
    },
    {
      key: 'createdAt',
      header: '検出日時',
      width: '100px',
      render: (_, row) => (
        <div className="text-sm text-muted-foreground">
          <p>
            {new Date(row.createdAt).toLocaleDateString('ja-JP', {
              month: '2-digit',
              day: '2-digit',
            })}
          </p>
          <p>
            {new Date(row.createdAt).toLocaleTimeString('ja-JP', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </p>
        </div>
      ),
    },
  ];

  const derivedIncidentStores = Array.from(
    allAlerts.reduce((counts, alert) => {
      if (!alert.storeName) return counts;
      counts.set(alert.storeName, (counts.get(alert.storeName) || 0) + 1);
      return counts;
    }, new Map<string, number>())
  )
    .map(([name, issues]) => ({ name, issues }))
    .sort((a, b) => b.issues - a.issues)
    .slice(0, 5);

  const incidentStores = monitoringSummary?.incidentStores?.length
    ? monitoringSummary.incidentStores
    : derivedIncidentStores;
  const networkStability =
    typeof monitoringSummary?.networkStability === 'number'
      ? `${monitoringSummary.networkStability.toFixed(1)}%`
      : undefined;

  return (
    <div data-testid={TESTIDS.ALERT_PAGE} className="space-y-6">
      {!isConnected && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-warning/30 bg-warning/10 px-4 py-3 text-sm text-warning"
        >
          <span>リアルタイム更新が停止しています。</span>
          <Button variant="outline" size="sm" onClick={() => void reconnect()}>
            <RefreshCw className="mr-2 h-4 w-4" />
            再接続
          </Button>
        </div>
      )}
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1 text-sm text-muted-foreground">
        <span>Dashboard</span>
        <span>/</span>
        <span>在庫一覧</span>
        <span>/</span>
        <span className="text-foreground">アラート一覧</span>
      </nav>

      {/* Priority Tabs */}
      <Tabs value={selectedPriority} onValueChange={setSelectedPriority}>
        <div className="flex items-center justify-between">
          <TabsList data-testid={TESTIDS.ALERT_PRIORITY_TABS}>
            <TabsTrigger data-testid={TESTIDS.ALERT_TAB_ALL} value="all">
              全て
            </TabsTrigger>
            <TabsTrigger data-testid={TESTIDS.ALERT_TAB_P1} value="1" className="gap-2">
              <span className="bg-destructive text-destructive-foreground text-xs px-1.5 py-0.5 rounded">
                P1
              </span>
              <span>{priorityCounts[1]}</span>件
            </TabsTrigger>
            <TabsTrigger data-testid={TESTIDS.ALERT_TAB_P2} value="2" className="gap-2">
              <span className="bg-orange-500 text-white text-xs px-1.5 py-0.5 rounded">P2</span>
              <span>{priorityCounts[2]}</span>件
            </TabsTrigger>
            <TabsTrigger data-testid={TESTIDS.ALERT_TAB_P3} value="3" className="gap-2">
              <span className="bg-warning text-warning-foreground text-xs px-1.5 py-0.5 rounded">
                P3
              </span>
              <span>{priorityCounts[3]}</span>件
            </TabsTrigger>
            <TabsTrigger data-testid={TESTIDS.ALERT_TAB_P4} value="4" className="gap-2">
              <span className="bg-info text-info-foreground text-xs px-1.5 py-0.5 rounded">P4</span>
              <span>{priorityCounts[4]}</span>件
            </TabsTrigger>
          </TabsList>

          <p className="text-sm text-muted-foreground">
            この画面の監視データは約5分ごとに更新されます
          </p>
        </div>

        {/* Filters */}
        <div className="mt-4">
          <FilterBar
            fields={filterFields}
            values={filterValues}
            onChange={setFilterValues}
            onSearch={() => {}}
            onReset={() =>
              setFilterValues({
                priority: '',
                status: '',
                category: '',
                storeId: '',
              })
            }
          />
        </div>

        <TabsContent value={selectedPriority} className="mt-4">
          <DataTable
            dataTestId={TESTIDS.ALERT_TABLE}
            columns={columns}
            data={filteredAlerts}
            getRowKey={(row) => row.id}
            emptyMessage="アラートはありません"
            pagination={{
              pageNum: 1,
              pageSize: 20,
              total: filteredAlerts.length,
              onPageChange: () => {},
            }}
          />
        </TabsContent>
      </Tabs>

      {/* Footer Info */}
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>表示中 1-20件 / 全件 20</span>
        <div data-testid={TESTIDS.ALERT_CONNECTION_STATUS} className="flex items-center gap-2">
          <span
            className={cn('h-2 w-2 rounded-full', isConnected ? 'bg-success' : 'bg-destructive')}
          />
          <span>{isConnected ? '接続中' : '切断'}</span>
        </div>
      </div>

      {/* Bottom Section: Network Stability & Incident Stores */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Network Stability Card */}
        <Card data-testid={TESTIDS.ALERT_NETWORK_STABILITY}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Wifi className="h-4 w-4" />
              ネットワーク安定性
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-2">
              <span
                className={cn(
                  'text-3xl font-bold',
                  networkStability ? 'text-foreground' : 'text-muted-foreground'
                )}
              >
                {networkStability || '-'}
              </span>
              <span className="text-sm text-muted-foreground">
                {networkStability ? '直近5分' : '監視データ未連携'}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Incident Stores Card */}
        <Card data-testid={TESTIDS.ALERT_INCIDENT_STORES}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Store className="h-4 w-4" />
              障害対応店舗
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {incidentStores.length > 0 ? (
                incidentStores.map((store) => (
                  <div key={store.name} className="flex items-center justify-between text-sm">
                    <span>{store.name}</span>
                    <Badge variant="destructive" className="text-xs">
                      {store.issues}件
                    </Badge>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">対応中の店舗はありません</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Real-time Alert Panel */}
        <Card data-testid={TESTIDS.ALERT_REALTIME_CARD} className="border-primary/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2 text-primary">
              <Bell className="h-4 w-4" />
              リアルタイム監視状況
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 text-sm">
              <p>
                {isConnected
                  ? `リアルタイム接続中です。未読アラートは${unreadCount}件です。`
                  : 'リアルタイム接続が切断されています。'}
              </p>
              <Button
                data-testid={TESTIDS.ALERT_NOTIFICATION_SETTINGS}
                size="sm"
                className="w-full"
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                通知設定の確認
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

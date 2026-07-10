import { Metadata } from 'next';
import { fetchFromBackend, isRedirectError } from '@/lib/api/server';
import {
  WelcomeMessage,
  KPICards,
  KPICardsBottom,
  SalesChart,
  AlertPanel,
  type KPIData,
  type AlertItem,
  type SalesChartData,
} from '@/features/dashboard/components';

export const metadata: Metadata = {
  title: 'ダッシュボード',
};

interface UserInfo {
  userId: number;
  username: string;
  nickname?: string;
  avatar?: string;
  roles: string[];
  perms: string[];
}

async function getDashboardKPI(): Promise<KPIData> {
  return fetchFromBackend<KPIData>('retail/dashboard/kpi');
}

async function getDashboardAlerts(): Promise<AlertItem[]> {
  return fetchFromBackend<AlertItem[]>('retail/dashboard/alerts');
}

async function getDashboardSales(): Promise<SalesChartData | undefined> {
  try {
    return await fetchFromBackend<SalesChartData>('retail/dashboard/sales');
  } catch {
    return undefined;
  }
}

async function getUserInfo(): Promise<UserInfo | null> {
  try {
    const data = await fetchFromBackend<UserInfo>('users/me');
    return data;
  } catch (error) {
    // 認証エラーは再throw（ログインへリダイレクト）
    if (isRedirectError(error)) {
      throw error;
    }
    return null;
  }
}

export default async function DashboardPage() {
  const [userInfo, kpiData, alerts, salesChartData] = await Promise.all([
    getUserInfo(),
    getDashboardKPI(),
    getDashboardAlerts(),
    getDashboardSales(),
  ]);

  const userName = userInfo?.nickname || userInfo?.username || 'ユーザー';

  return (
    <div className="space-y-6">
      {/* ウェルカムメッセージ */}
      <WelcomeMessage userName={userName} />

      {/* KPIカード (上段4つ) */}
      <KPICards data={kpiData} />

      {/* 売上グラフとアラートパネル */}
      <div className="grid gap-6 lg:grid-cols-3">
        <SalesChart data={salesChartData || kpiData.salesChart} />
        <AlertPanel alerts={alerts} className="lg:col-span-1" />
      </div>

      {/* 下段KPIカード (3つ) */}
      <KPICardsBottom data={kpiData} />
    </div>
  );
}

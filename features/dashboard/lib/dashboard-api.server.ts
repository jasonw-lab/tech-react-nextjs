import { fetchFromBackend } from '@/lib/api/server';
import type { KPIData, AlertItem, SalesChartData } from '../types/dashboard';

const BASE_PATH = 'retail/dashboard';

/**
 * Server Component専用のDashboard API
 * Backend直接fetch（Route Handler経由しない）
 */
export const dashboardApiServer = {
  /**
   * KPIを取得する
   */
  getKPI: (): Promise<KPIData> => {
    return fetchFromBackend<KPIData>(`${BASE_PATH}/kpi`);
  },

  /**
   * ダッシュボード用アラート一覧を取得する
   */
  getAlerts: (): Promise<AlertItem[]> => {
    return fetchFromBackend<AlertItem[]>(`${BASE_PATH}/alerts`);
  },

  /**
   * 売上推移を取得する
   */
  getSalesTrend: (): Promise<SalesChartData> => {
    return fetchFromBackend<SalesChartData>(`${BASE_PATH}/sales-trend`);
  },
};

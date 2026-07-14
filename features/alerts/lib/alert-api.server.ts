import { fetchFromBackend } from '@/lib/api/server';
import type {
  Alert,
  AlertQuery,
  AlertPageResult,
  AlertMonitoringSummary,
  BackendAlertVO,
} from '../types/alert';
import { normalizeBackendAlert } from '../types/alert';

const BASE_PATH = 'retail/alerts';

/**
 * Server Component 専用の Alert API
 * Backend 直接 fetch（Route Handler 経由しない）
 */
export const alertApiServer = {
  /**
   * アラート一覧取得（ページネーション）
   *
   * Backend は現状ページング未対応のため、クライアント側ページング用に全件返却する。
   */
  async getPage(params: AlertQuery): Promise<AlertPageResult> {
    const searchParams = new URLSearchParams();
    searchParams.set('pageNum', String(params.pageNum));
    searchParams.set('pageSize', String(params.pageSize));
    if (params.storeId) {
      searchParams.set('storeId', params.storeId);
    }

    const data = await fetchFromBackend<BackendAlertVO[]>(`${BASE_PATH}?${searchParams.toString()}`);
    const list = (data || []).map(normalizeBackendAlert).filter((alert) => {
      if (params.status && alert.status !== params.status) return false;
      if (params.priority && String(alert.priority) !== params.priority) return false;
      if (params.category && alert.category !== params.category) return false;
      return true;
    });

    return {
      list,
      total: list.length,
    };
  },

  /**
   * アラート詳細取得
   */
  async getById(id: string): Promise<Alert> {
    const data = await fetchFromBackend<BackendAlertVO>(`${BASE_PATH}/${id}`);
    return normalizeBackendAlert(data);
  },

  /**
   * 監視サマリー取得
   */
  async getSummary(): Promise<AlertMonitoringSummary> {
    return fetchFromBackend<AlertMonitoringSummary>(`${BASE_PATH}/monitoring`);
  },
};

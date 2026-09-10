/**
 * Client Component用のfetch wrapper
 * Route Handler経由でBackendにアクセス
 * 401時に自動でトークンリフレッシュを試行
 */

import { getUserLocale } from '@/i18n/locale';
import * as Sentry from '@sentry/nextjs';
import type { z } from 'zod';

interface FetchOptions<T> extends Omit<RequestInit, 'body'> {
  body?: unknown;
  timeout?: number;
  /** Runtime validation for business-critical response boundaries. */
  responseSchema?: z.ZodType<T>;
}

const DEFAULT_TIMEOUT_MS = 30000;
const MAX_RETRIES = 1;

let csrfPromise: Promise<string | null> | null = null;

function readCsrfCookie(): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(/(?:^|; )csrf_token=([^;]*)/);
  return match ? decodeURIComponent(match[1]) : null;
}

export function resetCsrfTokenForTesting() {
  csrfPromise = null;
}

export function fetchCsrfToken(options?: { forceRefresh?: boolean }): Promise<string | null> {
  if (options?.forceRefresh) {
    csrfPromise = null;
  }
  if (csrfPromise) return csrfPromise;
  csrfPromise = (async (): Promise<string | null> => {
    if (!options?.forceRefresh) {
      const cookieToken = readCsrfCookie();
      if (cookieToken) return cookieToken;
    }
    try {
      const response = await fetch('/api/auth/csrf', { credentials: 'include' });
      if (!response.ok) return null;
      const data = (await response.json()) as { token?: string };
      return data.token ?? null;
    } catch {
      return null;
    }
  })().then((token) => {
    if (!token) csrfPromise = null;
    return token;
  });
  return csrfPromise;
}

function isMutatingMethod(method?: string): boolean {
  const m = method?.toUpperCase() ?? 'GET';
  return m === 'POST' || m === 'PUT' || m === 'PATCH' || m === 'DELETE';
}

function isRetryableMethod(method?: string): boolean {
  const normalized = method?.toUpperCase() ?? 'GET';
  return normalized === 'GET' || normalized === 'HEAD';
}

class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public code?: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

function createAbortSignal(
  timeoutMs: number,
  parentSignal?: AbortSignal | null
): { signal: AbortSignal; cleanup: () => void } {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  const cleanup = () => clearTimeout(id);

  if (!parentSignal) {
    return { signal: controller.signal, cleanup };
  }

  if (parentSignal.aborted) {
    controller.abort();
    return { signal: controller.signal, cleanup };
  }

  const abortFromParent = () => controller.abort();
  parentSignal.addEventListener('abort', abortFromParent, { once: true });

  return {
    signal: controller.signal,
    cleanup: () => {
      parentSignal.removeEventListener('abort', abortFromParent);
      cleanup();
    },
  };
}

export function sanitizeRedirectPath(redirectPath?: string): string {
  const fallback =
    typeof window !== 'undefined' ? `${window.location.pathname}${window.location.search}` : '/';
  const raw = redirectPath ?? fallback;
  if (!raw.startsWith('/') || raw.startsWith('//') || raw.startsWith('/api/')) {
    return '/';
  }
  return raw;
}

function redirectToLogin(redirectPath?: string) {
  if (typeof window === 'undefined') return;
  const locale = getUserLocale();
  const base = locale === 'ja' ? '' : `/${locale}`;
  const redirect = sanitizeRedirectPath(redirectPath);
  window.location.href = `${base}/login?redirect=${encodeURIComponent(redirect)}`;
}

export type RefreshStatus = 'refreshed' | 'invalid_session' | 'temporarily_unavailable';

// リフレッシュ中フラグと世代カウンタ（遅延401・重複リフレッシュ防止）
let isRefreshing = false;
let refreshPromise: Promise<RefreshStatus> | null = null;
let tokenGeneration = 0;

/**
 * トークンをリフレッシュ
 * @returns リフレッシュ状態 ('refreshed' | 'invalid_session' | 'temporarily_unavailable')
 */
async function refreshToken(): Promise<RefreshStatus> {
  try {
    const response = await fetch('/api/auth/refresh', {
      method: 'POST',
      credentials: 'include',
    });
    if (response.ok) {
      tokenGeneration += 1;
      return 'refreshed';
    }
    if (response.status === 401 || response.status === 403 || response.status === 400) {
      return 'invalid_session';
    }
    return 'temporarily_unavailable';
  } catch {
    return 'temporarily_unavailable';
  }
}

/**
 * Client Component用のAPI fetch
 * Route Handler経由でBackendにアクセス
 * 401時に一度だけリフレッシュを試行し、成功すればリトライ
 */
export async function fetchApi<T>(
  path: string,
  options?: FetchOptions<T>,
  isRetry = false
): Promise<T> {
  const {
    body,
    timeout = DEFAULT_TIMEOUT_MS,
    responseSchema,
    signal: parentSignal,
    ...requestOptions
  } = options ?? {};

  let lastError: Error | undefined;

  const needsCsrf = isMutatingMethod(requestOptions.method);
  const canRetryNetworkError = isRetryableMethod(requestOptions.method);
  let csrfToken = needsCsrf ? await fetchCsrfToken() : null;
  let csrfRetried = false;
  const requestGeneration = tokenGeneration;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    const { signal, cleanup } = createAbortSignal(timeout, parentSignal);
    try {
      const response = await fetch(path, {
        ...requestOptions,
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          ...(csrfToken ? { 'x-csrf-token': csrfToken } : {}),
          ...requestOptions.headers,
        },
        body: body === undefined ? undefined : JSON.stringify(body),
        credentials: 'include', // Cookie送信
        signal,
      });
      cleanup();

      if (response.status === 401 && !isRetry) {
        // 401かつ初回リクエストの場合

        // 遅延401対策: リクエスト送信〜401受信の間に別リクエストがすでにRefreshを完了させていた場合
        if (tokenGeneration > requestGeneration) {
          return fetchApi<T>(path, options, true);
        }

        let result: RefreshStatus;
        // 既にリフレッシュ中なら待機
        if (isRefreshing && refreshPromise) {
          result = await refreshPromise;
        } else {
          // リフレッシュ開始 (Single-Flight 代表者)
          isRefreshing = true;
          refreshPromise = refreshToken();

          try {
            result = await refreshPromise;
          } finally {
            isRefreshing = false;
            refreshPromise = null;
          }
        }

        if (result === 'refreshed') {
          // リフレッシュ成功 - 元のリクエストを1回だけリトライ
          return fetchApi<T>(path, options, true);
        }

        if (result === 'invalid_session') {
          // 認証失効 - ログインページへ
          redirectToLogin();
          throw new ApiError('Unauthorized', 401, 'INVALID_SESSION');
        }

        // 一時障害 (5xx/ネットワーク断) - ログイン強制遷移はせず一時エラーとして扱う
        throw new ApiError(
          'Authentication service temporarily unavailable',
          503,
          'AUTH_TEMPORARILY_UNAVAILABLE'
        );
      }

      if (response.status === 401) {
        // リトライ後も401 - ログインページへ
        redirectToLogin();
        throw new ApiError('Unauthorized', 401, 'INVALID_SESSION');
      }

      if (response.status === 403 && needsCsrf && !csrfRetried) {
        const errorData = await response
          .clone()
          .json()
          .catch(() => ({}));
        if (errorData?.code === 'CSRF_INVALID') {
          csrfPromise = null;
          csrfToken = await fetchCsrfToken({ forceRefresh: true });
          csrfRetried = true;
          continue;
        }
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new ApiError(
          errorData.message || `API error: ${response.status}`,
          response.status,
          errorData.code
        );
      }

      // 204 No Content
      if (response.status === 204) {
        return undefined as T;
      }

      const payload: unknown = await response.json();
      if (!responseSchema) return payload as T;

      const parsed = responseSchema.safeParse(payload);
      if (parsed.success) return parsed.data;

      const validationError = new ApiError('Invalid API response', 502, 'INVALID_RESPONSE');
      Sentry.captureException(validationError, {
        tags: { source: 'api-response-validation', endpoint: path },
        extra: { issues: parsed.error.issues },
      });
      throw validationError;
    } catch (error) {
      cleanup();
      lastError = error instanceof Error ? error : new Error(String(error));
      const isNetworkError =
        lastError.name === 'TypeError' ||
        lastError.message.includes('fetch') ||
        lastError.name === 'AbortError';
      const wasCancelledByCaller = parentSignal?.aborted === true;
      if (
        !isNetworkError ||
        !canRetryNetworkError ||
        wasCancelledByCaller ||
        attempt >= MAX_RETRIES
      ) {
        break;
      }
      // 簡易 exponential backoff (100ms, 200ms)
      await new Promise((resolve) => setTimeout(resolve, 100 * 2 ** attempt));
    }
  }

  throw lastError ?? new ApiError('Unknown API error', 0);
}

export { ApiError };

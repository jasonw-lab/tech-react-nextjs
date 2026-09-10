import 'server-only';
import { cookies } from 'next/headers';
import { getLocalMockUserFromToken } from '@/lib/auth/mock-auth';
import { BackendApiError, unwrapApiResponse } from '@/lib/api/result';
import { serverEnv } from '@/lib/env/server';
import type { z } from 'zod';

const BACKEND_URL = serverEnv.BACKEND_URL;

/**
 * Compatibility helper for callers that may invoke next/navigation redirect.
 * fetchFromBackend itself no longer redirects so its use is intentionally rare.
 */
export function isRedirectError(error: unknown): boolean {
  return (
    error instanceof Error &&
    'digest' in error &&
    typeof (error as { digest?: string }).digest === 'string' &&
    (error as { digest: string }).digest.startsWith('NEXT_REDIRECT')
  );
}

/**
 * Server Component用のBackend直接fetch
 * httpOnly CookieからJWTを取得してBackendに転送
 * Result<T>のunwrapを内部で行い、dataのみを返す。認証画面への遷移は
 * 呼び出し側のpage/layoutに委譲し、Route Handlerからの利用も安全にする。
 */
export async function fetchFromBackend<T>(
  path: string,
  options?: RequestInit,
  responseSchema?: z.ZodType<T>
): Promise<T> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get('access_token')?.value;

  if (!accessToken) {
    throw new BackendApiError('Authentication required', 401);
  }

  const mockUser = getLocalMockUserFromToken(accessToken);
  if (mockUser && path === 'users/me') {
    return mockUser as T;
  }

  const url = `${BACKEND_URL}/${path}`;
  const hasExplicitCachePolicy =
    options?.cache !== undefined || (options as { next?: unknown } | undefined)?.next !== undefined;
  const response = await fetch(url, {
    ...(!hasExplicitCachePolicy ? { cache: 'no-store' as const } : {}),
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
      ...options?.headers,
    },
  });

  return unwrapApiResponse<T>(response, responseSchema, path);
}

/**
 * 認証不要のBackend fetch（ログインAPI等）
 */
export async function fetchFromBackendPublic<T>(path: string, options?: RequestInit): Promise<T> {
  const url = `${BACKEND_URL}/${path}`;
  const response = await fetch(url, {
    cache: 'no-store',
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  return unwrapApiResponse<T>(response);
}

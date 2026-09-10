import type { AuthToken } from '@/types/api';

interface CookieStore {
  set: (name: string, value: string, options: Record<string, unknown>) => unknown;
  delete: (name: string) => unknown;
}

const secure = process.env.NODE_ENV === 'production';
const refreshTokenMaxAge = 7 * 24 * 60 * 60;

function authCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure,
    sameSite: 'lax' as const,
    path: '/',
    maxAge,
  };
}

/** Store an access token and a rotated refresh token with one shared policy. */
export function setAuthCookies(store: CookieStore, token: AuthToken): void {
  store.set('access_token', token.accessToken, authCookieOptions(token.expiresIn ?? 3600));

  // Do not extend the old refresh-token cookie on an access-token-only refresh.
  if (token.refreshToken) {
    store.set('refresh_token', token.refreshToken, authCookieOptions(refreshTokenMaxAge));
  }
}

export function clearAuthCookies(store: CookieStore): void {
  store.delete('access_token');
  store.delete('refresh_token');
  store.delete('auth_refresh_retry');
}

export function clearRefreshRetryCookie(store: CookieStore): void {
  store.delete('auth_refresh_retry');
}

export function markRefreshRetry(store: CookieStore): void {
  store.set('auth_refresh_retry', '1', {
    ...authCookieOptions(10),
    // This marker only coordinates a retry after a parallel edge refresh attempt.
    sameSite: 'strict',
  });
}

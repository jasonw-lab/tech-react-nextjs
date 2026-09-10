import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { refreshLocalMockToken } from '@/lib/auth/mock-auth';
import { clearAuthCookies, clearRefreshRetryCookie, setAuthCookies } from '@/lib/auth/cookies';
import { refreshAccessTokenDetailed } from '@/lib/auth/refresh';
import { serverEnv } from '@/lib/env/server';
import * as Sentry from '@sentry/nextjs';

const BACKEND_URL = serverEnv.BACKEND_URL;

export async function POST() {
  try {
    const cookieStore = await cookies();
    const refreshToken = cookieStore.get('refresh_token')?.value;

    if (!refreshToken) {
      return NextResponse.json({ error: 'No refresh token' }, { status: 401 });
    }

    const mockToken = refreshLocalMockToken(refreshToken);
    if (mockToken) {
      setAuthCookies(cookieStore, mockToken);
      clearRefreshRetryCookie(cookieStore);

      return NextResponse.json({
        success: true,
        expiresIn: mockToken.expiresIn,
      });
    }

    const result = await refreshAccessTokenDetailed(BACKEND_URL, refreshToken);
    if (result.status === 'refreshed') {
      setAuthCookies(cookieStore, result.token);
      clearRefreshRetryCookie(cookieStore);
      return NextResponse.json({ success: true, expiresIn: result.token.expiresIn });
    }

    if (result.status === 'invalid_session') {
      // 認証失効: Cookieを削除して 401 を返す
      clearAuthCookies(cookieStore);
      return NextResponse.json(
        { error: 'Token refresh failed', reason: result.reason },
        { status: 401 }
      );
    }

    // 一時障害 (5xx / ネットワーク断 / タイムアウト): Cookieは維持して 503 を返す
    return NextResponse.json(
      { error: 'Authentication service temporarily unavailable', reason: result.reason },
      { status: 503 }
    );
  } catch (error) {
    console.error('Refresh error:', error);
    Sentry.captureException(error, { tags: { source: 'auth-refresh' } });
    return NextResponse.json(
      { error: 'Authentication service temporarily unavailable' },
      { status: 503 }
    );
  }
}

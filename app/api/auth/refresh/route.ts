import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { refreshLocalMockToken } from '@/lib/auth/mock-auth';
import { clearAuthCookies, clearRefreshRetryCookie, setAuthCookies } from '@/lib/auth/cookies';
import { refreshAccessToken } from '@/lib/auth/refresh';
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

    const token = await refreshAccessToken(BACKEND_URL, refreshToken);
    if (!token) {
      // リフレッシュ失敗 - Cookieをクリア
      clearAuthCookies(cookieStore);
      return NextResponse.json({ error: 'Token refresh failed' }, { status: 401 });
    }
    setAuthCookies(cookieStore, token);
    clearRefreshRetryCookie(cookieStore);

    return NextResponse.json({ success: true, expiresIn: token.expiresIn });
  } catch (error) {
    console.error('Refresh error:', error);
    Sentry.captureException(error, { tags: { source: 'auth-refresh' } });
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

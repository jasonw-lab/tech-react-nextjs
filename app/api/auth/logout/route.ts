import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { clearAuthCookies } from '@/lib/auth/cookies';
import { serverEnv } from '@/lib/env/server';
import * as Sentry from '@sentry/nextjs';

const BACKEND_URL = serverEnv.BACKEND_URL;

export async function POST() {
  try {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get('access_token')?.value;

    // Backend logout API呼び出し（オプション）
    if (accessToken) {
      try {
        await fetch(`${BACKEND_URL}/auth/logout`, {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });
      } catch {
        // ログアウトAPIのエラーは無視
      }
    }

    // Cookieをクリア
    clearAuthCookies(cookieStore);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Logout error:', error);
    Sentry.captureException(error, { tags: { source: 'auth-logout' } });
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

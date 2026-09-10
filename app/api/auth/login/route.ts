import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { authenticateLocalMockUser, isLocalMockAuthEnabled } from '@/lib/auth/mock-auth';
import { clearRefreshRetryCookie, setAuthCookies } from '@/lib/auth/cookies';
import { serverEnv } from '@/lib/env/server';
import { getClientIp, isRateLimited } from '@/lib/security/rate-limit';
import * as Sentry from '@sentry/nextjs';
import { authTokenSchema } from '@/types/api';

const BACKEND_URL = serverEnv.BACKEND_URL;

interface LoginRequest {
  username: string;
  password: string;
  captchaId?: string;
  captchaCode?: string;
  tenantId?: number;
}

interface ApiResponse<T> {
  code: string;
  msg: string;
  data: T;
}

export async function POST(request: NextRequest) {
  const clientIp = getClientIp(request);
  if (await isRateLimited(`login:${clientIp}`, { limit: 30, windowMs: 60 * 1000 })) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  try {
    const body: LoginRequest = await request.json();
    let result: ApiResponse<unknown> | null = null;

    // Backend認証API呼び出し
    // BACKEND_URL already includes /api/v1 prefix
    try {
      const response = await fetch(`${BACKEND_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        return NextResponse.json({ error: 'Authentication failed' }, { status: response.status });
      }

      result = await response.json();
    } catch (error) {
      const mockToken = authenticateLocalMockUser(body.username, body.password);
      if (!mockToken) {
        if (isLocalMockAuthEnabled()) {
          return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
        }

        throw error;
      }

      const cookieStore = await cookies();
      setAuthCookies(cookieStore, mockToken);
      clearRefreshRetryCookie(cookieStore);
      return NextResponse.json({ success: true, mock: true });
    }

    if (!result) {
      return NextResponse.json({ error: 'Authentication failed' }, { status: 500 });
    }

    if (result.code !== '00000') {
      return NextResponse.json({ error: result.msg || 'Authentication failed' }, { status: 401 });
    }

    const tokenResult = authTokenSchema.safeParse(result.data);
    if (!tokenResult.success) {
      Sentry.captureException(new Error('Invalid authentication response'), {
        tags: { source: 'auth-response-validation' },
        extra: { issues: tokenResult.error.issues },
      });
      return NextResponse.json({ error: 'Invalid authentication response' }, { status: 502 });
    }

    const cookieStore = await cookies();
    setAuthCookies(cookieStore, tokenResult.data);
    clearRefreshRetryCookie(cookieStore);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Login error:', error);
    Sentry.captureException(error, { tags: { source: 'auth-login' } });
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

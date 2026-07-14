import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import createIntlMiddleware from 'next-intl/middleware';
import { clearRefreshRetryCookie, markRefreshRetry, setAuthCookies } from '@/lib/auth/cookies';
import { refreshAccessToken } from '@/lib/auth/refresh';
import { locales } from '@/i18n/config';
import { routing } from '@/i18n/routing';

const intlMiddleware = createIntlMiddleware(routing);
const BACKEND_URL = process.env.BACKEND_URL;

// 認証不要のパス
const publicPaths = ['/login', '/api/auth/login'];

// 静的アセット
const staticPaths = ['/_next', '/favicon.ico', '/images'];

const localePrefix = new RegExp(`^/(${locales.join('|')})(?=/|$)`);

function redirectToLogin(request: NextRequest, pathnameWithoutLocale: string) {
  const locale = request.nextUrl.pathname.match(localePrefix)?.[1] || routing.defaultLocale;
  const loginUrl = new URL(`/${locale}/login`, request.url);
  loginUrl.searchParams.set('redirect', pathnameWithoutLocale);
  return NextResponse.redirect(loginUrl);
}

function isPublicPath(pathname: string): boolean {
  return publicPaths.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

function isPrefetch(request: NextRequest): boolean {
  return (
    request.headers.has('next-router-prefetch') ||
    request.headers.get('purpose') === 'prefetch' ||
    request.headers.get('x-middleware-prefetch') === '1'
  );
}

function createContentSecurityPolicy(request: NextRequest): string | null {
  if (process.env.NODE_ENV !== 'production') return null;

  const nonce = btoa(crypto.randomUUID());
  request.headers.set('x-nonce', nonce);
  const wsEndpoint = process.env.NEXT_PUBLIC_WS_ENDPOINT;
  let connectSource = "'self'";
  if (wsEndpoint) {
    try {
      connectSource += ` ${new URL(wsEndpoint).origin.replace(/^http/, 'ws')}`;
    } catch {
      // Invalid configuration must not broaden CSP.
    }
  }
  const sentryDsn = process.env.NEXT_PUBLIC_SENTRY_DSN;
  if (sentryDsn) {
    try {
      connectSource += ` ${new URL(sentryDsn).origin}`;
    } catch {
      // Invalid configuration must not broaden CSP.
    }
  }

  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' blob: data:",
    "font-src 'self'",
    `connect-src ${connectSource}`,
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    'report-uri /api/report',
    'report-to csp-endpoint',
  ].join('; ');
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 静的アセットはスキップ
  if (staticPaths.some((path) => pathname.startsWith(path))) {
    return NextResponse.next();
  }

  // API Routeはスキップ（個別で認証チェック）
  if (pathname.startsWith('/api/')) {
    return NextResponse.next();
  }

  // i18nミドルウェアを適用
  const contentSecurityPolicy = createContentSecurityPolicy(request);
  const response = intlMiddleware(request);
  if (contentSecurityPolicy) {
    response.headers.set('Content-Security-Policy', contentSecurityPolicy);
  }

  // 認証不要パスはスキップ（ロケールプレフィックス考慮）
  const pathnameWithoutLocale = pathname.replace(localePrefix, '') || '/';
  if (isPublicPath(pathnameWithoutLocale)) {
    return response;
  }

  // access_token Cookieの存在チェック
  const accessToken = request.cookies.get('access_token')?.value;

  if (!accessToken) {
    const refreshToken = request.cookies.get('refresh_token')?.value;

    // Avoid consuming a rotating refresh token for speculative Link prefetches.
    if (refreshToken && !isPrefetch(request)) {
      const token = await refreshAccessToken(BACKEND_URL, refreshToken);
      if (token) {
        const retryResponse = NextResponse.redirect(new URL(request.url));
        setAuthCookies(retryResponse.cookies, token);
        clearRefreshRetryCookie(retryResponse.cookies);
        return retryResponse;
      }

      // Edge middleware cannot share an in-flight Promise across instances.
      // Retry once so a concurrent successful refresh can set its cookies first.
      if (!request.cookies.has('auth_refresh_retry')) {
        const retryResponse = NextResponse.redirect(new URL(request.url));
        markRefreshRetry(retryResponse.cookies);
        return retryResponse;
      }
    }

    return redirectToLogin(request, pathnameWithoutLocale);
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};

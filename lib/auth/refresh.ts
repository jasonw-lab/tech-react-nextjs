import { authTokenSchema, type AuthToken } from '@/types/api';
import * as Sentry from '@sentry/nextjs';

interface ApiResponse<T> {
  code: string;
  data: T;
}

export type RefreshTokenResult =
  | { status: 'refreshed'; token: AuthToken }
  | { status: 'invalid_session'; reason: string }
  | { status: 'temporarily_unavailable'; reason: string };

/**
 * Detailed refresh token exchange returning structured status for error classification.
 */
export async function refreshAccessTokenDetailed(
  backendUrl: string | undefined,
  refreshToken: string
): Promise<RefreshTokenResult> {
  if (!backendUrl) {
    return { status: 'temporarily_unavailable', reason: 'Backend URL not configured' };
  }

  try {
    const response = await fetch(
      `${backendUrl}/auth/refresh-token?refreshToken=${encodeURIComponent(refreshToken)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
      }
    );

    if (response.status === 401 || response.status === 403 || response.status === 400) {
      return { status: 'invalid_session', reason: `Backend rejected refresh: ${response.status}` };
    }

    if (!response.ok) {
      return { status: 'temporarily_unavailable', reason: `Backend error: ${response.status}` };
    }

    const result = (await response.json()) as ApiResponse<unknown>;
    if (result.code !== '00000') {
      return { status: 'invalid_session', reason: `Invalid response code: ${result.code}` };
    }

    const parsed = authTokenSchema.safeParse(result.data);
    if (parsed.success) {
      return { status: 'refreshed', token: parsed.data };
    }

    Sentry.captureException(new Error('Invalid token refresh response'), {
      tags: { source: 'auth-refresh-response-validation' },
      extra: { issues: parsed.error.issues },
    });
    return { status: 'invalid_session', reason: 'Schema validation failed' };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Network error';
    return { status: 'temporarily_unavailable', reason: message };
  }
}

/**
 * Exchange a refresh token without changing cookies. Cookie mutation belongs to
 * the caller so middleware and Route Handlers keep the same response policy.
 */
export async function refreshAccessToken(
  backendUrl: string | undefined,
  refreshToken: string
): Promise<AuthToken | null> {
  const result = await refreshAccessTokenDetailed(backendUrl, refreshToken);
  return result.status === 'refreshed' ? result.token : null;
}

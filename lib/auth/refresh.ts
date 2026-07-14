import type { AuthToken } from '@/types/api';

interface ApiResponse<T> {
  code: string;
  data: T;
}

/**
 * Exchange a refresh token without changing cookies. Cookie mutation belongs to
 * the caller so middleware and Route Handlers keep the same response policy.
 */
export async function refreshAccessToken(
  backendUrl: string | undefined,
  refreshToken: string
): Promise<AuthToken | null> {
  if (!backendUrl) return null;

  try {
    const response = await fetch(
      `${backendUrl}/auth/refresh-token?refreshToken=${encodeURIComponent(refreshToken)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
      }
    );

    if (!response.ok) return null;

    const result = (await response.json()) as ApiResponse<AuthToken>;
    return result.code === '00000' ? result.data : null;
  } catch {
    return null;
  }
}

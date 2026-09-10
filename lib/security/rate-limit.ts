/**
 * Fixed-window rate limiter for API routes.
 *
 * Uses Redis when REDIS_URL is configured so limits are shared by all replicas.
 * The in-memory fallback is intended only for local development or an explicitly
 * single-replica deployment (ADR-012).
 */

import { getRedisClient, isRedisConfigured } from '@/lib/cache/redis';

interface RateLimitOptions {
  /** Maximum number of requests allowed within the window. */
  limit: number;
  /** Window size in milliseconds. */
  windowMs: number;
}

interface Bucket {
  tokens: number;
  lastRefill: number;
}

const store = new Map<string, Bucket>();
let lastCleanup = 0;

function cleanupExpiredBuckets(now: number, windowMs: number) {
  if (now - lastCleanup < windowMs) return;

  for (const [key, bucket] of store.entries()) {
    if (now - bucket.lastRefill > windowMs * 2) {
      store.delete(key);
    }
  }

  lastCleanup = now;
}

async function isRedisRateLimited(key: string, options: RateLimitOptions): Promise<boolean | null> {
  const redis = await getRedisClient();
  if (!redis) return null;

  const redisKey = `smartretail:rate-limit:${key}`;
  const count = Number(
    await redis.eval(
      `local current = redis.call('INCR', KEYS[1])
       if current == 1 then redis.call('PEXPIRE', KEYS[1], ARGV[1]) end
       return current`,
      {
        keys: [redisKey],
        arguments: [String(options.windowMs)],
      }
    )
  );
  return count > options.limit;
}

export async function isRateLimited(key: string, options: RateLimitOptions): Promise<boolean> {
  if (process.env.DISABLE_RATE_LIMIT === 'true') return false;

  try {
    const redisResult = await isRedisRateLimited(key, options);
    if (redisResult !== null) return redisResult;
  } catch (error) {
    if (isRedisConfigured()) throw error;
  }

  const now = Date.now();
  cleanupExpiredBuckets(now, options.windowMs);
  const bucket = store.get(key);

  if (!bucket) {
    store.set(key, { tokens: options.limit - 1, lastRefill: now });
    return false;
  }

  const elapsed = now - bucket.lastRefill;
  const tokensToAdd = Math.floor((elapsed / options.windowMs) * options.limit);

  bucket.tokens = Math.min(options.limit, bucket.tokens + tokensToAdd);
  bucket.lastRefill = tokensToAdd > 0 ? now : bucket.lastRefill;

  if (bucket.tokens > 0) {
    bucket.tokens -= 1;
    return false;
  }

  return true;
}

export function getClientIp(req: {
  headers: { get?: (name: string) => string | null };
  ip?: string | null;
}): string {
  const forwarded = req.headers.get?.('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0]?.trim() ?? 'unknown';
  }
  return req.ip ?? 'unknown';
}

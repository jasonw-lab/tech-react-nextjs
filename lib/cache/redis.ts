import 'server-only';

import { createClient } from 'redis';
import { serverEnv } from '@/lib/env/server';

type RedisClient = ReturnType<typeof createClient>;

let client: RedisClient | null = null;
let connectionPromise: Promise<RedisClient | null> | null = null;

/**
 * Returns a shared Redis connection when REDIS_URL is configured.
 * A null result deliberately selects the documented single-instance fallback.
 */
export async function getRedisClient(): Promise<RedisClient | null> {
  if (!serverEnv.REDIS_URL) return null;
  if (client?.isReady) return client;
  if (connectionPromise) return connectionPromise;

  const nextClient = createClient({ url: serverEnv.REDIS_URL });
  nextClient.on('error', (error) => {
    console.error('Redis connection error:', error);
  });

  connectionPromise = nextClient
    .connect()
    .then(() => {
      client = nextClient;
      return nextClient;
    })
    .catch((error) => {
      console.error('Redis unavailable:', error);
      void nextClient.destroy();
      throw error;
    })
    .finally(() => {
      connectionPromise = null;
    });

  return connectionPromise;
}

export function isRedisConfigured(): boolean {
  return Boolean(serverEnv.REDIS_URL);
}

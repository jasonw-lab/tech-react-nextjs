/**
 * WebSocket用短寿命チケットストア。
 * REDIS_URL設定時は全replicaで共有し、GETDELでワンタイム性を保証する。
 * 未設定時はADR-012に従い単一replica用のin-memory実装へfallbackする。
 */

import { getRedisClient, isRedisConfigured } from '@/lib/cache/redis';

interface TicketEntry {
  accessToken: string;
  expiresAt: number;
}

const ticketStore = new Map<string, TicketEntry>();

/**
 * チケットを保存
 */
export async function storeTicket(
  ticket: string,
  accessToken: string,
  ttlSeconds: number = 30
): Promise<void> {
  try {
    const redis = await getRedisClient();
    if (redis) {
      await redis.set(`smartretail:ws-ticket:${ticket}`, accessToken, {
        EX: ttlSeconds,
        NX: true,
      });
      return;
    }
  } catch (error) {
    if (isRedisConfigured()) throw error;
  }

  const expiresAt = Date.now() + ttlSeconds * 1000;
  ticketStore.set(ticket, { accessToken, expiresAt });

  // 古いチケットをクリーンアップ
  const now = Date.now();
  for (const [key, value] of ticketStore.entries()) {
    if (value.expiresAt < now) {
      ticketStore.delete(key);
    }
  }
}

/**
 * チケット検証用（ワンタイム使用）
 */
export async function validateAndConsumeTicket(ticket: string): Promise<string | null> {
  try {
    const redis = await getRedisClient();
    if (redis) {
      return await redis.getDel(`smartretail:ws-ticket:${ticket}`);
    }
  } catch (error) {
    if (isRedisConfigured()) throw error;
  }

  const entry = ticketStore.get(ticket);
  if (!entry) return null;
  if (entry.expiresAt < Date.now()) {
    ticketStore.delete(ticket);
    return null;
  }

  // ワンタイム使用：検証後に削除
  ticketStore.delete(ticket);
  return entry.accessToken;
}

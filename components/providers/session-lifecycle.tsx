'use client';

import { useCallback, useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  finishClientLogout,
  isLoginPage,
  publishSessionEvent,
  SESSION_CHANNEL_NAME,
  SESSION_STORAGE_KEY,
  type SessionEvent,
} from '@/lib/auth/session-client';

const DEFAULT_IDLE_TIMEOUT_MS = 30 * 60 * 1000;
const ACTIVITY_BROADCAST_INTERVAL_MS = 60 * 1000;

function getIdleTimeoutMs(): number {
  const configured = Number(process.env.NEXT_PUBLIC_IDLE_TIMEOUT_MS);
  return Number.isFinite(configured) && configured > 0 ? configured : DEFAULT_IDLE_TIMEOUT_MS;
}

export function SessionLifecycle() {
  const queryClient = useQueryClient();
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastActivityBroadcastRef = useRef(0);

  const logout = useCallback(async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST', keepalive: true });
    } finally {
      finishClientLogout(queryClient, true);
    }
  }, [queryClient]);

  const scheduleIdleLogout = useCallback(() => {
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    if (isLoginPage()) return;
    idleTimerRef.current = setTimeout(() => void logout(), getIdleTimeoutMs());
  }, [logout]);

  useEffect(() => {
    const receiveEvent = (event: SessionEvent) => {
      if (event.type === 'logout') {
        finishClientLogout(queryClient, false);
        return;
      }
      scheduleIdleLogout();
    };

    const channel =
      'BroadcastChannel' in window ? new BroadcastChannel(SESSION_CHANNEL_NAME) : null;
    if (channel) {
      channel.onmessage = (message: MessageEvent<SessionEvent>) => receiveEvent(message.data);
    }

    const handleStorage = (event: StorageEvent) => {
      if (event.key !== SESSION_STORAGE_KEY || !event.newValue) return;
      try {
        receiveEvent(JSON.parse(event.newValue) as SessionEvent);
      } catch {
        // Ignore malformed events written by unrelated scripts/extensions.
      }
    };

    const handleActivity = () => {
      scheduleIdleLogout();
      const now = Date.now();
      if (now - lastActivityBroadcastRef.current < ACTIVITY_BROADCAST_INTERVAL_MS) return;
      lastActivityBroadcastRef.current = now;
      publishSessionEvent({ type: 'activity', timestamp: now });
    };

    const activityEvents: (keyof WindowEventMap)[] = ['pointerdown', 'keydown', 'touchstart'];
    for (const eventName of activityEvents) {
      window.addEventListener(eventName, handleActivity, { passive: true });
    }
    window.addEventListener('storage', handleStorage);
    scheduleIdleLogout();

    return () => {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      for (const eventName of activityEvents) {
        window.removeEventListener(eventName, handleActivity);
      }
      window.removeEventListener('storage', handleStorage);
      channel?.close();
    };
  }, [queryClient, scheduleIdleLogout]);

  return null;
}

'use client';

import type { QueryClient } from '@tanstack/react-query';
import { useAlertStore } from '@/features/alerts/store/alert-store';
import { useConnectionStore } from '@/features/alerts/store/connection-store';
import { defaultLocale, locales } from '@/i18n/config';
import { useAppStore } from '@/store/app-store';

export const SESSION_CHANNEL_NAME = 'smartretail-session';
export const SESSION_STORAGE_KEY = 'smartretail-session-event';

export interface SessionEvent {
  type: 'activity' | 'logout';
  timestamp: number;
}

export function getLoginUrl(): string {
  const match = window.location.pathname.match(/^\/([^/]+)(?:\/|$)/);
  const locale = match?.[1];
  if (locale && locale !== defaultLocale && (locales as readonly string[]).includes(locale)) {
    return `/${locale}/login`;
  }
  return '/login';
}

export function isLoginPage(): boolean {
  return /(?:^|\/)login\/?$/.test(window.location.pathname);
}

export function clearClientSession(queryClient: QueryClient): void {
  queryClient.clear();
  useAlertStore.getState().reset();
  useConnectionStore.getState().reset();
  useAppStore.getState().reset();
  useAppStore.persist.clearStorage();
}

export function publishSessionEvent(event: SessionEvent): void {
  if ('BroadcastChannel' in window) {
    const channel = new BroadcastChannel(SESSION_CHANNEL_NAME);
    channel.postMessage(event);
    channel.close();
    return;
  }

  // Storage events provide a fallback for browsers without BroadcastChannel.
  try {
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(event));
  } catch {
    // Logout still completes in the active tab if storage is unavailable.
  }
}

export function finishClientLogout(queryClient: QueryClient, broadcast: boolean): void {
  if (broadcast) {
    publishSessionEvent({ type: 'logout', timestamp: Date.now() });
  }
  clearClientSession(queryClient);
  window.location.replace(getLoginUrl());
}

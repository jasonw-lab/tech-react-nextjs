'use client';

import { useEffect, useLayoutEffect } from 'react';
import { useAppStore } from '@/store/app-store';

// Runs before paint on the client, and stays a no-op effect during SSR render.
const useHydrationEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/**
 * Restores persisted app UI state (sidebar collapse) after mount.
 *
 * The store uses `skipHydration`, so the first client render matches the
 * server markup. Rehydrating in a layout effect applies the stored value
 * before the browser paints, which avoids both the hydration mismatch and a
 * visible layout flicker.
 */
export function AppStoreHydration() {
  useHydrationEffect(() => {
    void useAppStore.persist.rehydrate();
  }, []);

  return null;
}

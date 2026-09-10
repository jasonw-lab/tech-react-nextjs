import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AppState {
  // サイドバー状態
  sidebarOpen: boolean;
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  toggleSidebarCollapse: () => void;
  setSidebarOpen: (open: boolean) => void;
  reset: () => void;
}

const initialAppState = {
  sidebarOpen: true,
  sidebarCollapsed: false,
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      ...initialAppState,
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      toggleSidebarCollapse: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      reset: () => set(initialAppState),
    }),
    {
      name: 'app-store',
      partialize: (state) => ({
        sidebarCollapsed: state.sidebarCollapsed,
      }),
      // The sidebar width drives the whole dashboard layout, so restoring the
      // persisted value during store creation would break SSR hydration.
      // AppStoreHydration rehydrates after mount instead (ADR-007).
      skipHydration: true,
    }
  )
);

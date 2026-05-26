import { create } from "zustand";
import type { CurrentUser } from "@/features/auth/authTypes";

const TOKEN_KEY = "smart-property-search.token";

type AuthState = {
  token: string | null;
  user: CurrentUser | null;
  setToken: (token: string | null) => void;
  setUser: (user: CurrentUser | null) => void;
  clearSession: () => void;
};

function readToken() {
  if (typeof window === "undefined") {
    return null;
  }

  return localStorage.getItem(TOKEN_KEY);
}

export const useAuthStore = create<AuthState>((set) => ({
  token: readToken(),
  user: null,
  setToken: (token) => {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
    set({ token });
  },
  setUser: (user) => set({ user }),
  clearSession: () => {
    localStorage.removeItem(TOKEN_KEY);
    set({ token: null, user: null });
  },
}));

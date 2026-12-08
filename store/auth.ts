import { create } from "zustand";
import { persist } from "zustand/middleware";
import { User } from "@/types";

interface AuthStore {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  setUser: (user: User, accessToken: string, refreshToken?: string) => void;
  setToken: (accessToken: string, refreshToken?: string) => void;
  logout: () => void;
  isAuthenticated: () => boolean;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      refreshToken: null,

      setUser: (user, accessToken, refreshToken) =>
        set((s) => ({
          user,
          token: accessToken,
          refreshToken: refreshToken ?? s.refreshToken,
        })),

      setToken: (accessToken, refreshToken) =>
        set((s) => ({
          token: accessToken,
          refreshToken: refreshToken ?? s.refreshToken,
        })),

      logout: () => set({ user: null, token: null, refreshToken: null }),

      isAuthenticated: () => !!get().token && !!get().user,
    }),
    {
      name: "ofonanci-auth",
      partialize: (state) => ({ user: state.user, token: state.token }),
    }
  )
);

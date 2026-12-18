import { create } from 'zustand';
import { authApi } from '../api/auth';
import { setOnAuthFailed } from '../api/client';
import { tokenStorage } from '../api/tokens';
import type { LoginRequest, User } from '../types';

interface AuthStore {
  user: User | null;
  isAuthenticated: boolean;
  isReady: boolean;
  login: (body: LoginRequest) => Promise<void>;
  logout: () => void;
  restoreSession: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isReady: false,

  login: async (body) => {
    const tokens = await authApi.login(body);
    tokenStorage.setTokens(tokens.access_token, tokens.refresh_token);
    const user = await authApi.me();
    set({ user, isAuthenticated: true, isReady: true });
  },

  logout: () => {
    tokenStorage.clear();
    set({ user: null, isAuthenticated: false, isReady: true });
  },

  restoreSession: async () => {
    if (!tokenStorage.getRefresh()) {
      set({ isReady: true });
      return;
    }
    try {
      const user = await authApi.me();
      set({ user, isAuthenticated: true, isReady: true });
    } catch {
      get().logout();
    }
  },
}));

// если refresh-токен пропал разлогинивает юзера
setOnAuthFailed(() => useAuthStore.getState().logout());

'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  api,
  setAccessToken,
  setRefreshToken,
  clearTokens,
  getAccessToken,
} from '../lib/api-client';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'PATIENT' | 'DOCTOR';
  walletAddress: string | null;
  avatarUrl: string | null;
  emailVerified: boolean;
  createdAt: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: {
    name: string;
    email: string;
    password: string;
    role?: string;
    walletAddress?: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function isNetworkErr(err: unknown): boolean {
  return err instanceof TypeError && (
    (err.message ?? '').toLowerCase().includes('fetch') ||
    (err.message ?? '').toLowerCase().includes('network') ||
    (err.message ?? '').toLowerCase().includes('failed')
  );
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const token = getAccessToken();
      if (!token) {
        setUser(null);
        return;
      }
      const res = await api.auth.me();
      if (res.data) {
        setUser(res.data as AuthUser);
      }
    } catch (err) {
      if (isNetworkErr(err)) {
        // Backend unreachable — keep tokens intact, just leave user as null
        setUser(null);
      } else {
        // Auth error (401/403) — tokens are invalid, clear them
        setUser(null);
        clearTokens();
      }
    }
  }, []);

  useEffect(() => {
    refreshUser().finally(() => setLoading(false));
  }, [refreshUser]);

  const login = useCallback(async (email: string, password: string) => {
    const res = await api.auth.login({ email, password });
    setAccessToken(res.data.tokens.accessToken);
    setRefreshToken(res.data.tokens.refreshToken);
    setUser(res.data.user as AuthUser);
  }, []);

  const register = useCallback(
    async (data: {
      name: string;
      email: string;
      password: string;
      role?: string;
      walletAddress?: string;
    }) => {
      const res = await api.auth.register(data);
      setAccessToken(res.data.tokens.accessToken);
      setRefreshToken(res.data.tokens.refreshToken);
      setUser(res.data.user as AuthUser);
    },
    [],
  );

  const logout = useCallback(async () => {
    try {
      await api.auth.logout();
    } catch {
      /* ignore */
    }
    clearTokens();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

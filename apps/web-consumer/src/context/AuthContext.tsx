import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api, getToken, setToken } from '../api.js';
import type { MeDTO } from '@future-aistorage/shared';

interface AuthCtx {
  user: MeDTO | null;
  loading: boolean;
  requestOtp: (email: string) => Promise<string | null>;
  verifyOtp: (email: string, otp: string) => Promise<void>;
  signOut: () => void;
  refresh: () => Promise<void>;
}

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<MeDTO | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!getToken()) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const me = await api<MeDTO>('/auth/me');
      setUser(me);
    } catch {
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const requestOtp = useCallback(async (email: string) => {
    const out = await api<{ devCode?: string }>('/auth/request-otp', {
      method: 'POST',
      body: { email, role: 'CONSUMER' },
    });
    return out.devCode ?? null;
  }, []);

  const verifyOtp = useCallback(
    async (email: string, otp: string) => {
      const out = await api<{ token: string }>('/auth/verify-otp', {
        method: 'POST',
        body: { email, otp },
      });
      setToken(out.token);
      await refresh();
    },
    [refresh],
  );

  const signOut = useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo<AuthCtx>(
    () => ({ user, loading, requestOtp, verifyOtp, signOut, refresh }),
    [user, loading, requestOtp, verifyOtp, signOut, refresh],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAuth must be inside AuthProvider');
  return v;
}

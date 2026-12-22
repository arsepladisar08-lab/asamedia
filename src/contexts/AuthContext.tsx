import React, { createContext, useContext, useState } from 'react';
import { clearSession, gasRequest, getSessionInfo, setSessionInfo } from '../lib/gasClient';
import type { SessionInfo } from '../types/contract';

interface AuthContextValue {
  session: SessionInfo | null;
  login: (account: 'admin' | 'staff', passphrase: string) => Promise<{ ok: boolean; message: string; retryAfterSeconds?: number }>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  session: null,
  login: async () => ({ ok: false, message: '' }),
  logout: async () => {}
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<SessionInfo | null>(() => getSessionInfo());

  const login = async (account: 'admin' | 'staff', passphrase: string) => {
    const res = await gasRequest<SessionInfo>(
      'auth.login',
      { account, passphrase },
      { idempotent: false, maxRetries: 0 }
    );
    if (res.status === 'success' && res.code === 'OK' && res.data?.token) {
      setSessionInfo(res.data);
      setSession(res.data);
      return { ok: true, message: res.message || 'Login berhasil.' };
    }
    return {
      ok: false,
      message: res.message || 'Kredensial tidak valid.',
      retryAfterSeconds: res.meta?.retryAfterSeconds
    };
  };

  const logout = async () => {
    await gasRequest('auth.logout', {}, { idempotent: false, maxRetries: 0 });
    clearSession();
    setSession(null);
  };

  return <AuthContext.Provider value={{ session, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

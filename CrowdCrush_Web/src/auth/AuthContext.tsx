import type { ReactNode } from 'react';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { setTokenProvider, USE_DEMO_DATA } from '../api/http';
import { isAdminEmail } from '../data/account';
import {
  CALLBACK_PATH,
  decodeJwtPayload,
  finishLogin,
  hasSessionHint,
  isAuthConfigured,
  isLoggedOutMarked,
  logout as providerLogout,
  ADMIN_ROLE,
  ROLES_CLAIM,
  SILENT_KEY,
  setLoggedOutMark,
  setSessionHint,
  startLogin,
} from './oidc';

const DEMO_EMAIL = 'demo@example.com';

interface AuthSession {
  accessToken: string;
  email: string;
  isAdmin: boolean;
}

export interface AuthContextValue {
  isLoggedIn: boolean;
  userEmail: string;
  isAdmin: boolean;
  accessToken: string | null;
  login: () => Promise<'redirected' | 'signed-in'>;
  logout: () => void;
  completeLogin: (search: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function sessionFromTokens(accessToken: string, idToken: string): AuthSession {
  const idClaims = decodeJwtPayload(idToken);
  const accessClaims = decodeJwtPayload(accessToken);
  const emailClaim = idClaims.email ?? idClaims.preferred_username;
  const email = typeof emailClaim === 'string' ? emailClaim : '';
  const claim = accessClaims[ROLES_CLAIM];
  const roles: unknown[] = Array.isArray(claim) ? claim : [];
  const isAdmin = roles.includes(ADMIN_ROLE);
  return { accessToken, email, isAdmin };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(() =>
    USE_DEMO_DATA ? { accessToken: '', email: DEMO_EMAIL, isAdmin: isAdminEmail(DEMO_EMAIL) } : null,
  );

  const login = useCallback(async (): Promise<'redirected' | 'signed-in'> => {
    if (USE_DEMO_DATA) {
      setSession({ accessToken: '', email: DEMO_EMAIL, isAdmin: isAdminEmail(DEMO_EMAIL) });
      return 'signed-in';
    }
    if (!isAuthConfigured()) {
      throw new Error('auth_not_configured');
    }
    setLoggedOutMark(false);
    await startLogin();
    return 'redirected';
  }, []);

  const completeLogin = useCallback(async (search: string) => {
    const tokens = await finishLogin(search);
    setLoggedOutMark(false);
    setSessionHint(true);
    setSession(sessionFromTokens(tokens.accessToken, tokens.idToken));
  }, []);

  const logout = useCallback(() => {
    setSession(null);
    setSessionHint(false);
    if (!USE_DEMO_DATA && isAuthConfigured()) {
      setLoggedOutMark(true);
      void providerLogout().catch(() => window.location.assign('/'));
    }
  }, []);

  setTokenProvider(() => session?.accessToken || null);

  useEffect(() => {
    if (USE_DEMO_DATA || !isAuthConfigured()) return;
    if (window.location.pathname.startsWith(CALLBACK_PATH)) return;
    if (new URLSearchParams(window.location.search).get('code')) return;
    if (sessionStorage.getItem(SILENT_KEY) === '1') return;
    if (isLoggedOutMarked()) return;
    if (!hasSessionHint()) return;
    void startLogin({ silent: true });
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      isLoggedIn: session !== null,
      userEmail: session?.email ?? '',
      isAdmin: session?.isAdmin ?? false,
      accessToken: session?.accessToken || null,
      login,
      logout,
      completeLogin,
    }),
    [session, login, logout, completeLogin],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

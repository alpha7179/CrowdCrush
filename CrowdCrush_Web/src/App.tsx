import type { ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useSearchParams,
} from 'react-router-dom';
import { useAuth } from './auth/AuthContext';
import { CALLBACK_PATH, hasSessionHint, isAuthConfigured, isLoggedOutMarked, startLogin } from './auth/oidc';
import { Layout } from './components/Layout';
import { USE_DEMO_DATA } from './api/http';
import { adminListAccounts, type AdminAccountDto } from './api/webApi';
import { DEMO_USER_LINKS } from './data/users';
import Admin from './pages/Admin';
import AuthCallback from './pages/AuthCallback';
import Dashboard from './pages/Dashboard';
import Home from './pages/Home';
import Login from './pages/Login';
import NotFound from './pages/NotFound';

function CodeRedirect() {
  const { search } = useLocation();
  return <Navigate to={`/dashboard${search}`} replace />;
}

function SessionRestore() {
  const navigate = useNavigate();
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    if (USE_DEMO_DATA || !isAuthConfigured() || isLoggedOutMarked() || !hasSessionHint()) {
      navigate('/login', { replace: true });
      return;
    }
    void startLogin({ silent: true });
  }, [navigate]);
  return null;
}

function RequireAccess({ isLoggedIn, children }: { isLoggedIn: boolean; children: ReactNode }) {
  const [params] = useSearchParams();
  const code = (params.get('code') ?? '').replace(/\D/g, '').slice(0, 4);
  const hasCodeShape = code.length === 4;
  if (!isLoggedIn && !hasCodeShape) return <SessionRestore />;
  return <>{children}</>;
}

function AppRoutes() {
  const { isLoggedIn, userEmail, isAdmin, logout } = useAuth();
  const [demoLinks, setDemoLinks] = useState<Record<string, string[]>>(DEMO_USER_LINKS);
  const [viewEmail, setViewEmail] = useState<string | null>(null);

  const [apiAccounts, setApiAccounts] = useState<AdminAccountDto[]>([]);
  useEffect(() => {
    if (USE_DEMO_DATA || !isAdmin) return;
    let cancelled = false;
    adminListAccounts('')
      .then((page) => {
        if (!cancelled) setApiAccounts(page.accounts);
      })
      .catch(() => {
        if (!cancelled) setApiAccounts([]);
      });
    return () => {
      cancelled = true;
    };
  }, [isAdmin]);

  const viewAccount = USE_DEMO_DATA ? undefined : apiAccounts.find((a) => a.email === viewEmail);
  const isViewingOther = isAdmin && !!viewEmail && (USE_DEMO_DATA ? !!demoLinks[viewEmail] : !!viewAccount);
  const activeEmail = isViewingOther && viewEmail ? viewEmail : userEmail;
  const linkedCodes = demoLinks[activeEmail] ?? [];
  const dashboardUsers = USE_DEMO_DATA ? Object.keys(demoLinks) : apiAccounts.map((a) => a.email);

  const assignCode = (email: string, code: string) => {
    setDemoLinks((prev) => {
      const next: Record<string, string[]> = {};
      for (const [u, codes] of Object.entries(prev)) {
        next[u] = codes.filter((c) => c !== code);
      }
      next[email] = [code, ...(next[email] ?? [])];
      return next;
    });
  };

  const unassignCode = (code: string) => {
    setDemoLinks((prev) => {
      const next: Record<string, string[]> = {};
      for (const [u, codes] of Object.entries(prev)) {
        next[u] = codes.filter((c) => c !== code);
      }
      return next;
    });
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route
          element={<Layout isLoggedIn={isLoggedIn} userEmail={userEmail} isAdmin={isAdmin} onLogout={logout} />}
        >
          <Route path="/" element={<Home />} />
          <Route path="/code" element={<CodeRedirect />} />
          <Route path={CALLBACK_PATH} element={<AuthCallback />} />
          <Route
            path="/dashboard"
            element={
              <RequireAccess isLoggedIn={isLoggedIn}>
                <Dashboard
                  isLoggedIn={isLoggedIn}
                  userEmail={userEmail}
                  linkedCodes={linkedCodes}
                  onLinkCode={(code) => assignCode(activeEmail, code)}
                  isAdmin={isAdmin}
                  viewEmail={activeEmail}
                  viewAccountId={isViewingOther && !USE_DEMO_DATA ? viewAccount?.accountId : undefined}
                  users={dashboardUsers}
                  onSelectUser={setViewEmail}
                />
              </RequireAccess>
            }
          />
          <Route
            path="/admin"
            element={
              isAdmin ? (
                <Admin
                  userLinks={demoLinks}
                  onAssign={assignCode}
                  onUnassign={unassignCode}
                  demoMode={USE_DEMO_DATA}
                />
              ) : (
                isLoggedIn ? <Navigate to="/dashboard" replace /> : <SessionRestore />
              )
            }
          />
          <Route path="/login" element={<Login />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

function App() {
  return <AppRoutes />;
}

export default App;

import { ArrowRight, Hash } from 'lucide-react';
import { useState, type FormEvent, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { lookupSession } from '../api/dataSource';
import { ApiError } from '../api/http';
import { useAuth } from '../auth/AuthContext';
import { Button } from '../components/Button';
import { initialsOf } from '../data/account';
import { PageHeader } from '../components/PageHeader';
import { useLang } from '../hooks/useLang';

type Tab = 'login' | 'guest';

const normalizeCode = (raw: string) => raw.replace(/\D/g, '').slice(0, 4);

function SwitchLink({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="text-strong underline underline-offset-4 transition-colors hover:text-accent"
    >
      {children}
    </button>
  );
}

export default function Login() {
  const { pick } = useLang();
  const navigate = useNavigate();
  const { isLoggedIn, userEmail, isAdmin, login, logout } = useAuth();

  const [tab, setTab] = useState<Tab>('login');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [guestCode, setGuestCode] = useState('');

  const tabs: { key: Tab; label: string }[] = [
    { key: 'login', label: pick({ ko: '로그인', en: 'Sign in' }) },
    { key: 'guest', label: pick({ ko: '코드', en: 'Code' }) },
  ];

  const heading = {
    login: {
      title: pick({ ko: '로그인', en: 'Sign in' }),
      desc: pick({
        ko: '계정에 로그인해 훈련 기록을 영구 보관하세요.',
        en: 'Sign in to keep your training records permanently.',
      }),
    },
    guest: {
      title: pick({ ko: '코드 조회', en: 'Code lookup' }),
      desc: pick({
        ko: '교육 후 발급된 4자리 코드로 로그인 없이 결과를 확인합니다.',
        en: 'View your results with the 4-digit code issued after training.',
      }),
    },
  }[tab];

  const changeTab = (next: Tab) => {
    setTab(next);
    setError(null);
  };

  const handleAccount = async () => {
    setError(null);
    setBusy(true);
    try {
      if ((await login()) === 'signed-in') navigate('/dashboard');
    } catch {
      setError(pick({ ko: '로그인을 시작하지 못했습니다. 잠시 후 다시 시도해 주세요.', en: 'Could not start sign-in. Please try again.' }));
    } finally {
      setBusy(false);
    }
  };

  const handleGuest = async (e: FormEvent) => {
    e.preventDefault();
    const clean = normalizeCode(guestCode);
    if (clean.length !== 4) {
      setError(pick({ ko: '유효한 4자리 코드를 입력해 주세요.', en: 'Enter a valid 4-digit code.' }));
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const found = await lookupSession(clean);
      if (!found) {
        setError(pick({ ko: '유효한 4자리 코드를 입력해 주세요.', en: 'Enter a valid 4-digit code.' }));
        return;
      }
      navigate(`/dashboard?code=${clean}`);
    } catch (err) {
      if (err instanceof ApiError && err.status === 429 && err.retryAfterSec) {
        const sec = err.retryAfterSec;
        setError(
          pick({
            ko: `입력이 여러 번 틀렸습니다. ${Math.ceil(sec / 60)}분 후 다시 시도해 주세요.`,
            en: `Too many attempts. Try again in ${Math.ceil(sec / 60)} min.`,
          }),
        );
      } else {
        setError(pick({ ko: '조회하지 못했습니다. 잠시 후 다시 시도해 주세요.', en: 'Lookup failed. Please try again later.' }));
      }
    } finally {
      setBusy(false);
    }
  };

  const card = (
    <div className="relative ml-auto w-full max-w-[26rem] rounded-2xl border border-line bg-card/70 p-8 shadow-[0_24px_80px_-24px_rgba(0,0,0,0.8)] backdrop-blur-md md:p-10">
      {isLoggedIn ? (
        <button
          type="button"
          onClick={logout}
          className="group flex w-full flex-col items-center gap-5 py-10 cursor-pointer"
        >
          <div className="relative transition-transform duration-300 group-hover:scale-105">
            <span className="flex size-28 items-center justify-center rounded-full bg-accent font-display text-4xl font-bold text-on-accent shadow-[0_0_32px_rgba(255,77,94,0.45)]">
              {initialsOf(userEmail)}
            </span>
            <span
              aria-hidden="true"
              className={`absolute bottom-1 right-1 size-5 rounded-full ring-4 ring-card animate-pulse ${isAdmin ? 'bg-accent' : 'bg-emerald-400'}`}
            />
          </div>
          <span className="font-mono text-xs uppercase tracking-[0.14em] text-muted transition-colors group-hover:text-accent">
            {pick({ ko: '로그아웃', en: 'Sign out' })}
          </span>
        </button>
      ) : (
        <>
          <h1 className="font-display text-3xl font-semibold tracking-[-0.03em] text-strong">
            {heading.title}
          </h1>
          <p className="mt-2 text-sm leading-[1.6] text-muted">{heading.desc}</p>

          <div
            role="tablist"
            className="mt-8 grid grid-cols-2 gap-1 rounded-xl border border-line bg-white/[0.04] p-1"
          >
            {tabs.map((t) => (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={tab === t.key}
                onClick={() => changeTab(t.key)}
                className={`h-10 rounded-lg text-sm font-medium transition-colors ${
                  tab === t.key
                    ? 'bg-card text-strong shadow-[0_0_0_1px_var(--border)]'
                    : 'text-muted hover:text-strong'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="mt-8">
            {tab === 'login' && (
              <div className="space-y-5">
                <p className="text-sm leading-[1.6] text-muted">
                  {pick({
                    ko: 'Google 계정으로 로그인합니다. 처음 로그인하면 자동으로 가입됩니다.',
                    en: 'Sign in with Google. Your account is created on first sign-in.',
                  })}
                </p>
                {error && <p className="text-sm text-accent">{error}</p>}
                <Button type="button" className="w-full" disabled={busy} onClick={handleAccount}>
                  {pick({ ko: 'Google로 로그인', en: 'Continue with Google' })}
                </Button>
              </div>
            )}

            {tab === 'guest' && (
              <form onSubmit={handleGuest} className="space-y-6" noValidate>
                <div>
                  <span className="mb-2 block text-sm font-medium text-muted">
                    {pick({ ko: '발급된 4자리 코드 입력', en: 'Enter 4-Digit Code' })}
                  </span>
                  <div className="group relative flex h-14 items-center overflow-hidden rounded-xl border border-line bg-white/[0.04] px-4 transition-all duration-300 focus-within:border-accent focus-within:bg-white/[0.06] focus-within:shadow-[0_0_24px_rgba(255,77,94,0.18)]">
                    <div className="flex items-center text-muted transition-colors group-focus-within:text-accent">
                      <Hash size={18} strokeWidth={2.5} />
                    </div>
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={4}
                      value={guestCode}
                      onChange={(e) => setGuestCode(normalizeCode(e.target.value))}
                      autoComplete="off"
                      placeholder="0000"
                      className="h-full w-full bg-transparent text-center font-mono text-2xl font-bold tracking-[0.45em] text-strong outline-none placeholder:font-mono placeholder:tracking-[0.45em] placeholder:text-muted/40"
                    />
                  </div>
                </div>
                {error && <p className="text-sm text-accent">{error}</p>}
                <Button type="submit" className="group w-full justify-center" disabled={busy}>
                  <span>{pick({ ko: '결과 조회', en: 'View results' })}</span>
                  <ArrowRight
                    size={16}
                    className="transition-transform duration-200 group-hover:translate-x-1"
                  />
                </Button>
                <p className="pt-1 text-center text-sm text-muted">
                  {pick({ ko: '계정이 있으신가요?', en: 'Have an account?' })}{' '}
                  <SwitchLink onClick={() => changeTab('login')}>
                    {pick({ ko: '로그인', en: 'Sign in' })}
                  </SwitchLink>
                </p>
              </form>
            )}
          </div>
        </>
      )}
    </div>
  );

  return <PageHeader page="login" aside={card} />;
}

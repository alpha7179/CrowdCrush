import { useEffect, useState } from 'react';
import { adminLink, adminListAccounts, adminListSessions, adminSearch, adminUnlink, type AdminAccountDto, type AdminSessionRowDto } from '../api/webApi';
import { ApiError } from '../api/http';
import { formatFinishedAt } from '../api/adapters';
import { Button } from '../components/Button';
import { ScrambleText } from '../components/ScrambleText';
import { UserPicker } from '../components/UserPicker';
import { DEMO_SESSIONS } from '../data/constants';
import { useLang } from '../hooks/useLang';

interface AdminProps {
  userLinks: Record<string, string[]>;
  onAssign: (email: string, code: string) => void;
  onUnassign: (code: string) => void;
  demoMode: boolean;
}

const ADMIN_REASON = '웹 관리자 화면에서 연결';

const isExpired = (expiresAt: string) => {
  const end = new Date(expiresAt.replace(/\./g, '-'));
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return end.getTime() < today.getTime();
};

const formatId = (id: string) => (id.length <= 4 ? id : `${id.slice(0, 4)} ${id.slice(4)}`);

function AdminHero() {
  const { pick } = useLang();
  return (
    <section
      className="snap-page relative flex min-h-svh items-center overflow-hidden [clip-path:inset(0)]"
      style={{ paddingTop: 'var(--header-h)' }}
    >
      <div aria-hidden="true" className="hero-glow absolute inset-0" />
      <div aria-hidden="true" className="hero-grid absolute inset-0" />

      <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 bottom-0 z-[1]">
        <div
          className="container-w relative overflow-hidden border-b border-line"
          style={{
            ['--g' as string]: 'clamp(5.5rem,15.5vw,13.5rem)',
            height: 'calc(var(--g) * 1.54)',
          }}
        >
          <div
            className="ghost-text absolute right-0 top-0 flex flex-col items-end text-right translate-y-[0.02em]"
            style={{ fontSize: 'var(--g)' }}
          >
            <ScrambleText text="ADMIN" settleStart={100} settleStep={190} scrambleDuration={190} />
          </div>
        </div>
      </div>

      <div className="container-w relative z-10 py-16">
        <p className="text-[clamp(1.125rem,2vw,1.5rem)] font-semibold tracking-[-0.01em] text-strong">
          {pick({ ko: '관리자', en: 'Admin' })}
        </p>
        <span aria-hidden="true" className="mt-4 block h-[3px] w-7 bg-accent" />
        <h1 className="mt-10 font-display text-balance text-[clamp(2.5rem,6.4vw,5.5rem)] leading-[1.05] tracking-[-0.045em]">
          <span className="block font-light text-strong">{pick({ ko: '세션 연결', en: 'Session' })}</span>
          <span className="block font-extrabold text-accent">{pick({ ko: '관리', en: 'Linking' })}</span>
        </h1>
        <p className="mt-8 max-w-[34em] text-[clamp(1.0625rem,1.7vw,1.375rem)] font-light leading-[1.55] tracking-[-0.015em] text-fg">
          {pick({
            ko: '만료된 세션도 계정에 연결하면 만료되지 않고 해당 계정의 대시보드에 영구 보관됩니다.',
            en: 'Even expired sessions stay permanently in the linked account dashboard once connected.',
          })}
          <br />
          {pick({
            ko: '한 세션은 한 계정에만 연결할 수 있으며, 연결은 언제든 취소할 수 있습니다.',
            en: 'Each session can be linked to one account only, and links can be cancelled at any time.',
          })}
        </p>
      </div>
    </section>
  );
}

function AdminDemo({ userLinks, onAssign, onUnassign }: Omit<AdminProps, 'demoMode'>) {
  const { pick } = useLang();
  const users = Object.keys(userLinks);
  const sessions = Object.values(DEMO_SESSIONS).sort((a, b) => b.finishedAt.localeCompare(a.finishedAt));
  const [picks, setPicks] = useState<Record<string, string>>({});

  return (
    <>
      <AdminHero />

      <section className="snap-page relative flex min-h-svh items-start">
        <div className="container-w relative z-10 w-full pb-16 pt-[calc(var(--header-h)+5rem)]">
          <h2 className="font-display text-[clamp(1.5rem,2.4vw,2.125rem)] font-semibold leading-tight tracking-[-0.03em] text-strong">
            {pick({ ko: '세션 연결 목록', en: 'Session Links' })}
            <span className="ml-3 font-mono text-xs font-medium text-accent">{sessions.length}</span>
          </h2>
          <div className="mt-16 overflow-x-auto">
            <table className="w-full min-w-[72rem] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-strong/40 font-mono text-xs uppercase tracking-[0.1em] text-muted">
                  <th className="py-3 pr-4 font-medium">{pick({ ko: '코드', en: 'Code' })}</th>
                  <th className="py-3 pr-4 font-medium">{pick({ ko: '세션 ID', en: 'Session ID' })}</th>
                  <th className="py-3 pr-4 font-medium">{pick({ ko: '완료일', en: 'Completed' })}</th>
                  <th className="py-3 pr-4 font-medium">{pick({ ko: '만료', en: 'Expiry' })}</th>
                  <th className="w-28 py-3 pr-4 font-medium">{pick({ ko: '연결 상태', en: 'Status' })}</th>
                  <th className="py-3 font-medium">{pick({ ko: '연결 관리', en: 'Manage' })}</th>
                </tr>
              </thead>
              <tbody>
                {sessions.map((s) => {
                  const owner = users.find((u) => (userLinks[u] ?? []).includes(s.code));
                  const expired = isExpired(s.expiresAt);
                  const selected = picks[s.code] ?? users[0] ?? '';
                  return (
                    <tr key={s.sessionId} className="border-b border-line align-middle">
                      <td className="py-4 pr-4 font-mono text-strong">{s.code}</td>
                      <td className="py-4 pr-4 font-mono text-muted">{formatId(s.sessionId)}</td>
                      <td className="py-4 pr-4 font-mono text-muted">{formatFinishedAt(s.finishedAt).slice(0, 10)}</td>
                      <td className="py-4 pr-4">
                        <span className={`font-mono text-xs ${expired ? 'text-accent' : 'text-emerald-400'}`}>
                          {expired ? pick({ ko: '만료', en: 'Expired' }) : pick({ ko: '유효', en: 'Valid' })} · {s.expiresAt}
                        </span>
                      </td>
                      <td className="py-4 pr-4">
                        {owner ? (
                          <span className="inline-flex h-7 w-20 items-center justify-center rounded-full border border-emerald-400/40 text-emerald-400">
                            {pick({ ko: '연결', en: 'Linked' })}
                          </span>
                        ) : (
                          <span className="inline-flex h-7 w-20 items-center justify-center rounded-full border border-line text-muted">
                            {pick({ ko: '미연결', en: 'Unlinked' })}
                          </span>
                        )}
                      </td>
                      <td className="py-4">
                        {owner ? (
                          <div className="flex w-[40rem] max-w-full items-center gap-4">
                            <span className="inline-flex h-10 min-w-0 flex-1 items-center truncate rounded-full border border-line bg-card/85 px-4 font-mono text-xs text-strong">
                              {owner}
                            </span>
                            <Button size="sm" variant="ghost" className="!rounded-full min-w-[5rem] justify-center px-2.5" onClick={() => onUnassign(s.code)}>
                              {pick({ ko: '연결 취소', en: 'Unlink' })}
                            </Button>
                          </div>
                        ) : (
                          <div className="flex w-[40rem] max-w-full items-center gap-4">
                            <UserPicker
                              label={pick({ ko: '계정 선택', en: 'Select account' })}
                              value={selected}
                              options={users}
                              onChange={(v) => setPicks((p) => ({ ...p, [s.code]: v }))}
                              className="min-w-0 flex-1"
                            />
                            <Button size="sm" variant="secondary" className="!rounded-full min-w-[5rem] justify-center px-2.5" onClick={() => onAssign(selected, s.code)} disabled={!selected}>
                              {pick({ ko: '연결', en: 'Link' })}
                            </Button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  );
}

function AdminLive() {
  const { pick } = useLang();
  const [rows, setRows] = useState<AdminSessionRowDto[]>([]);
  const [sessionCursor, setSessionCursor] = useState<string | null>(null);
  const [sessionQuery, setSessionQuery] = useState('');
  const [sessionType, setSessionType] = useState<'sessionId' | 'code' | 'device'>('sessionId');
  const [accounts, setAccounts] = useState<AdminAccountDto[]>([]);
  const [accountCursor, setAccountCursor] = useState<string | null>(null);
  const [accountQuery, setAccountQuery] = useState('');
  const [picks, setPicks] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const emailOf = (accountId: string | null) =>
    accountId ? accounts.find((a) => a.accountId === accountId)?.email ?? `${accountId.slice(0, 8)}…` : null;

  const errorText = (err: unknown) => {
    if (err instanceof ApiError) {
      if (err.status === 403) return pick({ ko: '관리자 권한이 필요합니다.', en: 'Admin access required.' });
      if (err.status === 404) return pick({ ko: '세션을 찾을 수 없습니다.', en: 'Session not found.' });
      if (err.status === 409) return pick({ ko: '이미 다른 계정에 연결된 세션입니다.', en: 'Already linked to another account.' });
      if (err.status === 503) return pick({ ko: '계정 목록 설정이 아직 없습니다.', en: 'Account list is not configured yet.' });
    }
    return pick({ ko: '요청을 처리하지 못했습니다. 다시 시도해 주세요.', en: 'Request failed. Please try again.' });
  };

  const loadSessions = async (reset: boolean) => {
    setBusy(true);
    try {
      if (sessionQuery.trim()) {
        const { sessions } = await adminSearch(sessionQuery.trim(), sessionType);
        setRows(sessions);
        setSessionCursor(null);
      } else {
        const page = await adminListSessions(reset ? null : sessionCursor);
        setRows(reset ? page.sessions : [...rows, ...page.sessions]);
        setSessionCursor(page.nextCursor);
      }
      setNotice(null);
    } catch (err) {
      setNotice(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  const loadAccounts = async (reset: boolean) => {
    try {
      const page = await adminListAccounts(accountQuery.trim(), reset ? null : accountCursor);
      setAccounts(reset ? page.accounts : [...accounts, ...page.accounts]);
      setAccountCursor(page.nextCursor);
    } catch (err) {
      setNotice(errorText(err));
    }
  };

  useEffect(() => {
    void loadSessions(true);
    void loadAccounts(true);
  }, []);

  const link = async (sessionId: string) => {
    const email = picks[sessionId] ?? '';
    const account = accounts.find((a) => a.email === email);
    if (!account) return;
    setBusy(true);
    try {
      await adminLink(sessionId, account.accountId, ADMIN_REASON);
      setRows((prev) => prev.map((r) => (r.sessionId === sessionId ? { ...r, owner: account.accountId } : r)));
      setNotice(null);
    } catch (err) {
      setNotice(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  const unlink = async (sessionId: string) => {
    setBusy(true);
    try {
      await adminUnlink(sessionId, ADMIN_REASON);
      setRows((prev) => prev.map((r) => (r.sessionId === sessionId ? { ...r, owner: null } : r)));
      setNotice(null);
    } catch (err) {
      setNotice(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  const controlClass =
    'h-10 rounded-full border border-line bg-transparent px-4 font-mono text-xs text-strong outline-none transition-colors hover:border-accent focus:border-accent';
  const pillButton = '!rounded-full min-w-[5rem] justify-center px-2.5';
  const typeLabels: Record<typeof sessionType, string> = {
    sessionId: pick({ ko: '세션 ID', en: 'Session ID' }),
    code: pick({ ko: '코드', en: 'Code' }),
    device: pick({ ko: '기기 ID', en: 'Device ID' }),
  };
  const typeEntries = Object.entries(typeLabels) as [typeof sessionType, string][];

  return (
    <>
      <AdminHero />

      <section className="snap-page relative flex min-h-svh items-start">
        <div className="container-w relative z-10 w-full pb-16 pt-[calc(var(--header-h)+5rem)]">
          <h2 className="font-display text-[clamp(1.5rem,2.4vw,2.125rem)] font-semibold leading-tight tracking-[-0.03em] text-strong">
            {pick({ ko: '세션 연결 목록', en: 'Session Links' })}
            <span className="ml-3 font-mono text-xs font-medium text-accent">{rows.length}</span>
          </h2>

          <form
            className="mt-10 flex flex-wrap items-center gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              void loadSessions(true);
            }}
          >
            <UserPicker
              label={pick({ ko: '검색 종류', en: 'Search type' })}
              value={typeLabels[sessionType]}
              options={typeEntries.map(([, l]) => l)}
              onChange={(v) => setSessionType(typeEntries.find(([, l]) => l === v)?.[0] ?? sessionType)}
              className="w-44"
            />
            <input
              value={sessionQuery}
              onChange={(e) => setSessionQuery(e.target.value)}
              placeholder={pick({ ko: '검색어 (비우면 전체 목록)', en: 'Search (empty = all)' })}
              className={`${controlClass} min-w-[16rem] flex-1`}
            />
            <Button type="submit" size="sm" variant="secondary" className={pillButton} disabled={busy}>
              {pick({ ko: '검색', en: 'Search' })}
            </Button>
          </form>

          {notice && <p className="mt-6 text-sm text-accent">{notice}</p>}

          <div className="mt-10 overflow-x-auto">
            <table className="w-full min-w-[72rem] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-strong/40 font-mono text-xs uppercase tracking-[0.1em] text-muted">
                  <th className="py-3 pr-4 font-medium">{pick({ ko: '세션 ID', en: 'Session ID' })}</th>
                  <th className="py-3 pr-4 font-medium">{pick({ ko: '장면', en: 'Scene' })}</th>
                  <th className="py-3 pr-4 font-medium">{pick({ ko: '완료일', en: 'Completed' })}</th>
                  <th className="py-3 pr-4 font-medium">{pick({ ko: '점수', en: 'Score' })}</th>
                  <th className="w-28 py-3 pr-4 font-medium">{pick({ ko: '연결 상태', en: 'Status' })}</th>
                  <th className="py-3 font-medium">{pick({ ko: '연결 관리', en: 'Manage' })}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((s) => {
                  const ownerEmail = emailOf(s.owner);
                  const selected = picks[s.sessionId] ?? accounts[0]?.email ?? '';
                  return (
                    <tr key={s.sessionId} className="border-b border-line align-middle">
                      <td className="py-4 pr-4 font-mono text-strong">{formatId(s.sessionId)}</td>
                      <td className="py-4 pr-4 font-mono text-muted">{s.mapId}</td>
                      <td className="py-4 pr-4 font-mono text-muted">{formatFinishedAt(s.finishedAt).slice(0, 10)}</td>
                      <td className="py-4 pr-4 font-mono text-muted">{s.overallScore}</td>
                      <td className="py-4 pr-4">
                        {s.owner ? (
                          <span className="inline-flex h-7 w-20 items-center justify-center rounded-full border border-emerald-400/40 text-emerald-400">
                            {pick({ ko: '연결', en: 'Linked' })}
                          </span>
                        ) : (
                          <span className="inline-flex h-7 w-20 items-center justify-center rounded-full border border-line text-muted">
                            {pick({ ko: '미연결', en: 'Unlinked' })}
                          </span>
                        )}
                      </td>
                      <td className="py-4">
                        {s.owner ? (
                          <div className="flex w-[40rem] max-w-full items-center gap-4">
                            <span className="inline-flex h-10 min-w-0 flex-1 items-center truncate rounded-full border border-line bg-card/85 px-4 font-mono text-xs text-strong">
                              {ownerEmail}
                            </span>
                            <Button size="sm" variant="ghost" className="!rounded-full min-w-[5rem] justify-center px-2.5" onClick={() => void unlink(s.sessionId)} disabled={busy}>
                              {pick({ ko: '연결 취소', en: 'Unlink' })}
                            </Button>
                          </div>
                        ) : (
                          <div className="flex w-[40rem] max-w-full items-center gap-4">
                            <UserPicker
                              label={pick({ ko: '계정 선택', en: 'Select account' })}
                              value={selected}
                              options={accounts.map((a) => a.email)}
                              onChange={(v) => setPicks((p) => ({ ...p, [s.sessionId]: v }))}
                              className="min-w-0 flex-1"
                            />
                            <Button size="sm" variant="secondary" className="!rounded-full min-w-[5rem] justify-center px-2.5" onClick={() => void link(s.sessionId)} disabled={!selected || busy}>
                              {pick({ ko: '연결', en: 'Link' })}
                            </Button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {sessionCursor && (
            <div className="mt-8 flex justify-center">
              <Button size="sm" variant="ghost" onClick={() => void loadSessions(false)} disabled={busy}>
                {pick({ ko: '세션 더 보기', en: 'Load more sessions' })}
              </Button>
            </div>
          )}

          <div className="mt-16 flex flex-wrap items-center gap-3">
            <input
              value={accountQuery}
              onChange={(e) => setAccountQuery(e.target.value.replace(/[^A-Za-z0-9._+-]/g, ''))}
              placeholder={pick({ ko: '계정 이메일 앞부분', en: 'Email prefix' })}
              className={`${controlClass} min-w-[16rem]`}
            />
            <Button size="sm" variant="secondary" className={pillButton} onClick={() => { setAccounts([]); void loadAccounts(true); }}>
              {pick({ ko: '계정 검색', en: 'Search accounts' })}
            </Button>
            {accountCursor && (
              <Button size="sm" variant="ghost" onClick={() => void loadAccounts(false)}>
                {pick({ ko: '계정 더 보기', en: 'Load more accounts' })}
              </Button>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

export default function Admin(props: AdminProps) {
  return props.demoMode ? (
    <AdminDemo userLinks={props.userLinks} onAssign={props.onAssign} onUnassign={props.onUnassign} />
  ) : (
    <AdminLive />
  );
}

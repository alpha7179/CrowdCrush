import { Check, ChevronLeft, ChevronRight, ChevronsDown, Hash, Plus, Sparkles } from 'lucide-react';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
} from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Block } from '../components/Block';
import { Button } from '../components/Button';
import { CountNumber } from '../components/CountNumber';
import { PageHeader } from '../components/PageHeader';
import { RadarChart } from '../components/RadarChart';
import { isPrimaryMetric } from '../data/metricLabels';
import { SegmentedControl } from '../components/SegmentedControl';
import { SessionStrip, type StripItem } from '../components/SessionStrip';
import { UserPicker } from '../components/UserPicker';
import { linkSessionByCode, loadLinkedSessions, loadStats, lookupSession } from '../api/dataSource';
import { ApiError, USE_DEMO_DATA } from '../api/http';
import { CODE_ATTEMPT_LIMIT } from '../data/constants';
import type { AggregateStatItem, SessionResult } from '../data/types';
import { useInView } from '../hooks/useInView';
import { useLang } from '../hooks/useLang';

interface DashboardProps {
  isLoggedIn: boolean;
  userEmail: string;
  linkedCodes: string[];
  onLinkCode: (code: string) => void;
  isAdmin?: boolean;
  viewEmail?: string;
  viewAccountId?: string;
  users?: string[];
  onSelectUser?: (email: string) => void;
}

const normalizeCode = (raw: string) => raw.replace(/\D/g, '').slice(0, 4);
const formatSessionDisplay = (id: string) =>
  id.length <= 4 ? id : `${id.slice(0, 4)} ${id.slice(4)}`;

const EMPTY_SESSION: SessionResult = {
  code: '', sessionId: '', mapId: 'Street', mapTitle: { ko: '', en: '' }, finishedAt: '',
  wallDurationSec: 0, totalPlayTime: 0, overallScore: 0, topPercent: 0, starCount: 0,
  isScoreReference: false, dangerZoneEntries: 0, quizWrongAttempts: 0, mistakeCount: 0,
  successCount: 0, feedbackText: { ko: '', en: '' }, strengths: [], improvements: [],
  feedbackLocale: 'ko', isLinked: false, expiresAt: '', metrics: [], phases: [], dangerEvents: [],
};

function linkErrorText(err: unknown, pick: (v: { ko: string; en: string }) => string): string {
  if (err instanceof ApiError) {
    if (err.status === 409) return pick({ ko: '이미 다른 계정에 연결된 세션입니다.', en: 'This session is already linked to another account.' });
    if (err.status === 404) return pick({ ko: '유효한 4자리 코드를 입력해 주세요.', en: 'Enter a valid 4-digit code.' });
    if (err.status === 429) return pick({ ko: '입력이 여러 번 틀렸습니다. 잠시 후 다시 시도해 주세요.', en: 'Too many attempts. Please try again later.' });
  }
  return pick({ ko: '연결하지 못했습니다. 잠시 후 다시 시도해 주세요.', en: 'Could not link the session. Please try again later.' });
}

const fmt = (tpl: string, v: Record<string, string | number>) =>
  tpl.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k] ?? ''));

function GrowBar({ pct, className }: { pct: number; className: string }) {
  const [ref, seen] = useInView<HTMLDivElement>(0.5);
  return (
    <div
      ref={ref}
      className={className}
      style={{ width: seen ? `${pct}%` : '0%', transition: 'width 900ms var(--ease)' }}
    />
  );
}

const dec = (x: number) => (Number.isInteger(x) ? 0 : 1);

function NumTpl({ tpl, n }: { tpl: string; n: number }) {
  const [before, after] = tpl.split('{n}');
  return (
    <>
      {before}
      <CountNumber value={n} />
      {after}
    </>
  );
}

export default function Dashboard({
  isLoggedIn,
  userEmail,
  linkedCodes,
  onLinkCode,
  isAdmin = false,
  viewEmail,
  viewAccountId,
  users = [],
  onSelectUser,
}: DashboardProps) {
  const { ui, pick } = useLang();
  const d = ui.dash;
  const [searchParams, setSearchParams] = useSearchParams();

  const [attempts, setAttempts] = useState(0);
  const [selected, setSelected] = useState<SessionResult | null>(null);
  const setSession = setSelected;
  const session = selected ?? EMPTY_SESSION;
  const [linkedSessions, setLinkedSessions] = useState<SessionResult[]>([]);
  const [linkedLoading, setLinkedLoading] = useState(true);
  const [urlLookupPending, setUrlLookupPending] = useState(
    () => normalizeCode(searchParams.get('code') || '').length === 4,
  );
  const [stats, setStats] = useState<AggregateStatItem[]>([]);
  const [lookupNotice, setLookupNotice] = useState<string | null>(null);
  const [linkNotice, setLinkNotice] = useState<string | null>(null);
  const [filterShown, setFilterShown] = useState(false);
  const [expandedMetricsCode, setExpandedMetricsCode] = useState<string | null>(null);
  const showAllMetrics = expandedMetricsCode === session.code;
  const primaryMetrics = session.metrics.filter((m) => isPrimaryMetric(session.mapId, m.key));
  const hiddenMetrics = session.metrics.filter((m) => !isPrimaryMetric(session.mapId, m.key));
  const hiddenMetricCount = hiddenMetrics.length;
  const orderedMetrics = [...primaryMetrics, ...hiddenMetrics];
  const visibleMetrics = showAllMetrics ? orderedMetrics : primaryMetrics;
  const toggleMetrics = () => setExpandedMetricsCode(showAllMetrics ? null : session.code);
  const displayNumber = new Map<string, number>();
  visibleMetrics.forEach((m, i) => displayNumber.set(m.key, i + 1));
  const expandOrder = new Map<string, number>();
  hiddenMetrics.forEach((m, i) => expandOrder.set(m.key, i));
  useEffect(() => {
    const onScroll = () => setFilterShown(window.scrollY > window.innerHeight * 0.45);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const [topCode, setTopCode] = useState('');
  const [topNotice, setTopNotice] = useState<string | null>(null);
  const [topOk, setTopOk] = useState<string | null>(null);
  const topInputRef = useRef<HTMLInputElement>(null);
  const [trendRef, trendSeen] = useInView<HTMLDivElement>(0.3);

  const [mapFilter, setMapFilter] = useState<'Street' | 'Subway'>('Street');

  const openByCode = useCallback(
    async (clean: string): Promise<boolean> => {
      try {
        const found = await lookupSession(clean);
        setLookupNotice(null);
        if (!found) return false;
        setSelected(found);
        setMapFilter(found.mapId);
        setLinkNotice(null);
        return true;
      } catch (err) {
        if (err instanceof ApiError && err.status === 429 && err.retryAfterSec) {
          const mins = Math.ceil(err.retryAfterSec / 60);
          setLookupNotice(
            pick({
              ko: `입력이 여러 번 틀렸습니다. ${mins}분 후 다시 시도해 주세요.`,
              en: `Too many attempts. Try again in ${mins} min.`,
            }),
          );
        } else {
          setLookupNotice(
            pick({ ko: '조회하지 못했습니다. 잠시 후 다시 시도해 주세요.', en: 'Lookup failed. Please try again later.' }),
          );
        }
        return false;
      }
    },
    [pick],
  );

  const syncUrl = (s: SessionResult) => {
    if (/^\d{4}$/.test(s.code)) setSearchParams({ code: s.code }, { replace: true });
    else setSearchParams({}, { replace: true });
  };

  useEffect(() => {
    const q = normalizeCode(searchParams.get('code') || '');
    if (q.length !== 4) return;
    setUrlLookupPending(true);
    void openByCode(q).finally(() => setUrlLookupPending(false));
  }, [searchParams, openByCode]);

  const linkedKey = linkedCodes.join(',');
  const refreshLinked = useCallback(async () => {
    setLinkedLoading(true);
    try {
      setLinkedSessions(await loadLinkedSessions(linkedKey ? linkedKey.split(',') : [], viewAccountId));
    } catch {
      setLinkedSessions([]);
    } finally {
      setLinkedLoading(false);
    }
  }, [linkedKey, viewAccountId]);
  useEffect(() => {
    setSelected(null);
  }, [viewAccountId]);
  useEffect(() => {
    void refreshLinked();
  }, [refreshLinked]);

  useEffect(() => {
    if (selected !== null || searchParams.get('code')) return;
    if (linkedSessions.length === 0) return;
    const latest = [...linkedSessions].sort((a, b) => b.finishedAt.localeCompare(a.finishedAt))[0];
    setSelected(latest);
    setMapFilter(latest.mapId);
  }, [linkedSessions, selected, searchParams]);

  useEffect(() => {
    let alive = true;
    loadStats(mapFilter)
      .then((rows) => {
        if (alive) setStats(rows);
      })
      .catch(() => {
        if (alive) setStats([]);
      });
    return () => {
      alive = false;
    };
  }, [mapFilter]);

  const linkCurrent = async (code: string) => {
    if (USE_DEMO_DATA) {
      onLinkCode(code);
      return;
    }
    await linkSessionByCode(code);
    await refreshLinked();
  };

  const handleLookup = async (rawCode: string) => {
    const clean = normalizeCode(rawCode);
    setLinkNotice(null);

    if (attempts >= CODE_ATTEMPT_LIMIT) {
      return;
    }

    if (clean.length !== 4) {
      return;
    }

    const ok = await openByCode(clean);
    if (!ok) {
      setAttempts(attempts + 1);
      return;
    }

    setAttempts(0);
    setSearchParams({ code: clean }, { replace: true });
  };

  const isAlreadyLinked = linkedSessions.some((s) => s.sessionId === session.sessionId);

  const handleLinkCurrentToAccount = async () => {
    if (!isLoggedIn) {
      setLinkNotice(d.linkNeedLogin);
      return;
    }
    try {
      await linkCurrent(session.code);
      setLinkNotice(fmt(d.linkDone, { session: formatSessionDisplay(session.sessionId) }));
    } catch (err) {
      setLinkNotice(linkErrorText(err, pick));
    }
  };

  const allSessions = linkedSessions;
  const filteredSessions = allSessions.filter((s) => s.mapId === mapFilter);
  const filteredStats = stats.filter((st) => st.mapId === mapFilter);

  const stripItems: StripItem[] = filteredSessions
    .slice()
    .sort((a, b) => b.finishedAt.localeCompare(a.finishedAt))
    .map((x) => ({
      code: x.code,
      label: formatSessionDisplay(x.sessionId),
      title: pick(x.mapTitle),
      meta: x.finishedAt.slice(0, 10),
      score: x.overallScore,
    }));
  const handleSelectSession = (code: string) => {
    const target = allSessions.find((x) => x.code === code);
    if (!target) return;
    setSession(target);
    setLinkNotice(null);
    syncUrl(target);
  };

  const scoreValues = filteredSessions.map((s) => s.overallScore);
  const scoreMin = scoreValues.length ? Math.min(...scoreValues) : 40;
  const scoreMax = scoreValues.length ? Math.max(...scoreValues) : 100;
  const scoreSpan = Math.max(scoreMax - scoreMin, 10);
  const tickStep = [5, 10, 20, 25, 50].find((st) => scoreSpan / st <= 4) ?? 50;
  const axisLo = Math.max(0, Math.floor(scoreMin / tickStep) * tickStep);
  let axisHi = Math.min(100, Math.ceil(scoreMax / tickStep) * tickStep);
  if (axisHi <= axisLo) axisHi = Math.min(100, axisLo + tickStep);
  const axisTicks: number[] = [];
  for (let v = axisLo; v <= axisHi; v += tickStep) axisTicks.push(v);
  const scoreToY = (score: number) => 180 - ((score - axisLo) / (axisHi - axisLo)) * 140;

  const trendFirstX = filteredSessions.length <= 3 ? 380 - (filteredSessions.length - 1) * 100 : 60;
  const trendPoints = [...filteredSessions]
    .sort((a, b) => a.finishedAt.localeCompare(b.finishedAt))
    .map((s, i) => ({
      x: trendFirstX + i * 200,
      y: scoreToY(s.overallScore),
      score: s.overallScore,
      code: s.code,
      date: s.finishedAt.slice(0, 10),
      map: s.mapId,
      sid: formatSessionDisplay(s.sessionId),
    }));

  const TREND_WINDOW = 4;
  const ROW_H = 96;
  const selIdx = trendPoints.findIndex((p) => p.code === session.code);
  const trendMaxStart = Math.max(0, trendPoints.length - TREND_WINDOW);
  const trendStart = Math.max(0, Math.min(trendMaxStart, selIdx - 2));
  const trendTotal = Math.max(760, 60 + (trendPoints.length - 1) * 200 + 60);
  const trendShift = Math.min(trendStart * 200, Math.max(0, trendTotal - 760));
  const sceneRound =
    Math.max(
      0,
      allSessions
        .filter((x) => x.mapId === session.mapId)
        .sort((a, b) => a.finishedAt.localeCompare(b.finishedAt))
        .findIndex((x) => x.sessionId === session.sessionId)
    ) + 1;
  const sceneName = session.mapId === 'Street' ? d.sceneStreet : d.sceneSubway;
  const listSorted = [...filteredSessions].sort((x, y) => y.finishedAt.localeCompare(x.finishedAt));
  const listStart = Math.max(0, listSorted.length - (trendStart + TREND_WINDOW));
  const slideTrend = (dir: 1 | -1) => {
    const target = trendPoints[selIdx + dir];
    if (!target) return;
    const next = allSessions.find((x) => x.code === target.code);
    if (!next) return;
    setMapFilter(next.mapId);
    setSession(next);
    setLinkNotice(null);
    syncUrl(next);
  };

  const handleTopCode = async (e: FormEvent) => {
    e.preventDefault();
    setTopOk(null);
    if (!isLoggedIn) {
      setTopNotice(d.linkNeedLogin);
      return;
    }
    const clean = normalizeCode(topCode);
    let found: SessionResult | null = null;
    try {
      found = clean.length === 4 ? await lookupSession(clean) : null;
    } catch {
      found = null;
    }
    if (!found) {
      setTopNotice(d.codeInputError);
      topInputRef.current?.animate(
        [0, -6, 6, -4, 4, 0].map((x) => ({ transform: `translateX(${x}px)` })),
        { duration: 380, easing: 'ease-in-out' }
      );
      setTopCode('');
      return;
    }
    try {
      await linkCurrent(clean);
    } catch (err) {
      setTopCode('');
      setTopNotice(linkErrorText(err, pick));
      return;
    }
    setTopCode('');
    setTopNotice(null);
    setTopOk(d.codeAdded);
    topInputRef.current?.animate(
      [
        { transform: 'scale(1)', boxShadow: '0 0 0 0 rgba(96, 165, 250, 0)' },
        { transform: 'scale(1.04)', boxShadow: '0 0 0 6px rgba(96, 165, 250, 0.35)' },
        { transform: 'scale(1)', boxShadow: '0 0 0 0 rgba(96, 165, 250, 0)' },
      ],
      { duration: 600, easing: 'ease-out' }
    );
    setSession(found);
    setMapFilter(found.mapId);
    setSearchParams({ code: clean }, { replace: true });
  };

  const handleFilterChange = (value: string) => {
    const next = value as 'Street' | 'Subway';
    setMapFilter(next);
    const target = allSessions
      .filter((x) => x.mapId === next)
      .sort((a, b) => b.finishedAt.localeCompare(a.finishedAt))[0];
    if (!target || target.code === session.code) return;
    setSession(target);
    setLinkNotice(null);
    syncUrl(target);
  };

  if (selected === null && (linkedLoading || urlLookupPending)) {
    return (
      <section className="mx-auto flex min-h-[60vh] items-center justify-center px-6">
        <p className="font-mono text-xs text-muted">{pick({ ko: '불러오는 중...', en: 'Loading...' })}</p>
      </section>
    );
  }

  if (selected === null) {
    return (
      <section className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center gap-6 px-6 text-center">
        {isAdmin && (
          <div className="w-full font-mono text-xs">
            <UserPicker
              label="사용자 선택"
              value={viewEmail ?? userEmail}
              options={users}
              onChange={(v) => onSelectUser?.(v)}
            />
          </div>
        )}
        <p className="text-muted">
          {pick({ ko: '조회할 4자리 코드를 입력하세요.', en: 'Enter a 4-digit code to view a session.' })}
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleLookup(topCode);
          }}
          className="flex w-full items-center gap-3"
        >
          <input
            value={topCode}
            onChange={(e) => setTopCode(normalizeCode(e.target.value))}
            inputMode="numeric"
            maxLength={4}
            placeholder="0000"
            className="h-12 w-full rounded-xl border border-line bg-white/[0.04] text-center font-mono text-xl tracking-[0.4em] text-strong outline-none focus:border-accent"
          />
          <Button type="submit">{pick({ ko: '조회', en: 'View' })}</Button>
        </form>
        {lookupNotice && <p className="text-sm text-accent">{lookupNotice}</p>}
      </section>
    );
  }

  return (
    <>
      <PageHeader page="dashboard" />

      <SegmentedControl
        trailing={
          <div className="flex items-center gap-3">
            <form onSubmit={handleTopCode} className="relative flex items-center">
              <div
                className={`group relative flex h-10 items-center overflow-hidden rounded-full border bg-card/85 backdrop-blur-md transition-all duration-300 ${
                  topNotice
                    ? 'border-accent shadow-[0_0_16px_rgba(255,77,94,0.25)]'
                    : topOk
                      ? 'border-emerald-400 shadow-[0_0_16px_rgba(52,211,153,0.25)]'
                      : 'border-line/80 hover:border-accent/60 focus-within:border-accent focus-within:shadow-[0_0_20px_rgba(255,77,94,0.18)]'
                }`}
              >
                <div className="flex items-center pl-3.5 pr-1.5 text-muted transition-colors group-focus-within:text-accent">
                  {topOk ? (
                    <Sparkles size={14} className="text-emerald-400" />
                  ) : (
                    <Hash size={14} strokeWidth={2} />
                  )}
                </div>
                <input
                  ref={topInputRef}
                  value={topCode}
                  onChange={(e) => setTopCode(normalizeCode(e.target.value))}
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={4}
                  placeholder={topNotice ?? topOk ?? d.codeInputPlaceholder}
                  aria-label={d.codeAriaLabel}
                  className={`h-full w-28 bg-transparent pr-2 font-mono text-xs font-semibold tracking-[0.2em] text-strong outline-none transition-all placeholder:font-sans placeholder:tracking-normal placeholder:text-xs placeholder:font-normal ${
                    topNotice
                      ? 'placeholder:text-accent'
                      : topOk
                        ? 'placeholder:text-emerald-400'
                        : 'placeholder:text-muted/70'
                  }`}
                />
                <button
                  type="submit"
                  aria-label={d.addButton}
                  className="group/btn relative mr-1 flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-on-accent transition-all duration-200 hover:scale-105 hover:bg-accent-hover active:scale-95 disabled:opacity-40"
                >
                  <Plus
                    size={15}
                    strokeWidth={2.5}
                    className="transition-transform duration-200 group-hover/btn:rotate-90"
                  />
                </button>
              </div>
            </form>
          </div>
        }
        label={d.sceneFilter}
        value={mapFilter}
        onChange={handleFilterChange}
        options={[
          {
            value: 'Street',
            label: d.sceneStreet,
            count: allSessions.filter((x) => x.mapId === 'Street').length,
          },
          {
            value: 'Subway',
            label: d.sceneSubway,
            count: allSessions.filter((x) => x.mapId === 'Subway').length,
          },
        ]}
      >
        <div className="container-w flex items-start gap-4 pt-3">
          {isAdmin && (
            <div className="w-60 min-w-0 shrink-0 font-mono text-xs">
              <UserPicker
                label="사용자 선택"
                collapseOnTop
                value={viewEmail ?? userEmail}
                options={users}
                onChange={(v) => onSelectUser?.(v)}
              />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <SessionStrip
              label={d.savedSessions}
              items={stripItems}
              activeCode={session.code}
              onSelect={handleSelectSession}
              emptyLabel={pick({ ko: '연결된 세션이 없습니다', en: 'No linked sessions' })}
            />
          </div>
          {isAdmin && (
            <Link
              to="/admin"
              className={`flex h-10 shrink-0 items-center rounded-full px-5 font-mono text-xs font-semibold tracking-wide transition-all duration-300 hover:scale-[1.03] ${
                filterShown
                  ? 'bg-accent text-on-accent shadow-[0_0_16px_rgba(255,77,94,0.35)] hover:bg-accent-hover'
                  : 'text-muted hover:text-strong'
              }`}
            >
              {pick({ ko: '세션 연결', en: 'Link Sessions' })}
            </Link>
          )}
        </div>
      </SegmentedControl>

      <Block alignTop underFilter label={d.reportLabel} count={1}>
        <div className="space-y-12">
          <div className="flex flex-wrap items-end justify-between gap-6 border-b border-line pb-8">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.12em] text-accent">
                SESSION {formatSessionDisplay(session.sessionId)}
              </p>
              <h3 className="mt-2 font-display text-[clamp(1.75rem,3vw,2.5rem)] font-bold tracking-[-0.035em] text-strong">
                {isAlreadyLinked
                  ? pick({
                      ko: `${sceneName} 인파사고 ${sceneRound}회차`,
                      en: `${sceneName} Crowd Incident #${sceneRound}`,
                    })
                  : pick({ ko: `${sceneName} 인파사고`, en: `${sceneName} Crowd Incident` })}
              </h3>
              <p className="mt-2 font-mono text-xs text-muted">
                {d.finishedAtLabel}: {session.finishedAt} · {d.expiresLabel}: {session.expiresAt}
              </p>
            </div>

            <div className="flex items-baseline gap-6">
              <div className="text-right">
                <p className="font-mono text-xs text-muted">
                  {d.starsLabel} ·{' '}
                  <span className="text-accent">
                    {'★'.repeat(session.starCount)}
                    {'☆'.repeat(Math.max(0, 3 - session.starCount))}
                  </span>
                </p>
                <p className="mt-1 font-display text-5xl font-extrabold tracking-[-0.04em] text-strong">
                  <CountNumber value={session.overallScore} />
                  <span className="ml-1 font-mono text-sm font-normal text-muted">/ 100</span>
                </p>
                <p className="mt-1 font-mono text-xs text-accent">
                  <NumTpl tpl={d.topPercentText} n={session.topPercent} />
                </p>
              </div>
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-6 border-b border-line pb-8 sm:grid-cols-5">
            {[
              {
                label: d.durationLabel,
                val: <CountNumber value={session.wallDurationSec} suffix={d.unitSec} />,
              },
              {
                label: d.activeLabel,
                val: <CountNumber value={session.totalPlayTime} suffix={d.unitSec} />,
              },
              {
                label: d.passedLabel,
                val: <CountNumber value={session.successCount} suffix={d.unitItem} />,
              },
              {
                label: d.dangerEntriesLabel,
                val: <CountNumber value={session.dangerZoneEntries} suffix={d.unitCount} />,
              },
              {
                label: d.quizLabel,
                val: <CountNumber value={session.quizWrongAttempts} suffix={d.unitCount} />,
              },
            ].map((item) => (
              <div
                key={item.label}
                className="border-l border-line pl-4 first:border-l-0 first:pl-0"
              >
                <dt className="font-mono text-xs text-muted">{item.label}</dt>
                <dd className="mt-2 font-display text-2xl font-bold text-strong">{item.val}</dd>
              </div>
            ))}
          </dl>

          <div>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-accent">
              {pick({ ko: 'AI 분석', en: 'AI ANALYSIS' })}
            </p>
            <blockquote className="mt-3 font-display text-[clamp(1.25rem,2vw,1.625rem)] font-medium leading-[1.55] tracking-[-0.02em] text-strong">
              &ldquo;{pick(session.feedbackText)}&rdquo;
            </blockquote>

            <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2">
              <div className="border-t border-line pt-5">
                <h4 className="font-mono text-xs uppercase tracking-[0.12em] text-accent">
                  {d.strengthsTitle}
                </h4>
                <ul className="mt-4 space-y-2.5 text-sm text-fg">
                  {session.strengths.map((s) => (
                    <li key={s.en} className="flex gap-3 leading-[1.7]">
                      <span
                        aria-hidden="true"
                        className="mt-[0.75em] h-px w-3 shrink-0 bg-accent"
                      />
                      <span>{pick(s)}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-line pt-5">
                <h4 className="font-mono text-xs uppercase tracking-[0.12em] text-muted">
                  {d.improvementsTitle}
                </h4>
                <ul className="mt-4 space-y-2.5 text-sm text-muted">
                  {session.improvements.map((imp) => (
                    <li key={imp.en} className="flex gap-3 leading-[1.7]">
                      <span aria-hidden="true" className="mt-[0.75em] h-px w-3 shrink-0 bg-line" />
                      <span>{pick(imp)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
            <div>
              <p className="text-sm font-medium text-strong">
                {isAlreadyLinked ? d.linkedAlready : d.linkPrompt}
              </p>
              {linkNotice && <p className="mt-1 font-mono text-xs text-accent">{linkNotice}</p>}
            </div>
            {isAlreadyLinked ? (
              <span className="inline-flex items-center gap-2 font-mono text-xs text-blue-400">
                <Check size={16} strokeWidth={2} />
                {d.linkedBadge}
              </span>
            ) : (
              <Button variant="ghost" size="sm" onClick={handleLinkCurrentToAccount}>
                {d.linkButton}
              </Button>
            )}
          </div>
        </div>
      </Block>

      <Block alignTop underFilter label={d.metricsLabel} count={visibleMetrics.length}>
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <RadarChart
              key={`${session.code}-${showAllMetrics ? 'all' : 'primary'}`}
              metrics={visibleMetrics}
            />
          </div>

          <div className="lg:col-span-7">
            <div className="flex items-baseline justify-between border-b border-strong/40 pb-3">
              <h3 className="font-display text-lg font-bold text-strong">{d.metricsTitle}</h3>
              <span className="font-mono text-xs text-muted">
                <NumTpl tpl={d.sampleN} n={session.metrics[0]?.sampleCount ?? 48} />
              </span>
            </div>

            <ol className="focus-list">
              {orderedMetrics.map((m) => {
                const collapsed = !showAllMetrics && !isPrimaryMetric(session.mapId, m.key);
                const dropStyle = {
                  '--drop-delay': `${(expandOrder.get(m.key) ?? 0) * 70}ms`,
                } as CSSProperties;
                return (
                  <li
                    key={m.key}
                    className="metric-drop"
                    data-collapsed={collapsed ? '' : undefined}
                    aria-hidden={collapsed}
                    style={dropStyle}
                  >
                    <div className="metric-drop-inner hover-row group grid grid-cols-1 gap-2 border-b border-line py-4 sm:grid-cols-[1fr_auto] sm:items-baseline">
                      <div>
                        <div className="flex items-baseline gap-3">
                          <span className="font-mono text-xs text-muted group-hover:text-accent">
                            {String(displayNumber.get(m.key) ?? 0).padStart(2, '0')}
                          </span>
                          <span
                            className={`font-medium ${m.skipped ? 'text-muted line-through' : 'text-strong'}`}
                          >
                            {pick(m.label)}
                          </span>
                        </div>
                        <p className="mt-1 pl-7 font-mono text-xs text-muted">
                          {m.direction === 'lower' ? d.lowerBetter : d.higherBetter}
                        </p>
                      </div>

                      <div className="flex items-baseline gap-5 pl-7 sm:pl-0">
                        <div className="text-right">
                          <span className="font-display text-xl font-bold text-strong">
                            <CountNumber
                              value={m.value}
                              decimals={dec(m.value)}
                              strike={m.skipped}
                            />
                            <span className="ml-0.5 font-mono text-xs font-normal text-muted">
                              {pick(m.unit)}
                            </span>
                          </span>
                          <span className="ml-2 font-mono text-xs text-muted">
                            ({d.meanLabel} <CountNumber value={m.mean} decimals={dec(m.mean)} />
                            {pick(m.unit)})
                          </span>
                        </div>
                        <span
                          className={`w-16 text-right font-mono text-xs font-semibold ${
                            m.skipped ? 'line-through ' : ''
                          }${
                            m.skipped
                              ? 'text-muted'
                              : m.diffPercent < 0
                                ? 'text-blue-400'
                                : m.diffPercent > 0
                                  ? 'text-accent'
                                  : 'text-muted'
                          }`}
                        >
                          <CountNumber
                            value={m.diffPercent}
                            decimals={1}
                            suffix="%"
                            signed
                            strike={m.skipped}
                          />
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>

            {hiddenMetricCount > 0 && (
              <div className="mt-6 flex justify-center">
                <button
                  type="button"
                  onClick={toggleMetrics}
                  aria-expanded={showAllMetrics}
                  className="group inline-flex items-center gap-2 font-mono text-xs text-muted transition-colors duration-200 hover:text-accent focus-visible:text-accent focus-visible:outline-none"
                >
                  <span>
                    {showAllMetrics
                      ? pick({ ko: '접기', en: 'Show less' })
                      : pick({ ko: '자세히 보기', en: 'Show details' })}
                  </span>
                  <ChevronsDown
                    size={16}
                    strokeWidth={1.75}
                    aria-hidden="true"
                    className={`transition-transform duration-500 ease-[var(--ease)] motion-reduce:transition-none ${
                      showAllMetrics ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              </div>
            )}
          </div>
        </div>
      </Block>

      <Block alignTop underFilter label={d.timelineLabel} count={session.phases.length}>
        <div className="space-y-12">
          <ol className="focus-list space-y-3.5">
            {session.phases.map((p, idx) => {
              const widthPct = Math.min(100, Math.round((p.durationSec / 65) * 100));
              return (
                <li key={p.phaseId}>
                  <div className="group relative overflow-hidden rounded-xl border border-transparent bg-transparent p-5 transition-all duration-300 hover:border-accent/40 hover:bg-card/70 hover:shadow-[0_8px_30px_rgba(255,77,94,0.08)] hover:-translate-y-0.5">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-line/60 font-mono text-xs font-semibold text-muted transition-colors duration-300 group-hover:bg-accent/20 group-hover:text-accent">
                          {idx + 1}
                        </span>
                        <span className="font-display text-base font-semibold text-strong transition-colors duration-200 group-hover:text-accent">
                          {pick(p.label)}
                        </span>
                      </div>

                      <div className="flex items-center gap-4 font-mono text-xs">
                        <span className="rounded bg-line/40 px-2 py-0.5 text-muted transition-colors group-hover:text-fg">
                          <NumTpl tpl={d.attemptsText} n={p.attempts} />
                        </span>
                        {p.skipped ? (
                          <span className="rounded bg-accent/15 px-2.5 py-0.5 text-accent font-medium">
                            {d.skipped}
                          </span>
                        ) : p.firstAttemptSuccess ? (
                          <span className="inline-flex items-center gap-1 rounded bg-blue-500/15 px-2.5 py-0.5 text-blue-400 font-medium">
                            <Check size={13} strokeWidth={2.5} />
                            {d.firstTry}
                          </span>
                        ) : (
                          <span className="rounded bg-yellow-500/15 px-2.5 py-0.5 text-yellow-400 font-medium">
                            {d.completed}
                          </span>
                        )}
                        <span
                          className={`w-14 text-right font-display text-sm font-bold ${
                            p.skipped ? 'text-muted line-through' : 'text-strong'
                          }`}
                        >
                          <CountNumber value={p.durationSec} strike={p.skipped} />
                          <span className="ml-0.5 font-mono text-xs font-normal text-muted">
                            {d.unitSec}
                          </span>
                        </span>
                      </div>
                    </div>

                    <div className="mt-3.5 relative h-2 w-full overflow-hidden rounded-full bg-line/60">
                      <GrowBar
                        pct={widthPct}
                        className={`h-full rounded-full transition-all duration-300 ${
                          p.skipped
                            ? 'bg-accent/40'
                            : p.firstAttemptSuccess
                              ? 'bg-gradient-to-r from-blue-500 to-blue-400 shadow-[0_0_10px_rgba(96,165,250,0.5)]'
                              : 'bg-gradient-to-r from-yellow-500 to-yellow-400'
                        }`}
                      />
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>

          <div className="border-t border-line pt-8">
            <h3 className="font-mono text-xs uppercase tracking-[0.14em] text-muted">
              {d.dangerLog}
            </h3>
            {session.dangerEvents.length === 0 ? (
              <p className="mt-3 text-base font-medium text-blue-400">{d.noDanger}</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {session.dangerEvents.map((ev, i) => (
                  <li
                    key={i}
                    className="flex flex-wrap items-baseline justify-between gap-4 border-b border-line py-3 text-sm"
                  >
                    <div>
                      <span className="font-mono text-xs text-accent">
                        +<CountNumber value={ev.timestampSec} suffix="s" />
                      </span>
                      <span className="mx-3 text-line">/</span>
                      <span className="font-medium text-strong">{pick(ev.zoneLabel)}</span>
                    </div>
                    <span className="font-mono text-xs text-muted">{pick(ev.phase)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </Block>

      {isLoggedIn && (
      <Block alignTop underFilter label={d.trendLabel} count={filteredSessions.length}>
        <div className="space-y-4">
          <div ref={trendRef}>
            <div className="flex items-start">
              <svg
                viewBox="0 0 44 240"
                width="44"
                height="240"
                className="shrink-0 overflow-visible"
                aria-hidden="true"
              >
                <line x1="43.5" x2="43.5" y1="0" y2="200" stroke="var(--border)" strokeWidth="1" />
                {axisTicks.map((score) => {
                  const y = scoreToY(score);
                  return (
                    <text
                      key={score}
                      x="36"
                      y={y + 4}
                      textAnchor="end"
                      className="fill-muted font-mono text-[11px]"
                    >
                      {score}
                    </text>
                  );
                })}
              </svg>
              <div className="relative min-w-0 flex-1 overflow-hidden">
                <svg
                  viewBox={`0 0 ${trendTotal} 240`}
                  style={{
                    width: `${(trendTotal / 760) * 100}%`,
                    height: 240,
                    transform: `translateX(-${(trendShift / trendTotal) * 100}%)`,
                    transition: 'transform 500ms var(--ease)',
                  }}
                  preserveAspectRatio="none"
                  className="overflow-visible"
                  role="img"
                  aria-label={d.chartAria}
                >
                  {axisTicks.map((score) => {
                    const y = scoreToY(score);
                    return (
                      <g key={score}>
                        <line
                          x1="48"
                          y1={y}
                          x2={trendTotal - 40}
                          y2={y}
                          stroke="var(--border)"
                          strokeDasharray="3 3"
                        />
                      </g>
                    );
                  })}

                  <line
                    x1={0}
                    x2={trendTotal}
                    y1={200}
                    y2={200}
                    stroke="var(--border)"
                    strokeWidth="1"
                  />
                  <polyline
                    key={`${mapFilter}-${trendSeen ? 1 : 0}`}
                    className={trendSeen ? 'trend-line' : undefined}
                    pathLength={1}
                    strokeDasharray="1"
                    strokeDashoffset={trendSeen ? 0 : 1}
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="2.5"
                    points={trendPoints.map((p) => `${p.x},${p.y}`).join(' ')}
                  />
                </svg>
                <div
                  className="pointer-events-none absolute left-0 top-0"
                  style={{
                    width: `${(trendTotal / 760) * 100}%`,
                    height: 240,
                    transform: `translateX(-${(trendShift / trendTotal) * 100}%)`,
                    transition: 'transform 500ms var(--ease)',
                  }}
                >
                  {trendPoints.map((pt, i) => {
                    const active = pt.code === session.code;
                    const left = `${(pt.x / trendTotal) * 100}%`;
                    return (
                      <div
                        key={`${mapFilter}-${pt.code}-${trendSeen ? 1 : 0}`}
                        className={`absolute inset-0 ${trendSeen ? 'trend-point' : ''}`}
                        style={{
                          opacity: trendSeen ? undefined : 0,
                          animationDelay: `${225 + Math.min(i, 3) * 90}ms`,
                        }}
                      >
                        <button
                          type="button"
                          aria-label={`${pt.date} ${pt.sid} ${pt.score}pts`}
                          onClick={() => {
                            setMapFilter(pt.map);
                            handleLookup(pt.code);
                          }}
                          className={`pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full border-2 ${
                            active ? 'bg-strong border-accent' : 'bg-card border-accent'
                          }`}
                          style={{
                            left,
                            top: pt.y,
                            width: active ? 15 : 11,
                            height: active ? 15 : 11,
                          }}
                        />
                        <span
                          className={`absolute -translate-x-1/2 whitespace-nowrap font-display text-sm font-bold ${
                            active ? 'text-accent' : 'text-strong'
                          }`}
                          style={{ left, top: pt.y - 40 }}
                        >
                          {pt.score}pts
                        </span>
                        <span
                          className={`absolute -translate-x-1/2 whitespace-nowrap text-center font-mono text-[11px] leading-tight ${
                            active ? 'text-accent font-semibold' : 'text-muted'
                          }`}
                          style={{ left, top: 212 }}
                        >
                          {pt.date}
                          <br />
                          {pt.sid}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
            <div className="relative mt-[2.25rem] -mb-2 h-9">
              <div className="absolute top-0 right-0 flex gap-2">
                <button
                  type="button"
                  onClick={() => slideTrend(-1)}
                  aria-label={pick({ ko: '이전', en: 'Previous' })}
                  className="flex size-9 items-center justify-center border border-line text-muted transition-colors hover:border-accent hover:text-strong"
                >
                  <ChevronLeft size={18} strokeWidth={1.5} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => slideTrend(1)}
                  aria-label={pick({ ko: '다음', en: 'Next' })}
                  className="flex size-9 items-center justify-center border border-line text-muted transition-colors hover:border-accent hover:text-strong"
                >
                  <ChevronRight size={18} strokeWidth={1.5} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          <div className="h-[24rem] overflow-hidden">
            <ol
              className="focus-list transition-transform duration-500 ease-[var(--ease)]"
              style={{ transform: `translateY(-${listStart * ROW_H}px)` }}
            >
              {listSorted.map((s, idx) => {
                const active = session.code === s.code;
                return (
                  <li key={s.code}>
                    <button
                      type="button"
                      onClick={() => {
                        handleLookup(s.code);
                      }}
                      style={{ height: ROW_H }}
                      className="hover-row group flex w-full flex-col justify-center gap-4 border-b border-line py-0 text-left sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-baseline gap-4">
                        <span className="font-mono text-xs text-muted group-hover:text-accent">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <div>
                          <p
                            className={`font-display text-xl font-bold transition-colors group-hover:text-accent ${
                              active ? 'text-accent' : 'text-strong'
                            }`}
                          >
                            {pick({
                              ko: `${s.mapId === 'Street' ? d.sceneStreet : d.sceneSubway} 인파사고 상황 ${listSorted.length - idx}회차`,
                              en: `${s.mapId === 'Street' ? d.sceneStreet : d.sceneSubway} Crowd Incident #${listSorted.length - idx}`,
                            })}
                          </p>
                          <p className="mt-1 font-mono text-xs text-muted">
                            {s.finishedAt} · {formatSessionDisplay(s.sessionId)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-baseline gap-6 pl-8 sm:pl-0">
                        <span className="font-mono text-xs text-accent">
                          {'★'.repeat(s.starCount)}
                          {'☆'.repeat(Math.max(0, 3 - s.starCount))}
                        </span>
                        <span className="font-mono text-xs text-muted">
                          <CountNumber value={s.totalPlayTime} />
                          {d.unitSec} · <NumTpl tpl={d.mistakesText} n={s.mistakeCount} />
                        </span>
                        <span className="font-display text-2xl font-extrabold text-strong">
                          <CountNumber value={s.overallScore} />
                          <span className="ml-0.5 font-mono text-xs font-normal text-muted">
                            pts
                          </span>
                        </span>
                        <span
                          aria-hidden="true"
                          className="font-mono text-muted transition-transform group-hover:translate-x-1 group-hover:text-accent"
                        >
                          →
                        </span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </Block>
      )}

      {isLoggedIn && (
      <Block alignTop underFilter label={d.cohortLabel} count={filteredStats.length}>
        <div className="space-y-6">
          <p className="max-w-[44em] text-sm leading-[1.75] text-muted">{d.cohortDesc}</p>

          <ol className="focus-list">
            {filteredStats.map((st, i) => (
              <li key={st.key}>
                <div className="hover-row group grid grid-cols-1 items-baseline gap-x-6 gap-y-2 border-b border-line py-6 md:grid-cols-[auto_1fr]">
                  <div className="flex items-baseline gap-3">
                    <span className="font-display text-[clamp(1.5rem,2.4vw,2.125rem)] leading-tight font-semibold tracking-[-0.03em] text-muted transition-colors group-hover:text-accent">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <p className="font-display text-[clamp(1.5rem,2.4vw,2.125rem)] leading-tight font-semibold tracking-[-0.03em] whitespace-nowrap text-strong">
                      {pick(st.label)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1 font-mono text-xs md:justify-end">
                    <span className="text-strong">
                      {d.meanLabel}:{' '}
                      <strong className="font-display text-[clamp(1.5rem,2.4vw,2.125rem)] leading-tight font-semibold tracking-[-0.03em]">
                        <CountNumber value={st.mean} decimals={1} />
                      </strong>
                      {pick(st.unit)}
                    </span>
                    <span className="text-muted">
                      SD ±<CountNumber value={st.stdDev} decimals={1} />
                      {pick(st.unit)}
                    </span>
                    <span className="text-muted">
                      N=
                      <CountNumber value={st.count} />
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Block>
      )}
    </>
  );
}

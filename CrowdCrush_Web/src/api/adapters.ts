import type { L } from '../i18n/types';
import { metricDefinitionForKey, phaseLabel } from '../data/metricLabels';
import type { AggregateStatItem, DangerZoneEvent, MetricComparison, PhaseResult, SessionResult } from '../data/types';
import type { FeedbackBlockDto, FeedbackDto, SessionDto, StatsDto } from './webApi';

const both = (text: string): L => ({ ko: text, en: text });

const mapTitleOf = (mapId: string): L =>
  mapId === 'Street' ? { ko: '거리', en: 'Street' } : { ko: '지하철', en: 'Subway' };

function toBilingualFeedback(fb: FeedbackDto | null | undefined): {
  summary: L | null;
  strengths: L[];
  improvements: L[];
} {
  if (!fb) return { summary: null, strengths: [], improvements: [] };
  const legacy = fb.ko === undefined && fb.en === undefined && fb.headline !== undefined;
  const legacyBlock: FeedbackBlockDto = {
    headline: fb.headline ?? '',
    summary: fb.summary ?? '',
    strengths: fb.strengths ?? [],
    improvements: fb.improvements ?? [],
  };
  const ko = legacy ? legacyBlock : fb.ko;
  const en = legacy ? legacyBlock : fb.en;

  const summaryOf = (b?: FeedbackBlockDto) => (b ? b.summary || b.headline : '');
  const koSummary = summaryOf(ko);
  const enSummary = summaryOf(en);
  const summary: L | null = koSummary || enSummary ? { ko: koSummary || enSummary, en: enSummary || koSummary } : null;

  const pair = (kList?: string[], eList?: string[]): L[] => {
    const n = Math.max(kList?.length ?? 0, eList?.length ?? 0);
    return Array.from({ length: n }, (_, i) => ({
      ko: kList?.[i] ?? eList?.[i] ?? '',
      en: eList?.[i] ?? kList?.[i] ?? '',
    }));
  };
  return {
    summary,
    strengths: pair(ko?.strengths, en?.strengths),
    improvements: pair(ko?.improvements, en?.improvements),
  };
}

export function formatFinishedAt(value: string | number): string {
  if (typeof value === 'string') return value;
  const d = new Date(value * 1000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function toSessionResult(dto: SessionDto, code: string): SessionResult {
  const mapId = dto.mapId === 'Subway' ? 'Subway' : 'Street';

  const metrics: MetricComparison[] = (dto.comparison ?? []).map((c) => {
    const def = metricDefinitionForKey(`${mapId}#${c.metric}`);
    return {
      key: c.metric,
      label: def?.label ?? both(c.metric),
      unit: def?.unit ?? both(''),
      direction: def?.direction ?? 'higher',
      value: c.value,
      mean: c.mean,
      diffPercent: c.diffPercent,
      percentile: c.percentile,
      sampleCount: c.sampleCount,
    };
  });

  const phases: PhaseResult[] = (dto.phases ?? []).map((p) => ({
    phaseId: p.phaseId,
    label: phaseLabel(p.phaseId),
    durationSec: p.durationSec ?? 0,
    attempts: p.attempts ?? 0,
    firstAttemptSuccess: Boolean(p.firstAttemptSuccess),
    skipped: Boolean(p.skipped),
  }));

  const dangerEvents: DangerZoneEvent[] = (dto.events?.dangerZone ?? []).map((e) => ({
    phase: phaseLabel(e.phase),
    zoneLabel: both(e.zoneLabel),
    timestampSec: e.timestampSec ?? 0,
  }));

  const bilingual = toBilingualFeedback(dto.feedback);
  const feedbackBody: L = bilingual.summary ?? both(dto.feedbackText ?? '');

  return {
    code,
    sessionId: dto.sessionId,
    mapId,
    mapTitle: mapTitleOf(mapId),
    finishedAt: formatFinishedAt(dto.finishedAt),
    wallDurationSec: dto.wallDurationSec ?? 0,
    totalPlayTime: dto.totalPlayTime,
    overallScore: dto.overallScore,
    topPercent: dto.topPercent,
    starCount: dto.starCount,
    isScoreReference: dto.isScoreReference,
    dangerZoneEntries: dto.dangerZoneEntries,
    quizWrongAttempts: dto.quizWrongAttempts,
    mistakeCount: dto.mistakeCount,
    successCount: dto.successCount,
    feedbackText: feedbackBody,
    strengths: bilingual.strengths,
    improvements: bilingual.improvements,
    feedbackLocale: dto.feedbackLocale || 'ko',
    isLinked: true,
    expiresAt: '',
    metrics,
    phases,
    dangerEvents,
  };
}

export function toAggregateStats(mapId: string, dto: StatsDto): AggregateStatItem[] {
  const mapKey = mapId === 'Subway' ? 'Subway' : 'Street';
  return Object.entries(dto.metrics ?? {}).map(([key, stat]) => {
    const def = metricDefinitionForKey(`${mapKey}#${key}`);
    return {
      key: `${mapKey}#${key}`,
      label: def?.label ?? both(key),
      mapId: mapKey,
      unit: def?.unit ?? both(''),
      direction: def?.direction ?? 'higher',
      mean: stat.mean,
      stdDev: stat.stdDev,
      count: stat.count,
    };
  });
}

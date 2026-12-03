import type { L } from '../i18n/types';

export interface MetricComparison {
  key: string;
  label: L;
  unit: L;
  direction: 'lower' | 'higher';
  value: number;
  mean: number;
  diffPercent: number;
  percentile: number;
  sampleCount: number;
  skipped?: boolean;
}

export interface PhaseResult {
  phaseId: string;
  label: L;
  durationSec: number;
  attempts: number;
  firstAttemptSuccess: boolean;
  skipped: boolean;
}

export interface DangerZoneEvent {
  phase: L;
  zoneLabel: L;
  timestampSec: number;
}

export interface SessionResult {
  code: string;
  sessionId: string;
  mapId: 'Street' | 'Subway';
  mapTitle: L;
  finishedAt: string;
  wallDurationSec: number;
  totalPlayTime: number;
  overallScore: number;
  topPercent: number;
  starCount: number;
  isScoreReference: boolean;
  dangerZoneEntries: number;
  quizWrongAttempts: number;
  mistakeCount: number;
  successCount: number;
  feedbackText: L;
  strengths: L[];
  improvements: L[];
  feedbackLocale: string;
  isLinked: boolean;
  expiresAt: string;
  codeExpiresAt?: number;
  metrics: MetricComparison[];
  phases: PhaseResult[];
  dangerEvents: DangerZoneEvent[];
}

export interface AggregateStatItem {
  key: string;
  label: L;
  mapId: 'Street' | 'Subway';
  unit: L;
  direction: 'lower' | 'higher';
  mean: number;
  stdDev: number;
  count: number;
}

export interface AuthState {
  isLoggedIn: boolean;
  userEmail?: string;
  linkedCodes: string[];
}

export interface ApiError {
  error: string;
  requestId?: string;
}

export type CodeLookupStatus = 'idle' | 'loading' | 'success' | 'error' | 'expired' | 'locked';

export interface IncidentYear {
  year: number;
  count: number;
}

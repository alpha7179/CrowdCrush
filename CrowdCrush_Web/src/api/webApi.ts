import { apiRequest } from './http';

export interface FeedbackBlockDto {
  headline: string;
  summary: string;
  strengths: string[];
  improvements: string[];
}

export interface FeedbackDto {
  ko?: FeedbackBlockDto;
  en?: FeedbackBlockDto;
  headline?: string;
  summary?: string;
  strengths?: string[];
  improvements?: string[];
}

export interface SessionDto {
  sessionId: string;
  mapId: string;
  finishedAt: string | number;
  totalPlayTime: number;
  overallScore: number;
  topPercent: number;
  isScoreReference: boolean;
  starCount: number;
  dangerZoneEntries: number;
  quizWrongAttempts: number;
  mistakeCount: number;
  successCount: number;
  wallDurationSec?: number;
  metrics: Record<string, number>;
  comparison: Array<{
    metric: string;
    value: number;
    mean: number;
    diffPercent: number;
    sampleCount: number;
    percentile: number;
  }>;
  phases: Array<{
    phaseId: string;
    durationSec?: number;
    attempts?: number;
    firstAttemptSuccess?: boolean;
    skipped?: boolean;
  }>;
  events: {
    dangerZone: Array<{ phase: string; zoneLabel: string; timestampSec?: number }>;
    pressureGauge?: Array<{ phase: string; level: number; timestampSec?: number }>;
  };
  feedbackText: string;
  feedback: FeedbackDto | null;
  feedbackLocale: string;
}

export interface SessionSummaryDto {
  sessionId: string;
  mapId: string;
  finishedAt: string | number;
  overallScore: number;
  starCount: number;
  linkedAt?: number;
}

export interface StatsDto {
  mapId: string;
  metrics: Record<string, { mean: number; stdDev: number; count: number }>;
}

export interface AdminSessionRowDto {
  sessionId: string;
  mapId: string;
  finishedAt: string | number;
  overallScore: number;
  deviceId: string;
  owner: string | null;
}

export const lookupCode = (code: string) =>
  apiRequest<SessionDto>('/web/v1/codes/lookup', { method: 'POST', body: { code } });

export const listMySessions = (limit = 50) =>
  apiRequest<{ links: SessionSummaryDto[]; nextCursor: string | null }>(`/web/v1/me/sessions?limit=${limit}`);

export const getMySession = (sessionId: string) =>
  apiRequest<SessionDto>(`/web/v1/me/sessions/${encodeURIComponent(sessionId)}`);

export const getStats = (mapId: string) => apiRequest<StatsDto>(`/web/v1/stats/${encodeURIComponent(mapId)}`);

export const linkCode = (code: string) =>
  apiRequest<{ result: string; sessionId: string }>('/web/v1/me/link', { method: 'POST', body: { code } });

export const unlinkCode = (code: string) =>
  apiRequest<{ sessionId: string }>('/web/v1/me/link', { method: 'DELETE', body: { code } });

export const adminSearch = (q: string, type: 'sessionId' | 'code' | 'device') =>
  apiRequest<{ sessions: AdminSessionRowDto[] }>(
    `/web/v1/admin/sessions?q=${encodeURIComponent(q)}&type=${type}`,
  );

export const adminLink = (sessionId: string, accountId: string, reason: string) =>
  apiRequest<{ result: string }>(`/web/v1/admin/sessions/${encodeURIComponent(sessionId)}/link`, {
    method: 'POST',
    body: { accountId, reason },
  });

export const adminUnlink = (sessionId: string, reason: string) =>
  apiRequest<{ accountId: string }>(`/web/v1/admin/sessions/${encodeURIComponent(sessionId)}/link`, {
    method: 'DELETE',
    body: { reason },
  });

export const adminListSessions = (cursor?: string | null, limit = 20) => {
  const params = new URLSearchParams({ limit: String(limit) });
  if (cursor) params.set('cursor', cursor);
  return apiRequest<{ sessions: AdminSessionRowDto[]; nextCursor: string | null }>(
    `/web/v1/admin/sessions?${params.toString()}`,
  );
};

export interface AdminAccountDto {
  accountId: string;
  email: string;
  enabled: boolean;
  status: string;
  isAdmin: boolean;
}

export const adminAccountSessions = (accountId: string) =>
  apiRequest<{ sessions: SessionDto[] }>(`/web/v1/admin/accounts/${encodeURIComponent(accountId)}/sessions`);

export const adminListAccounts = (q: string, cursor?: string | null, limit = 60) => {
  const params = new URLSearchParams({ limit: String(limit) });
  if (q) params.set('q', q);
  if (cursor) params.set('cursor', cursor);
  return apiRequest<{ accounts: AdminAccountDto[]; nextCursor: string | null }>(
    `/web/v1/admin/accounts?${params.toString()}`,
  );
};

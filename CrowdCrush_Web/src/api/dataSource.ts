import { AGGREGATE_STATS, DEMO_SESSIONS, findSessionByCode } from '../data/constants';
import type { AggregateStatItem, SessionResult } from '../data/types';
import { ApiError, USE_DEMO_DATA } from './http';
import { toAggregateStats, toSessionResult } from './adapters';
import { adminAccountSessions, getMySession, getStats, linkCode, listMySessions, lookupCode, unlinkCode } from './webApi';

export async function lookupSession(code: string): Promise<SessionResult | null> {
  if (USE_DEMO_DATA) return findSessionByCode(code) ?? null;
  try {
    return toSessionResult(await lookupCode(code), code);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

const MAX_LINKED_SESSIONS = 20;
const DETAIL_BATCH = 5;

export async function loadLinkedSessions(demoLinkedCodes: string[], accountId?: string): Promise<SessionResult[]> {
  if (USE_DEMO_DATA) {
    return Object.values(DEMO_SESSIONS).filter((s) => demoLinkedCodes.includes(s.code));
  }
  if (accountId) {
    const { sessions } = await adminAccountSessions(accountId);
    return sessions.map((dto) => toSessionResult(dto, dto.sessionId));
  }
  const { links } = await listMySessions(MAX_LINKED_SESSIONS);
  const rows = links.slice(0, MAX_LINKED_SESSIONS);
  const sessions: SessionResult[] = [];
  for (let i = 0; i < rows.length; i += DETAIL_BATCH) {
    const settled = await Promise.allSettled(
      rows
        .slice(i, i + DETAIL_BATCH)
        .map(async (row) => toSessionResult(await getMySession(row.sessionId), row.sessionId)),
    );
    for (const r of settled) if (r.status === 'fulfilled') sessions.push(r.value);
  }
  return sessions;
}

export async function loadStats(mapId: 'Street' | 'Subway'): Promise<AggregateStatItem[]> {
  if (USE_DEMO_DATA) return AGGREGATE_STATS.filter((st) => st.mapId === mapId);
  return toAggregateStats(mapId, await getStats(mapId));
}

export async function linkSessionByCode(code: string): Promise<void> {
  if (USE_DEMO_DATA) return;
  await linkCode(code);
}

export async function unlinkSessionByCode(code: string): Promise<void> {
  if (USE_DEMO_DATA) return;
  await unlinkCode(code);
}

import type { L } from '../i18n/types';

export type MetricDirection = 'higher' | 'lower';

export interface MetricDefinition {
  label: L;
  unit: L;
  direction: MetricDirection;
}

const SECONDS: L = { ko: '초', en: 's' };
const PERCENT: L = { ko: '%', en: '%' };

const COMMON_METRICS: Record<string, MetricDefinition> = {
  totalPlayTime: {
    label: { ko: '종합 압박 상황 대처 시간', en: 'Total Surge Response Time' },
    unit: SECONDS,
    direction: 'lower',
  },
  pathSelectionAccuracy: {
    label: { ko: '이동 경로 선택 정확도', en: 'Path Selection Accuracy' },
    unit: PERCENT,
    direction: 'higher',
  },
  abcReactionTime: {
    label: { ko: 'ABC 자세 반응속도', en: 'ABC Posture Reaction' },
    unit: SECONDS,
    direction: 'lower',
  },
  structureUtilization: {
    label: { ko: '구조물 활용 능력', en: 'Structure Utilization' },
    unit: PERCENT,
    direction: 'higher',
  },
  pillarReactionTime: {
    label: { ko: '기둥 잡기 반응속도', en: 'Pillar Grip Reaction' },
    unit: SECONDS,
    direction: 'lower',
  },
};

export const STREET_METRICS: Record<string, MetricDefinition> = {
  ...COMMON_METRICS,
  abcHoldStability: {
    label: { ko: 'ABC 자세 안정성', en: 'ABC Posture Stability' },
    unit: PERCENT,
    direction: 'higher',
  },
  wallReactionTime: {
    label: { ko: '벽 잡기 반응속도', en: 'Wall Hold Reaction' },
    unit: SECONDS,
    direction: 'lower',
  },
};

export const SUBWAY_METRICS: Record<string, MetricDefinition> = {
  ...COMMON_METRICS,
  briefcaseAbcStability: {
    label: { ko: '소지품 활용 능력', en: 'Briefcase ABC Stability' },
    unit: PERCENT,
    direction: 'higher',
  },
  specialSituationHandling: {
    label: { ko: '특별 상황 대처 능력', en: 'Special Situation Handling' },
    unit: PERCENT,
    direction: 'higher',
  },
  briefcaseAbcReactionTime: {
    label: { ko: '소지품 ABC 자세 반응속도', en: 'Briefcase ABC Reaction' },
    unit: SECONDS,
    direction: 'lower',
  },
  fallAbcReactionTime: {
    label: { ko: '낙상 ABC 자세 반응속도', en: 'Fall ABC Reaction' },
    unit: SECONDS,
    direction: 'lower',
  },
  railingReactionTime: {
    label: { ko: '난간 잡기 반응속도', en: 'Railing Grip Reaction' },
    unit: SECONDS,
    direction: 'lower',
  },
  fallAbcStability: {
    label: { ko: '낙상사고 대처 능력', en: 'Fall Recovery Stability' },
    unit: PERCENT,
    direction: 'higher',
  },
};

export const METRICS_BY_MAP: Record<'Street' | 'Subway', Record<string, MetricDefinition>> = {
  Street: STREET_METRICS,
  Subway: SUBWAY_METRICS,
};

export const PRIMARY_METRICS_BY_MAP: Record<'Street' | 'Subway', readonly string[]> = {
  Street: [
    'totalPlayTime',
    'abcReactionTime',
    'structureUtilization',
    'abcHoldStability',
    'pathSelectionAccuracy',
  ],
  Subway: [
    'totalPlayTime',
    'abcReactionTime',
    'structureUtilization',
    'fallAbcStability',
    'briefcaseAbcStability',
    'pathSelectionAccuracy',
    'specialSituationHandling',
  ],
};

export function isPrimaryMetric(mapId: 'Street' | 'Subway', metricKey: string): boolean {
  return PRIMARY_METRICS_BY_MAP[mapId].includes(metricKey);
}

export const PHASE_LABELS: Record<string, L> = {
  Tutorial: { ko: '이동 연습', en: 'Movement Tutorial' },
  Move1: { ko: '1차 대각선 이동', en: 'First Diagonal Move' },
  Move2: { ko: '2차 대각선 이동', en: 'Second Diagonal Move' },
  ClimbUp: { ko: '가장자리 벽면 파지', en: 'Edge Wall Grip' },
  Escape: { ko: '탈출로 진입 및 안전구역 이동', en: 'Escape to Safe Zone' },
  ABCPose_Briefcase: { ko: '가방 활용 ABC 호흡 공간 확보', en: 'Briefcase ABC Breathing Space' },
  BriefcaseQuiz: { ko: '물건 낙하 위기 판단 퀴즈', en: 'Dropped Item Judgment Quiz' },
  StairMove: { ko: '계단 난간 파지 및 이동', en: 'Stair Railing Grip & Move' },
  FallABCPose: { ko: '넘어짐 보호 ABC 자세', en: 'Fall Protective ABC Posture' },
  TicketGate: { ko: '개찰구 통과', en: 'Ticket Gate Passage' },
  Emergency119: { ko: '119 응급상황 신고', en: '119 Emergency Report' },
  EscalatorEscape: { ko: '에스컬레이터 탈출', en: 'Escalator Escape' },
  ExitCheck: { ko: '비상구 및 안전 동선 확인', en: 'Exit & Safe Route Check' },
  ABCPose: { ko: 'ABC 호흡 공간 확보 자세', en: 'ABC Breathing Space Posture' },
  HoldPillar: { ko: '기둥 구조물 파지 및 지탱', en: 'Pillar Structure Grip & Hold' },
  DiagonalMove: { ko: '인파 흐름 순응 대각선 이동', en: 'Diagonal Crowd-Flow Movement' },
  ClimbEvac: { ko: '가장자리 벽면 파지 및 탈출', en: 'Edge Wall Grip & Evacuation' },
  BriefcaseABC: { ko: '가방 활용 ABC 호흡 공간 확보', en: 'Briefcase ABC Breathing Space' },
  SpecialQuiz: { ko: '특별 상황 위기 판단 퀴즈', en: 'Special Situation Judgment Quiz' },
  FlowMove: { ko: '승강장 인파 흐름 순응 이동', en: 'Platform Crowd-Flow Navigation' },
  HoldRailing: { ko: '역사 난간·기둥 구조물 활용', en: 'Station Railing & Pillar Hold' },
  FallProtection: { ko: '넘어짐 보호(태아) 자세 수행', en: 'Fall Protective Posture' },
  EmergencyCall: { ko: '탈출 및 응급상황 119 신고', en: 'Evacuation & 119 Emergency Report' },
};

export function metricDefinitionForKey(aggregateKey: string): MetricDefinition | undefined {
  const [mapId, metricKey] = aggregateKey.split('#');
  if (mapId !== 'Street' && mapId !== 'Subway') return undefined;
  return METRICS_BY_MAP[mapId][metricKey];
}

export function phaseLabel(phaseId: string): L {
  return PHASE_LABELS[phaseId] ?? { ko: phaseId, en: phaseId };
}

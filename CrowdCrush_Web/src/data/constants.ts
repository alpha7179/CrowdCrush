import type { AggregateStatItem, SessionResult } from './types';

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://api.cloudxr.dev/web/v1';

export const SURVEY_URL = 'https://forms.gle/JbD5FGpLHZrgKmLTA';

export const CODE_ATTEMPT_LIMIT = 5;
export const CODE_LOCKOUT_MINUTES = 15;

export const DEMO_SESSIONS: Record<string, SessionResult> = {
  KWQP4829: {
    code: '4829',
    sessionId: 'KWQP4829',
    mapId: 'Street',
    mapTitle: {
      ko: '거리 인파사고 현장 (Street)',
      en: 'Street Crowd Incident (Street)',
    },
    finishedAt: '2026.10.28 15:42',
    wallDurationSec: 214,
    totalPlayTime: 186,
    overallScore: 91,
    topPercent: 12,
    starCount: 3,
    isScoreReference: false,
    dangerZoneEntries: 0,
    quizWrongAttempts: 0,
    mistakeCount: 0,
    successCount: 5,
    feedbackText: {
      ko: '압박 상승 직후 ABC 자세 전환과 기둥 파지 반응이 매우 신속하며, 위험 구역 진입 없이 대각선 탈출 경로를 정확히 유지했습니다.',
      en: 'Transition to the ABC posture and pillar grip immediately after pressure escalation was rapid, maintaining a clean diagonal exit path with zero danger-zone entries.',
    },
    strengths: [
      {
        ko: 'ABC 호흡 공간 확보 반응속도 상위 9% (1.2초 내 자세 완성)',
        en: 'Top 9% ABC breathing-space reaction time (completed within 1.2s)',
      },
      {
        ko: '군중 흐름 순응 및 가장자리 대각선 탈출 경로 정확도 94%',
        en: '94% accuracy in crowd-flow alignment and diagonal edge evacuation',
      },
    ],
    improvements: [
      {
        ko: '2차 압박 구간의 벽면 구조물 잡기 전환 시간을 0.4초 단축 권장',
        en: 'Recommend reducing wall-hold transition time by 0.4s during secondary surge',
      },
      {
        ko: '초기 진입 시 비상구 표지판 응시 시간을 조금 더 확보할 것',
        en: 'Secure slightly longer visual confirmation of exit signs upon initial entry',
      },
    ],
    feedbackLocale: 'ko',
    isLinked: true,
    expiresAt: '2026.11.11',
    metrics: [
      {
        key: 'totalPlayTime',
        label: { ko: '종합 압박 상황 대처 시간', en: 'Total Surge Response Time' },
        unit: { ko: '초', en: 's' },
        direction: 'lower',
        value: 186,
        mean: 224,
        diffPercent: -17.0,
        percentile: 86,
        sampleCount: 48,
      },
      {
        key: 'abcReactionTime',
        label: { ko: 'ABC 자세 반응속도', en: 'ABC Posture Reaction' },
        unit: { ko: '초', en: 's' },
        direction: 'lower',
        value: 1.2,
        mean: 2.1,
        diffPercent: -42.9,
        percentile: 91,
        sampleCount: 48,
      },
      {
        key: 'abcHoldStability',
        label: { ko: 'ABC 자세 안정성', en: 'ABC Posture Stability' },
        unit: { ko: '%', en: '%' },
        direction: 'higher',
        value: 96,
        mean: 82,
        diffPercent: 17.1,
        percentile: 89,
        sampleCount: 48,
      },
      {
        key: 'structureUtilization',
        label: { ko: '구조물 활용 능력', en: 'Structure Utilization' },
        unit: { ko: '%', en: '%' },
        direction: 'higher',
        value: 92,
        mean: 76,
        diffPercent: 21.1,
        percentile: 88,
        sampleCount: 48,
      },
      {
        key: 'pathSelectionAccuracy',
        label: { ko: '이동 경로 선택 정확도', en: 'Path Selection Accuracy' },
        unit: { ko: '%', en: '%' },
        direction: 'higher',
        value: 94,
        mean: 79,
        diffPercent: 19.0,
        percentile: 90,
        sampleCount: 48,
      },
      {
        key: 'pillarReactionTime',
        label: { ko: '기둥 잡기 반응속도', en: 'Pillar Grip Reaction' },
        unit: { ko: '초', en: 's' },
        direction: 'lower',
        value: 1.5,
        mean: 2.4,
        diffPercent: -37.5,
        percentile: 87,
        sampleCount: 48,
      },
      {
        key: 'wallReactionTime',
        label: { ko: '벽 잡기 반응속도', en: 'Wall Hold Reaction' },
        unit: { ko: '초', en: 's' },
        direction: 'lower',
        value: 1.9,
        mean: 2.3,
        diffPercent: -17.4,
        percentile: 78,
        sampleCount: 48,
      },
    ],
    phases: [
      {
        phaseId: 'ExitCheck',
        label: { ko: '비상구 및 안전 동선 확인', en: 'Exit & Safe Route Check' },
        durationSec: 28,
        attempts: 1,
        firstAttemptSuccess: true,
        skipped: false,
      },
      {
        phaseId: 'ABCPose',
        label: { ko: 'ABC 호흡 공간 확보 자세', en: 'ABC Breathing Space Posture' },
        durationSec: 36,
        attempts: 1,
        firstAttemptSuccess: true,
        skipped: false,
      },
      {
        phaseId: 'HoldPillar',
        label: { ko: '기둥 구조물 파지 및 지탱', en: 'Pillar Structure Grip & Hold' },
        durationSec: 42,
        attempts: 1,
        firstAttemptSuccess: true,
        skipped: false,
      },
      {
        phaseId: 'DiagonalMove',
        label: { ko: '인파 흐름 순응 대각선 이동', en: 'Diagonal Crowd-Flow Movement' },
        durationSec: 46,
        attempts: 1,
        firstAttemptSuccess: true,
        skipped: false,
      },
      {
        phaseId: 'ClimbEvac',
        label: { ko: '가장자리 벽면 파지 및 탈출', en: 'Edge Wall Grip & Evacuation' },
        durationSec: 34,
        attempts: 1,
        firstAttemptSuccess: true,
        skipped: false,
      },
    ],
    dangerEvents: [],
  },
  TMRA7392: {
    code: '7392',
    sessionId: 'TMRA7392',
    mapId: 'Subway',
    mapTitle: {
      ko: '지하철 인파사고 현장 (Subway)',
      en: 'Subway Station Surge (Subway)',
    },
    finishedAt: '2026.11.04 17:18',
    wallDurationSec: 268,
    totalPlayTime: 232,
    overallScore: 84,
    topPercent: 21,
    starCount: 3,
    isScoreReference: false,
    dangerZoneEntries: 1,
    quizWrongAttempts: 0,
    mistakeCount: 1,
    successCount: 6,
    feedbackText: {
      ko: '고난도 지하철 역사 환경에서 소지품(가방)을 활용한 흉부 공간 확보와 낙상 보호 자세는 우수했으나, 계단 병목 구간에서 위험 구역 진입이 1회 발생했습니다.',
      en: 'Briefcase-assisted chest protection and fall-recovery posture in the high-density subway station were strong, with one brief danger-zone entry near the stairway bottleneck.',
    },
    strengths: [
      {
        ko: '가방 활용 ABC 방어 자세 안정성 93% 달성',
        en: 'Achieved 93% stability in briefcase-assisted ABC defensive posture',
      },
      {
        ko: '특별 상황 판단 퀴즈 및 응급 신고 절차 첫 시도 완벽 통과',
        en: 'Passed special-situation judgment quiz and emergency report on first attempt',
      },
    ],
    improvements: [
      {
        ko: '계단 하단 병목 위험 구역(Danger Zone) 우회 타이밍을 2초 앞당길 것',
        en: 'Initiate detour 2 seconds earlier around the lower stairway bottleneck zone',
      },
      {
        ko: '넘어짐 발생 직후 태아 보호 자세 전환 반응속도 개선 필요 (현재 2.1초)',
        en: 'Improve fetal protective posture reaction time after a fall (currently 2.1s)',
      },
    ],
    feedbackLocale: 'ko',
    isLinked: true,
    expiresAt: '2026.11.18',
    metrics: [
      {
        key: 'totalPlayTime',
        label: { ko: '종합 압박 상황 대처 시간', en: 'Total Surge Response Time' },
        unit: { ko: '초', en: 's' },
        direction: 'lower',
        value: 232,
        mean: 264,
        diffPercent: -12.1,
        percentile: 79,
        sampleCount: 36,
      },
      {
        key: 'briefcaseAbcStability',
        label: { ko: '소지품 활용 능력', en: 'Briefcase ABC Stability' },
        unit: { ko: '%', en: '%' },
        direction: 'higher',
        value: 93,
        mean: 78,
        diffPercent: 19.2,
        percentile: 88,
        sampleCount: 36,
      },
      {
        key: 'specialSituationHandling',
        label: { ko: '특별 상황 대처 능력', en: 'Special Situation Handling' },
        unit: { ko: '%', en: '%' },
        direction: 'higher',
        value: 95,
        mean: 74,
        diffPercent: 28.4,
        percentile: 92,
        sampleCount: 36,
      },
      {
        key: 'railingReactionTime',
        label: { ko: '난간 잡기 반응속도', en: 'Railing Grip Reaction' },
        unit: { ko: '초', en: 's' },
        direction: 'lower',
        value: 1.6,
        mean: 2.3,
        diffPercent: -30.4,
        percentile: 84,
        sampleCount: 36,
      },
      {
        key: 'fallAbcStability',
        label: { ko: '낙상사고 대처 능력', en: 'Fall Recovery Stability' },
        unit: { ko: '%', en: '%' },
        direction: 'higher',
        value: 86,
        mean: 71,
        diffPercent: 21.1,
        percentile: 81,
        sampleCount: 36,
      },
      {
        key: 'pathSelectionAccuracy',
        label: { ko: '이동 경로 선택 정확도', en: 'Path Selection Accuracy' },
        unit: { ko: '%', en: '%' },
        direction: 'higher',
        value: 82,
        mean: 75,
        diffPercent: 9.3,
        percentile: 72,
        sampleCount: 36,
      },
    ],
    phases: [
      {
        phaseId: 'BriefcaseABC',
        label: { ko: '가방 활용 ABC 호흡 공간 확보', en: 'Briefcase ABC Breathing Space' },
        durationSec: 38,
        attempts: 1,
        firstAttemptSuccess: true,
        skipped: false,
      },
      {
        phaseId: 'SpecialQuiz',
        label: { ko: '특별 상황 위기 판단 퀴즈', en: 'Special Situation Judgment Quiz' },
        durationSec: 31,
        attempts: 1,
        firstAttemptSuccess: true,
        skipped: false,
      },
      {
        phaseId: 'FlowMove',
        label: { ko: '승강장 인파 흐름 순응 이동', en: 'Platform Crowd-Flow Navigation' },
        durationSec: 52,
        attempts: 2,
        firstAttemptSuccess: false,
        skipped: false,
      },
      {
        phaseId: 'HoldRailing',
        label: { ko: '역사 난간·기둥 구조물 활용', en: 'Station Railing & Pillar Hold' },
        durationSec: 41,
        attempts: 1,
        firstAttemptSuccess: true,
        skipped: false,
      },
      {
        phaseId: 'FallProtection',
        label: { ko: '넘어짐 보호(태아) 자세 수행', en: 'Fall Protective Posture' },
        durationSec: 39,
        attempts: 1,
        firstAttemptSuccess: true,
        skipped: false,
      },
      {
        phaseId: 'EmergencyCall',
        label: { ko: '탈출 및 응급상황 119 신고', en: 'Evacuation & 119 Emergency Report' },
        durationSec: 31,
        attempts: 1,
        firstAttemptSuccess: true,
        skipped: false,
      },
    ],
    dangerEvents: [
      {
        phase: { ko: '승강장 인파 흐름 순응 이동', en: 'Platform Crowd-Flow Navigation' },
        zoneLabel: { ko: '환승 계단 하단 병목 구역', en: 'Transfer Stairway Bottleneck Zone' },
        timestampSec: 114,
      },
    ],
  },
  LXVE5103: {
    code: '5103',
    sessionId: 'LXVE5103',
    mapId: 'Street',
    mapTitle: {
      ko: '거리 인파사고 현장 (Street)',
      en: 'Street Crowd Incident (Street)',
    },
    finishedAt: '2026.10.14 14:10',
    wallDurationSec: 254,
    totalPlayTime: 228,
    overallScore: 76,
    topPercent: 38,
    starCount: 2,
    isScoreReference: false,
    dangerZoneEntries: 2,
    quizWrongAttempts: 0,
    mistakeCount: 2,
    successCount: 5,
    feedbackText: {
      ko: '초기 골목 밀집 구간에서 중앙 인파에 휩쓸려 위험 구역 진입이 2회 발생했으나, 후반부 구조물 파지와 대각선 이동을 통해 안정적으로 탈출했습니다.',
      en: 'Entered the central danger zone twice during initial alley congestion, but recovered steadily using structure grips and diagonal movement in the second half.',
    },
    strengths: [
      {
        ko: '후반부 벽면 지지 및 탈출 단계 첫 시도 완료',
        en: 'Completed late-stage wall support and evacuation on the first attempt',
      },
      {
        ko: 'ABC 자세 유지 안정성 전체 평균 상회 (85%)',
        en: 'Exceeded cohort mean in ABC posture hold stability (85%)',
      },
    ],
    improvements: [
      {
        ko: '골목 중앙 급류 구간 진입 전 가장자리로 미리 이동할 것',
        en: 'Move toward the alley edge before entering the central crowd surge',
      },
      {
        ko: '1차 압박 경보 시 ABC 자세 반응속도 단축 필요 (현재 2.4초)',
        en: 'Shorten ABC posture reaction time upon primary pressure alert (currently 2.4s)',
      },
    ],
    feedbackLocale: 'ko',
    isLinked: true,
    expiresAt: '2026.10.28',
    metrics: [
      {
        key: 'totalPlayTime',
        label: { ko: '종합 압박 상황 대처 시간', en: 'Total Surge Response Time' },
        unit: { ko: '초', en: 's' },
        direction: 'lower',
        value: 228,
        mean: 224,
        diffPercent: 1.8,
        percentile: 54,
        sampleCount: 48,
      },
      {
        key: 'abcReactionTime',
        label: { ko: 'ABC 자세 반응속도', en: 'ABC Posture Reaction' },
        unit: { ko: '초', en: 's' },
        direction: 'lower',
        value: 2.4,
        mean: 2.1,
        diffPercent: 14.3,
        percentile: 46,
        sampleCount: 48,
      },
      {
        key: 'abcHoldStability',
        label: { ko: 'ABC 자세 안정성', en: 'ABC Posture Stability' },
        unit: { ko: '%', en: '%' },
        direction: 'higher',
        value: 85,
        mean: 82,
        diffPercent: 3.7,
        percentile: 64,
        sampleCount: 48,
      },
      {
        key: 'structureUtilization',
        label: { ko: '구조물 활용 능력', en: 'Structure Utilization' },
        unit: { ko: '%', en: '%' },
        direction: 'higher',
        value: 78,
        mean: 76,
        diffPercent: 2.6,
        percentile: 58,
        sampleCount: 48,
      },
      {
        key: 'pathSelectionAccuracy',
        label: { ko: '이동 경로 선택 정확도', en: 'Path Selection Accuracy' },
        unit: { ko: '%', en: '%' },
        direction: 'higher',
        value: 74,
        mean: 79,
        diffPercent: -6.3,
        percentile: 42,
        sampleCount: 48,
      },
      {
        key: 'pillarReactionTime',
        label: { ko: '기둥 잡기 반응속도', en: 'Pillar Grip Reaction' },
        unit: { ko: '초', en: 's' },
        direction: 'lower',
        value: 2.2,
        mean: 2.4,
        diffPercent: -8.3,
        percentile: 65,
        sampleCount: 48,
      },
    ],
    phases: [
      {
        phaseId: 'ExitCheck',
        label: { ko: '비상구 및 안전 동선 확인', en: 'Exit & Safe Route Check' },
        durationSec: 34,
        attempts: 1,
        firstAttemptSuccess: true,
        skipped: false,
      },
      {
        phaseId: 'ABCPose',
        label: { ko: 'ABC 호흡 공간 확보 자세', en: 'ABC Breathing Space Posture' },
        durationSec: 44,
        attempts: 1,
        firstAttemptSuccess: true,
        skipped: false,
      },
      {
        phaseId: 'HoldPillar',
        label: { ko: '기둥 구조물 파지 및 지탱', en: 'Pillar Structure Grip & Hold' },
        durationSec: 48,
        attempts: 2,
        firstAttemptSuccess: false,
        skipped: false,
      },
      {
        phaseId: 'DiagonalMove',
        label: { ko: '인파 흐름 순응 대각선 이동', en: 'Diagonal Crowd-Flow Movement' },
        durationSec: 62,
        attempts: 2,
        firstAttemptSuccess: false,
        skipped: false,
      },
      {
        phaseId: 'ClimbEvac',
        label: { ko: '가장자리 벽면 파지 및 탈출', en: 'Edge Wall Grip & Evacuation' },
        durationSec: 40,
        attempts: 1,
        firstAttemptSuccess: true,
        skipped: false,
      },
    ],
    dangerEvents: [
      {
        phase: { ko: '기둥 구조물 파지 및 지탱', en: 'Pillar Structure Grip & Hold' },
        zoneLabel: { ko: '골목 중앙 압력 집중 구역 A', en: 'Central Alley Surge Zone A' },
        timestampSec: 92,
      },
      {
        phase: { ko: '인파 흐름 순응 대각선 이동', en: 'Diagonal Crowd-Flow Movement' },
        zoneLabel: { ko: '교차로 역류 충돌 구역 B', en: 'Crossroad Counter-Flow Zone B' },
        timestampSec: 158,
      },
    ],
  },
};

const DEMO_VARIANTS: Array<{
  code: string;
  sessionId: string;
  base: string;
  overallScore: number;
  topPercent: number;
  finishedAt: string;
}> = [
  {
    code: '2051',
    sessionId: 'NFCB2051',
    base: 'KWQP4829',
    overallScore: 68,
    topPercent: 58,
    finishedAt: '2026.09.30 11:20',
  },
  {
    code: '6480',
    sessionId: 'HRZU6480',
    base: 'KWQP4829',
    overallScore: 88,
    topPercent: 17,
    finishedAt: '2026.11.01 20:05',
  },
  {
    code: '1176',
    sessionId: 'VQGM1176',
    base: 'KWQP4829',
    overallScore: 79,
    topPercent: 34,
    finishedAt: '2026.10.20 16:40',
  },
  {
    code: '3305',
    sessionId: 'DSWA3305',
    base: 'KWQP4829',
    overallScore: 73,
    topPercent: 49,
    finishedAt: '2026.10.09 13:25',
  },
  {
    code: '9033',
    sessionId: 'JKTE9033',
    base: 'TMRA7392',
    overallScore: 72,
    topPercent: 52,
    finishedAt: '2026.10.05 09:30',
  },
  {
    code: '5612',
    sessionId: 'PBXO5612',
    base: 'TMRA7392',
    overallScore: 90,
    topPercent: 14,
    finishedAt: '2026.11.06 19:12',
  },
];

const seededRandom = (code: string) => {
  let seed = code.split('').reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) % 2147483647, 7) || 1;
  return () => {
    seed = (seed * 48271) % 2147483647;
    return seed / 2147483647;
  };
};

const varyDemo = (base: SessionResult, v: (typeof DEMO_VARIANTS)[number]): SessionResult => {
  const r = seededRandom(v.sessionId);

  const metricSkip = 1 + Math.floor(r() * (base.metrics.length - 1));
  const metrics = base.metrics.map((m, mi) => {
    if (m.skipped) return m;
    if (mi === metricSkip) return { ...m, skipped: true };
    const factor = 0.8 + r() * 0.4;
    const value = Math.round(m.value * factor * 10) / 10;
    const diffPercent = Math.round(((value - m.mean) / m.mean) * 1000) / 10;
    const percentile = Math.max(1, Math.min(99, Math.round(m.percentile + (1 - factor) * 200)));
    return { ...m, value, diffPercent, percentile };
  });

  const skipIndex = 1 + Math.floor(r() * (base.phases.length - 1));
  const phases = base.phases.map((p, i) => {
    if (i === skipIndex) {
      return {
        ...p,
        skipped: true,
        attempts: 0,
        firstAttemptSuccess: false,
        durationSec: Math.max(3, Math.round(p.durationSec * (0.3 + r() * 0.3))),
      };
    }
    const attempts = 1 + Math.floor(r() * 3);
    return {
      ...p,
      skipped: false,
      attempts,
      firstAttemptSuccess: attempts === 1,
      durationSec: Math.max(5, Math.round(p.durationSec * (0.8 + r() * 0.5))),
    };
  });

  const totalPlayTime = phases.reduce((sum, p) => sum + p.durationSec, 0);
  const dangerZoneEntries = Math.floor(r() * 4);

  return {
    ...base,
    code: v.code,
    sessionId: v.sessionId,
    overallScore: v.overallScore,
    topPercent: v.topPercent,
    finishedAt: v.finishedAt,
    starCount: v.overallScore >= 85 ? 3 : v.overallScore >= 70 ? 2 : 1,
    metrics,
    phases,
    successCount: phases.filter((p) => !p.skipped).length,
    isScoreReference: phases.some((p) => p.skipped),
    totalPlayTime,
    wallDurationSec: totalPlayTime + Math.round(10 + r() * 20),
    mistakeCount: Math.floor(r() * 6),
    quizWrongAttempts: Math.floor(r() * 3),
    dangerZoneEntries,
    dangerEvents: base.dangerEvents.slice(0, dangerZoneEntries),
  };
};

Object.assign(
  DEMO_SESSIONS,
  Object.fromEntries(DEMO_VARIANTS.map((v) => [v.sessionId, varyDemo(DEMO_SESSIONS[v.base]!, v)]))
);

for (const s of Object.values(DEMO_SESSIONS)) {
  s.codeExpiresAt = Math.floor(
    new Date(s.expiresAt.replace(/\./g, '-') + 'T23:59:59').getTime() / 1000
  );
}

export const AGGREGATE_STATS: AggregateStatItem[] = [
  {
    key: 'Street#totalPlayTime',
    label: { ko: '종합 압박 상황 대처 시간', en: 'Total Surge Response Time' },
    mapId: 'Street',
    unit: { ko: '초', en: 's' },
    direction: 'lower',
    mean: 224.0,
    stdDev: 28.4,
    count: 48,
  },
  {
    key: 'Street#abcReactionTime',
    label: { ko: 'ABC 자세 반응속도', en: 'ABC Posture Reaction' },
    mapId: 'Street',
    unit: { ko: '초', en: 's' },
    direction: 'lower',
    mean: 2.1,
    stdDev: 0.52,
    count: 48,
  },
  {
    key: 'Street#abcHoldStability',
    label: { ko: 'ABC 자세 안정성', en: 'ABC Posture Stability' },
    mapId: 'Street',
    unit: { ko: '%', en: '%' },
    direction: 'higher',
    mean: 82.0,
    stdDev: 9.1,
    count: 48,
  },
  {
    key: 'Street#structureUtilization',
    label: { ko: '구조물 활용 능력', en: 'Structure Utilization' },
    mapId: 'Street',
    unit: { ko: '%', en: '%' },
    direction: 'higher',
    mean: 76.0,
    stdDev: 11.4,
    count: 48,
  },
  {
    key: 'Street#pathSelectionAccuracy',
    label: { ko: '이동 경로 선택 정확도', en: 'Path Selection Accuracy' },
    mapId: 'Street',
    unit: { ko: '%', en: '%' },
    direction: 'higher',
    mean: 79.0,
    stdDev: 10.2,
    count: 48,
  },
  {
    key: 'Subway#totalPlayTime',
    label: { ko: '종합 압박 상황 대처 시간', en: 'Total Surge Response Time' },
    mapId: 'Subway',
    unit: { ko: '초', en: 's' },
    direction: 'lower',
    mean: 264.0,
    stdDev: 34.2,
    count: 36,
  },
  {
    key: 'Subway#briefcaseAbcStability',
    label: { ko: '소지품 활용 능력', en: 'Briefcase ABC Stability' },
    mapId: 'Subway',
    unit: { ko: '%', en: '%' },
    direction: 'higher',
    mean: 78.0,
    stdDev: 10.8,
    count: 36,
  },
  {
    key: 'Subway#specialSituationHandling',
    label: { ko: '특별 상황 대처 능력', en: 'Special Situation Handling' },
    mapId: 'Subway',
    unit: { ko: '%', en: '%' },
    direction: 'higher',
    mean: 74.0,
    stdDev: 12.5,
    count: 36,
  },
  {
    key: 'Subway#railingReactionTime',
    label: { ko: '난간 잡기 반응속도', en: 'Railing Grip Reaction' },
    mapId: 'Subway',
    unit: { ko: '초', en: 's' },
    direction: 'lower',
    mean: 2.3,
    stdDev: 0.61,
    count: 36,
  },
  {
    key: 'Subway#fallAbcStability',
    label: { ko: '낙상사고 대처 능력', en: 'Fall Recovery Stability' },
    mapId: 'Subway',
    unit: { ko: '%', en: '%' },
    direction: 'higher',
    mean: 71.0,
    stdDev: 13.0,
    count: 36,
  },
];

export const findSessionByCode = (code: string): SessionResult | undefined =>
  Object.values(DEMO_SESSIONS).find((s) => s.code === code);

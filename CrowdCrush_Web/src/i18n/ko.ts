import type { UiDict } from './types';

export const ko: UiDict = {
  skip: '본문으로 건너뛰기',
  nav: {
    label: '주요 메뉴',
    pager: '페이지 이동',
    home: '홈',
    menu: '메뉴',
    close: '닫기',
    loggedInAs: '계정',
    logout: '로그아웃',
  },
  lang: { label: '언어 선택' },
  hero: {
    ctaResult: '로그인',
    ctaDashboard: '대시보드',
    scroll: '스크롤',
    field:
      '사람들이 빽빽하게 밀집한 군중 파동 장면과 VR 헤드셋·햅틱슈트 체화형 교육 장비가 교차하며 포인터에 반응하는 3D 입자 장면',
  },
  pages: {
    overview: {
      label: '소개',
      kicker: '다중밀집인파사고 대처VR',
      light: 'CROWD',
      strong: 'CRUSH',
      intro:
        '다중운집인파 상황을 VR과 다중감각 피드백으로 재현해,\n압박감을 경험하고 위기 대처법을 몸으로 체화시키는\n체감형 안전교육 콘텐츠입니다.',
    },
    dashboard: {
      label: ' 대시보드',
      light: '교육 분석',
      strong: '대시보드',
      intro: '교육 이후 발급된 4자리 코드를 통해 분석 리포트를 확인할 수 있습니다.',
    },
    login: {
      label: '로그인',
      kicker: '로그인',
      light: '계정',
      strong: '로그인',
      intro:
        '계정에 로그인하면 모든 훈련 기록을 영구 보관하고 관리할 수 있습니다. 계정이 없어도 교육 후 발급된 4자리 코드로 결과를 바로 확인할 수 있습니다.',
    },
  },
  common: {
    prev: '이전',
    next: '다음',
    team: '팀',
    award: '수상',
    period: '기간',
  },
  notFound: {
    kicker: '경로 탐색 실패',
    code: '404',
    title: '페이지를 찾을 수 없습니다',
    desc: '요청하신 페이지가 존재하지 않거나, 잘못된 경로로 접근하셨습니다.',
    back: '소개 페이지로 돌아가기',
    dashboard: '대시보드로 이동',
  },
  footer: {
    project: '깃허브',
    team: '개발',
    award: '성과',
    email: '이메일',
    top: '맨 위로',
  },
  home: {
    statement:
      '위기 상황에서 안전수칙을 머리로 떠올리는 것과 몸이 먼저 움직이는 것은 다릅니다. 다중운집인파의 압박감을 시각·청각·촉각의 다중감각으로 체감하고, 핵심 대처 행동을 직접 수행하는 교육을 통해 몸이 기억하는 "체화"로 이어집니다. 이후 교육 중 수집한 행동 메트릭을 기반으로 AI가 데이터를 정밀 분석하여 사용자 맞춤형 피드백을 제공합니다.',
    statementLabel: '핵심 가치 선언',
    sections: {
      coreValues: '핵심 가치 & 목표',
      coreValuesSub: '핵심 가치',
      coreGoals: '핵심 목표',
      background: '배경',
      problem: '문제 정의',
      positioning: '서비스 포지셔닝',
      levelDesign: '레벨 × 인파 재현',
      flow: '체험 플로우',
      levelFlow: '레벨별 학습 흐름',
      immersive: '몰입형 설계',
      multisensory: '다중감각 피드백',
      actionTraining: '동작 수행형 훈련',
      personalized: '사용자 맞춤형 설계',
      personalizedFeedback: '사용자 맞춤형 피드백',
      voiceQa: 'AI 어시스턴트',
      tech: '기술 구성',
    },
    backgroundLead: {
      first: '전세계적으로 군중 밀집 사고는',
      before: '',
      highlight: '꾸준히 증가하는 추세',
      after: '입니다.',
    },
    values: [
      {
        title: '체화',
        msg: '아는 것에서 하는 것으로',
        desc: '수칙을 읽는 데서 끝나지 않고, 몸이 기억하는 행동으로 바꿉니다.',
      },
      {
        title: '접근성',
        msg: '언제나, 어디서나, 누구나 할 수 있도록',
        desc: '대형 장비나 행사 없이도 반복 운영할 수 있는 경량 플랫폼을 지향합니다.',
      },
      {
        title: '다중감각 몰입',
        msg: '단순히 보는 게 아니라, 느끼는 것',
        desc: '시각·청각·촉각을 함께 자극해 위험을 체감하게 합니다.',
      },
    ],
    goals: [
      {
        title: '체감형 교육',
        desc: '밀집 상황의 위험성을 몰입 체험으로 전달해, 막연한 불안을 구체적 대처 행동으로 전환합니다.',
      },
      {
        title: '생존 능력 배양',
        desc: '압박 환경에서 반복 훈련해 올바른 행동을 생존 본능으로 체화합니다.',
      },
      {
        title: '위험 인지 훈련',
        desc: '사고 전조증상을 식별하고, 비상구를 미리 파악하는 예방 습관을 기릅니다.',
      },
    ],
    limits: [
      {
        title: '체화형 교육콘텐츠의 부족',
        lead: '정보는 넘치지만, 몸으로 익히는 교육 콘텐츠는',
        leadPredicate: '찾기 어려웠습니다.',
        points: [
          {
            head: '정보 전달형 콘텐츠는 이미 많이 존재',
            desc: '포스터, 카드뉴스, 리플렛, 유튜브 영상 등 2D 콘텐츠는 다수 존재하지만, 읽고 보는 데서 끝나 실제 행동으로 이어지기 어렵습니다.',
          },
          {
            head: '체감형 · 체화형 콘텐츠의 부재',
            desc: 'VR 기반으로 실제 위기 상황을 체험하고 몸으로 익히게 하는 콘텐츠는 찾기 어려웠습니다.',
          },
          {
            head: '"안다"와 "행동한다" 사이의 간극',
            desc: '안전수칙을 아는 것과 실제 위기 상황에서 몸이 반응하는 것 사이에는 격차가 있으며, 이 격차를 메울 콘텐츠가 시장에 없었습니다.',
          },
        ],
        answer:
          'CrowdCrush 대응: 위기 상황을 VR로 재현하고, 대처 행동을 몸으로 수행해 간극을 메웁니다.',
      },
      {
        title: '기존 체험콘텐츠의 한계',
        lead: '체험은 있었지만, 상시로 반복 훈련하기',
        leadPredicate: '어려운 구조였습니다.',
        points: [
          {
            head: '대형 구조물 형태의 체험 부스',
            desc: '2025 용산 안전체험박람회의 「다중 운집 인파 체험」 부스처럼 대형 통로형·박스형 구조물로 제작되어 설치 공간과 비용 부담이 큽니다.',
          },
          {
            head: '특정 행사·장소에 한정된 운영',
            desc: '행사 기간에만 한시적으로 운영되어, 학교나 공공기관의 상시 교육 인프라로 확산하기 어렵습니다.',
          },
          {
            head: '압박감 체험에 그치는 수동적 구조',
            desc: '좁은 통로를 통과하며 압박감을 느끼는 것까지는 가능하지만, 실제 대처 행동을 반복 연습하는 능동적 훈련은 불가능합니다.',
          },
        ],
        answer: 'CrowdCrush 대응: 경량 단독형 VR로 설치 공간 없이 어디서나 상시 반복 훈련합니다.',
      },
    ],
    positioning: {
      maps: [
        {
          title: '학습 방식 × 감각',
          x: { name: '학습 방식', low: '수동적', high: '능동적' },
          y: { name: '감각', low: '단일', high: '다중' },
        },
        {
          title: '사용자 접근성 × 이동성',
          x: { name: '사용자 접근성', low: '낮음', high: '높음' },
          y: { name: '이동성', low: '낮음', high: '높음' },
        },
      ],
      legacyPoint: '기존 방식',
      headers: { axis: '구분', legacy: '기존 방식', ours: 'CrowdCrush' },
      rows: [
        {
          axis: '학습 방식',
          legacy: '수동적',
          ours: '능동적',
        },
        {
          axis: '감각',
          legacy: '단일 감각',
          ours: '다중 감각',
        },
        {
          axis: '사용자 접근성',
          legacy: '낮음',
          ours: '높음',
        },
        {
          axis: '이동성',
          legacy: '낮음',
          ours: '높음',
        },
      ],
      note: '',
    },
    levelDesign: {
      intro:
        '[[축제 직후 골목거리]]와 [[출퇴근 시간 때의 지하철 역사]]의 혼잡함과 압박감을 현실적으로 체감할 수 있는 분위기 및 인파를 구현',
      realTime: '실시간 압박 게이지 · 다중감각 연동',
      stages: [
        {
          eyebrow: 'STAGE 01',
          title: '거리 인파사고 상황',
          desc: '축제 직후 좁은 도심 골목길에 인파가 급격히 밀집되는 상황을 재현합니다. 위험 전조증상을 인지하고 기본 생존 자세(ABC)와 구조물 파지, 대각선 이동 탈출의 핵심 기초를 체화합니다.',
          actions: [
            '비상구·안전 동선 확인',
            'ABC 호흡 공간 확보',
            '기둥·벽면 구조물 파지',
            '흐름 순응 대각선 탈출',
          ],
        },
        {
          eyebrow: 'STAGE 02',
          title: '지하철 인파사고 상황',
          desc: '출퇴근 시간대 지하철 승강장과 환승 계단 병목 구간의 고밀도 압박을 재현합니다. 소지품(가방)을 활용한 방어 자세, 돌발 상황 판단 퀴즈, 넘어짐 보호(태아) 자세, 119 응급 신고까지 복합 대응을 수행합니다.',
          actions: [
            '가방 활용 ABC 자세',
            '특별상황 판단 퀴즈',
            '난간·구조물 활용 이동',
            '넘어짐 보호 자세 · 119 신고',
          ],
        },
      ],
    },
    flow: [
      {
        end: '사전 인지 단계',
        duration: '',
        title: '상황 인지',
        subtitle: '군중 밀집 전조증상 식별',
        bullets: ['수백 명의 군중이 점점 밀집되는 장소에서 체험 시작'],
      },
      {
        end: '다중감각 자극',
        duration: '',
        title: '압박 체감',
        subtitle: '시각 · 청각 · 촉각 동시 피드백',
        bullets: ['압박이 심해질수록 시야·소리·햅틱으로 위험 상황을 체감'],
      },
      {
        end: '신체 동작 훈련',
        duration: '',
        title: '위기 대응 행동 수행',
        subtitle: '행정안전부 가이드라인 기반 체화 훈련',
        bullets: ['직접 대처 행동을 취하여 위기 상황을 헤쳐 나아감'],
      },
      {
        end: 'AI 분석 및 피드백',
        duration: '',
        title: '사용자 맞춤형 피드백',
        subtitle: 'AI 기반 데이터 분석 및 피드백 제공',
        bullets: ['훈련 종료 후 개인 맞춤형 피드백 제공'],
      },
    ],
    levels: [
      {
        eyebrow: 'LEVEL 01',
        meta: 'Street Scene',
        title: '기본 대처 행동 익히기',
        desc: '축제 직후 골목길 밀집 상황에서 탈출로 확인부터 탈출까지 기본 대처 행동을 순서대로 익힙니다.',
        tags: ['탈출로 확인', '대각선 이동', 'ABC 자세', '구조물 활용', '탈출'],
      },
      {
        eyebrow: 'LEVEL 02',
        meta: 'Subway Scene',
        title: '긴급상황 판단까지 포함한 복합 대응',
        desc: '출퇴근 시간대 역사에서 상황을 판단하고 여러 대처 행동을 연결해 수행하는 고난도 훈련입니다.',
        tags: [
          '가방 활용 ABC 자세',
          '특별상황 퀴즈',
          '같은 흐름 이동',
          '구조물 활용',
          '넘어짐 보호 자세',
          '응급상황 신고',
        ],
      },
    ],
    senses: [
      {
        channel: 'VISUAL · 시각',
        title: '비네팅',
        tags: ['비네팅'],
        desc: '압박 단계가 높아질수록 시야 가장자리가 붉게 물들며 물리적으로 시야각이 좁아져 위기 상황을 시각적으로 전달합니다.',
      },
      {
        channel: 'AUDITORY · 청각',
        title: '엠비언스 및 생체음',
        tags: ['호흡', '심박동', '이명', '군중 소음'],
        desc: '압박 단계가 높아질수록 거친 호흡, 빨라지는 심박동, 먹먹한 이명 효과를 레이어링해 긴박감을 극대화합니다.',
      },
      {
        channel: 'TACTILE · 촉각',
        title: '햅틱 진동',
        tags: ['컨트롤러 햅틱', '햅틱장비 햅틱'],
        desc: '주변 인파와 부딪히는 충격과 흉부 압박을 햅틱 슈트와 컨트롤러 진동으로 전달해 몸으로 위기를 체감하게 합니다.',
      },
    ],
    actions: {
      intro: '행정안전부 가이드라인의 핵심 대처 행동을 직접 몸동작으로 수행하는 훈련입니다.',
      rows: [
        {
          head: '대처 행동 수행',
          tags: ['ABC 자세', '구조물 활용'],
          desc: '행정안전부 가이드라인의 핵심 대처 행동을 직접 몸동작으로 수행합니다.',
        },
        {
          head: '즉각 피드백',
          tags: ['진행바', '햅틱 피드백'],
          desc: '동작이 성공하면 진행 바와 진동 변화로 즉시 알려 줍니다.',
        },
        {
          head: '반복 학습',
          tags: [''],
          desc: '같은 대처 행동을 여러 번 반복해, 몸이 먼저 기억하도록 연습합니다.',
        },
      ],
    },
    feedback: {
      intro: '체험 중 수집한 행동 데이터를 AI가 분석해 사용자별 피드백을 제공합니다.',
      rows: [
        {
          head: '종합 점수 · 백분위',
          desc: '전체 사용자 누적 데이터와 비교해 100점 만점 점수와 상위 백분위를 산출합니다.',
        },
        {
          head: '맞춤형 피드백',
          desc: 'LLM AI가 한 줄 총평과 강점·보완점 키워드를 각각 2가지씩 제공합니다.',
        },
        {
          head: '핵심 행동 지표',
          desc: '거리 씬 5가지, 지하철 씬 6가지 대처 지표를 기록하고 개인 기록과 전체 평균을 비교합니다.',
        },
      ],
    },
    voice: {
      intro: '음성인식과 LLM AI를 기반으로 AI 챗봇과 FAQ를 지원합니다.',
      rows: [
        {
          head: 'FAQ 모드',
          desc: '현재 단계의 자주 묻는 질문에 대한 답변을 제공해 스스로 확인합니다.',
        },
        {
          head: 'AI 챗봇',
          desc: '음성 질의를 진행하고 Wit.ai STT로 변환한 뒤 LLM AI가 답변합니다.',
        },
      ],
    },
    techRows: [
      { head: '개발 환경', value: 'Unity 6' },
      { head: '핵심 SDK', value: 'OpenXR' },
      { head: '개발 플랫폼', value: 'Meta Quest 2 / 3' },
      { head: '햅틱 장비', value: 'bHaptics TactSuit x40' },
      { head: '음성 인식', value: 'Wit.ai STT' },
      { head: 'AI', value: '범용 LLM' },
    ],
    chart: {
      aria: '1950년부터 2022년까지 전세계 군중사고 발생 건수 막대 그래프',
      source: '출처: SBS 뉴스 「전세계 군중사고 발생 증가 추이」',
    },
  },
  dash: {
    sceneFilter: '장면 필터',
    savedSessions: '저장된 세션',
    codeInputPlaceholder: '코드 4자리',
    codeInputError: '코드를 확인해 주세요',
    codeAdded: '추가되었습니다',
    codeAriaLabel: '4자리 코드',
    addButton: '추가',
    sceneStreet: '거리',
    sceneSubway: '지하철',
    reportLabel: '세션 종합 평가',
    finishedAtLabel: '훈련 완료 시각',
    expiresLabel: '코드 만료일',
    starsLabel: '달성 별점',
    topPercentText: '전체 상위 {n}%',
    strengthsTitle: '강점 요인',
    improvementsTitle: '개선 권장 요인',
    linkedAlready: '내 계정에 영구 연결된 훈련 기록입니다.',
    linkPrompt: '이 기록을 내 계정에 연결해 14일 만료 후에도 영구 보관하세요.',
    linkedBadge: '계정 귀속 완료',
    linkButton: '내 계정에 코드 연결',
    linkNeedLogin: '코드를 계정에 연결하려면 먼저 접근 · 로그인 페이지에서 로그인해 주세요.',
    linkDone: '세션 {session}이 내 계정에 영구 귀속되었습니다.',
    durationLabel: '총 소요 시간',
    activeLabel: '미션 수행 시간',
    passedLabel: '성공 미션',
    dangerEntriesLabel: '위험 구역 진입',
    quizLabel: '퀴즈 오답',
    unitSec: '초',
    unitCount: '회',
    unitItem: '개',
    metricsLabel: '행동 지표 비교',
    metricsTitle: '지표별 내 기록 vs 전체 평균',
    sampleN: '표본 N = {n}',
    lowerBetter: '낮을수록 우수 (반응·소요 시간)',
    higherBetter: '높을수록 우수 (안정성·정확도)',
    meanLabel: '평균',
    timelineLabel: '단계별 타임라인',
    attemptsText: '{n}회 시도',
    skipped: '건너뜀',
    firstTry: '첫 시도 성공',
    completed: '재시도 후 완료',
    dangerLog: '위험 구역 진입 이벤트 로그',
    noDanger: '✓ 위험 구역 진입이 없었습니다. 안전한 가장자리 동선을 정확하게 유지했습니다.',
    trendLabel: '누적 기록',
    chartAria: '세션별 종합 점수 추이 그래프',
    mistakesText: '실수 {n}회',
    linkNewLabel: '새 4자리 접근 코드를 내 계정에 추가 연결 (S-08)',
    linkNewButton: '코드 연결 및 조회',
    linkNewInvalid: '유효한 4자리 코드를 입력해 주세요.',
    linkNewDone: '세션 {session}이 내 대시보드에 추가되었습니다.',
    cohortLabel: '전체 참가자 통계',
    cohortDesc:
      '실시간 집계된 맵별 평균(Mean) 및 표준편차(SD)입니다. 건너뛴(skipped) 세션은 집계에서 자동 제외됩니다.',
  },
};

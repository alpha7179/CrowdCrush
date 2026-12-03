export const LANGS = ['ko', 'en'] as const;
export type Lang = (typeof LANGS)[number];

export type L = {
  ko: string;
  en: string;
};

export type PageKey = 'overview' | 'dashboard' | 'login';

export interface PageTitle {
  label: string;
  kicker?: string;
  light: string;
  strong: string;
  intro: string;
}

export interface UiDict {
  skip: string;
  nav: {
    label: string;
    pager: string;
    home: string;
    menu: string;
    close: string;
    loggedInAs: string;
    logout: string;
  };
  lang: {
    label: string;
  };
  hero: {
    ctaResult: string;
    ctaDashboard: string;
    scroll: string;
    field: string;
  };
  pages: Record<PageKey, PageTitle>;
  common: {
    prev: string;
    next: string;
    team: string;
    award: string;
    period: string;
  };
  notFound: {
    kicker: string;
    code: string;
    title: string;
    desc: string;
    back: string;
    dashboard: string;
  };
  footer: {
    project: string;
    team: string;
    award: string;
    email: string;
    top: string;
  };
  home: HomeDict;
  dash: DashDict;
}

export interface HomeTitled {
  title: string;
  desc: string;
}

export interface HomeValue extends HomeTitled {
  msg: string;
}

export interface HomeLimit {
  title: string;
  lead: string;
  leadPredicate: string;
  points: { head: string; desc: string }[];
  answer: string;
}

export interface HomeAxis {
  name: string;
  low: string;
  high: string;
}

export interface HomeMap {
  title: string;
  x: HomeAxis;
  y: HomeAxis;
}

export interface HomeStage {
  eyebrow: string;
  title: string;
  desc: string;
  actions: string[];
}

export interface HomeFlowStep {
  end: string;
  duration: string;
  title: string;
  subtitle: string;
  bullets: string[];
}

export interface HomeLevel {
  eyebrow: string;
  meta: string;
  title: string;
  desc: string;
  tags: string[];
}

export interface HomeSense {
  channel: string;
  title: string;
  tags: string[];
  desc: string;
}

export interface HomeRow {
  head: string;
  sub?: string;
  tags?: string[];
  desc: string;
}

export interface HomeDict {
  statement: string;
  statementLabel: string;
  sections: {
    coreValues: string;
    coreValuesSub: string;
    coreGoals: string;
    background: string;
    problem: string;
    positioning: string;
    levelDesign: string;
    flow: string;
    levelFlow: string;
    immersive: string;
    multisensory: string;
    actionTraining: string;
    personalized: string;
    personalizedFeedback: string;
    voiceQa: string;
    tech: string;
  };
  backgroundLead: { first: string; before: string; highlight: string; after: string };
  values: HomeValue[];
  goals: HomeTitled[];
  limits: HomeLimit[];
  positioning: {
    maps: HomeMap[];
    legacyPoint: string;
    headers: { axis: string; legacy: string; ours: string };
    rows: { axis: string; legacy: string; ours: string }[];
    note: string;
  };
  levelDesign: {
    intro: string;
    realTime: string;
    stages: HomeStage[];
  };
  flow: HomeFlowStep[];
  levels: HomeLevel[];
  senses: HomeSense[];
  actions: { intro: string; rows: HomeRow[] };
  feedback: { intro: string; rows: HomeRow[] };
  voice: { intro: string; rows: HomeRow[] };
  techRows: { head: string; value: string }[];
  chart: { aria: string; source: string };
}

export interface DashDict {
  sceneFilter: string;
  savedSessions: string;
  codeInputPlaceholder: string;
  codeInputError: string;
  codeAdded: string;
  codeAriaLabel: string;
  addButton: string;
  sceneStreet: string;
  sceneSubway: string;
  reportLabel: string;
  finishedAtLabel: string;
  expiresLabel: string;
  starsLabel: string;
  topPercentText: string;
  strengthsTitle: string;
  improvementsTitle: string;
  linkedAlready: string;
  linkPrompt: string;
  linkedBadge: string;
  linkButton: string;
  linkNeedLogin: string;
  linkDone: string;
  durationLabel: string;
  activeLabel: string;
  passedLabel: string;
  dangerEntriesLabel: string;
  quizLabel: string;
  unitSec: string;
  unitCount: string;
  unitItem: string;
  metricsLabel: string;
  metricsTitle: string;
  sampleN: string;
  lowerBetter: string;
  higherBetter: string;
  meanLabel: string;
  timelineLabel: string;
  attemptsText: string;
  skipped: string;
  firstTry: string;
  completed: string;
  dangerLog: string;
  noDanger: string;
  trendLabel: string;
  chartAria: string;
  mistakesText: string;
  linkNewLabel: string;
  linkNewButton: string;
  linkNewInvalid: string;
  linkNewDone: string;
  cohortLabel: string;
  cohortDesc: string;
}

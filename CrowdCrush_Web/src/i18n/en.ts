import type { UiDict } from './types';

export const en: UiDict = {
  skip: 'Skip to content',
  nav: {
    label: 'Main menu',
    pager: 'Page navigation',
    home: 'Home',
    menu: 'Menu',
    close: 'Close',
    loggedInAs: 'Account',
    logout: 'Sign out',
  },
  lang: { label: 'Select language' },
  hero: {
    ctaResult: 'Sign In',
    ctaDashboard: 'Dashboard',
    scroll: 'Scroll',
    field:
      '3D particle scene in which a densely packed crowd wave and a VR headset and haptic suit for embodied training intersect and respond to the pointer',
  },
  pages: {
    overview: {
      label: 'Overview',
      kicker: 'Crowd Crush Response VR',
      light: 'CROWD',
      strong: 'CRUSH',
      intro:
        'An experiential safety training content that recreates dense crowd situations in VR with multisensory feedback,\nso you can feel the pressure and build crisis response skills into your body.',
    },
    dashboard: {
      label: 'Dashboard',
      light: 'Training Analysis',
      strong: 'Dashboard',
      intro: 'Check the analysis report issued after training with a 4-digit code.',
    },
    login: {
      label: 'Sign In',
      kicker: 'Sign in',
      light: 'Account',
      strong: 'Sign in',
      intro:
        'Sign in to keep and manage all your training records permanently. Even without an account, you can view results right away with the 4-digit code issued after training.',
    },
  },
  common: {
    prev: 'Previous',
    next: 'Next',
    team: 'Team',
    award: 'Awards',
    period: 'Period',
  },
  notFound: {
    kicker: 'Route Navigation Failed',
    code: '404',
    title: 'Page Not Found',
    desc: 'The page you requested does not exist or has been moved.',
    back: 'Back to Overview',
    dashboard: 'Go to Dashboard',
  },
  footer: {
    project: 'GitHub',
    team: 'Development',
    award: 'Achievements',
    email: 'Email',
    top: 'Back to top',
  },
  home: {
    statement:
      'Remembering safety rules in your head during a crisis is different from your body moving first. Through training that feels the pressure of a dense crowd through visual, auditory and tactile senses, and has you perform the core response actions yourself, the knowledge becomes "embodiment", which the body remembers. Afterward, AI analyzes precise data based on behavioral metrics collected during training and provides personalized feedback.',
    statementLabel: 'Core Value Statement',
    sections: {
      coreValues: 'Core Values & Goals',
      coreValuesSub: 'Core Values',
      coreGoals: 'Core Goals',
      background: 'Background',
      problem: 'Problem Definition',
      positioning: 'Service Positioning',
      levelDesign: 'Level × Crowd Recreation',
      flow: 'Training Flow',
      levelFlow: 'Learning Flow by Level',
      immersive: 'Immersive Design',
      multisensory: 'Multisensory Feedback',
      actionTraining: 'Action-Based Training',
      personalized: 'Personalized Design',
      personalizedFeedback: 'Personalized Feedback',
      voiceQa: 'AI Assistant',
      tech: 'Technical Stack',
    },
    backgroundLead: {
      first: 'Crowd crush incidents worldwide are',
      before: '',
      highlight: 'steadily increasing',
      after: '.',
    },
    values: [
      {
        title: 'Embodiment',
        msg: 'From knowing to doing',
        desc: 'Goes beyond reading the rules and turns them into actions the body remembers.',
      },
      {
        title: 'Accessibility',
        msg: 'Anytime, anywhere, by anyone',
        desc: 'Aims for a lightweight platform that can be run repeatedly without large equipment or events.',
      },
      {
        title: 'Multisensory Immersion',
        msg: 'Not just seeing, but feeling',
        desc: 'Stimulates sight, hearing and touch together so that the danger is felt.',
      },
    ],
    goals: [
      {
        title: 'Immersive Training',
        desc: 'Conveys the risk of dense crowds through an immersive experience, turning vague anxiety into concrete response actions.',
      },
      {
        title: 'Building Survival Skills',
        desc: 'Repeated training under pressure embeds correct actions as survival instinct.',
      },
      {
        title: 'Hazard Recognition Training',
        desc: 'Builds preventive habits of identifying early warning signs and locating exits in advance.',
      },
    ],
    limits: [
      {
        title: 'Lack of Embodied Training Content',
        lead: 'Information is abundant, but training content that builds physical skills',
        leadPredicate: 'has been hard to find.',
        points: [
          {
            head: 'Information-delivery content already exists in abundance',
            desc: 'Plenty of 2D content such as posters, card news, leaflets and YouTube videos exists, but it ends at reading and watching and rarely leads to real action.',
          },
          {
            head: 'Lack of immersive, embodied content',
            desc: 'Few VR-based contents let users experience a real crisis and learn it through their bodies.',
          },
          {
            head: 'The gap between "knowing" and "doing"',
            desc: 'There is a gap between knowing the safety rules and the body reacting in a real crisis, and no content on the market has filled that gap.',
          },
        ],
        answer:
          'CrowdCrush response: recreate crisis situations in VR and close the gap by performing response actions with the body.',
      },
      {
        title: 'Limits of Existing Experience Content',
        lead: 'Experience content existed, but its structure made',
        leadPredicate: 'repeated, ongoing training difficult.',
        points: [
          {
            head: 'Large physical experience booths',
            desc: 'Built as large corridor-type or box-type structures, like the "Dense Crowd Experience" booth at the 2025 Yongsan Safety Expo, they carry a heavy burden of installation space and cost.',
          },
          {
            head: 'Operations limited to specific events and venues',
            desc: 'Operated temporarily only during events, they are hard to spread as permanent training infrastructure in schools and public institutions.',
          },
          {
            head: 'Passive structure that stops at feeling pressure',
            desc: 'Passing through a narrow corridor can create a sense of pressure, but active training that repeatedly practices real response actions was not possible.',
          },
        ],
        answer:
          'CrowdCrush response: a standalone, lightweight VR system enables ongoing repeated training anywhere, without installation space.',
      },
    ],
    positioning: {
      maps: [
        {
          title: 'Learning Method × Senses',
          x: { name: 'Learning Method', low: 'Passive', high: 'Active' },
          y: { name: 'Senses', low: 'Single', high: 'Multiple' },
        },
        {
          title: 'User Accessibility × Mobility',
          x: { name: 'User Accessibility', low: 'Low', high: 'High' },
          y: { name: 'Mobility', low: 'Low', high: 'High' },
        },
      ],
      legacyPoint: 'Existing Method',
      headers: { axis: 'Category', legacy: 'Existing Method', ours: 'CrowdCrush' },
      rows: [
        {
          axis: 'Learning Method',
          legacy: 'Passive',
          ours: 'Active',
        },
        {
          axis: 'Senses',
          legacy: 'Single sense',
          ours: 'Multiple senses',
        },
        {
          axis: 'User Accessibility',
          legacy: 'Low',
          ours: 'High',
        },
        {
          axis: 'Mobility',
          legacy: 'Low',
          ours: 'High',
        },
      ],
      note: '',
    },
    levelDesign: {
      intro:
        'Recreates the atmosphere and crowds of [[a narrow city alley right after a festival]] and [[a subway station during rush hour]], so that the congestion and pressure feel realistic.',
      realTime: 'Real-time pressure gauge · linked multisensory feedback',
      stages: [
        {
          eyebrow: 'STAGE 01',
          title: 'Street Crowd Incident',
          desc: 'Recreates a situation where crowds rapidly gather in a narrow city alley right after a festival. Trainees recognize early warning signs and build the core fundamentals: basic survival posture (ABC), gripping structures, and diagonal escape.',
          actions: [
            'Check exits and safe routes',
            'Secure breathing space (ABC)',
            'Grip pillars and wall structures',
            'Diagonal escape with the flow',
          ],
        },
        {
          eyebrow: 'STAGE 02',
          title: 'Subway Crowd Incident',
          desc: 'Recreates high-density pressure at platform and transfer-stair bottlenecks during rush hour. Trainees perform a combined response: a defensive posture using a bag, quick judgment quizzes, fall-protection (fetal) posture, and a 119 emergency call.',
          actions: [
            'ABC posture using a bag',
            'Situational judgment quiz',
            'Move using railings and structures',
            'Fall protection posture · 119 call',
          ],
        },
      ],
    },
    flow: [
      {
        end: 'Pre-awareness Stage',
        duration: '',
        title: 'Situation Awareness',
        subtitle: 'Identify early signs of crowd build-up',
        bullets: ['Start the experience in a place where hundreds of people gradually gather'],
      },
      {
        end: 'Multisensory Stimulation',
        duration: '',
        title: 'Feeling the Pressure',
        subtitle: 'Simultaneous visual, auditory and tactile feedback',
        bullets: ['As pressure increases, vision, sound and haptics convey the danger'],
      },
      {
        end: 'Physical Action Training',
        duration: '',
        title: 'Performing Crisis Response Actions',
        subtitle: 'Embodied training based on government safety guidelines',
        bullets: ['Take direct response actions to get through the crisis'],
      },
      {
        end: 'AI Analysis & Feedback',
        duration: '',
        title: 'Personalized Feedback',
        subtitle: 'AI-based data analysis and feedback provision',
        bullets: ['Personalized feedback is provided after training ends'],
      },
    ],
    levels: [
      {
        eyebrow: 'LEVEL 01',
        meta: 'Street Scene',
        title: 'Learning Basic Response Actions',
        desc: 'In a crowded festival alley, learn the basic response actions in order, from checking the escape route to escaping.',
        tags: [
          'Check escape route',
          'Diagonal movement',
          'ABC posture',
          'Use structures',
          'Escape',
        ],
      },
      {
        eyebrow: 'LEVEL 02',
        meta: 'Subway Scene',
        title: 'Complex Response Including Emergency Judgment',
        desc: 'A high-difficulty training in which trainees judge the situation at a rush-hour station and perform a chain of response actions.',
        tags: [
          'ABC posture using a bag',
          'Situational quiz',
          'Movement along the same flow',
          'Use structures',
          'Fall protection posture',
          'Emergency call',
        ],
      },
    ],
    senses: [
      {
        channel: 'VISUAL',
        title: 'Vignetting',
        tags: ['Vignetting'],
        desc: 'As the pressure level rises, the edges of the field of view turn red and the visual angle physically narrows, conveying the crisis visually.',
      },
      {
        channel: 'AUDITORY',
        title: 'Ambience & Bio-Sounds',
        tags: ['Breathing', 'Heartbeat', 'Tinnitus', 'Crowd noise'],
        desc: 'As the pressure level rises, layering rough breathing, a faster heartbeat and a muffled tinnitus effect maximizes the sense of urgency.',
      },
      {
        channel: 'TACTILE',
        title: 'Haptic Vibration',
        tags: ['Controller haptics', 'Haptic device haptics'],
        desc: 'Conveys the impact of colliding with the surrounding crowd and chest pressure through haptic suit and controller vibration, so the crisis is felt in the body.',
      },
    ],
    actions: {
      intro:
        'Training in which trainees physically perform the core response actions from the government safety guidelines.',
      rows: [
        {
          head: 'Performing Response Actions',
          tags: ['ABC posture', 'Use structures'],
          desc: 'Physically perform the core response actions from the government safety guidelines.',
        },
        {
          head: 'Immediate Feedback',
          tags: ['Progress bar', 'Haptic feedback'],
          desc: 'When an action succeeds, the progress bar and a change in vibration notify you immediately.',
        },
        {
          head: 'Repeated Learning',
          tags: [''],
          desc: 'Repeat the same response action many times so the body learns to remember it first.',
        },
      ],
    },
    feedback: {
      intro:
        'AI analyzes behavioral data collected during training and provides feedback for each user.',
      rows: [
        {
          head: 'Overall Score & Percentile',
          desc: 'Compares against cumulative data from all users to calculate a score out of 100 and the top percentile.',
        },
        {
          head: 'Personalized Feedback',
          desc: 'LLM AI provides a one-line overall summary and two keywords each for strengths and areas to improve.',
        },
        {
          head: 'Core Behavior Metrics',
          desc: 'Records 5 response metrics for the street scene and 6 for the subway scene, and compares your records with the overall average.',
        },
      ],
    },
    voice: {
      intro: 'Supports an AI chatbot and FAQ based on speech recognition and LLM AI.',
      rows: [
        {
          head: 'FAQ Mode',
          desc: 'Provides answers to frequently asked questions for the current stage so you can check on your own.',
        },
        {
          head: 'AI Chatbot',
          desc: 'Runs a voice query, converts it to text with Wit.ai STT, and then LLM AI responds.',
        },
      ],
    },
    techRows: [
      { head: 'Development Environment', value: 'Unity 6' },
      { head: 'Core SDK', value: 'OpenXR' },
      { head: 'Development Platform', value: 'Meta Quest 2 / 3' },
      { head: 'Haptic Device', value: 'bHaptics TactSuit x40' },
      { head: 'Speech Recognition', value: 'Wit.ai STT' },
      { head: 'AI', value: 'General-purpose LLM' },
    ],
    chart: {
      aria: 'Bar chart of the number of worldwide crowd incidents from 1950 to 2022',
      source: 'Source: SBS News, "Trend of Increasing Global Crowd Incidents"',
    },
  },
  dash: {
    sceneFilter: 'Scene Filter',
    savedSessions: 'Saved Sessions',
    codeInputPlaceholder: 'Code (4 digits)',
    codeInputError: 'Please check the code',
    codeAdded: 'Added',
    codeAriaLabel: '4-digit code',
    addButton: 'Add',
    sceneStreet: 'Street',
    sceneSubway: 'Subway',
    reportLabel: 'Session Overall Evaluation',
    finishedAtLabel: 'Training Completed At',
    expiresLabel: 'Code Expiry Date',
    starsLabel: 'Stars Earned',
    topPercentText: 'Top {n}% overall',
    strengthsTitle: 'Strength Factors',
    improvementsTitle: 'Recommended Improvement Factors',
    linkedAlready: 'This training record is permanently linked to your account.',
    linkPrompt:
      'Link this record to your account to keep it permanently, even after the 14-day expiry.',
    linkedBadge: 'Linked to Account',
    linkButton: 'Link Code to My Account',
    linkNeedLogin:
      'To link this code to your account, please sign in on the Access · Sign In page first.',
    linkDone: 'Session {session} has been permanently linked to your account.',
    durationLabel: 'Total Duration',
    activeLabel: 'Mission Time',
    passedLabel: 'Successful Missions',
    dangerEntriesLabel: 'Danger Zone Entries',
    quizLabel: 'Quiz Errors',
    unitSec: 's',
    unitCount: 'times',
    unitItem: 'items',
    metricsLabel: 'Behavior Metric Comparison',
    metricsTitle: 'My Record vs Overall Average by Metric',
    sampleN: 'Sample N = {n}',
    lowerBetter: 'Lower is better (reaction / duration)',
    higherBetter: 'Higher is better (stability / accuracy)',
    meanLabel: 'Mean',
    timelineLabel: 'Stage Timeline',
    attemptsText: '{n} attempt(s)',
    skipped: 'SKIPPED',
    firstTry: 'FIRST TRY SUCCESS',
    completed: 'COMPLETED AFTER RETRY',
    dangerLog: 'Danger Zone Entry Event Log',
    noDanger: '✓ No danger zone entries were recorded. You kept to the safe edge route accurately.',
    trendLabel: 'Cumulative Records',
    chartAria: 'Overall score trend graph by session',
    mistakesText: '{n} mistake(s)',
    linkNewLabel: 'Link a new 4-digit access code to my account (S-08)',
    linkNewButton: 'Link & Look Up Code',
    linkNewInvalid: 'Enter a valid 4-digit code.',
    linkNewDone: 'Session {session} has been added to your dashboard.',
    cohortLabel: 'Overall Participant Statistics',
    cohortDesc:
      'Per-scene averages (mean) and standard deviations (SD), aggregated in real time. Skipped sessions are automatically excluded from the aggregation.',
  },
};

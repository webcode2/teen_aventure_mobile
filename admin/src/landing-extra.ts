import { DEFAULT_MINISTRY_COPY } from './ministry-copy';
import { PUBLIC_PAGE_COPY } from './public-page-copy';
/** Public sections formerly embedded directly in the page JSX. */
export const LANDING_EXTRA = {
  ...PUBLIC_PAGE_COPY,
  ministryPage: DEFAULT_MINISTRY_COPY,
  header: {
    banner: 'Weekly Bible quests for teens and their families. No ads.',
    missionLink: 'Learn About Our Christian Mission →',
    signInLabel: 'Sign up / Login',
  },
  mission: {
    title: 'Built to make Bible reading a weekly habit',
    actionLabel: 'Start Weekly Quests',
    benefits: [
      '52 weekly quests, each with a Bible passage and reflection questions.',
      'Short video lessons on the questions teens actually face.',
      'Bible crosswords and matching games.',
      'One family code that links parents and teens.',
    ],
  },
  onboarding: {
    steps: [
      { title: 'Get your code', description: 'Your church or youth leader gives you a 6-character code, or you set up your family in the app.' },
      { title: 'Download the app', description: 'Install Teen Bible Adventures on Android or iPhone and enter the code.' },
      { title: 'Start week 1', description: 'Do the first quest together, then keep going one week at a time.' },
    ],
  },
  safeguarding: {
    title: 'Built for teen safety',
    description: 'We follow child online safety and privacy laws wherever families use the app. Children under 13 cannot create unverified accounts; teen logins remain parent-managed; and all family safety reports remain strictly confidential.',
    actionLabel: 'Read our safety and privacy policy',
  },
  layout: { hero: true, pillars: true, mission: true, onboarding: true, safeguarding: true },
};

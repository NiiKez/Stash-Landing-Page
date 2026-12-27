const APP_ID = '6829719721';

export const SITE = {
  url: 'https://stash.prodstack.live',
  name: 'Stash',
  appId: APP_ID,
  appStore: `https://apps.apple.com/app/id${APP_ID}`,
  year: new Date().getFullYear(), // the year of the build
  /** The “Last updated” date of the privacy policy. Change it whenever the policy changes. */
  privacyUpdated: '2026-12-27',
} as const;

/** On phones the landing page leaves out the last one, and on very narrow ones the last two. The footer has them all. */
export const TOP_LINKS = [
  { href: SITE.appStore, label: 'Get Stash', main: true },
  { href: '/support', label: 'Support' },
  { href: '/privacy', label: 'Privacy' },
  { href: '/terms', label: 'Terms' },
] as const;

export const FOOT_LINKS = [
  { href: '/support', label: 'Support' },
  { href: '/privacy', label: 'Privacy policy' },
  { href: '/terms', label: 'Terms of use' },
  { href: '/delete-account', label: 'Delete your account' },
  { href: '/impressum', label: 'Impressum' },
] as const;

export const FOOT = {
  ask: 'Questions, bugs, or an idea for us?',
  trademarks: 'Apple, the Apple logo and iPhone are trademarks of Apple Inc., registered in the U.S. and other countries. App Store is a service mark of Apple Inc., registered in the U.S. and other countries.',
  still: 'Show without animation',
  moving: 'Show with animation',
} as const;

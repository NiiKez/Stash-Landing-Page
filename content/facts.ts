import type { IconName } from '@/components/site/sprite';

export type Fact = { icon: IconName; name: string; text: string; href?: string };

export const FACTS: Fact[] = [
  { icon: 'hand-coins', name: 'Price', text: 'None. No ads and no subscription, made by one independent developer.' },
  { icon: 'wifi-slash', name: 'Offline', text: 'Works. Changes wait on your phone and sync later.' },
  { icon: 'user-circle', name: 'Account', text: 'Only for links, feature lists, tags, photos and sync. Without one, ideas stay on this phone.' },
  { icon: 'microphone', name: 'Your voice', text: 'Apple’s speech recognition turns it into text and may receive the audio. Our server never does.' },
  { icon: 'hard-drives', name: 'Your data', text: 'On our own server in France, in the EU. No tracking, and never sold.' },
  { icon: 'bell-slash', name: 'Reminders', text: 'None. It waits until you come back.' },
  { icon: 'trash', name: 'Leaving', text: 'Delete your account, and everything in it, from Settings.' },
  { icon: 'shield-check', name: 'Privacy policy', text: 'The long version, in plain words.', href: '/privacy' },
];

/* The words of the landing page, scene by scene. */

export const META = {
  title: 'Stash: the iPhone app for app ideas',
  description: 'Stash is a free iPhone app that catches app ideas by voice, text or photo and grows them into a plan you can build.',
};

export const CAPTURE = {
  label: 'What’s the idea?',
  save: 'Save',
  h1: 'Stash is the iPhone app for app ideas.',
  sentence: 'Free. Type it, say it or snap it. Build it later.',
  empty: 'Type a few words first',
  left: (n: number) => `${n} ${n === 1 ? 'character' : 'characters'} left`,
  leftFrom: 40,
  photo: 'See photo capture',
  mic: 'See voice capture',
  badge: 'Download on the App Store',
};

export const SAVED = {
  h2: 'Saved.',
  sentence: 'Your idea is a project now, first in the list, one part of five filled.',
  toast: 'Saved to Projects',
  view: 'View',
  next: 'View your project',
};

export const PARTS = [
  { tab: 'Overview', h3: 'Give it a name and a pitch.', sentence: 'Add a status and a priority. Your idea already counts as one part of five.' },
  { tab: 'Stack', h3: 'Pick what it’s built with.', sentence: 'Platforms first, then over 400 technologies. If yours is missing, add it.' },
  { tab: 'Notes', h3: 'Think on paper.', sentence: 'Free text and photos, for everything that isn’t a feature yet.' },
  { tab: 'Links', h3: 'Keep your rivals close.', sentence: 'Inspiration, competitors and references, each with a note on why it matters.' },
  { tab: 'Features', h3: 'Decide what comes first.', sentence: 'An MVP list and one for later, with sub-tasks and estimates. Go on, tick one.' },
] as const;

export const PLAN = { h3: 'That’s a plan. Go build it.', sentence: 'What began as one line now has all five parts.' };

export const PANTRY = {
  h2: 'Pantry Pal began as one line, too.',
  sentence: 'Here it is in the app, light or dark like your phone.',
  strip: 'Five screens of Pantry Pal',
  back: 'Previous screen',
  next: 'Next screen',
  switch: 'Appearance of this page',
  modes: { auto: 'Auto', light: 'Light', dark: 'Dark' },
};

export const VOICE = {
  h2: 'Or just say it.',
  first: 'Ideas don’t wait for a good time. They show up on the bus, in the shower or halfway through a meeting. Talk, and watch it turn into text.',
  second: 'You pick the language, and how long a pause ends the recording.',
  listening: 'Listening',
  gotIt: 'Got it',
  spoken: 'An alarm that wakes me one stop before mine, so I can finally sleep on the bus.',
  note: 'A demo. Nothing is recorded here.',
  play: 'Play the voice demo',
  stop: 'Stop the voice demo',
};

export const PHOTO = {
  h2: 'Or snap the napkin.',
  sentence: 'Whiteboards and screenshots work, too.',
  alt: 'A paper napkin with a pen drawing of a bus route: five stops, the one before last circled, and a phone ringing',
};

export const WHICH = {
  h2: 'Know which one is ready.',
  sentence: 'Every idea shows how many of its five parts are filled. Search, or filter by status and priority.',
  filters: ['All', 'Active', 'Ready', 'Draft'] as const,
  group: 'Show projects',
};

export const EXPORT = {
  h2: 'Then hand the whole thing over.',
  sentence: 'A project exports as one text, ready for a person or an AI agent to build from. This one is yours.',
  button: 'Copy the text',
  copied: 'Copied. Paste it anywhere',
  blocked: 'Your browser didn’t allow copying',
  small: 'Settings exports everything as JSON or Markdown, any time. JSON imports back.',
  paper: 'The exported text',
  /** What a screen reader hears for [x] and [ ] */
  done: 'Done: ',
  open: 'To do: ',
};

export const FACTS_H2 = 'Free, and the ideas stay yours.';

export const NEXT = {
  first: 'The next idea won’t wait.',
  second: 'Have somewhere to put it.',
  free: 'Free for iPhone with iOS 16.4 or later',
  button: 'Get Stash',
};

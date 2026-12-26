/** Whether public/shots holds the final pictures. Nothing is published before that (scripts/launch-check.mjs). */
export const SHOTS_READY = true;

/** The widths that exist of every screenshot. scripts/shots.mjs makes 804 and 1206 from the real ones. */
export const SHOT_WIDTHS: readonly number[] = [804, 1206];

export type ShotName = 'overview' | 'stack' | 'links' | 'features' | 'notes' | 'export';

export const SHOT_ALT: Record<ShotName, string> = {
  overview: 'Overview of Pantry Pal: title, pitch, status Active, five of five parts filled',
  stack: 'Stack of Pantry Pal: 15 tools from React Native to Claude Code, grouped by category',
  links: 'Links of Pantry Pal: Supercook, Mealime, Expo Camera docs and NYT Games, some with a personal note',
  features: 'Features of Pantry Pal: an MVP list with one of four done, and a Post-MVP list',
  notes: 'Notes of Pantry Pal: who it is for, open questions and the north star',
  export: 'The export sheet: Pantry Pal as Markdown, with Copy and Share',
};

/** The order in the Pantry Pal scene */
export const PANTRY_SHOTS: readonly ShotName[] = ['overview', 'stack', 'links', 'features', 'notes'];

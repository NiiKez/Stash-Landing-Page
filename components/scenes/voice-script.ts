import { VOICE } from '@/content/landing';

/* When each word of the demo is spoken, in milliseconds. */

export const WORDS = VOICE.spoken.split(' ');
/** The last words are white, the ones before them grey. */
export const FRESH = 6;
const FIRST = 900, PER_WORD = 170, PER_LETTER = 34, COMMA = 620, LAST = 1500;

export function wordTimes(words: readonly string[]) {
  let at = FIRST;
  return words.map(word => {
    const start = at;
    at += PER_WORD + PER_LETTER * word.length + (word.endsWith(',') ? COMMA : 0);
    return start;
  });
}

const TIMES = wordTimes(WORDS);
export const DEMO_LENGTH = TIMES[TIMES.length - 1] + LAST;

export type Moment = { spoken: number; seconds: number };
export const BEFORE: Moment = { spoken: 0, seconds: 0 };
/** Standing still: everything has been said. */
export const WHOLE: Moment = { spoken: WORDS.length, seconds: Math.floor(DEMO_LENGTH / 1000) };

/** What has been said after `ms`, and how long that stays true. `next` is null at the end. */
export function momentAt(ms: number): Moment & { next: number | null } {
  if (ms >= DEMO_LENGTH) return { ...WHOLE, next: null };
  const spoken = TIMES.filter(t => t <= ms).length, seconds = Math.floor(ms / 1000);
  return { spoken, seconds, next: Math.min(TIMES[spoken] ?? Infinity, (seconds + 1) * 1000, DEMO_LENGTH) - ms };
}

export const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

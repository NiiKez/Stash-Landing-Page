/* The journey in numbers, and pure functions from a position to a look.
   A position is counted in screens from the top. Nothing here remembers anything, so scrolling up is scrolling down backwards. */

/** How tall the journey is. The stage is one screen of it, so it stays pinned for END. */
export const SCREENS = 6.85;
export const END = SCREENS - 1;
export const TO_SAVED = [0, 1] as const;
export const TO_PROJECT = [1.3, 2.25] as const;
/** Overview, Stack, Notes, Links, Features, the plan */
export const STOPS = [2.25, 2.75, 3.37, 3.99, 4.61, 5.23] as const;
/** When the flying words change their line breaks: both times while they are about as small as in the list */
export const TURN_TO_LIST = [0.64, 0.76] as const;
export const TURN_TO_NAME = [0.14, 0.26] as const;
const EARLY = 0.04;            // a part arrives this much before its position
const FILL = [0.02, 0.34] as const;
const RISE = 1.35;             // the app's screen comes from so far below that it never covers the badge
const COUNTED = 0.6;           // a bar this full counts as a part
const ANSWERS = 0.2;           // so long the real Capture card lies under its copy, unseen, and answers clicks and keys

/** Taps scroll the page, so tapping and scrolling show the same film. */
export const SAVE = { to: 1.14, ms: 1200 };
export const VIEW = { to: 2.45, ms: 1200 };
export const tabShortcut = (i: number) => ({ to: STOPS[i] + 0.36, ms: 500 });

export type SceneName = 'capture' | 'saved' | 'project';
/** What React knows of the position */
export type Now = { scene: SceneName; part: number; count: number };
export type Rect = { x: number; y: number; w: number; h: number };
export type Card = Rect & { r: number };
export type Geo = {
  H: number;
  hero: Card; slot: Card; over: Card;
  /** Top of the app's screen, and how far the other projects move to make room */
  screen: number; room: number;
};
export type Look = Record<string, string>;

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** How far v is on its way from a to b, 0 to 1 */
export const part = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
export const out = (t: number) => 1 - (1 - t) ** 3;
export const inOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
/** For the shortcuts: fast at once, so a tap is answered at once, and slow at the end */
export const quad = (t: number) => 1 - (1 - t) ** 2;

/** The drawn position follows the real one, 62 ms behind. It hides the steps of a mouse wheel. */
export function smooth(s: number, target: number, dt: number) {
  if (Math.abs(target - s) < 0.0006) return target;
  return s + (target - s) * (1 - Math.exp(-clamp(dt, 0, 64) / 62));
}

/** 0 to 4 are the five parts, 5 is the plan */
export const partAt = (s: number) => STOPS.reduce<number>((now, at, i) => (s >= at - EARLY ? i : now), 0);
/** How full the bar under tab i is. The first one always is. */
export const barAt = (s: number, i: number) => (i === 0 || partAt(s) === 5 ? 1 : part(s, STOPS[i] + FILL[0], STOPS[i] + FILL[1]));

export function nowAt(s: number): Now {
  const p1 = part(s, ...TO_SAVED), p2 = part(s, ...TO_PROJECT);
  let count = 1;
  for (let i = 1; i < 5; i++) if (barAt(s, i) > COUNTED) count = i + 1;
  return { scene: p1 <= 0.3 ? 'capture' : p2 < 0.5 ? 'saved' : 'project', part: partAt(s), count };
}

/** `inherit`, so nothing shows inside a scene that is hidden */
const on = (yes: boolean) => ({ visibility: yes ? 'inherit' : 'hidden' });
const move = (y: number) => `translateY(${y}px)`;
const fade = (v: number) => String(v);

/** What everything that moves looks like at position s. The words that fly are in lib/journey-words.ts. */
export function frame(s: number, g: Geo) {
  const p1 = part(s, ...TO_SAVED), p2 = part(s, ...TO_PROJECT);
  const second = p1 === 1, p = second ? p2 : p1;
  const [from, to] = second ? [g.slot, g.over] : [g.hero, g.slot];
  const t = inOut(p), sink = inOut(p2), w = lerp(from.w, to.w, t), x = lerp(from.x, to.x, t), y = lerp(from.y, to.y, t);
  // The travelling card is lifted off the paper, and lies down again
  const lift = Math.min(part(p, 0, 0.1), part(p, 1, 0.9));
  const away = part(p1, 0, 0.34), rise = 1 - out(part(p1, 0.06, 0.92)), arrive = part(p2, 0.5, 0.96);
  const under = { opacity: fade(1 - away), transform: move(away * 50) };
  const come = (px: number) => ({ opacity: fade(arrive), transform: move((1 - out(arrive)) * px) });
  return {
    capture: { visibility: p1 < 0.34 ? 'visible' : 'hidden' },
    hero: { ...on(p1 < ANSWERS), ...(p1 > 0 ? { background: 'none', 'box-shadow': 'none', '--real': '0' } : { background: '', 'box-shadow': '', '--real': '1' }), '--sheet': fade(1 - part(p1, 0, 0.12)) },
    sentence: under,
    mic: under,
    badge: on(p1 < 0.17),

    saved: { visibility: p1 > 0 && p2 < 0.46 ? 'visible' : 'hidden' },
    // Not before the app's screen has passed: upright, the words stand where it comes up
    say: { opacity: fade(part(p1, 0.72, 0.9) * (1 - part(p2, 0, 0.3))), transform: move(((1 - out(part(p1, 0.5, 0.94))) * 0.34 - sink * 0.22) * g.H) },
    screen: { opacity: fade(1 - part(p2, 0.12, 0.46)), transform: `${move(rise * RISE * (g.H - g.screen) + sink * 0.14 * g.H)} scale(${1 - 0.06 * sink})` },
    slot: on(second && p2 === 0),
    others: { transform: move((inOut(part(p1, 0.42, 0.98)) - 1) * g.room) },

    travel: {
      visibility: p > 0 && p < 1 ? 'visible' : 'hidden',
      transform: `translate(${x}px, ${y}px)`,
      width: `${w}px`, height: `${lerp(from.h, to.h, t)}px`, 'border-radius': `${lerp(from.r, to.r, t)}px`,
    },
    low: { opacity: fade(1 - lift) },
    high: { opacity: fade(lift) },
    ask: { opacity: fade(second ? 0 : 1 - part(p, 0.04, 0.32)), transform: `scale(${w / g.hero.w})` },
    list: { opacity: fade(second ? 1 - part(p, 0.06, 0.3) : part(p, 0.66, 0.86)), transform: `scale(${w / g.slot.w})` },
    title: on(!second && p >= 0.89),
    full: { opacity: fade(second ? part(p, 0.26, 0.52) : 0), transform: `scale(${w / g.over.w})` },
    // On the card, which cuts them off, but counted from the stage
    toList: { visibility: p1 > 0 && p1 < 0.89 ? 'visible' : 'hidden', transform: `translate(${-x}px, ${-y}px)` },
    toName: { visibility: p2 > 0 && p2 < 1 ? 'visible' : 'hidden' },

    project: { visibility: p2 > 0 ? 'visible' : 'hidden' },
    name: on(p2 === 1),
    tabs: come(60),
    words: come(110),
    overview: on(p2 === 1),
  } satisfies Record<string, Look>;
}
export type FrameKey = keyof ReturnType<typeof frame>;

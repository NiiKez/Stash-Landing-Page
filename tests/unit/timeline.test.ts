import { describe, expect, test } from 'vitest';
import {
  barAt, END, frame, inOut, nowAt, out, part, partAt, quad, SAVE, SCREENS, smooth, STOPS, tabShortcut, TO_PROJECT, TO_SAVED, VIEW, type FrameKey, type Geo,
} from '@/components/journey/timeline';

/* What comes out at 1440 × 900 */
const geo: Geo = {
  H: 900,
  hero: { x: 40, y: 80, w: 1360, h: 577, r: 58 }, slot: { x: 892, y: 306, w: 408, h: 173, r: 30 }, over: { x: 650, y: 377, w: 750, h: 508, r: 40 },
  screen: 104, room: 189,
};
const at = (s: number) => frame(s, geo);
/** The position at p of the second morph */
const second = (p: number) => TO_PROJECT[0] + p * (TO_PROJECT[1] - TO_PROJECT[0]);
const y = (key: FrameKey, s: number) => Number(at(s)[key as 'say'].transform.match(/translateY\((-?[\d.e-]+)px\)/)![1]);
const opacity = (key: FrameKey, s: number) => Number(at(s)[key as 'say'].opacity);
const shown = (key: FrameKey, s: number) => { const look = at(s)[key] as Record<string, string>; return look.visibility !== 'hidden' && look['--real'] !== '0'; };

test('the numbers of the journey', () => {
  expect([SCREENS, END]).toEqual([6.85, 5.85]);
  expect([...TO_SAVED, ...TO_PROJECT]).toEqual([0, 1, 1.3, 2.25]);
  expect(STOPS).toEqual([2.25, 2.75, 3.37, 3.99, 4.61, 5.23]);
  expect([SAVE, VIEW, tabShortcut(1)]).toEqual([{ to: 1.14, ms: 1200 }, { to: 2.45, ms: 1200 }, { to: 2.75 + 0.36, ms: 500 }]);
});

test('easing', () => {
  for (const ease of [out, inOut, quad]) expect([ease(0), ease(1)]).toEqual([0, 1]);
  expect(out(0.5)).toBeCloseTo(0.875);
  expect(inOut(0.25)).toBeCloseTo(0.0625);
  expect(inOut(0.5)).toBeCloseTo(0.5);
  expect(quad(0.25)).toBeCloseTo(0.4375);
  expect([part(1, 2, 4), part(3, 2, 4), part(9, 2, 4)]).toEqual([0, 0.5, 1]);
});

describe('the smoothed position', () => {
  test('follows with a time constant of 62 ms', () => expect(smooth(0, 1, 62)).toBeCloseTo(1 - 1 / Math.E));
  test('counts 64 ms at most, and never backwards', () => {
    expect(smooth(0, 1, 500)).toBe(smooth(0, 1, 64));
    expect(smooth(0, 1, -5)).toBe(0);
  });
  test('snaps below 0.0006', () => {
    expect(smooth(1, 1.0005, 16)).toBe(1.0005);
    expect(smooth(1, 1.0007, 16)).toBeLessThan(1.0007);
  });
  test('does not depend on the frame rate', () => {
    let s = 0;
    for (let i = 0; i < 4; i++) s = smooth(s, 1, 8);
    expect(s).toBeCloseTo(smooth(0, 1, 32));
  });
});

describe('the five parts', () => {
  test('each arrives 0.04 before its position', () => {
    STOPS.forEach((stop, i) => {
      expect(partAt(stop - 0.039)).toBe(i);
      if (i) expect(partAt(stop - 0.041)).toBe(i - 1);
    });
  });
  test('the bars fill from 0.02 to 0.34 after the position, Overview’s is always full', () => {
    expect([barAt(0, 0), barAt(4, 0)]).toEqual([1, 1]);
    expect([barAt(2.77, 1), barAt(2.93, 1), barAt(3.09, 1)].map(v => +v.toFixed(3))).toEqual([0, 0.5, 1]);
  });
  test('at the plan all are full', () => expect([0, 1, 2, 3, 4].map(i => barAt(5.2, i))).toEqual([1, 1, 1, 1, 1]));
  test('the count goes up when a bar is 60% full', () => {
    const full = 0.02 + 0.6 * 0.32;
    expect([nowAt(0).count, nowAt(2.75 + full - 0.001).count, nowAt(2.75 + full + 0.001).count, nowAt(4.61 + full + 0.001).count, nowAt(END).count]).toEqual([1, 1, 2, 5, 5]);
  });
  test('the scene that can be reached', () => {
    expect([0, 0.3, 0.31, SAVE.to, second(0.49), second(0.51), VIEW.to, END].map(s => nowAt(s).scene)).toEqual(['capture', 'capture', 'saved', 'saved', 'saved', 'project', 'project', 'project']);
  });
});

describe('Capture → Saved', () => {
  test('the card goes from the Capture card to the slot', () => {
    expect(at(1e-9).travel).toMatchObject({ visibility: 'visible', width: '1360px', height: '577px', 'border-radius': '58px' });
    expect(at(0.5).travel).toMatchObject({ transform: 'translate(466px, 193px)', width: '884px', height: '375px', 'border-radius': '44px' });
    expect(parseFloat(at(1 - 1e-9).travel.width)).toBeCloseTo(408, 3);
  });
  test('there is always exactly one card: the real one at rest, the copy on the way', () => {
    for (let s = 0; s <= END; s += 0.01) {
      const real = [shown('hero', s) && shown('capture', s), shown('slot', s) && shown('saved', s), shown('overview', s) && shown('project', s)];
      expect([...real, shown('travel', s)].filter(Boolean), `at ${s}`).toHaveLength(1);
    }
  });
  test('the real one still lies there unseen for the first pixels, so a click on Save isn’t lost', () => {
    expect([0, 0.001, 0.19, 0.21].map(s => [at(s).hero.visibility, at(s).hero['--real']])).toEqual([['inherit', '1'], ['inherit', '0'], ['inherit', '0'], ['hidden', '0']]);
  });
  test('and exactly one title on it', () => {
    for (let s = 0; s <= END; s += 0.01) {
      const titles = [shown('hero', s), shown('toList', s), shown('title', s), shown('slot', s), shown('toName', s), shown('name', s)];
      expect(titles.filter(Boolean), `at ${s}`).toHaveLength(1);
    }
    expect([shown('toList', 0.88), shown('title', 0.88), shown('toList', 0.89), shown('title', 0.89)]).toEqual([true, false, false, true]);
  });
  test('the badge is switched off at 0.17 and never fades or moves', () => {
    for (let s = 0; s <= END; s += 0.01) expect(at(s).badge, `at ${s}`).toEqual({ visibility: s < 0.17 ? 'inherit' : 'hidden' });
  });
  test('and the app’s screen has not reached it by then', () => expect(geo.screen + y('screen', 0.169)).toBeGreaterThan(757 + 58));
  test('what fades', () => {
    expect([0.04, 0.18, 0.32].map(s => +opacity('ask', s).toFixed(2))).toEqual([1, 0.5, 0]);
    expect([0, 0.17, 0.34].map(s => +opacity('mic', s).toFixed(2))).toEqual([1, 0.5, 0]);
    expect(y('sentence', 0.34)).toBe(50);
    expect([0.66, 0.76, 0.86].map(s => +opacity('list', s).toFixed(2))).toEqual([0, 0.5, 1]);
    expect([0.72, 0.81, 0.9].map(s => +opacity('say', s).toFixed(2))).toEqual([0, 0.5, 1]);
  });
  test('what moves', () => {
    expect(geo.screen + y('screen', 0.06)).toBeGreaterThanOrEqual(900);
    expect(y('screen', 0.92)).toBeCloseTo(0);
    expect([y('others', 0.42), y('others', 0.98)]).toEqual([-189, 0]);
    expect([y('say', 0.5), y('say', 0.94)]).toEqual([0.34 * 900, 0]);
  });
});

describe('Saved → Project', () => {
  test('the card goes from the slot to the Overview card', () => {
    expect(parseFloat(at(second(0.5)).travel.width)).toBeCloseTo(579, 3);
    expect(parseFloat(at(second(1) - 1e-9).travel.width)).toBeCloseTo(750, 3);
  });
  test('what fades', () => {
    expect([0.06, 0.18, 0.3].map(p => +opacity('list', second(p)).toFixed(2))).toEqual([1, 0.5, 0]);
    expect([0.26, 0.39, 0.52].map(p => +opacity('full', second(p)).toFixed(2))).toEqual([0, 0.5, 1]);
    expect([0, 0.15, 0.3].map(p => +opacity('say', second(p)).toFixed(2))).toEqual([1, 0.5, 0]);
    expect([0.12, 0.29, 0.46].map(p => +opacity('screen', second(p)).toFixed(2))).toEqual([1, 0.5, 0]);
    expect([0.5, 0.73, 0.96].map(p => +opacity('tabs', second(p)).toFixed(2))).toEqual([0, 0.5, 1]);
  });
  test('what moves', () => {
    expect([y('tabs', second(0.5)), y('words', second(0.5))]).toEqual([60, 110]);
    expect([y('tabs', second(0.97)), y('words', second(0.97))]).toEqual([0, 0]);
    expect(y('say', second(1))).toBeCloseTo(-0.22 * 900);
    expect(y('screen', second(1))).toBeCloseTo(0.14 * 900);
    expect(at(second(1)).screen.transform).toContain('scale(0.94)');
  });
});

test('at rest nothing is moved or faded', () => {
  for (const s of [1, 1.14, 1.3]) for (const key of ['say', 'screen', 'others'] as const) expect(y(key, s) + 0, `${key} at ${s}`).toBe(0);
  for (const s of [2.25, 4, END]) for (const key of ['tabs', 'words'] as const) expect([y(key, s), opacity(key, s)]).toEqual([0, 1]);
});

test('scrolling up is scrolling down backwards', () => {
  const steps = Array.from({ length: 300 }, (_, i) => (i / 299) * END);
  const down = steps.map(s => [at(s), nowAt(s)]), up = [...steps].reverse().map(s => [at(s), nowAt(s)]).reverse();
  expect(up).toEqual(down);
});

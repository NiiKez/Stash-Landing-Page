import { describe, expect, test } from 'vitest';
import { stripShare } from '@/components/scenes/strip-share';
import { isSilent, line, pixelRatio, radius, RINGS, SILENCE, speak, step, wave, type Sound } from '@/components/scenes/voice-rings';
import { clock, DEMO_LENGTH, momentAt, WHOLE, WORDS, wordTimes } from '@/components/scenes/voice-script';

const play = (sound: Sound, seconds: number, fps: number, talking: boolean) => {
  for (let i = 0; i < Math.round(seconds * fps); i++) sound = step(sound, 1 / fps, talking);
  return sound;
};

describe('the words', () => {
  test('first after 900 ms, then 170 + 34 per letter, + 620 after a comma', () => {
    expect(wordTimes(['An', 'alarm,', 'that'])).toEqual([900, 900 + 170 + 68, 900 + 170 + 68 + 170 + 204 + 620]);
  });
  test('the whole demo, moment by moment', () => {
    expect(momentAt(0)).toEqual({ spoken: 0, seconds: 0, next: 900 });
    expect(momentAt(899).spoken).toBe(0);
    expect(momentAt(900)).toEqual({ spoken: 1, seconds: 0, next: 100 });
    expect(momentAt(DEMO_LENGTH - 1)).toEqual({ spoken: WORDS.length, seconds: 7, next: 1 });
    expect(momentAt(DEMO_LENGTH)).toEqual({ ...WHOLE, next: null });
  });
  test('following `next` visits every word and every second, and ends', () => {
    const words = new Set<number>(), seconds = new Set<number>();
    let ms = 0, turns = 0;
    for (let at = momentAt(0); at.next !== null && turns < 100; at = momentAt(ms), turns++) { words.add(at.spoken); seconds.add(at.seconds); ms += at.next; }
    expect(ms).toBe(DEMO_LENGTH);
    expect(words.size).toBe(WORDS.length + 1);
    expect([...seconds]).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
  });
  test('the clock', () => expect([0, 7, 65].map(clock)).toEqual(['0:00', '0:07', '1:05']));
});

describe('the rings', () => {
  test('at 60 frames a second: 96.5% and 13% per frame', () => {
    const next = step({ level: 0.2, aim: 1, speed: 1, time: 0 }, 1 / 60, true);
    expect(next.aim).toBeCloseTo(0.965, 10);
    expect(next.level).toBeCloseTo(0.2 + (0.965 - 0.2) * 0.13, 10);
  });
  test('the same on every screen', () => {
    const loud = speak({ ...SILENCE, speed: 1 }, 0.5);
    for (const seconds of [0.1, 0.3, 1]) {
      const at60 = play(loud, seconds, 60, true);
      for (const fps of [30, 120]) {
        const other = play(loud, seconds, fps, true);
        expect(other.aim).toBeCloseTo(at60.aim, 6);
        expect(Math.abs(other.level - at60.level)).toBeLessThan(0.02);
        expect(other.time).toBeCloseTo(at60.time, 6);
      }
    }
  });
  test('a word aims between 0.62 and 1.12', () => expect([0, 1].map(c => speak(SILENCE, c).aim)).toEqual([0.62, 1.12]));
  test('come to rest about a second after the last word, for good', () => {
    const talking = play(speak(SILENCE, 0.5), 1.5, 60, true); // what is left when it says “Got it”
    expect(isSilent(talking)).toBe(false);
    expect(isSilent(play(talking, 1.1, 60, false))).toBe(true);
    // stopped in the middle of a loud word
    const loud: Sound = { level: 1, aim: 1.12, speed: 1, time: 0 };
    expect(isSilent(play(loud, 0.9, 60, false))).toBe(false);
    expect(isSilent(play(loud, 1.6, 60, false))).toBe(true);
    const rest = play(loud, 3, 60, false);
    expect(step(rest, 1, false)).toEqual(rest);
  });
  test('the formula, and room for the loudest word', () => {
    expect(wave(0, 0, 0)).toBe(0);
    expect(radius(0, 0, { time: 0, level: 0.14 })).toBeCloseTo(0.86, 10);
    const last = { time: 1.3, level: 1 };
    expect(radius(RINGS - 1, 0.7, last)).toBeCloseTo(1.16 + wave(0.7, 1.3, 1) * 0.158, 10);
    for (let a = 0; a < 6.3; a += 0.05) expect(radius(RINGS - 1, a, { time: a * 7, level: 1.12 })).toBeLessThan(2.9 / 2);
  });
  test('ring 3 is the strong one, the others fade outwards', () => {
    expect(line(3)).toEqual({ width: 2.4, alpha: 1 });
    expect(line(0).alpha).toBeCloseTo(0.47, 10);
    expect(line(RINGS - 1).alpha).toBeCloseTo(0.05, 10);
  });
  test('the fine rings never get wider than a pixel of the canvas, and look as bright on every screen', () => {
    for (const ratio of [0.8, 1, 1.1, 1.25, 1.5, 1.75, 2]) for (const ring of [0, 12, RINGS - 1]) {
      const { width, alpha } = line(ring, ratio);
      expect(width * ratio).toBeLessThan(1);
      expect(alpha).toBeLessThanOrEqual(1);
      expect(width * alpha).toBeCloseTo(line(ring).width * line(ring).alpha, 10);
    }
    expect(line(3, 2)).toEqual(line(3));
  });
  test('twice as sharp at most', () => expect([pixelRatio(700, 3), pixelRatio(700, 1), pixelRatio(700, 0), pixelRatio(4096, 2)]).toEqual([2, 1, 1, 1]));
});

test('Pantry Pal’s row: from 45% of the window to 10% minus 42% of its height', () => {
  expect(stripShare(406, 868, 900)).toBe(0);
  expect(stripShare(405, 868, 900)).toBe(0);
  expect(stripShare(90 - 868 * 0.42, 868, 900)).toBeCloseTo(1, 10);
  expect(stripShare((405 + 90 - 868 * 0.42) / 2, 868, 900)).toBeCloseTo(0.5, 10);
  expect(stripShare(-900, 868, 900)).toBe(1);
});

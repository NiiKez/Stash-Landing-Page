import { expect, test } from 'vitest';
import { stripShare } from '@/components/scenes/strip-share';

const start = (width: number, height: number, row: number) => { let top = height; while (stripShare(top, row, height, width) === 0) top--; return top + 1; };

test('a window wider than high: its width makes no difference', () => {
  for (const [width, height, row] of [[1366, 768, 824], [1440, 900, 868], [1920, 1080, 1014], [2560, 1440, 1014], [1024, 768, 647]]) {
    for (let top = height; top > -row; top -= 25) expect(stripShare(top, row, height, width)).toBeCloseTo(Math.min(1, Math.max(0, (height * 0.45 - top) / (height * 0.35 + row * 0.42))), 10);
  }
});

test('a window higher than wide: the row waits for the headline, and is through while most of it is in the window', () => {
  for (const [width, height, row] of [[1080, 1920, 651], [1440, 2560, 868]]) {
    expect(start(width, height, row)).toBeLessThan(height * 0.15);
    expect(stripShare(-row * 0.35, row, height, width)).toBe(1);
  }
});

test('no jump where a window turns from wide to high', () => {
  for (let width = 1100; width > 900; width--) expect(Math.abs(stripShare(200, 700, 1000, width) - stripShare(200, 700, 1000, width - 1))).toBeLessThan(0.005);
});

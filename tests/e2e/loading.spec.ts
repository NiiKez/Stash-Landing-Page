import { expect, test } from '@playwright/test';
import { CAPTURE, PARTS, PLAN, SAVED } from '@/content/landing';
import { countShifts, field, isPinned, PAGES, shift, SIZES, watch } from './site';

test.use({ contextOptions: { reducedMotion: 'no-preference' } });
const chunks = '**/_next/static/chunks/*.js';

test('without its scripts the page stands still after 3 seconds', async ({ page }) => {
  await page.setViewportSize(SIZES.phone);
  await page.route(chunks, route => route.abort());
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  expect(await isPinned(page), 'at first it waits for the journey').toBe(true);
  await page.waitForTimeout(3000);
  await expect.poll(() => isPinned(page), { timeout: 1000 }).toBe(false);
  for (const name of [CAPTURE.h1, SAVED.h2, ...PARTS.map(p => p.h3), PLAN.h3]) await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
  // No empty screens: the first three scenes are where their text is
  const gaps = await page.evaluate(() => {
    const tops = [...document.querySelectorAll('h1, h2, h3')].map(h => h.getBoundingClientRect().top).sort((a, b) => a - b);
    return Math.max(...tops.slice(1).map((t, i) => t - tops[i])) / innerHeight;
  });
  expect(gaps, 'windows between two headings').toBeLessThan(2.5);
});

test('scripts that come late change nothing for someone who is reading', async ({ page }) => {
  await page.setViewportSize(SIZES.phone);
  await page.route(chunks, async route => { await new Promise(done => setTimeout(done, 4500)); await route.continue(); });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect.poll(() => isPinned(page), { intervals: [100] }).toBe(false);
  await page.evaluate(() => scrollTo({ top: 900, behavior: 'instant' }));
  await page.waitForLoadState('load');
  await page.waitForTimeout(500);
  expect(await isPinned(page)).toBe(false);
  expect(await page.evaluate(() => scrollY)).toBe(900);
});

/* A phone on 4G: 9 Mbit/s, 170 ms there and back. The local server doesn't compress, so the real page is faster. */
for (const path of PAGES.slice(0, 2)) {
  for (const size of ['phone', 'wide'] as const) {
    test(`${path}, ${size}: on 4G the text is there within 2 seconds and nothing jumps`, async ({ page }) => {
      const { wrong } = watch(page);
      await page.setViewportSize(SIZES[size]);
      await countShifts(page);
      const network = await page.context().newCDPSession(page);
      await network.send('Network.emulateNetworkConditions', { offline: false, latency: 170, downloadThroughput: (9e6 / 8), uploadThroughput: (9e6 / 8) });
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(700);
      const largest = await page.evaluate(() => new Promise<number>(done => {
        new PerformanceObserver(list => done(list.getEntries().at(-1)!.startTime)).observe({ type: 'largest-contentful-paint', buffered: true });
      }));
      expect(largest, 'largest contentful paint').toBeLessThan(2000);
      expect(await shift(page), 'layout shift').toBeLessThanOrEqual(0.02);
      if (path === '/') await expect(field(page)).toBeVisible();
      expect(wrong).toEqual([]);
    });
  }
}

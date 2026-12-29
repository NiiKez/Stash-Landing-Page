import { once } from 'node:events';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { expect, test, type Page } from '@playwright/test';
import { EXAMPLES } from '@/content/examples';
import { CAPTURE, PARTS, PLAN, SAVED, VOICE } from '@/content/landing';
import { countShifts, field, isPinned, PAGES, running, save, saved, shift, SIZES, watch } from './site';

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

test.describe('Save, tapped before the scripts are there', () => {
  test.use({ viewport: SIZES.phone, isMobile: true, hasTouch: true });
  /** React has taken over, in motion or, if that took more than 3 s, standing still. The voice demo goes back to its start then. */
  const ready = (page: Page) => expect(page.getByText(VOICE.listening, { exact: true })).toBeAttached();
  for (const [what, idea, since, counts] of [
    ['saves the example', '', null, true],
    ['saves what was typed', 'Soup', null, true],
    ['doesn’t save for someone who goes on typing', 'Soup', () => { document.querySelector('textarea')!.value += ' finder'; }, false],
    ['doesn’t save for someone who has scrolled on', 'Soup', () => scrollTo({ top: 200, behavior: 'instant' }), false],
  ] as const) {
    test(what, async ({ page }) => {
      let arrive = () => {};
      const there = new Promise<void>(done => { arrive = done; });
      await page.route(chunks, async route => { await there; await route.continue(); });
      await page.goto('/', { waitUntil: 'commit' });
      if (idea) await field(page).fill(idea);
      await save(page).tap();
      if (since) await page.evaluate(since);
      arrive();
      if (counts) {
        await expect(saved(page)).toBeFocused();
        await expect(page.getByRole('status')).toContainText(SAVED.toast);
        await expect(page.locator('#project')).toHaveText(idea || EXAMPLES[0]);
      } else {
        await ready(page);
        await page.waitForTimeout(1800);
        await expect(page.getByText(SAVED.toast, { exact: true })).toHaveCount(0);
        expect(await page.evaluate(() => scrollY)).toBeLessThanOrEqual(200);
      }
    });
  }

  test('says what is missing if the empty field has the focus', async ({ page }) => {
    let arrive = () => {};
    const there = new Promise<void>(done => { arrive = done; });
    await page.route(chunks, async route => { await there; await route.continue(); });
    await page.goto('/', { waitUntil: 'commit' });
    await field(page).tap();
    await save(page).tap();
    await expect(field(page)).toBeFocused();
    arrive();
    await running(page);
    await expect(field(page)).toHaveAccessibleDescription(CAPTURE.empty);
    await expect(field(page)).toBeFocused();
    expect(await page.evaluate(() => scrollY)).toBe(0);
  });
});

test('a line that stops after the first card doesn’t make it jump', async ({ page }) => {
  const html = readFileSync('out/index.html', 'utf8'), row = html.lastIndexOf('<div', html.lastIndexOf('<div', html.indexOf('data-sentence')) - 1);
  let goOn = () => {};
  const waited = new Promise<void>(done => { goOn = done; });
  const server = createServer(async ({ url }, answer) => {
    if (url !== '/') return answer.end(readFileSync(`out${url}`));
    answer.setHeader('content-type', 'text/html; charset=utf-8');
    answer.write(html.slice(0, row));
    await waited;
    answer.end(html.slice(row));
  }).listen(0, 'localhost');
  await once(server, 'listening');
  await page.setViewportSize(SIZES.wide);
  await page.route('**/*.css', async route => { const response = await route.fetch(); await route.fulfill({ response, contentType: 'text/css' }); });
  await countShifts(page);
  await page.goto(`http://localhost:${(server.address() as AddressInfo).port}/`, { waitUntil: 'commit' });
  await page.waitForFunction(() => performance.getEntriesByType('paint').length > 0);
  await page.waitForTimeout(200);
  await expect(page.getByRole('heading', { level: 1 }), 'the row isn’t there yet').toHaveCount(0);
  goOn();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.waitForTimeout(300);
  expect(await shift(page)).toBeLessThanOrEqual(0.02);
  server.close();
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

test('from one page to the next no stylesheet is missing', () => {
  const links = (file: string, rel: string) => (readFileSync(`out/${file}`, 'utf8').match(/<link\b[^>]*>/g) ?? []).filter(tag => tag.includes(` rel="${rel}"`)).flatMap(tag => / href="([^"]+\.css)"/.exec(tag)?.[1] ?? []);
  const landing = links('index.html', 'stylesheet');
  expect(landing.length).toBeGreaterThan(0);
  for (const path of PAGES.slice(1, -1)) {
    const own = links(`${path}.html`, 'stylesheet');
    expect(landing, `/ brings along what ${path} needs`).toEqual(expect.arrayContaining(own));
    expect([...own, ...links(`${path}.html`, 'prefetch')], `${path} fetches ahead what / needs`).toEqual(expect.arrayContaining(landing));
  }
});

test('a browser without prerendering fetches the next page when the pointer comes to its link', async ({ page }) => {
  await page.addInitScript(() => { delete (Document.prototype as unknown as { prerendering?: boolean }).prerendering; });
  await page.goto('/privacy', { waitUntil: 'load' });
  const asked = page.waitForRequest(request => new URL(request.url()).pathname === '/support' && !request.isNavigationRequest());
  await expect(async () => {
    await page.mouse.move(0, 0);
    await page.getByRole('banner').getByRole('link', { name: 'Support' }).hover();
    await Promise.race([asked, new Promise((_, no) => setTimeout(() => no(new Error('not yet')), 300))]);
  }).toPass({ timeout: 5000 });
});

test('a page nobody looks at yet doesn’t fetch the screenshots', async ({ page }) => {
  const shots: string[] = [];
  page.on('request', request => { if (request.url().includes('/shots/')) shots.push(request.url()); });
  await page.addInitScript(() => {
    let hidden = true;
    Object.defineProperty(document, 'hidden', { get: () => hidden, configurable: true });
    Object.assign(window, { __show: () => { hidden = false; document.dispatchEvent(new Event('visibilitychange')); } });
  });
  await page.goto('/', { waitUntil: 'load' });
  await running(page);
  await page.waitForTimeout(300);
  expect(shots).toEqual([]);
  await page.evaluate(() => (window as unknown as { __show: () => void }).__show());
  await expect.poll(() => shots.length).toBeGreaterThan(0);
});

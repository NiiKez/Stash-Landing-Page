import { AxeBuilder } from '@axe-core/playwright';
import { expect, type Locator, type Page } from '@playwright/test';
import { CAPTURE, SAVED } from '@/content/landing';

export const PAGES = ['/', '/privacy', '/terms', '/support', '/delete-account', '/impressum', '/no-such-page'] as const;
export type Path = (typeof PAGES)[number];
export const SIZES = {
  small: { width: 320, height: 700 },
  phone: { width: 390, height: 844 },
  tablet: { width: 820, height: 1180 },
  wide: { width: 1440, height: 900 },
  side: { width: 844, height: 390 }, // a phone on its side
};
export const SCHEMES = ['light', 'dark'] as const;

/** Collects everything a page must not do: complain in the console, ask another server, or ask for something that isn't there. */
export function watch(page: Page) {
  const wrong: string[] = [];
  const requests: string[] = [];
  const isOwn = (url: string) => /^(http:\/\/localhost:|data:|blob:)/.test(url);
  page.on('console', message => {
    if (message.type() !== 'error' && message.type() !== 'warning') return;
    // A browser reports the 404 of an unknown address itself, and that one is right
    if (message.location().url.endsWith('/no-such-page')) return;
    wrong.push(`console: ${message.text()} (${message.location().url})`);
  });
  page.on('pageerror', error => wrong.push(`error: ${error.message}`));
  page.on('request', request => {
    requests.push([request.method(), request.url(), request.postData() ?? '', ...Object.values(request.headers())].join(' '));
    if (!isOwn(request.url())) wrong.push(`asks another server: ${request.url()}`);
  });
  page.on('requestfailed', request => wrong.push(`failed: ${request.url()} ${request.failure()?.errorText}`));
  page.on('response', response => {
    if (response.status() >= 400 && !response.url().endsWith('/no-such-page')) wrong.push(`${response.status()}: ${response.url()}`);
  });
  return { wrong, requests };
}

/** Takes every script out of the pages before the browser sees them. Turning JavaScript off in the browser would also stop axe. */
export const withoutScripts = (page: Page) => page.route(url => url.hostname === 'localhost' && !/\.\w+$/.test(url.pathname), async route => {
  const response = await route.fetch();
  await route.fulfill({ response, body: (await response.text()).replace(/<script\b[\s\S]*?<\/script>|<link [^>]*as="script"[^>]*>/g, '') });
});

/** Adds up how far things jump. Read it with `shift()`. */
export async function countShifts(page: Page) {
  await page.addInitScript(() => {
    const total = { shift: 0 };
    Object.assign(window, { __cls: total });
    new PerformanceObserver(list => {
      for (const entry of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) if (!entry.hadRecentInput) total.shift += entry.value;
    }).observe({ type: 'layout-shift', buffered: true });
  });
}
export const shift = (page: Page) => page.evaluate(() => (window as unknown as { __cls: { shift: number } }).__cls.shift);

/** Fonts are there and nothing that ends is still moving. A colour can travel from parent to child, one step after the other. */
export async function settled(page: Page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    for (let quiet = 0; quiet < 3; quiet++) {
      await new Promise(done => requestAnimationFrame(done));
      const ending = document.getAnimations().filter(a => a.playState === 'running' && a.effect?.getComputedTiming().endTime !== Infinity);
      if (ending.length) quiet = -1;
      await Promise.all(ending.map(a => a.finished.catch(() => null)));
    }
  });
}

/** Text or a page that is wider than the window. `body` clips what sticks out, so text has to be looked for one by one. */
export function sideways(page: Page) {
  return page.evaluate(() => {
    const found: string[] = [];
    const width = document.documentElement.clientWidth;
    scrollTo({ left: 9999, top: scrollY, behavior: 'instant' });
    if (scrollX !== 0) found.push(`the page scrolls ${scrollX} sideways`);
    scrollTo({ left: 0, top: scrollY, behavior: 'instant' });
    if (document.documentElement.scrollWidth > width) found.push(`the page is ${document.documentElement.scrollWidth} wide in a window of ${width}`);

    const cutOnPurpose = (el: Element | null): boolean => !!el && el !== document.body && (getComputedStyle(el).overflowX !== 'visible' || getComputedStyle(el).clipPath !== 'none' || cutOnPurpose(el.parentElement));
    const words = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    while (words.nextNode()) {
      const parent = words.currentNode.parentElement!;
      if (!words.currentNode.textContent?.trim() || parent.closest('script, style, noscript, svg') || !parent.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
      range.selectNodeContents(words.currentNode);
      const box = range.getBoundingClientRect();
      if (box.width && (box.right > width + 1 || box.left < -1) && !cutOnPurpose(parent)) found.push(`“${words.currentNode.textContent.trim().slice(0, 40)}” runs from ${Math.round(box.left)} to ${Math.round(box.right)} of ${width}`);
    }
    return found;
  });
}

// The same page. axe's types come from another version of Playwright than ours.
type AxePage = ConstructorParameters<typeof AxeBuilder>[0]['page'];

/** What axe calls serious or critical, one line each */
export async function axe(page: Page) {
  const { violations } = await new AxeBuilder({ page: page as unknown as AxePage }).options({ resultTypes: ['violations'] }).analyze();
  return violations.filter(v => v.impact === 'serious' || v.impact === 'critical').flatMap(v => v.nodes.map(n => `${v.id}: ${n.target.join(' ')} · ${n.failureSummary?.replace(/\s+/g, ' ')}`));
}

/** Everything you can tap answers on 44 × 44, even if it looks smaller. Links inside a sentence may be as small as their word. */
export function tooSmall(page: Page) {
  return page.evaluate(() => {
    const found: string[] = [];
    const before = scrollY;
    for (const el of document.querySelectorAll<HTMLElement>('a[href], button, summary, textarea')) {
      if (el.closest('[inert]') || !el.checkVisibility({ visibilityProperty: true }) || getComputedStyle(el).clipPath !== 'none') continue;
      const sentence = el.closest('p, li, dd, td');
      if (sentence && getComputedStyle(el).display === 'inline' && sentence.textContent!.trim() !== el.textContent!.trim()) continue;
      const box = el.getBoundingClientRect();
      if (box.width < 2 || box.height < 2 || (box.width >= 43.9 && box.height >= 43.9)) continue;
      el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
      const { left, top, width, height } = el.getBoundingClientRect();
      const [x, y] = [left + width / 2, top + height / 2];
      const answers = (dx: number, dy: number) => { const hit = document.elementFromPoint(x + dx, y + dy); return !!hit && (el.contains(hit) || hit.closest('label')?.control === el); };
      // 44 wide and 44 high, wherever around the middle that is
      const reach = (dx: number, dy: number) => { let n = 0; while (n < 44 && answers(dx * (n + 1), dy * (n + 1))) n++; return n; };
      const [w, h] = [Math.max(width, reach(1, 0) + reach(-1, 0) + 1), Math.max(height, reach(0, 1) + reach(0, -1) + 1)];
      if (w < 43.5 || h < 43.5) found.push(`“${(el.getAttribute('aria-label') ?? el.textContent ?? '').trim().slice(0, 40)}” is ${Math.round(w)} × ${Math.round(h)}`);
    }
    scrollTo({ top: before, behavior: 'instant' });
    return found;
  });
}

/* The landing page, by what it says */

export const button = (page: Page | Locator, name: string) => page.getByRole('button', { name, exact: true });
export const field = (page: Page) => page.getByRole('textbox', { name: CAPTURE.label });
export const save = (page: Page) => button(page, CAPTURE.save);
export const saved = (page: Page) => page.getByRole('heading', { name: SAVED.h2, exact: true });
export const isPinned = (page: Page) => page.evaluate(() => document.documentElement.classList.contains('run'));
/** The journey has taken over from the script in the page: the scenes that aren't on are out of reach. In the HTML none is. */
export const running = async (page: Page) => {
  await page.waitForFunction(name => [...document.querySelectorAll('h2')].find(h => h.textContent === name)?.closest('[inert]'), SAVED.h2);
  expect(await isPinned(page)).toBe(true);
};
/** Scrolls to a position of the journey, counted in windows */
export const goTo = async (page: Page, screens: number) => {
  await page.evaluate(s => scrollTo({ top: s * innerHeight, behavior: 'instant' }), screens);
  await page.waitForTimeout(450); // the drawn position follows with a time constant of 62 ms
};
/** Inside the window, not hidden and not faded out */
export const inView = (locator: Locator) => locator.evaluate(el => {
  const box = el.getBoundingClientRect();
  let seen = 1;
  for (let e: Element | null = el; e; e = e.parentElement) seen *= Number(getComputedStyle(e).opacity);
  return el.checkVisibility({ visibilityProperty: true }) && seen > 0.95 && box.bottom > 0 && box.top < innerHeight && box.width > 0;
});

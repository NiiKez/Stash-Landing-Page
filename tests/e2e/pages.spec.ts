import { expect, test, type Page } from '@playwright/test';
import { SITE } from '@/content/site';
import { axe, countShifts, PAGES, SCHEMES, settled, shift, sideways, SIZES, tooSmall, watch, withoutScripts } from './site';

/* Every page at every size, moving, standing still and without JavaScript, each a fresh visit: 7 × 5 × 3.
   Light and dark differ only in CSS, so one visit looks at both. axe is slow, so a visit asks it about one of the two;
   across the three ways every page, size and mode gets its turn. */
const WAYS = {
  moving: { reducedMotion: 'no-preference', scripts: true },
  still: { reducedMotion: 'reduce', scripts: true },
  'without JavaScript': { reducedMotion: 'no-preference', scripts: false },
} as const;

async function look(page: Page, scheme: (typeof SCHEMES)[number]) {
  await page.emulateMedia({ colorScheme: scheme });
  await settled(page);
  expect.soft(await sideways(page), `${scheme}: nothing sticks out sideways`).toEqual([]);
}

for (const path of PAGES) {
  for (const [w, [way, { scripts, reducedMotion }]] of Object.entries(WAYS).entries()) {
    test.describe(`${path} ${way}`, () => {
      test.use({ contextOptions: { reducedMotion } });
      for (const [s, [name, viewport]] of Object.entries(SIZES).entries()) {
        const [first, second] = (w + s) % 2 ? SCHEMES : [...SCHEMES].reverse();
        test(`${name}, ${second} for axe`, async ({ page }) => {
          const { wrong } = watch(page);
          await page.setViewportSize(viewport);
          await page.emulateMedia({ colorScheme: first });
          if (!scripts) await withoutScripts(page);
          await countShifts(page);
          await page.goto(path);
          await settled(page);
          expect.soft(await shift(page), 'layout shift').toBeLessThanOrEqual(0.02);
          await expect(page.locator('h1')).toHaveCount(1);
          await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
          await look(page, first);
          await look(page, second);
          expect.soft(await axe(page), 'axe').toEqual([]);
          if (way !== 'moving') expect.soft(await tooSmall(page), 'at least 44 × 44').toEqual([]);
          expect(wrong).toEqual([]);
        });
      }
    });
  }
}

test.describe('text twice as large', () => {
  for (const path of PAGES) {
    test(path, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(path);
      await page.addStyleTag({ content: 'html { font-size: 200% }' });
      for (const size of ['phone', 'tablet', 'wide'] as const) {
        await page.setViewportSize(SIZES[size]);
        await settled(page);
        expect.soft(await sideways(page), size).toEqual([]);
      }
    });
  }
});

test('the head of every page: its own title, description and address', async ({ page }) => {
  const seen = { title: new Set<string>(), description: new Set<string>() };
  for (const path of PAGES) {
    await page.goto(path);
    const head = await page.evaluate(() => {
      const meta = (name: string) => document.querySelector(`meta[name="${name}"], meta[property="${name}"]`)?.getAttribute('content') ?? '';
      return {
        title: document.title, description: meta('description'), lang: document.documentElement.lang, canonical: document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href,
        robots: [...document.querySelectorAll('meta[name="robots"]')].map(m => m.getAttribute('content')).join(), image: meta('og:image'),
      };
    });
    expect.soft(head.lang).toBe('en');
    expect.soft(head.title, path).toContain(SITE.name);
    expect.soft(head.description.length, `description of ${path}`).toBeGreaterThan(20);
    if (path === '/no-such-page') {
      expect.soft(head.robots).toContain('noindex');
      expect.soft(head.canonical).toBeUndefined();
    } else {
      expect.soft(head.canonical).toBe(new URL(path, SITE.url).href);
      expect.soft(head.robots).not.toContain('noindex');
      expect.soft(head.image, path).toBe(`${SITE.url}/og.png`);
    }
    seen.title.add(head.title);
    seen.description.add(head.description);
  }
  expect(seen.title.size).toBe(PAGES.length);
  expect(seen.description.size).toBe(PAGES.length);
});

test('every page asks for its font at once, or the text jumps when it arrives', async ({ request }) => {
  for (const path of PAGES) {
    const html = await (await request.get(path)).text();
    const fonts = [...html.matchAll(/<link\b[^>]*\bas="font"[^>]*>/g)].map(([tag]) => tag.match(/href="([^"]+)"/)![1]);
    expect.soft(fonts, path).toHaveLength(1);
    expect.soft((await request.get(fonts[0] ?? '/no-font')).status(), path).toBe(200);
  }
});

test('every link and file on this site leads somewhere', async ({ page, request }) => {
  const asked = new Map<string, number>();
  const ids = new Map<string, Set<string>>();
  const named: { from: string; url: URL }[] = [];
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const path of PAGES) {
    await page.goto(path);
    const found = await page.evaluate(() => ({
      ids: [...document.querySelectorAll('[id]')].map(e => e.id),
      urls: [
        ...[...document.querySelectorAll('[href]')].map(e => e.getAttribute('href')!),
        ...[...document.querySelectorAll('[src]')].map(e => e.getAttribute('src')!),
        ...[...document.querySelectorAll('[srcset]')].flatMap(e => e.getAttribute('srcset')!.split(',').map(s => s.trim().split(' ')[0])),
        document.querySelector('meta[property="og:image"]')?.getAttribute('content') ?? '/',
      ],
    }));
    ids.set(path, new Set(found.ids));
    named.push(...found.urls.map(url => ({ from: path, url: new URL(url, SITE.url + path) })).filter(n => n.url.origin === SITE.url));
  }
  for (const { from, url } of named) {
    if (url.pathname === '/no-such-page') { expect.soft([...ids.get(from)!], `${from} links to ${url.hash}`).toContain(url.hash.slice(1)); continue; }
    if (!asked.has(url.pathname)) asked.set(url.pathname, (await request.get(url.pathname)).status());
    expect.soft(asked.get(url.pathname), `${from} names ${url.pathname}`).toBe(200);
    expect.soft(url.pathname, 'no .html and no slash at the end').not.toMatch(/\.html$|.\/$/);
    const goal = ids.get(url.pathname);
    if (goal && url.hash) expect.soft([...goal], `${from} links to ${url.pathname}${url.hash}`).toContain(decodeURIComponent(url.hash.slice(1)));
  }
  for (const file of ['/robots.txt', '/sitemap.xml']) expect((await request.get(file)).status()).toBe(200);
  const sitemap = await (await request.get('/sitemap.xml')).text();
  for (const path of PAGES.filter(p => p !== '/no-such-page')) expect(sitemap).toContain(`<loc>${new URL(path, SITE.url).href}</loc>`);
});

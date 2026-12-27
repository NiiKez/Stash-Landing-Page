import { expect, test, type Locator, type Page } from '@playwright/test';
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
        robots: [...document.querySelectorAll('meta[name="robots"]')].map(m => m.getAttribute('content')).join(), image: meta('og:image'), banner: meta('apple-itunes-app'),
        homeScreen: [meta('application-name'), meta('apple-mobile-web-app-title')], barless: document.querySelectorAll('meta[name$="web-app-capable"]').length,
      };
    });
    expect.soft(head.lang).toBe('en');
    expect.soft(head.title, path).toContain(SITE.name);
    expect.soft(head.description.length, `description of ${path}`).toBeGreaterThan(20);
    expect.soft(head.banner, `the App Store banner on ${path}`).toBe(path === '/' || path === '/no-such-page' ? '' : `app-id=${SITE.appId}`);
    expect.soft(head.homeScreen, 'the name on a home screen').toEqual([SITE.name, SITE.name]);
    expect.soft(head.barless, 'and it opens in the browser').toBe(0);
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

test.describe('an address with a slash at the end', () => {
  for (const path of PAGES.filter(p => p !== '/' && p !== '/no-such-page')) {
    test(`${path}/ is the same page`, async ({ page, request }) => {
      const { wrong } = watch(page);
      const plain = await request.get(path, { maxRedirects: 0 });
      expect(plain.status(), 'without the slash it answers itself').toBe(200);
      const response = await page.goto(`${path}/`);
      expect(response!.status()).toBe(200);
      expect(await response!.text()).toBe(await plain.text());
      await settled(page);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new URL(path, SITE.url).href);
      expect(wrong).toEqual([]);
    });
  }
});

test('on a text page the links in the top bar keep their distance from “Stash”, or go below it', async ({ page }) => {
  await page.goto('/privacy');
  await settled(page);
  for (let width = 320; width <= 620; width += 3) {
    await page.setViewportSize({ width, height: 700 });
    const { beside, below } = await page.getByRole('banner').evaluate(bar => {
      const words = (a: Element) => { const r = document.createRange(); r.selectNodeContents(a); return r.getBoundingClientRect(); };
      const brand = words(bar.querySelector('a')!), first = words(bar.querySelector('nav a')!);
      return { beside: first.left - brand.right, below: first.top - brand.bottom };
    });
    expect.soft(below > 0 || beside > 15.5, `${width}: ${Math.round(beside)} beside it`).toBe(true);
  }
});

test('a heading that a link leads to takes the focus without a ring, a control keeps its ring', async ({ page }) => {
  const ring = (what: Locator) => what.evaluate(e => { const s = getComputedStyle(e); return s.outlineStyle === 'none' ? 0 : parseFloat(s.outlineWidth); });
  for (const path of ['/privacy', '/terms', '/support', '/delete-account']) {
    await page.goto(path);
    const last = (await sectionLinks(page).last().getAttribute('href'))!;
    await page.goto('about:blank');
    await page.goto(path + last);
    const heading = page.locator(last);
    await expect(heading).toBeFocused();
    expect(await heading.evaluate(h => h.matches(':focus-visible')), 'the browser would draw one').toBe(true);
    expect.soft(await ring(heading), path + last).toBe(0);
    await page.keyboard.press('Tab');
    expect.soft(await ring(page.locator(':focus')), 'the next stop').toBe(3);
  }
});

const sectionLinks = (page: Page) => page.locator('nav li a[href^="#"]');
const marked = (page: Page) => page.locator('nav li a[aria-current="location"]');

test.describe('the section list marks the section that was asked for', () => {
  // From a phone to a very tall monitor, where the last sections can't come to the top
  for (const [width, height] of [[390, 844], [853, 1080], [1920, 1080], [3840, 2160]]) {
    test(`${width} × ${height}`, async ({ page }) => {
      test.slow();
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      for (const path of ['/privacy', '/terms', '/support', '/delete-account']) {
        await page.goto(path);
        const hashes = await sectionLinks(page).evaluateAll(links => links.map(a => a.getAttribute('href')!));
        for (const hash of hashes) {
          await page.goto('about:blank');
          await page.goto(`${path}${hash}`);
          await expect.soft(marked(page), `${path}${hash}, opened`).toHaveAttribute('href', hash);
        }
        for (const hash of hashes) {
          await page.locator(`nav li a[href="${hash}"]`).click();
          await expect.soft(marked(page), `${path}${hash}, clicked`).toHaveAttribute('href', hash);
        }
        // Back to the one before, then away from it
        await page.goBack();
        await expect.soft(marked(page), `${path}, back`).toHaveAttribute('href', hashes.at(-2)!);
        await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
        await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
        await expect.soft(marked(page).and(page.locator(`[href="${hashes.at(-2)}"]`)), `${path}, scrolled away`).toHaveCount(0);
      }
    });
  }
});

test('the row of section names shows that there is more, and all of the name with the focus', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const [width, path] of [[853, '/privacy'], [390, '/privacy'], [320, '/terms']] as const) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(path);
    const row = page.locator('nav ol:has(a[href^="#"])');
    /** How far the row fades at its two ends */
    const fades = () => row.evaluate(el => ['--before', '--after'].map(name => parseFloat(el.style.getPropertyValue(name))));
    await expect.poll(fades, `${path} at ${width}, at its start`).toEqual([0, 32]);
    const links = await sectionLinks(page).all();
    await links[0].focus();
    for (const [i, link] of links.entries()) {
      if (i) await page.keyboard.press('Tab');
      await expect(link).toBeFocused();
      // The ring is 3 wide and stands 4 away
      const inside = async () => {
        const [box, [before, after]] = [(await link.boundingBox())!, await fades()];
        return box.x - 7 >= before && box.x + box.width + 7 <= width - after;
      };
      await expect.poll(inside, `${path} at ${width}, name ${i + 1}`).toBe(true);
    }
    await expect.poll(fades, `${path} at ${width}, at its end`).toEqual([32, 0]);
  }
});

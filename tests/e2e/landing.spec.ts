import { expect, test, type Locator, type Page } from '@playwright/test';
import { EXAMPLES, IDEA_MAX } from '@/content/examples';
import { exportText } from '@/content/export';
import { CAPTURE, EXPORT, FACTS_H2, NEXT, PANTRY, PARTS, PHOTO, PLAN, SAVED, VOICE, WHICH } from '@/content/landing';
import { doneLabel, MVP, MVP_START, POST_MVP } from '@/content/project';
import { projectCount, PROJECTS } from '@/content/projects';
import { SITE } from '@/content/site';
import { button, field, inView, isPinned, running, save, saved, settled, sideways, SIZES, watch } from './site';

/* What the landing page does, standing still. It is the same page as the moving one, and faster to ask. */
test.use({ contextOptions: { reducedMotion: 'reduce' }, colorScheme: 'light', viewport: SIZES.wide });

const IDEA = 'Tells my neighbours when the soup is ready.';
/** The words beside the photo icon, as they are seen */
const hint = (page: Page) => page.getByRole('link', { name: CAPTURE.photo }).locator('+ span');
const paper = (page: Page) => page.getByLabel(EXPORT.paper);
const feature = (page: Page, i: number) => page.getByRole('button', { name: MVP[i].text });
const filters = (page: Page) => page.getByRole('group', { name: WHICH.group });
const grid = (page: Page) => page.getByRole('list').filter({ hasText: 'Polite Invoice' }); // the list in “Saved” stops before it
const modes = (page: Page) => page.getByRole('group', { name: PANTRY.switch });
const colours = (page: Page) => page.evaluate(() => {
  const first = [...document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')].find(m => !m.media || matchMedia(m.media).matches);
  return { bar: first?.content.toUpperCase(), page: getComputedStyle(document.documentElement).backgroundColor };
});
/** Also right after a click, while a colour is on its way */
const expectColours = (page: Page, want: typeof LIGHT, why?: string) => expect.poll(() => colours(page), why).toEqual(want);
const LIGHT = { bar: '#F3F3F4', page: 'rgb(243, 243, 244)' }, DARK = { bar: '#0F0F10', page: 'rgb(15, 15, 16)' };

test('the idea is saved and shows up everywhere, and nowhere else', async ({ page, context }) => {
  const { wrong, requests } = watch(page);
  await page.goto('/');
  await field(page).fill(IDEA);
  await field(page).press('Enter');
  await expect(saved(page)).toBeFocused();
  await expect(saved(page)).toBeInViewport();
  await expect(page.getByRole('status').filter({ hasText: SAVED.toast })).toBeVisible();
  await expect(button(page, SAVED.view), 'standing still the toast has no View').toHaveCount(0);

  await expect(page.locator('[data-slot]'), 'first in the list').toContainText(IDEA);
  await expect(page.getByRole('heading', { level: 2, name: IDEA }), 'the name of the project').toBeVisible();
  await expect(grid(page).getByRole('listitem').first()).toContainText(IDEA);
  await expect(paper(page)).toContainText(`# ${IDEA}`);
  await expect(page.getByText(EXAMPLES[0]).filter({ visible: true }), 'the example is gone').toHaveCount(0);

  // Then the whole page once, so everything that loads late has loaded
  for (const scene of [PANTRY.h2, VOICE.h2, PHOTO.h2, WHICH.h2, EXPORT.h2, FACTS_H2]) await page.getByRole('heading', { name: scene }).scrollIntoViewIfNeeded();
  await page.waitForLoadState('networkidle');
  const kept = await page.evaluate(() => JSON.stringify([location.href, history.state, document.title, document.cookie, { ...localStorage }, { ...sessionStorage }]));
  const words = /neighbours|soup/i;
  expect(kept).not.toMatch(words);
  expect(await page.evaluate(async () => (await indexedDB.databases()).length + (await caches.keys()).length)).toBe(0);
  expect(await context.cookies()).toEqual([]);
  expect(requests.filter(r => words.test(decodeURIComponent(r)))).toEqual([]);
  expect(requests.filter(r => !r.startsWith('GET')), 'nothing is ever sent').toEqual([]);
  expect(wrong).toEqual([]);
});

test('Save without typing saves the example on show', async ({ page }) => {
  await page.goto('/');
  await save(page).click();
  await expect(saved(page)).toBeFocused();
  await expect(page.getByRole('heading', { level: 2, name: EXAMPLES[0] })).toBeVisible();
});

test('Save says what is missing, and the field keeps the focus', async ({ page }) => {
  await page.goto('/');
  await field(page).click();
  await expect(save(page)).toHaveAttribute('aria-disabled', 'true');
  for (const text of ['', '   ']) {
    await field(page).fill(text);
    await save(page).click({ force: true });
    await expect(hint(page)).toHaveText(CAPTURE.empty);
    await expect(field(page), 'and so does a screen reader').toHaveAccessibleDescription(CAPTURE.empty);
    await expect(field(page)).toBeFocused();
    expect(await page.evaluate(() => scrollY)).toBe(0);
  }
  await field(page).fill('Soup');
  await expect(save(page)).not.toHaveAttribute('aria-disabled', 'true');
});

test('the field takes 120 characters and counts the last ones', async ({ page }) => {
  await page.goto('/');
  await field(page).click();
  await page.keyboard.insertText('a'.repeat(IDEA_MAX - CAPTURE.leftFrom - 1));
  await expect(page.getByText(/characters? left/)).toHaveCount(0);
  await page.keyboard.insertText('b');
  await expect(hint(page)).toHaveText(CAPTURE.left(CAPTURE.leftFrom));
  await page.keyboard.insertText('c'.repeat(39));
  await expect(hint(page)).toHaveText(CAPTURE.left(1));
  await page.keyboard.insertText('dddddd');
  expect((await field(page).inputValue()).length).toBe(IDEA_MAX);
});

test('the longest idea fits everywhere, also as one long word', async ({ page }) => {
  await page.goto('/');
  for (const [name, size] of Object.entries(SIZES)) {
    await page.setViewportSize(size);
    for (const text of ['Tells everyone in the house whose turn it is to empty the dishwasher, and knows when somebody only pretended to do it.', 'w'.repeat(IDEA_MAX)]) {
      await field(page).fill(text);
      await settled(page);
      const box = await field(page).evaluate((el: HTMLTextAreaElement) => ({ size: parseFloat(getComputedStyle(el).fontSize), cut: el.scrollHeight - el.clientHeight, wide: el.scrollWidth - el.clientWidth }));
      expect.soft(box.size, `${name}: Safari zooms into anything smaller`).toBeGreaterThanOrEqual(16);
      expect.soft(Math.max(box.cut, box.wide), `${name}: nothing is cut off while typing`).toBeLessThanOrEqual(4);
      await field(page).press('Enter');
      await expect(page.getByRole('heading', { level: 2, name: text })).toBeVisible();
      expect.soft(await sideways(page), name).toEqual([]);
    }
  }
});

test('Enter doesn’t save while a Japanese or Chinese word is being put together', async ({ page }) => {
  await page.goto('/');
  await field(page).fill('地図');
  await field(page).dispatchEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true, cancelable: true });
  await expect(field(page)).toBeFocused();
  await expect(page.getByRole('heading', { level: 2, name: EXAMPLES[0] })).toBeVisible();
  // Safari says that the word is finished before it reports the Enter. Only the 229 is left.
  await field(page).dispatchEvent('keydown', { key: 'Enter', keyCode: 229, bubbles: true, cancelable: true });
  await expect(field(page)).toBeFocused();
  await expect(page.getByRole('heading', { level: 2, name: EXAMPLES[0] })).toBeVisible();
  await field(page).press('Enter');
  await expect(page.getByRole('heading', { level: 2, name: '地図' })).toBeVisible();
});

test('a ticked feature counts here, on the plan and in the exported text', async ({ page }) => {
  await page.goto('/');
  const line = (done: boolean) => `- [${done ? 'x' : ' '}] ${MVP[1].text} (`;
  await expect(page.getByText(doneLabel(MVP_START), { exact: true })).toHaveCount(2);
  await expect(paper(page)).toContainText(line(false));
  await feature(page, 1).click();
  await expect(feature(page, 1)).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText('2 of 4 done', { exact: true })).toHaveCount(2);
  for (const place of await page.getByText('2 of 4 done', { exact: true }).all()) await expect(place).toBeVisible();
  await expect(paper(page)).toContainText(line(true));
  await expect(paper(page)).not.toContainText(line(false));
  await feature(page, 2).press('Space');
  await feature(page, 3).press('Enter');
  await expect(page.getByText('All done', { exact: true })).toHaveCount(2);
  await feature(page, 0).click();
  await expect(page.getByText('3 of 4 done', { exact: true })).toHaveCount(2);
});

test('Post-MVP opens and closes', async ({ page }) => {
  await page.goto('/');
  const widget = page.getByRole('listitem').filter({ hasText: POST_MVP[0].text });
  await expect(widget).toBeHidden();
  await page.getByRole('heading', { name: 'Post-MVP' }).click();
  await expect(widget).toBeVisible();
  await page.getByRole('heading', { name: 'Post-MVP' }).click();
  await expect(widget).toBeHidden();
});

test('the filter shows the right projects and says how many', async ({ page }) => {
  await page.goto('/');
  for (const name of [...WHICH.filters.slice(1), WHICH.filters[0]]) {
    await button(filters(page), name).click();
    const shown = PROJECTS.filter(p => name === 'All' || p.status === name);
    await expect(grid(page).getByRole('listitem')).toHaveCount(shown.length);
    await expect(page.locator('main').getByText(projectCount(shown.length), { exact: true }).last()).toBeVisible();
    for (const other of WHICH.filters) await expect(button(filters(page), other)).toHaveAttribute('aria-pressed', String(other === name));
  }
  expect(PROJECTS.filter(p => p.status === 'Active').length, 'Active, Ready and Draft are two each').toBe(2);
});

test('in three columns the page below the grid stays where it is', async ({ page }) => {
  await page.goto('/');
  const top = () => page.getByRole('heading', { name: EXPORT.h2 }).evaluate(h => Math.round(h.getBoundingClientRect().top + scrollY));
  const before = await top();
  await button(filters(page), 'Active').click();
  await settled(page);
  expect(await top()).toBe(before);
});

test('Light and Dark stay, Auto forgets, and the browser’s bar follows', async ({ page, context }) => {
  await page.goto('/');
  await expectColours(page, LIGHT);
  await expect(button(modes(page), 'Auto')).toHaveAttribute('aria-pressed', 'true');
  await button(modes(page), 'Dark').click();
  await expect(button(modes(page), 'Dark')).toHaveAttribute('aria-pressed', 'true');
  await expectColours(page, DARK);
  expect(await page.evaluate(() => ({ ...localStorage }))).toEqual({ theme: 'dark' });

  const other = await context.newPage();
  await other.goto('/privacy');
  await expectColours(other, DARK, 'the text pages match');
  await page.reload();
  await expectColours(page, DARK, 'after a reload');
  await expect(button(modes(page), 'Dark')).toHaveAttribute('aria-pressed', 'true');

  await page.emulateMedia({ colorScheme: 'dark' });
  await button(modes(page), 'Light').click();
  await expectColours(page, LIGHT, 'light on a dark system');
  await expectColours(other, LIGHT, 'an open tab follows');

  await button(modes(page), 'Auto').click();
  await expectColours(page, DARK, 'back to the system');
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
});

test('the mode still switches when the browser blocks storage', async ({ page }) => {
  const { wrong } = watch(page);
  await page.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('blocked', 'SecurityError'); } }));
  await page.goto('/');
  await button(modes(page), 'Dark').click();
  await expectColours(page, DARK);
  expect(wrong).toEqual([]);
});

test('only the screenshots of the mode on show are loaded', async ({ page }) => {
  const shots: string[] = [];
  page.on('request', r => { if (r.url().includes('/shots/')) shots.push(r.url()); });
  await page.goto('/');
  const loaded = (mode: string) => new Set(shots.filter(url => url.includes(`-${mode}-`))).size;
  const visit = async () => { for (const text of [PANTRY.sentence, EXPORT.small]) await page.getByText(text).scrollIntoViewIfNeeded(); };
  await visit();
  await expect.poll(() => loaded('light')).toBe(6);
  expect(loaded('dark')).toBe(0);
  await button(modes(page), 'Dark').click();
  await visit();
  await expect.poll(() => loaded('dark')).toBe(6);
  const broken = await page.evaluate(async () => {
    const shown = [...document.images].filter(i => i.checkVisibility());
    shown.forEach(i => { i.loading = 'eager'; });
    return (await Promise.all(shown.map(i => i.decode().then(() => null, () => i.src)))).filter(Boolean);
  });
  expect(broken).toEqual([]);
});

test('Copy puts the whole text on the clipboard', async ({ page, context, browserName }) => {
  await context.grantPermissions(browserName === 'webkit' ? ['clipboard-read'] : ['clipboard-read', 'clipboard-write']);
  await page.setViewportSize(SIZES.phone); // where the sheet shows only the beginning
  await page.goto('/');
  await field(page).fill(IDEA);
  await field(page).press('Enter');
  await feature(page, 1).click();
  await button(page, EXPORT.button).click();
  await expect(page.getByRole('status').filter({ hasText: EXPORT.copied })).toBeVisible();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied.trimEnd()).toBe(exportText(IDEA, [true, true, false, false]));
});

test('Copy says so when the browser doesn’t allow it', async ({ page }) => {
  await page.addInitScript(() => {
    navigator.clipboard.writeText = () => Promise.reject(new DOMException('no', 'NotAllowedError'));
    document.execCommand = () => false;
  });
  await page.goto('/');
  await button(page, EXPORT.button).click();
  await expect(page.getByRole('status').filter({ hasText: EXPORT.blocked })).toBeVisible();
});

test('the voice demo is there to read, and nothing asks for the microphone', async ({ page }) => {
  await page.addInitScript(() => { navigator.mediaDevices.getUserMedia = () => { throw new Error('asked for the microphone'); }; });
  const { wrong } = watch(page);
  await page.goto('/');
  await page.getByRole('link', { name: CAPTURE.mic }).click();
  await expect(page.getByRole('heading', { name: VOICE.h2 })).toBeInViewport();
  await expect(page.getByText(VOICE.gotIt, { exact: true })).toBeVisible();
  await expect(page.getByText(VOICE.spoken, { exact: true }).first()).toBeAttached();
  await expect(button(page, VOICE.play)).toBeVisible();
  expect(wrong).toEqual([]);
});

test('the headings tell the whole story in order, and every tab jumps to its part', async ({ page }) => {
  await page.goto('/');
  const all = await page.locator('main').getByRole('heading').evaluateAll(list => list.map(h => `${h.tagName} ${h.textContent.replace(/\s+/g, ' ').trim()}`));
  const story = all.filter(h => /^H[123]/.test(h));
  expect(story).toEqual([
    `H1 ${CAPTURE.h1}`, `H2 ${SAVED.h2}`, `H2 ${EXAMPLES[0]}`, ...PARTS.map(p => `H3 ${p.h3}`), `H3 ${PLAN.h3}`,
    ...[PANTRY.h2, VOICE.h2, PHOTO.h2, WHICH.h2, EXPORT.h2, FACTS_H2, `${NEXT.first} ${NEXT.second}`].map(h => `H2 ${h}`),
  ]);
  for (const { tab, h3 } of PARTS) {
    await page.getByRole('link', { name: tab, exact: true }).click();
    await expect(page.getByRole('heading', { name: h3 })).toBeInViewport();
  }
  await expect(page.getByText('5 of 5', { exact: true }).first(), 'standing still the count is at its end').toBeVisible();
});

test('one App Store badge, on the landing page only, and one ink action in view', async ({ page }) => {
  await page.goto('/');
  const badge = page.getByRole('link', { name: CAPTURE.badge });
  await expect(badge).toHaveCount(1);
  await expect(badge).toHaveAttribute('href', SITE.appStore);
  expect(await badge.getByRole('img').evaluateAll(list => list.filter(i => i.checkVisibility()).length)).toBe(1);
  const get = page.getByRole('main').getByRole('link', { name: NEXT.button }), inBar = page.getByRole('banner').getByRole('link', { name: NEXT.button });
  for (const link of [get, inBar]) await expect(link).toHaveAttribute('href', SITE.appStore);
  for (const size of [SIZES.wide, SIZES.phone]) {
    await page.setViewportSize(size);
    await expect(inBar).toBeInViewport();
    const ink = [save(page), button(page, EXPORT.button), get];
    const places = await Promise.all(ink.map(i => i.evaluate(e => { const b = e.getBoundingClientRect(); return [b.top + scrollY, b.bottom + scrollY]; })));
    for (let i = 1; i < places.length; i++) expect(places[i][0] - places[i - 1][1], 'more than a window apart').toBeGreaterThan(size.height);
  }
  for (const path of ['/privacy', '/support', '/no-such-page']) {
    await page.goto(path);
    await expect(page.getByRole('link', { name: CAPTURE.badge })).toHaveCount(0);
  }
});

test('Apple’s line stands on the landing page only', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText(/^Apple, the Apple logo and iPhone are trademarks/)).toBeVisible();
  await page.goto('/privacy');
  await expect(page.getByText(/^Apple, the Apple logo and iPhone are trademarks/)).toHaveCount(0);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false, contextOptions: { reducedMotion: 'no-preference' } });
  test('everything is there, and no button that would do nothing', async ({ page }) => {
    await page.goto('/');
    expect(await isPinned(page)).toBe(false);
    for (const { h3 } of PARTS) await expect(page.getByRole('heading', { name: h3 })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: EXAMPLES[0] })).toBeVisible();
    await expect(page.getByText(VOICE.gotIt, { exact: true })).toBeVisible();
    await expect(paper(page)).toContainText(`# ${EXAMPLES[0]}`);
    const left: string[] = [];
    for (const b of await page.getByRole('button').all()) if (await b.isVisible()) left.push(((await b.getAttribute('aria-label')) ?? (await b.textContent()) ?? '').trim());
    // The four features are part of the picture of the app and stay to be read
    expect(left.filter(name => !MVP.some(f => name.startsWith(f.text)))).toEqual([]);
    await expect(page.getByRole('link', { name: CAPTURE.mic })).toHaveAttribute('href', '#voice');
    await expect(page.getByRole('link', { name: CAPTURE.photo })).toHaveAttribute('href', '#photo');
  });
});

test('a phone on its side stands still, and turning it changes that', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize(SIZES.side);
  await page.goto('/');
  await settled(page);
  expect(await isPinned(page)).toBe(false);
  expect(await inView(page.getByRole('heading', { level: 1 })) || await inView(field(page))).toBe(true);
  await page.setViewportSize(SIZES.phone);
  await expect.poll(() => isPinned(page)).toBe(true);
  await page.setViewportSize(SIZES.side);
  await expect.poll(() => isPinned(page)).toBe(false);
});

test.describe('moving, where windows are low or narrow', () => {
  test.use({ contextOptions: { reducedMotion: 'no-preference' } });

  test('the rings stay clear of what stands inside them', async ({ page }) => {
    await page.goto('/');
    for (const [width, height] of [[1366, 540], [1920, 640], [1280, 520], [1024, 600], [1440, 900], [932, 370], [832, 378], [667, 311], [390, 664], [360, 647], [320, 568]]) {
      await page.setViewportSize({ width, height });
      const demo = page.locator('#voice canvas').locator('..');
      const farthest = await demo.evaluate(block => {
        const rings = block.querySelector('canvas')!.getBoundingClientRect(), R = rings.width / 2.9;
        const x = rings.left + rings.width / 2, y = rings.top + rings.height / 2;
        const texts = [...block.querySelectorAll(':scope > p:not(.sr) > span, button + p')].flatMap(el => {
          const range = document.createRange();
          range.selectNodeContents(el);
          return [...range.getClientRects()].flatMap(b => [b.left, b.right].flatMap(cx => [b.top, b.bottom].map(cy => Math.hypot(cx - x, cy - y))));
        });
        const button = block.querySelector('button')!.getBoundingClientRect();
        const edge = Math.hypot(button.left + button.width / 2 - x, button.top + button.height / 2 - y) + button.width / 2;
        return Math.max(edge, ...texts) / R;
      });
      expect.soft(farthest, `${width} × ${height}: a loud word pulls the inner ring in to 0.81`).toBeLessThan(0.81);
    }
  });

  test('paper gets the whole spoken sentence before the demo has played', async ({ page }) => {
    await page.goto('/');
    const demo = page.locator('#voice canvas').locator('..');
    await expect(demo).toContainText(VOICE.listening);
    // Read in the same breath: the browser prints right after the event
    const printed = await demo.evaluate(block => {
      dispatchEvent(new Event('beforeprint'));
      return { text: block.textContent, unsaid: [...block.querySelectorAll('[aria-hidden] span')].filter(word => getComputedStyle(word).visibility === 'hidden').length };
    });
    expect(printed.text).toContain(VOICE.gotIt);
    expect(printed.unsaid).toBe(0);
    await page.evaluate(() => { dispatchEvent(new Event('afterprint')); });
    await expect(demo, 'and the demo still has its turn').toContainText(VOICE.listening);
  });

  test('a click on the photo icon shows the headline and its sentence, whatever the window', async ({ page }) => {
    test.slow(); // five windows, some of them very large
    for (const [width, height] of [[1366, 625], [1920, 950], [2560, 1080], [3440, 1440], [1440, 900]]) {
      await page.setViewportSize({ width, height });
      await page.goto('/');
      await page.getByRole('link', { name: CAPTURE.photo }).first().click();
      await expect(page.getByRole('heading', { name: PHOTO.h2 }), `${width} × ${height}`).toBeInViewport({ ratio: 1 });
      await expect(page.getByText(PHOTO.sentence), `${width} × ${height}`).toBeInViewport({ ratio: 1 });
    }
  });

  test('on its side a phone shows the napkin and its words in one view, and no word on the white', async ({ page }) => {
    for (const [width, height] of [[568, 263], [667, 311], [832, 378], [890, 510]]) {
      await page.setViewportSize({ width, height });
      await page.goto('/');
      await page.getByRole('link', { name: CAPTURE.photo }).first().click();
      const napkin = page.getByRole('img', { name: PHOTO.alt }), words = [page.getByRole('heading', { name: PHOTO.h2 }), page.getByText(PHOTO.sentence)];
      for (const seen of [napkin, ...words]) await expect(seen, `${width} × ${height}`).toBeInViewport({ ratio: 0.99 });
      const picture = (await napkin.boundingBox())!, left = await Promise.all(words.map(w => w.evaluate(el => { const r = document.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect().left; })));
      expect.soft(Math.min(...left), `${width} × ${height}: the paper ends at 70% of the picture`).toBeGreaterThan(picture.x + picture.width * 0.7);
    }
  });

  test('on its side a phone shows the parts in a size one can read, with room for the words beside them', async ({ page }) => {
    await page.goto('/');
    for (const [width, height] of [[601, 300], [667, 311], [750, 340], [832, 378], [932, 370], [1366, 500]]) {
      await page.setViewportSize({ width, height });
      for (const { h3 } of PARTS) {
        const words = page.getByRole('heading', { name: h3 }).locator('..'), picture = words.locator('+ div');
        const smallest = await picture.evaluate(el => Math.min(...[...el.querySelectorAll('*')].filter(e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent!.trim()) && e.checkVisibility()).map(e => parseFloat(getComputedStyle(e).fontSize))));
        expect.soft(smallest, `${h3} ${width} × ${height}`).toBeGreaterThanOrEqual(12);
        expect.soft((await words.boundingBox())!.width, `${h3} ${width} × ${height}`).toBeGreaterThan(200);
      }
      expect.soft(await sideways(page), `${width} × ${height}`).toEqual([]);
    }
  });

  test('the answers in the facts card keep their distance, however many lines they take', async ({ page }) => {
    await page.goto('/');
    for (const [width, height] of [[626, 730], [667, 311], [690, 700], [750, 340], [820, 1180], [1440, 900]]) {
      await page.setViewportSize({ width, height });
      const gaps = await page.getByRole('region', { name: FACTS_H2 }).getByRole('listitem').evaluateAll(rows => {
        const boxes = rows.map(row => [...row.querySelectorAll('b, span')].map(e => e.getBoundingClientRect()));
        return boxes.slice(1).map((row, i) => Math.min(...row.map(b => b.top)) - Math.max(...boxes[i].map(b => b.bottom)));
      });
      expect(gaps).toHaveLength(7);
      expect.soft(Math.min(...gaps), `${width} × ${height}`).toBeGreaterThanOrEqual(18);
    }
  });

  for (const [where, sizes] of [
    ['upright', [[375, 548], [360, 647], [414, 715], [320, 513]]],
    ['wide', [[667, 311], [832, 378], [932, 370], [1280, 520]]],
    ['with the headline', [[390, 664], [393, 659], [402, 681]]],
    ['with room for all of it', [[412, 783], [1440, 900]]],
  ] as const) test(`the mic shows the whole demo and never half a headline: ${where}`, async ({ page }) => {
    for (const [width, height] of sizes) {
      const size = `${width} × ${height}`;
      await page.setViewportSize({ width, height });
      await page.goto('/');
      await settled(page);
      await page.getByRole('link', { name: CAPTURE.mic }).click();
      const stop = button(page, VOICE.stop), demo = page.locator('#voice canvas').locator('..');
      await expect(stop, size).toBeFocused();
      for (const part of [demo.getByText(VOICE.listening), demo.locator('[aria-hidden] span').first(), stop, demo.getByText(VOICE.note)]) await expect.soft(part, size).toBeInViewport({ ratio: 1 });
      const { top, bottom } = await page.getByRole('heading', { name: VOICE.h2 }).evaluate(h => { const box = h.getBoundingClientRect(); return { top: box.top, bottom: box.bottom }; });
      expect.soft(top >= 0 || bottom <= 0, `${size}: headline from ${top} to ${bottom}`).toBe(true);
      if (where.startsWith('with')) expect.soft(top, `${size}: the headline is there`).toBeGreaterThanOrEqual(0);
      const scene = await page.locator('#voice').evaluate(s => s.getBoundingClientRect().top);
      if (where === 'with room for all of it') expect.soft(Math.abs(scene), `${size}: at the top of the scene`).toBeLessThan(1);
    }
  });

  test('the mic starts the demo once, though it also starts by itself in view', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 548 });
    await page.goto('/');
    await running(page); // from then on the clock waits at 0:00
    await settled(page);
    const times = await page.locator('#voice canvas + p span:last-child').evaluateHandle(el => { const list: string[] = []; new MutationObserver(() => list.push(el.textContent)).observe(el, { childList: true, characterData: true, subtree: true }); return list; });
    await page.getByRole('link', { name: CAPTURE.mic }).click();
    await expect.poll(() => times.jsonValue()).toContain('0:03');
    expect((await times.jsonValue()).slice(0, 3), 'the clock never goes back').toEqual(['0:01', '0:02', '0:03']);
    await button(page, VOICE.stop).click();
    await page.waitForTimeout(600);
    await expect(button(page, VOICE.play), 'and it stays stopped').toBeVisible();
  });

  test('“Saved to Projects” leaves “Get Stash” free', async ({ page }) => {
    await page.setViewportSize({ width: 853, height: 900 });
    await page.goto('/');
    await save(page).click();
    const toast = page.getByRole('status', { includeHidden: true }).filter({ hasText: SAVED.toast });
    await expect(toast).toBeVisible();
    await settled(page);
    const box = (await toast.boundingBox())!, link = (await page.getByRole('banner').getByRole('link', { name: NEXT.button }).boundingBox())!;
    expect(box.y).toBeGreaterThanOrEqual(link.y + link.height);
    await expect(toast).toBeHidden();
    const hidden = (await toast.boundingBox())!;
    expect(hidden.y + hidden.height, 'and waits fully out of view').toBeLessThan(0);
  });
});

test.describe('moving, on a phone', () => {
  test.use({ contextOptions: { reducedMotion: 'no-preference' }, viewport: SIZES.phone, isMobile: true, hasTouch: true });
  const middle = async (what: Locator) => { const box = (await what.boundingBox())!; return [box.x + box.width / 2, box.y + box.height / 2] as const; };

  test('“Saved to Projects” comes up from below, and a second tap on “View” ends there', async ({ page }) => {
    await page.goto('/');
    await save(page).tap();
    const toast = page.getByRole('status', { includeHidden: true }).filter({ hasText: SAVED.toast });
    await expect(toast).toBeVisible();
    await settled(page);
    const box = (await toast.boundingBox())!, bar = (await page.getByRole('banner').boundingBox())!;
    expect(box.y, 'the top bar is free').toBeGreaterThan(bar.y + bar.height);
    expect(SIZES.phone.height - box.y - box.height, 'as far from the edge as elsewhere').toBeCloseTo(18, 0);
    const [x, y] = await middle(button(page, SAVED.view));
    // What a second tap would meet in the 600 ms after the first. The toast is taken through that time step by step, so a slow machine looks as often as a fast one.
    const met = await toast.locator('..').evaluateHandle((place, [x, y]) => {
      const pause = (ms: number) => new Promise(done => setTimeout(done, ms));
      const onToast = () => place.contains(document.elementFromPoint(x, y));
      const hits = new Promise<boolean[]>(done => addEventListener('click', async () => {
        const found = [onToast()];
        const leaving = () => place.getAnimations({ subtree: true });
        for (let tries = 0; tries < 50 && !leaving().length; tries++) await pause(0);
        const moves = leaving();
        for (const move of moves) move.pause();
        for (let ms = 0; moves.length && ms <= 600; ms += 50) {
          for (const move of moves) move.currentTime = ms;
          await pause(50); // whatever a script does in the meantime counts, too
          found.push(onToast());
        }
        for (const move of moves) move.finish();
        done(found);
      }, { once: true }));
      return { hits };
    }, [x, y]);
    await page.touchscreen.tap(x, y);
    const hits = await met.evaluate(m => m.hits);
    expect(hits, 'at the tap, and every 50 ms from 0 to 600').toHaveLength(14);
    expect(hits).not.toContain(false);
    await expect(toast).toBeHidden();
    expect((await toast.boundingBox())!.y, 'and waits fully out of view').toBeGreaterThan(SIZES.phone.height);
  });

  test('a quick second tap or click on the mode counts, too', async ({ page }) => {
    const press = { tap: (x: number, y: number) => page.touchscreen.tap(x, y), click: (x: number, y: number) => page.mouse.click(x, y) };
    for (const [how, at] of Object.entries(press)) {
      for (const gap of [0, 100, 250]) {
        await page.goto('/');
        await button(modes(page), 'Auto').evaluate(b => b.scrollIntoView({ block: 'center', behavior: 'instant' }));
        await page.waitForTimeout(100);
        const [dark, light] = [await middle(button(modes(page), 'Dark')), await middle(button(modes(page), 'Light'))];
        await at(...dark);
        await page.waitForTimeout(gap);
        await at(...light);
        await expect(button(modes(page), 'Light'), `${how}, ${gap} ms later`).toHaveAttribute('aria-pressed', 'true');
        await expectColours(page, LIGHT);
        expect(await page.evaluate(() => [document.documentElement.dataset.theme, localStorage.getItem('theme')])).toEqual(['light', 'light']);
        await page.evaluate(() => localStorage.clear()); // or the next round starts light, and is right before anything has happened
      }
    }
  });
});

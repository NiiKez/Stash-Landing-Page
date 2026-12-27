import { expect, test, type Page } from '@playwright/test';
import { CAPTURE, EXPORT, PARTS, PHOTO, PLAN, SAVED, VOICE, WHICH, PANTRY } from '@/content/landing';
import { MVP } from '@/content/project';
import { FOOT } from '@/content/site';
import { button, field, goTo, inView, isPinned, running, save, saved, SIZES } from './site';

/* What only happens to somebody who does something odd: other alphabets, a window that changes, zoom, paper, a key in the wrong moment. */

const ARABIC = 'تطبيق يذكرني بسقي النباتات كل صباح.';
const LONG = 'W'.repeat(120);
const screens = (page: Page) => page.evaluate(() => scrollY / innerHeight);
const name = (page: Page) => page.locator('#project');
const h3 = (page: Page, i: number) => page.getByRole('heading', { level: 3, name: i === 5 ? PLAN.h3 : PARTS[i].h3 });
const start = async (page: Page, idea = '') => {
  await page.goto('/');
  await running(page);
  if (idea) await field(page).fill(idea);
};
/** The scene somebody reads, 40% down the window */
const reading = (page: Page) => page.evaluate(() => {
  const line = innerHeight * 0.4;
  const scene = [...document.querySelectorAll('main section, footer')].findLast(e => e.getBoundingClientRect().top <= line && e.getBoundingClientRect().bottom > line);
  return scene?.querySelector('h2')?.textContent;
});

test.describe('in motion', () => {
  test.use({ contextOptions: { reducedMotion: 'no-preference' }, viewport: SIZES.wide });

  test('an idea from right to left reads like one, also on its way', async ({ page }) => {
    await start(page, ARABIC);
    await goTo(page, 0.85);
    // Each piece lands on its own words. One that isn't together there would be pulled wide.
    const pulled = await page.locator('[data-to-list] span').evaluateAll(spans => spans.map(s => { const [, x, y] = /scale\(([\d.]+), ([\d.]+)\)/.exec((s as HTMLElement).style.transform)!; return Number(x) / Number(y); }));
    expect(pulled.length).toBeGreaterThan(0);
    for (const p of pulled) expect(p).toBeCloseTo(1, 0.5);
    await goTo(page, 2.45);
    for (const words of [page.locator('#idea'), name(page), page.locator('[data-slot] [data-title]')]) await expect(words).toHaveCSS('direction', 'rtl');
    await expect(page.getByLabel(EXPORT.paper).getByText(`# ${ARABIC}`)).toHaveCSS('direction', 'rtl');
  });

  test('a long name stays below the top bar on a high window', async ({ page }) => {
    for (const size of [{ width: 2560, height: 1366 }, { width: 1920, height: 1080 }, SIZES.phone]) {
      await page.setViewportSize(size);
      await start(page, LONG);
      await goTo(page, 2.45);
      const words = await name(page).evaluate(h => { const r = document.createRange(); r.selectNodeContents(h); return r.getBoundingClientRect().top; });
      expect.soft(words, `${size.width} × ${size.height}`).toBeGreaterThan((await page.getByRole('banner').getByRole('link').first().boundingBox())!.y + 40);
    }
  });

  test('another window size shows the same scene', async ({ page }) => {
    await start(page);
    for (const at of [3.6, 5.5, 6.4]) {
      await page.setViewportSize(SIZES.wide);
      await page.waitForTimeout(300);
      await goTo(page, at);
      await page.setViewportSize({ width: 1000, height: 700 });
      await expect.poll(() => screens(page), `at ${at}`).toBeCloseTo(at, 1);
      await page.waitForTimeout(200);
      expect(await screens(page), `at ${at}, and it stays`).toBeCloseTo(at, 1);
    }
  });

  test('turning a phone shows the same scene, also below the journey', async ({ page }) => {
    await page.setViewportSize(SIZES.phone);
    await start(page);
    for (const scene of [PHOTO.h2, WHICH.h2, EXPORT.h2]) {
      await page.setViewportSize(SIZES.phone);
      await expect.poll(() => isPinned(page)).toBe(true);
      await page.waitForTimeout(200);
      await page.getByRole('heading', { name: scene }).evaluate(h => h.scrollIntoView({ block: 'center', behavior: 'instant' }));
      await page.evaluate(() => scrollBy({ top: 60, behavior: 'instant' }));
      await page.waitForTimeout(100);
      expect(await reading(page)).toBe(scene);
      await page.setViewportSize(SIZES.side);
      await expect.poll(() => isPinned(page)).toBe(false);
      await page.waitForTimeout(200);
      expect.soft(await reading(page), 'on its side').toBe(scene);
      await page.setViewportSize(SIZES.phone);
      await expect.poll(() => isPinned(page)).toBe(true);
      await page.waitForTimeout(200);
      expect.soft(await reading(page), 'and back').toBe(scene);
    }
  });

  test('a key or a link wins over a glide', async ({ page }) => {
    await start(page);
    await save(page).click();
    await page.waitForTimeout(150);
    await page.mouse.click(720, 787); // the mic, while the card is leaving
    await expect(button(page, VOICE.stop)).toBeFocused();
    await page.waitForTimeout(1200);
    await expect(page.getByRole('heading', { name: VOICE.h2 })).toBeInViewport();

    await goTo(page, 2.45);
    await page.getByRole('link', { name: 'Features', exact: true }).click();
    await page.waitForTimeout(100);
    await page.keyboard.press('Home');
    await expect.poll(() => screens(page)).toBeLessThan(0.1);
  });

  test('the Capture card answers after a few pixels of scrolling, too', async ({ page }) => {
    const point = async (what: ReturnType<typeof field>) => { const box = (await what.boundingBox())!; return [box.x + box.width / 2, box.y + box.height / 2] as const; };
    for (const pixels of [1, 60]) {
      await start(page);
      const [middle, onSave] = [await point(field(page)), await point(save(page))];
      await page.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), pixels);
      await page.waitForTimeout(300);
      await page.mouse.click(...middle);
      await expect(field(page), `after ${pixels}`).toBeFocused();
      expect(await page.evaluate(() => scrollY), 'and it can be seen').toBe(0);
      await page.keyboard.type('Soup');
      await page.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), pixels);
      await page.waitForTimeout(300);
      await page.mouse.click(...onSave);
      await expect(saved(page)).toBeFocused();
      await expect(name(page)).toHaveText('Soup');
    }
  });

  test('nobody tabs into what the edge of the window cuts off', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 520 }); // the lowest window in which the journey runs
    await start(page);
    await goTo(page, 2.45);
    await page.getByRole('link', { name: 'Features', exact: true }).click();
    await expect.poll(() => screens(page)).toBeCloseTo(4.97, 1);
    await expect(page.locator('summary')).not.toBeInViewport({ ratio: 0.5 });
    for (const { text } of MVP) {
      await page.keyboard.press('Tab');
      await expect(page.getByRole('button', { name: text })).toBeFocused();
    }
    await page.keyboard.press('Tab');
    await expect(button(page, PANTRY.modes.auto), 'the next stop is in the next scene').toBeFocused();

    // Where there is room for it, it can be reached
    await page.setViewportSize(SIZES.wide);
    await page.waitForTimeout(300);
    await goTo(page, 4.97);
    await page.getByRole('button', { name: MVP[3].text }).focus();
    await page.keyboard.press('Tab');
    await expect(page.locator('summary')).toBeFocused();
  });

  test('an address into the journey opens that part', async ({ page }) => {
    await page.goto('/#part-notes');
    await expect.poll(() => inView(h3(page, 2))).toBe(true);
    expect(await screens(page)).toBeCloseTo(3.73, 1);
    const [other] = await Promise.all([page.context().waitForEvent('page'), page.getByRole('link', { name: 'Links', exact: true }).click({ modifiers: ['ControlOrMeta'] })]);
    await other.close();
    expect(await screens(page), 'this one stays').toBeCloseTo(3.73, 1);
    await goTo(page, 1.15);
    await page.reload();
    await expect.poll(() => inView(saved(page)), 'after a reload the place counts, not the address').toBe(true);
  });

  test('“Show with animation” starts at the top, with the focus on the h1', async ({ page }) => {
    await start(page);
    await page.getByText(FOOT.still, { exact: true }).click();
    await expect.poll(() => isPinned(page)).toBe(false);
    await page.getByText(FOOT.moving, { exact: true }).scrollIntoViewIfNeeded();
    await page.waitForTimeout(100); // now the page knows that someone is at its end
    await page.getByText(FOOT.moving, { exact: true }).click();
    await expect.poll(() => isPinned(page)).toBe(true);
    await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
    expect(await page.evaluate(() => scrollY)).toBe(0);
  });

  test('paper stands still, and the page goes on where it was', async ({ page }) => {
    await start(page);
    await goTo(page, 3.6);
    await page.evaluate(() => dispatchEvent(new Event('beforeprint')));
    await page.emulateMedia({ media: 'print' });
    expect(await isPinned(page)).toBe(false);
    for (const title of [SAVED.h2, ...PARTS.map(p => p.h3), PLAN.h3]) await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Skip to content' }), 'it would lie on every sheet').toBeHidden();
    await page.emulateMedia({ media: 'screen' });
    await page.evaluate(() => dispatchEvent(new Event('afterprint')));
    expect(await isPinned(page)).toBe(true);
    await expect.poll(() => inView(h3(page, 2))).toBe(true);
  });

  test('large text on a phone: every tab is there, and the first view keeps its mic', async ({ page }) => {
    await page.setViewportSize(SIZES.phone);
    await page.addInitScript(() => addEventListener('DOMContentLoaded', () => document.head.insertAdjacentHTML('beforeend', '<style>html { font-size: 200% }</style>')));
    await start(page);
    await expect(page.getByRole('link', { name: CAPTURE.mic })).toBeInViewport({ ratio: 1 });
    await goTo(page, 2.45);
    for (const { tab } of PARTS) {
      const box = (await page.getByRole('link', { name: tab, exact: true }).locator('span').boundingBox())!;
      expect.soft(box.x + box.width, tab).toBeLessThanOrEqual(SIZES.phone.width);
    }
  });
});

test.describe('standing still', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' }, viewport: SIZES.wide });

  test('no mark on a letter is cut off', async ({ page }) => {
    await page.goto('/');
    await page.addStyleTag({ content: '* { caret-color: transparent !important }' });
    for (const idea of ['Ősz', 'Űrhajó Ứng ș gjpq, ein Gerät für Ötzi, und noch ein paar Wörter']) {
      await field(page).fill(idea);
      await field(page).press('Enter');
      const box = (await name(page).boundingBox())!;
      const clip = { x: box.x, y: box.y - 40, width: Math.min(box.width, 1000), height: box.height + 60 };
      const [fullPage, animations] = [true, 'disabled'] as const;
      await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
      const at = (await name(page).boundingBox())!.y - 40;
      const before = await page.screenshot({ clip: { ...clip, y: at }, fullPage, animations });
      await name(page).evaluate(h => { h.style.overflow = 'visible'; });
      const after = await page.screenshot({ clip: { ...clip, y: at }, fullPage, animations });
      await name(page).evaluate(h => { h.style.overflow = ''; });
      expect(before.equals(after), idea).toBe(true);
    }
  });

  test('pasted lines and tabs become one line', async ({ page }) => {
    await page.goto('/');
    await field(page).click();
    await page.keyboard.insertText('one\ntwo\t');
    await page.keyboard.insertText('three');
    await expect(field(page)).toHaveValue('one two three');
    await page.keyboard.press('Enter');
    await expect(name(page)).toHaveText('one two three');
  });

  test('the count is read out when someone stops, not with every letter', async ({ page }) => {
    await page.goto('/');
    await field(page).fill('x'.repeat(85));
    const said = await page.locator('#idea-hint').evaluateHandle(el => { const list: string[] = []; new MutationObserver(() => list.push(el.textContent!)).observe(el, { childList: true, characterData: true, subtree: true }); return list; });
    await page.waitForTimeout(100);
    await page.keyboard.type('and ten more', { delay: 30 });
    await expect(field(page)).toHaveAccessibleDescription(CAPTURE.left(23));
    expect(await said.jsonValue()).toEqual([CAPTURE.left(23)]);
  });

  test('400% zoom on a computer is the phone’s layout, though the window is wider than high', async ({ page }) => {
    for (const size of [{ width: 320, height: 256 }, { width: 568, height: 320 }]) {
      await page.setViewportSize(size);
      await page.goto('/');
      for (let i = 0; i < 6; i++) {
        const words = (await h3(page, i).boundingBox())!, picture = (await h3(page, i).locator('xpath=../following-sibling::div').boundingBox())!;
        expect.soft(picture.x + picture.width, `part ${i + 1} at ${size.width}`).toBeLessThanOrEqual(size.width);
        expect.soft(picture.y, 'below its words').toBeGreaterThanOrEqual(words.y + words.height);
      }
    }
  });

  test('zooming in keeps the place', async ({ page }) => {
    await page.goto('/');
    await h3(page, 2).evaluate(h => h.scrollIntoView({ block: 'start', behavior: 'instant' }));
    await page.waitForTimeout(100);
    for (const [width, height] of [[720, 450], [480, 300], [360, 225]]) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(300);
      expect.soft(await page.locator('#part-notes').evaluate(p => { const { top, bottom } = p.getBoundingClientRect(); return top < innerHeight / 2 && bottom > innerHeight / 3; }), `${width}`).toBe(true);
    }
  });

  test('a new toast waits for the pointer that is already there', async ({ page }) => {
    await page.goto('/');
    await button(page, EXPORT.button).click();
    const toast = page.getByRole('status');
    await expect(toast).toBeVisible();
    await toast.hover();
    await button(page, EXPORT.button).press('Enter');
    await page.waitForTimeout(3300);
    await expect(toast).toBeVisible();
    await page.mouse.move(5, 500);
    await expect(toast).toBeHidden();
  });

  test('without the font the cards in the list are as wide as the screen allows', async ({ page }) => {
    await page.route('**/*.woff2', route => route.abort());
    await page.goto('/');
    const widths = await page.locator('[data-screen]').first().locator('[data-title]').evaluateAll(titles => titles.map(t => Math.round(t.parentElement!.getBoundingClientRect().width)));
    expect(new Set(widths).size, widths.join()).toBe(1);
  });

  test('a contrast theme still shows what is a button, what is chosen and how far a part is', async ({ page }) => {
    await page.emulateMedia({ forcedColors: 'active' });
    await page.goto('/');
    const look = (el: ReturnType<Page['locator']>) => el.evaluate(e => { const s = getComputedStyle(e); return { edge: parseFloat(s.borderTopWidth), fill: s.backgroundColor }; });
    const paper = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect((await look(save(page))).edge).toBeGreaterThan(0);
    expect((await look(button(page, PANTRY.modes.auto))).edge).toBeGreaterThan((await look(button(page, PANTRY.modes.dark))).edge);
    expect((await look(page.locator('[data-bar]').first())).fill).not.toBe(paper);
    expect((await look(button(page, VOICE.play).locator('i'))).fill).not.toBe(paper);
  });

  test('an address nobody can read is a 404, too', async ({ baseURL }) => {
    for (const path of ['/%zz', '/%E0%A4%A']) expect((await fetch(baseURL + path)).status).toBe(404);
  });
});

test.describe('Pantry Pal’s row', () => {
  const strip = (page: Page) => page.getByRole('group', { name: PANTRY.strip });
  const next = (page: Page) => button(page, PANTRY.next), back = (page: Page) => button(page, PANTRY.back);
  const seen = (page: Page, i: number) => strip(page).locator('[data-screen]').nth(i).evaluate(e => { const { left, right } = e.getBoundingClientRect(); return left >= 0 && right <= innerWidth; });

  for (const [name, use] of [
    ['standing still', { viewport: SIZES.wide, reducedMotion: 'reduce' }],
    ['narrow', { viewport: { width: 800, height: 900 }, reducedMotion: 'no-preference' }],
  ] as const) {
    test.describe(name, () => {
      test.use({ viewport: use.viewport, contextOptions: { reducedMotion: use.reducedMotion } });
      test('a mouse gets to the last screen and back', async ({ page }) => {
        await page.goto('/');
        await expect(back(page)).toHaveAttribute('aria-disabled', 'true');
        for (const [arrow, other, last] of [[next(page), back(page), 4], [back(page), next(page), 0]] as const) {
          for (let clicks = 0; clicks < 5 && await arrow.getAttribute('aria-disabled') !== 'true'; clicks++) {
            const before = await strip(page).evaluate(e => e.scrollLeft);
            await arrow.click();
            await expect.poll(() => strip(page).evaluate(e => e.scrollLeft)).not.toBe(before);
            await page.waitForTimeout(700); // gliding
          }
          await expect(arrow).toHaveAttribute('aria-disabled', 'true');
          await expect(arrow, 'the focus stays').toBeFocused();
          await expect(other).toHaveAttribute('aria-disabled', 'false');
          expect(await seen(page, last)).toBe(true);
        }
        await strip(page).evaluate(e => e.scrollTo({ left: 9999, behavior: 'instant' }));
        await expect(next(page), 'swiped there').toHaveAttribute('aria-disabled', 'true');
      });
    });
  }

  test.describe('a phone', () => {
    test.use({ viewport: SIZES.phone, isMobile: true, hasTouch: true });
    test('has no arrows', async ({ page }) => {
      await page.goto('/');
      await strip(page).scrollIntoViewIfNeeded();
      await expect(next(page)).toBeHidden();
    });
  });

  test.describe('moved by the page', () => {
    test.use({ contextOptions: { reducedMotion: 'no-preference' } });
    for (const viewport of [SIZES.wide, { width: 1080, height: 1920 }, { width: 1440, height: 2560 }]) {
      test(`${viewport.width} × ${viewport.height}: the first screen is whole below its headline, the last one before the row leaves`, async ({ page }) => {
        await page.setViewportSize(viewport);
        await start(page);
        await expect(next(page)).toHaveCount(0);
        const to = (y: number) => strip(page).evaluate((e, y) => scrollTo({ top: scrollY + (y < 0 ? e : document.querySelector('#pantry-title')!).getBoundingClientRect().top - y, behavior: 'instant' }), y);
        await to(90);
        await expect.poll(() => seen(page, 0)).toBe(true);
        await to(-viewport.width * 0.21); // a third of the row's height is gone
        await expect.poll(() => seen(page, 4)).toBe(true);
      });
    }
  });
});

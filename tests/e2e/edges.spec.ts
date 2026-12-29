import { expect, test, type Page } from '@playwright/test';
import { CAPTURE, EXPORT, PARTS, PHOTO, PLAN, SAVED, VOICE, WHICH, PANTRY } from '@/content/landing';
import { MVP } from '@/content/project';
import { FOOT } from '@/content/site';
import { button, field, goTo, inView, isPinned, PAGES, running, save, saved, settled, sideways, SIZES } from './site';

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
    await page.clock.install();
    await start(page);
    // The page’s own clock stands still 150 ms into the glide, so the click isn’t late on a slow machine
    await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000));
    await save(page).click();
    await page.clock.runFor(150);
    const onItsWay = await screens(page);
    expect(onItsWay).toBeGreaterThan(0.05);
    expect(onItsWay).toBeLessThan(0.6);
    await page.mouse.click(720, 787); // the mic, while the card is leaving
    await page.clock.resume();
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
    // With Ctrl the link belongs to the browser. Headless Chromium doesn’t open the tab every time, so look at the click, not at the tab.
    const click = await page.evaluateHandle(() => {
      const seen = { ours: null as boolean | null };
      addEventListener('click', e => { seen.ours = e.defaultPrevented; e.preventDefault(); }, { once: true });
      return seen;
    });
    await page.getByRole('link', { name: 'Links', exact: true }).click({ modifiers: ['ControlOrMeta'] });
    expect(await click.jsonValue(), 'the page leaves the click to the browser').toEqual({ ours: false });
    await page.waitForTimeout(300);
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

test.describe('a phone in the hand', () => {
  test.use({ contextOptions: { reducedMotion: 'no-preference' }, viewport: { width: 360, height: 647 }, isMobile: true, hasTouch: true });
  const middle = async (what: ReturnType<typeof field>) => { const { x, y, width, height } = (await what.boundingBox())!; return [x + width / 2, y + height / 2] as const; };
  /** A finger goes down, moves that far up and leaves */
  const swipe = async (page: Page, pixels: number) => {
    const touch = await page.context().newCDPSession(page);
    const send = (type: 'touchStart' | 'touchMove' | 'touchEnd', touchPoints: { x: number; y: number }[]) => touch.send('Input.dispatchTouchEvent', { type, touchPoints });
    await send('touchStart', [{ x: 180, y: 600 }]);
    for (let i = 1; i <= 4; i++) await send('touchMove', [{ x: 180, y: 600 - (pixels * i) / 4 }]);
    await send('touchEnd', []);
  };
  const arrives = async (page: Page, what: string) => {
    await expect.poll(() => screens(page), what).toBeCloseTo(1.14, 1);
    await expect(saved(page), what).toBeFocused();
    await expect(page.getByRole('status'), what).toContainText(SAVED.toast);
  };

  for (const [what, ms] of [['Save', 60], ['Save', 700], ['the words', 250], ['the photo', 250], ['nothing', 500]] as const) {
    test(`a second tap on ${what}, ${ms} ms after Save, doesn’t stop the page on its way`, async ({ page }) => {
      await start(page, 'Soup');
      const [x, y] = await middle(save(page));
      const second = { Save: [x, y], 'the words': await middle(field(page)), 'the photo': await middle(page.getByRole('link', { name: CAPTURE.photo })), nothing: [20, 630] }[what];
      await page.touchscreen.tap(x, y);
      await page.waitForTimeout(ms);
      await page.touchscreen.tap(second[0], second[1]);
      await arrives(page, what);
    });
  }

  test('a tap that slips doesn’t stop a glide, a finger that scrolls does', async ({ page }) => {
    await start(page);
    await save(page).tap();
    await expect.poll(() => screens(page), { intervals: [20] }).toBeGreaterThan(0.05); // on its way
    await swipe(page, 6);
    await arrives(page, 'slipped');

    await start(page);
    await save(page).tap();
    await expect.poll(() => screens(page), { intervals: [20] }).toBeGreaterThan(0.05); // on its way
    await swipe(page, 80);
    await page.waitForTimeout(1500);
    expect(await screens(page), 'scrolled').toBeLessThan(0.9);
    await expect(saved(page)).not.toBeFocused();
  });

  test('a second tap doesn’t stop a tab’s glide, but another tab wins', async ({ page }) => {
    const tab = (i: number) => page.getByRole('link', { name: PARTS[i].tab, exact: true });
    await start(page);
    for (const [other, at] of [[null, 4.97], [2, 3.73]] as const) {
      await goTo(page, 2.45);
      const point = other === null ? [180, 110] as const : await middle(tab(other));
      await tab(4).tap();
      await page.waitForTimeout(150);
      await page.touchscreen.tap(...point);
      await expect.poll(() => screens(page)).toBeCloseTo(at, 1);
      await page.waitForTimeout(300);
      expect(await screens(page), 'and it stays').toBeCloseTo(at, 1);
    }
  });

  test('the address bar never changes the version, turning the phone does', async ({ page }) => {
    for (const [shown, away, pinned] of [[512, 568, false], [560, 512, true]] as const) {
      await page.setViewportSize({ width: 360, height: shown });
      await page.goto('/');
      if (pinned) await running(page);
      await page.waitForTimeout(300);
      await page.evaluate(() => scrollTo({ top: 120, behavior: 'instant' }));
      for (const height of [away, shown, away]) {
        await page.setViewportSize({ width: 360, height });
        await page.waitForTimeout(300);
        expect(await isPinned(page), `${shown}, now ${height}`).toBe(pinned);
        expect(await page.evaluate(() => scrollY), 'and the place').toBeGreaterThan(80);
      }
      await page.setViewportSize({ width: 720, height: 256 });
      await expect.poll(() => isPinned(page), 'on its side').toBe(false);
      await page.setViewportSize({ width: 360, height: 647 });
      await expect.poll(() => isPinned(page), 'upright').toBe(true);
    }
  });

  test('a keyboard that makes the window low changes neither the version nor the words, and Save stays in view', async ({ page }) => {
    await start(page);
    await field(page).tap();
    for (const height of [370, 340]) {
      await page.setViewportSize({ width: 360, height });
      await page.waitForTimeout(300);
      expect(await isPinned(page), `${height}`).toBe(true);
      await field(page).fill('Soup finder');
      await expect(save(page), `${height}`).toBeInViewport({ ratio: 1 });
      const words = await field(page).evaluate(el => parseFloat(getComputedStyle(el).fontSize));
      expect(words, 'about as large as before').toBeGreaterThan(26);
      expect(words).toBeLessThan(38);
    }
    await save(page).tap();
    await page.waitForTimeout(250);
    await page.setViewportSize({ width: 360, height: 647 }); // the keyboard leaves while the page glides
    await arrives(page, 'saved');
    expect(await isPinned(page)).toBe(true);
    await expect(button(page, SAVED.view)).toBeVisible();
  });

  test('turning the phone with the keyboard open ends in the right version', async ({ page }) => {
    await start(page);
    await field(page).tap();
    await page.setViewportSize({ width: 360, height: 370 });
    await page.waitForTimeout(300);
    await page.setViewportSize({ width: 720, height: 120 });
    await expect.poll(() => isPinned(page), 'on its side').toBe(false);
    await page.setViewportSize({ width: 360, height: 370 });
    await page.waitForTimeout(300);
    await page.setViewportSize({ width: 360, height: 647 });
    await expect.poll(() => isPinned(page), 'upright, without the keyboard').toBe(true);
  });

  test('a low window shows Save in the first view, and the badge where there is room', async ({ page }) => {
    for (const [width, height, badge] of [[360, 512, true], [320, 513, true], [466, 498, true], [300, 438, false], [260, 443, false]] as const) {
      await page.setViewportSize({ width, height });
      await page.goto('/');
      const size = `${width} × ${height}`;
      await expect.soft(save(page), size).toBeInViewport({ ratio: 1 });
      await expect.soft(page.getByRole('heading', { level: 1 }), size).toBeInViewport({ ratio: 1 });
      if (badge) await expect.soft(page.getByRole('link', { name: CAPTURE.badge }), size).toBeInViewport({ ratio: 1 });
    }
    await page.setViewportSize(SIZES.side);
    await page.goto('/');
    await expect(field(page), 'on its side the words are as large as the window allows').toHaveCSS('font-size', '46.8px');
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
    const said = await page.locator('#idea-hint').evaluateHandle(el => { const list: string[] = []; new MutationObserver(() => list.push(el.textContent)).observe(el, { childList: true, characterData: true, subtree: true }); return list; });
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

  test('page zoom on a phone: nothing in the top bar touches the title, and no title is cut off', async ({ page }) => {
    test.slow();
    for (const path of PAGES.filter(p => p !== '/')) {
      await page.goto(path);
      for (const text of ['100%', '200%']) {
        await page.evaluate(size => { document.documentElement.style.fontSize = size; }, text);
        for (const size of [{ width: 300, height: 438 }, { width: 260, height: 443 }, { width: 240, height: 427 }]) {
          await page.setViewportSize(size);
          await settled(page);
          const bar = await page.getByRole('banner').getByRole('link').evaluateAll(links => Math.max(...links.map(a => a.getBoundingClientRect().bottom)));
          const title = (await page.getByRole('heading', { level: 1 }).boundingBox())!;
          expect.soft(title.y - bar, `${path} at ${size.width}, text ${text}`).toBeGreaterThanOrEqual(8);
          if (text === '100%') expect.soft(await sideways(page), `${path} at ${size.width}`).toEqual([]);
        }
      }
    }
  });

  test('zooming in keeps the place', async ({ page }) => {
    await page.goto('/');
    await page.waitForFunction(() => document.querySelector<HTMLElement>('[data-hero]')!.style.getPropertyValue('--k')); // from its first measuring on the page knows the place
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

import { expect, test, type Locator, type Page } from '@playwright/test';
import { EXAMPLES } from '@/content/examples';
import { CAPTURE, EXPORT, PARTS, PLAN, SAVED, VOICE } from '@/content/landing';
import { MVP, POST_MVP } from '@/content/project';
import { FOOT } from '@/content/site';
import { button, field, goTo, inView, isPinned, running, save, saved, settled, sideways, SIZES, watch } from './site';

/* The landing page in motion. Positions are counted in windows from the top. */
test.use({ contextOptions: { reducedMotion: 'no-preference' }, viewport: SIZES.wide });

const IDEA = 'Tells my neighbours when the soup is ready.';
const STOPS = [2.45, 2.9, 3.55, 4.2, 4.8, 5.4];
const screens = (page: Page) => page.evaluate(() => scrollY / innerHeight);
const stillWords = 'Show this page without animation';
const tab = (page: Page, name: string) => page.getByRole('link', { name, exact: true }).or(button(page, name));
const part = (page: Page, i: number) => page.getByRole('heading', { level: 3, name: i === 5 ? PLAN.h3 : PARTS[i].h3 });

for (const size of ['wide', 'phone'] as const) {
  test(`${size}: Enter, View, the parts and the way back`, async ({ page }) => {
    const { wrong } = watch(page);
    await page.setViewportSize(SIZES[size]);
    await page.goto('/');
    await running(page);
    await field(page).fill(IDEA);
    await field(page).press('Enter');
    await expect(saved(page)).toBeFocused();
    await expect.poll(() => inView(saved(page))).toBe(true);
    expect(await screens(page)).toBeCloseTo(1.14, 1);
    await expect(page.locator('[data-slot]')).toContainText(IDEA);

    await button(page.getByRole('status').filter({ hasText: SAVED.toast }), SAVED.view).click();
    await expect.poll(() => screens(page)).toBeCloseTo(2.45, 1);
    const name = page.getByRole('heading', { level: 2, name: IDEA });
    await expect(name).toBeFocused();
    await expect.poll(() => inView(name)).toBe(true);
    await expect.poll(() => inView(part(page, 0))).toBe(true);

    for (const [i, at] of STOPS.entries()) {
      await goTo(page, at);
      await expect.poll(() => inView(part(page, i)), `part ${i + 1}`).toBe(true);
      await expect(page.getByRole('heading', { level: 3 }), 'only the open part can be reached').toHaveCount(1);
      await expect(page.locator('[aria-current="step"]')).toHaveText(new RegExp(`^${PARTS[i % 5].tab}`));
      expect(await sideways(page)).toEqual([]);
    }
    await goTo(page, 1.15);
    await expect.poll(() => inView(saved(page))).toBe(true);
    await goTo(page, 0);
    await expect.poll(() => inView(save(page))).toBe(true);
    await expect(field(page)).toHaveValue(IDEA);
    expect(wrong).toEqual([]);
  });
}

test('a tab leads to its part, where a feature can be ticked', async ({ page }) => {
  await page.goto('/');
  await running(page);
  await goTo(page, 2.45);
  await tab(page, 'Features').click();
  await expect.poll(() => screens(page)).toBeCloseTo(4.97, 1);
  await expect.poll(() => inView(part(page, 4))).toBe(true);
  await page.getByRole('button', { name: MVP[2].text }).click();
  await expect(page.getByText('2 of 4 done', { exact: true }).first()).toBeVisible();
  await goTo(page, 5.4);
  await expect.poll(() => inView(page.getByText('2 of 4 done', { exact: true }).last())).toBe(true);
});

test('new words count without Save, too', async ({ page }) => {
  await page.goto('/');
  await running(page);
  await field(page).fill(IDEA);
  await goTo(page, 2.45);
  await expect.poll(() => inView(page.getByRole('heading', { level: 2, name: IDEA }))).toBe(true);
  await expect(page.getByLabel(EXPORT.paper)).toContainText(`# ${IDEA}`);
});

test('the App Store badge never moves or fades, it is simply gone', async ({ page }) => {
  await page.goto('/');
  await running(page);
  const badge = page.getByRole('link', { name: CAPTURE.badge });
  const place = await badge.boundingBox();
  for (const at of [0.05, 0.1, 0.15]) {
    await goTo(page, at);
    expect(await badge.boundingBox()).toEqual(place);
    expect(await inView(badge)).toBe(true);
  }
  await goTo(page, 0.2);
  await expect(badge).toBeHidden();
});

test('someone who comes back in the middle sees the scene for that place', async ({ page }) => {
  await page.goto('/');
  await running(page);
  await goTo(page, 3.55);
  await page.reload();
  await expect.poll(() => screens(page)).toBeCloseTo(3.55, 1);
  await expect.poll(() => inView(part(page, 2))).toBe(true);
});

test('“Show this page without animation” takes the journey away', async ({ page }) => {
  await page.goto('/');
  await running(page);
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Tab');
  const link = button(page, stillWords).or(page.getByRole('link', { name: stillWords }));
  await expect(link).toBeFocused();
  await expect(link).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect.poll(() => isPinned(page)).toBe(false);
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  expect(await page.evaluate(() => scrollY)).toBe(0);
  for (let i = 0; i < 6; i++) await expect(part(page, i)).toBeVisible();
  await expect(page.getByText(VOICE.gotIt, { exact: true }), 'the voice demo rests, too').toBeVisible();

  // The same choice in the footer, and back again
  await page.getByText(FOOT.moving, { exact: true }).click();
  await expect.poll(() => isPinned(page)).toBe(true);
  await page.getByText(FOOT.still, { exact: true }).click();
  await expect.poll(() => isPinned(page)).toBe(false);
});

test('“reduce motion” switched on while someone reads stops the journey', async ({ page }) => {
  await page.goto('/');
  await running(page);
  await goTo(page, 3.55);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect.poll(() => isPinned(page)).toBe(false);
  await expect(part(page, 2), 'still at the same part').toBeInViewport();
});

for (const size of ['wide', 'phone'] as const) {
  test(`${size}: the Tab key never lands on something nobody can see`, async ({ page }) => {
    await page.setViewportSize(SIZES[size]);
    await page.goto('/');
    await running(page);
    const stops: string[] = [];
    for (let i = 0; i < 80; i++) {
      await page.keyboard.press('Tab');
      await page.waitForTimeout(60);
      const stop = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement;
        if (!el || el === document.body) return null;
        const box = el.getBoundingClientRect();
        const name = `${el.tagName.toLowerCase()} “${(el.getAttribute('aria-label') ?? el.textContent ?? '').trim().slice(0, 30)}”`;
        const seen = el.checkVisibility({ visibilityProperty: true }) && !el.closest('[inert], [aria-hidden="true"]') && box.width > 1 && box.bottom > 0 && box.top < innerHeight && box.right > 0 && box.left < innerWidth;
        return { name, seen };
      });
      if (!stop) break;
      stops.push(stop.name);
      expect.soft(stop.seen, stop.name).toBe(true);
    }
    expect(stops.join(' '), 'and it reaches the end of the page').toContain('Impressum');
    expect(stops.join(' ')).toContain(EXPORT.button);
  });
}

test('the mic leads to the voice demo, with the focus on Stop', async ({ page }) => {
  await page.addInitScript(() => { navigator.mediaDevices.getUserMedia = () => { throw new Error('asked for the microphone'); }; });
  const { wrong } = watch(page);
  await page.goto('/');
  await running(page);
  await page.getByRole('link', { name: CAPTURE.mic }).or(button(page, CAPTURE.mic)).click();
  await expect(button(page, VOICE.stop)).toBeFocused();
  await expect(page.getByRole('heading', { name: VOICE.h2 })).toBeInViewport();
  await expect(page.getByText(VOICE.listening, { exact: true })).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(button(page, VOICE.play)).toBeFocused();
  expect(wrong).toEqual([]);
});

test('the examples type themselves, and Save takes the whole sentence', async ({ page }) => {
  await page.clock.install();
  await page.goto('/');
  await running(page);
  const seen = () => field(page).locator('..').getByRole('paragraph', { includeHidden: true }).innerText();
  expect(await seen()).toBe(EXAMPLES[0]);
  await expect.poll(async () => {
    await page.clock.runFor(200);
    const text = await seen();
    return text.length > 3 && text.length < 20 && EXAMPLES[1].startsWith(text);
  }, { message: 'the next one is half typed', intervals: [0] }).toBe(true);
  await save(page).click();
  await page.clock.runFor(4_000);
  await expect(page.getByLabel(EXPORT.paper)).toContainText(`# ${EXAMPLES[1]}`);
});

test('the toast waits for whoever wants to press View', async ({ page }) => {
  await page.goto('/');
  await running(page);
  await save(page).click();
  const toast = page.getByRole('status').filter({ hasText: SAVED.toast });
  await expect(toast).toBeVisible();
  await button(toast, SAVED.view).hover();
  await page.waitForTimeout(5500);
  await expect(toast).toBeVisible();
  await page.mouse.move(10, 600);
  await expect(toast).toBeHidden();
});

test('nothing moves forever', async ({ page }) => {
  test.slow(); // more than a minute on the page’s clock
  const moving = () => page.evaluate(() => document.getAnimations().filter(a => a.playState === 'running' && (a.effect as KeyframeEffect).target?.checkVisibility()).length);
  await page.clock.install();
  await page.goto('/');
  await running(page);
  await page.clock.runFor(45_000);
  await expect.poll(moving, 'examples, caret and ring have come to rest').toBe(0);

  await page.getByRole('heading', { name: VOICE.h2 }).evaluate(h => h.closest('section')!.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await expect(button(page, VOICE.stop), 'the demo starts by itself').toBeVisible();
  await page.clock.runFor(20_000);
  await expect(button(page, VOICE.play)).toBeVisible();
  await expect(page.getByText(VOICE.gotIt, { exact: true })).toBeVisible();
  await expect.poll(moving).toBe(0);
});

/** What of an element the window cuts off, with some air below */
const cutOff = (page: Page, i: number) => page.locator('[data-pane]').nth(i).evaluate(pane => [...pane.lastElementChild!.querySelectorAll('li, p, summary, button')]
  .filter(el => { const { top, bottom } = el.getBoundingClientRect(); return el.checkVisibility() && (top < 0 || bottom > innerHeight - 12); }).map(el => el.textContent));

for (const [width, height] of [[1366, 625], [1440, 900], [1920, 945], [2560, 1440], [820, 1180], [690, 756], [440, 850], [393, 745], [360, 703], [375, 629], [320, 600]]) {
  test(`${width} × ${height}: every part is there in full, and Post-MVP opens`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await running(page);
    for (const [i, at] of STOPS.entries()) {
      await goTo(page, at);
      await expect.poll(() => inView(part(page, i))).toBe(true);
      expect.soft(await cutOff(page, i), `part ${i + 1}`).toEqual([]);
    }
    await goTo(page, 4.97);
    await expect.poll(() => inView(part(page, 4))).toBe(true);
    await settled(page);
    const later = page.locator('summary'), last = page.locator('details').getByText(POST_MVP[2].text);
    await later.click();
    await expect(last).toBeVisible();
    await settled(page);
    expect(await cutOff(page, 4), 'also while it is open').toEqual([]);
    await later.press('Enter');
    await expect(last).toBeHidden();
    await expect(page.getByRole('button', { name: MVP[3].text })).toBeVisible();
    const size = await later.evaluate(el => ({ high: el.getBoundingClientRect().height, text: parseFloat(getComputedStyle(el.querySelector('span')!).fontSize) }));
    expect(size.high).toBeGreaterThanOrEqual(44);
    expect(size.text, 'the smallest text').toBeGreaterThanOrEqual(12);
  });
}

for (const [width, height, bar] of [[375, 629, 81], [393, 745, 86], [414, 797, 82]]) {
  test(`${width} × ${height}: Post-MVP opens above the address bar, too, and the ticks stay`, async ({ page }) => {
    // No bar here, so the window gets lower and the page is told how high it is without one
    await page.route('**/*.css', async route => {
      const response = await route.fetch();
      await route.fulfill({ response, body: (await response.text()).replace(/([\d.]+)l?vh\b/g, (_, n) => `calc(${n} * ${height / 100}px)`) });
    });
    await page.setViewportSize({ width, height: height - bar });
    await page.goto('/');
    await running(page);
    await page.evaluate(top => scrollTo({ top, behavior: 'instant' }), 4.97 * height);
    await expect.poll(() => inView(part(page, 4))).toBe(true);
    await settled(page);
    await page.getByRole('button', { name: MVP[2].text }).click();
    const later = page.locator('summary'), seen = (el: Locator) => el.evaluate(e => innerHeight - e.getBoundingClientRect().bottom);
    expect(await seen(later)).toBeGreaterThanOrEqual(8);
    await later.click();
    await settled(page);
    expect(await seen(page.locator('details').getByText(POST_MVP[2].text))).toBeGreaterThanOrEqual(8);
    await expect(page.getByRole('button', { name: MVP[0].text }), 'folded up, not only covered').toBeHidden();
    await later.click();
    await settled(page);
    expect(await seen(later)).toBeGreaterThanOrEqual(8);
    await expect(page.getByRole('button', { name: MVP[2].text })).toHaveAttribute('aria-pressed', 'true');
  });
}

test('another address while the page is open leads to that part, and Back to where someone was', async ({ page }) => {
  const name = (hash: string) => page.evaluate(h => { location.hash = h; }, hash);
  await page.goto('/');
  await running(page);
  await name('#part-notes');
  await expect.poll(() => screens(page)).toBeCloseTo(3.73, 1);
  await expect.poll(() => inView(part(page, 2))).toBe(true);
  await name('#saved');
  await expect.poll(() => screens(page)).toBeCloseTo(1.14, 1);
  await goTo(page, 4.4);
  await name('#voice');
  await expect(page.getByRole('heading', { name: VOICE.h2 })).toBeInViewport();
  await page.goBack();
  await expect.poll(() => screens(page), 'not where #saved leads').toBeCloseTo(4.4, 1);
  await page.waitForTimeout(200);
  expect(await screens(page), 'and it stays').toBeCloseTo(4.4, 1);
});

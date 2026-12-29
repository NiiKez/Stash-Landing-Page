import {
  barAt, clamp, END, frame, lerp, nowAt, part, quad, SAVE, smooth, STOPS, tabShortcut, TO_PROJECT, TO_SAVED, TURN_TO_LIST, TURN_TO_NAME,
  type Card, type FrameKey, type Geo, type Now, type Rect,
} from '@/components/journey/timeline';
import { fitIdea, fitName } from './journey-fit';
import { fly, pieceAt, put, read, type Flight } from './journey-words';
import { BAR } from './motion';

/* The journey without React: measures, listens to the scroll, draws in one loop and stops when nothing changes.
   It finds its elements through data attributes, writes only styles, and takes all of them away again. */

/** Where someone is, in a way that holds in both versions of the page and at every size: a block (Capture, Saved, six parts), or a scene below the
    journey and how much of it they have read. */
type Spot = { scene: Element; read: number };
export type Place = { block: number } | Spot;
export type Engine = {
  measure: () => void;
  /** Only while the journey runs */
  glide?: (shortcut: { to: number; ms: number }, done?: () => void) => void;
  /** Shows the scene of the scroll position at once. Only while the journey runs */
  settle?: () => void;
  /** Null as long as nobody has been anywhere */
  stop: () => Place | null;
};

/** Farther than this in one go is a jump, not scrolling: the scene is shown at once */
const LEAP = 1.5;
/** A finger that moves farther than this scrolls. A tap can slip, too. */
const SLIP = 10;

const jumpTo = (top: number) => scrollTo({ top, behavior: 'instant' });
const topOf = (el: Element) => el.getBoundingClientRect().top + scrollY;

/** Someone reads at this height of the window. The last scene that starts above it is where they are. */
const readingLine = () => document.documentElement.clientHeight * 0.4;
function spotIn(scenes: Iterable<Element>): Spot | null {
  const line = readingLine(), scene = [...scenes].findLast(el => el.getBoundingClientRect().top <= line);
  if (!scene) return null;
  const { top, height } = scene.getBoundingClientRect();
  return { scene, read: (line - top) / height };
}
/** Null while the journey is there */
const belowThe = (journey: HTMLElement) => (journey.getBoundingClientRect().bottom > readingLine() ? null : spotIn(document.querySelectorAll('main section, footer')));
const backTo = ({ scene, read }: Spot) => jumpTo(topOf(scene) + read * scene.getBoundingClientRect().height - readingLine());

/** Every listener ends with its engine */
type Until = { signal: AbortSignal };

/** Tells whether the window is still the one that was measured, and calls back 120 ms after it isn't, or when a font arrives. */
function watchWindow(changed: () => void, fonts: () => void, until: Until) {
  const page = document.documentElement; // its size stays the same when someone zooms in with two fingers, innerWidth doesn't
  let w = page.clientWidth, h = page.clientHeight, timer = 0;
  // On a computer 100lvh follows the window at once, so there every change counts. `probe` is that height.
  const probe = document.querySelector('[data-stage]')!;
  let lvh = probe.clientHeight;
  const same = () => page.clientWidth === w && Math.abs(page.clientHeight - h) < BAR;
  const onResize = () => {
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      timer = 0;
      if (same() && probe.clientHeight === lvh) return;
      changed();
      w = page.clientWidth; h = page.clientHeight; lvh = probe.clientHeight;
    }, 120);
  };
  addEventListener('resize', onResize, until);
  // Not only once: the second font comes when someone types “ő”. Chrome also says so when the window changes. Then `changed` is about to
  // measure, and has to be the first, or it couldn't tell where someone was.
  const onFonts = () => { if (!timer && same()) fonts(); };
  document.fonts.addEventListener('loadingdone', onFonts, until);
  return { same, stop: () => clearTimeout(timer) };
}

const find = (root: ParentNode, name: string) => root.querySelector<HTMLElement>(`[data-${name}]`)!;
const blocksOf = (root: HTMLElement) => [find(root, 'scene=capture'), find(root, 'scene=saved'), ...root.querySelectorAll<HTMLElement>('[data-pane]')];

/** Someone went to the top on purpose, like “Show this page without animation” does, and nobody has heard of it yet */
const onPurpose = (place: Place | null) => (place && scrollY === 0 ? { block: 0 } : place);

/** An address like /#part-notes, as the version standing still has them. There the browser finds the place, on the stage only we know it. */
function named(root: HTMLElement): Place | null {
  const goal = document.getElementById(location.hash.slice(1));
  if (!goal || !root.contains(goal)) return null;
  const block = blocksOf(root).findIndex(b => b.contains(goal));
  return { block: block < 0 ? 2 : block }; // the project's name stands above its first part
}

/** Someone opened the page. After a reload, or on the way back to it, the browser knows the place, and the address doesn't count. */
const isNew = () => (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type === 'navigate';
/** The Navigation API, which TypeScript doesn't know yet. An older browser has none. */
const entries = () => (window as { navigation?: EventTarget }).navigation;

/** The version standing still: words that fit, and a memory of where someone is. */
export function standStill(root: HTMLElement, place: Place | null): Engine {
  const blocks = blocksOf(root), end = new AbortController(), until = { signal: end.signal };
  const measure = () => { fitIdea(find(root, 'hero')); fitName(find(root, 'name')); };
  let here = place, spot: Spot | null = null;
  const track = () => {
    if (!view.same()) return;
    const below = belowThe(root);
    spot = below ?? spotIn(blocks);
    here = below ?? { block: Math.max(0, blocks.findIndex(b => b === spot?.scene)) };
  };
  // Zooming in makes the window smaller, too, and nobody wants to look for their place again
  const view = watchWindow(() => {
    const other = !view.same();
    measure();
    if (other && spot && scrollY > 0) backTo(spot);
  }, measure, until);
  const first = requestAnimationFrame(track);
  measure();
  if (place) 'scene' in place ? backTo(place) : jumpTo(place.block && topOf(blocks[place.block]) - 24);
  addEventListener('scroll', track, { ...until, passive: true });
  return {
    measure,
    stop() { cancelAnimationFrame(first); view.stop(); end.abort(); return onPurpose(here); },
  };
}

/** The pinned version */
export function run(root: HTMLElement, place: Place | null, report: (now: Now) => void): Engine {
  const stage = find(root, 'stage'), [capture, saved, ...panes] = blocksOf(root), project = find(root, 'scene=project');
  const hero = find(capture, 'hero'), slot = find(saved, 'slot'), travel = find(stage, 'travel');
  const topbar = document.querySelector<HTMLElement>('[data-topbar]');
  const ask = find(travel, 'ask'), list = find(travel, 'list'), full = find(travel, 'full');
  const els: Record<Exclude<FrameKey, 'title'>, HTMLElement> & { title?: HTMLElement } = {
    capture, hero, sentence: find(capture, 'sentence'), mic: find(capture, 'mic'), badge: find(capture, 'badge'),
    saved, say: find(saved, 'say'), screen: find(saved, 'screen'), slot, others: find(saved, 'others'),
    travel, low: find(travel, 'low'), high: find(travel, 'high'), ask, list, full, toList: find(stage, 'to-list'), toName: find(stage, 'to-name'),
    project, name: find(project, 'name'), tabs: find(project, 'tabs'), words: find(panes[0], 'words'), overview: find(panes[0], 'overview'),
  };
  const bars = [...project.querySelectorAll<HTMLElement>('[data-bar]')], taps = [...project.querySelectorAll<HTMLElement>('[data-pane] :is(button, summary)')];

  const end = new AbortController(), until = { signal: end.signal };
  let geo!: Geo, top = 0, s = -1, target = 0, y = scrollY, below: Spot | null = null, loop = 0, last = 0;
  let toList: Flight | null = null, toName: Flight | null = null, now: Now | null = null;
  const written = new Map<HTMLElement, Map<string, string>>();

  function write(el: HTMLElement, prop: string, value: string) {
    let props = written.get(el);
    if (!props) written.set(el, props = new Map<string, string>());
    if (props.get(prop) === value) return;
    props.set(prop, value);
    el.style.setProperty(prop, value);
  }
  function wipe() {
    written.forEach((props, el) => props.forEach((_, prop) => el.style.removeProperty(prop)));
    written.clear();
  }

  function draw() {
    const looks = frame(s, geo);
    for (const key of Object.keys(looks) as FrameKey[]) {
      const el = els[key];
      if (el) for (const [prop, value] of Object.entries(looks[key])) write(el, prop, value);
    }
    const p1 = part(s, ...TO_SAVED), p2 = part(s, ...TO_PROJECT);
    for (const [flight, p] of [[toList, p1], [toName, p2]] as const) {
      if (flight && p > 0 && p < 1) for (const piece of flight.pieces) {
        const { transform, opacity } = pieceAt(flight, piece, p);
        write(piece.el, 'transform', transform);
        write(piece.el, 'opacity', opacity);
      }
    }
    root.toggleAttribute('data-moving', (p1 > 0 && p1 < 1) || (p2 > 0 && p2 < 1));
    bars.forEach((bar, i) => write(bar, 'transform', `scaleX(${barAt(s, i)})`));
    const next = nowAt(s);
    if (next.scene !== now?.scene || next.part !== now.part || next.count !== now.count) report(now = next);
  }

  /** A copy without anything that may exist only once */
  function copy(el: HTMLElement, { w, h }: Rect, u?: number) {
    const c = el.cloneNode(true) as HTMLElement;
    for (const n of [c, ...c.querySelectorAll('[id], [for], [aria-live]')]) for (const a of ['id', 'for', 'aria-live']) n.removeAttribute(a);
    c.style.cssText += `;width:${w}px;height:${h}px;visibility:inherit`;
    // --u holds a formula. The copy gets what came out of it.
    if (u) c.style.setProperty('--u', `${u}px`);
    return c;
  }

  function measure() {
    wipe();
    // The first part may stand 70 to the left
    panes[0].style.cssText = 'transition: none; transform: none';
    fitIdea(hero);
    fitName(els.name);
    const base = stage.getBoundingClientRect();
    const rect = (el: Element): Rect => { const r = el.getBoundingClientRect(); return { x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height }; };
    const card = (el: Element): Card => ({ ...rect(el), r: parseFloat(getComputedStyle(el).borderTopLeftRadius) });
    const line = slot.firstElementChild as HTMLElement, title = find(slot, 'title');
    top = topOf(root);
    geo = { H: base.height, hero: card(hero), slot: card(line), over: card(els.overview), screen: rect(els.screen).y, room: rect(els.others).y - rect(slot).y };
    const [inCard, inList, inName] = [find(hero, 'mirror'), title, els.name].map(el => read(el, base));
    const flights = [fly(inCard, inList, 'from', TURN_TO_LIST), fly(inList, inName, 'to', TURN_TO_NAME)];
    // What the lower edge of the window cuts off can't be seen, so nobody tabs into it
    const cutOff = taps.map(el => { const r = rect(el); return r.y + r.h / 2 > base.height; });
    // Everything has been read. From here on it is only written, or the page would be laid out again in between.
    toList = put(els.toList, flights[0]);
    toName = put(els.toName, flights[1]);
    const question = copy(hero, geo.hero), space = find(question, 'mirror').parentElement!;
    space.replaceChildren();
    ask.replaceChildren(question);
    list.replaceChildren(copy(line, geo.slot, geo.slot.r / 26));
    full.replaceChildren(copy(els.overview, geo.over, geo.over.r / 26));
    els.title = find(list, 'title');
    taps.forEach((el, i) => { el.inert = cutOff[i]; });
    panes[0].style.cssText = '';
    if (s >= 0) draw();
    bar();
  }

  /** The next frames show their scene at once, without the parts sliding in */
  function atOnce() {
    root.dataset.atOnce = '';
    requestAnimationFrame(() => requestAnimationFrame(() => { delete root.dataset.atOnce; }));
    s = target;
    draw();
  }

  function tick(t: number) {
    loop = 0;
    s = smooth(s, target, last ? t - last : 16);
    last = t;
    draw();
    if (s !== target) loop = requestAnimationFrame(tick);
  }
  /** The bar leaves with the stage. Below it, it is part of the page: tabbing into it scrolls there. */
  function bar() {
    if (!topbar) return;
    const end = top + END * geo.H;
    write(topbar, 'position', y > end ? 'absolute' : '');
    write(topbar, 'top', y > end ? `${end}px` : '');
  }
  function onScroll() {
    if (!view.same()) return;
    y = scrollY;
    below = belowThe(root);
    bar();
    const next = clamp((y - top) / geo.H, 0, END), leap = Math.abs(next - target) > LEAP;
    target = next;
    if (leap) atOnce();
    else if (!loop && s !== target) { last = 0; loop = requestAnimationFrame(tick); }
  }

  let gliding = 0, goal = 0, left = 0; // where the glide goes, and where it has left the page
  const halt = () => { cancelAnimationFrame(gliding); gliding = 0; };
  /** The keys that scroll. Their first step is too small to be noticed below. */
  const onKey = (e: KeyboardEvent) => { if (/^(Arrow|Page|Home|End| )/.test(e.key)) halt(); };
  let down = [0, 0];
  const onTouch = ({ type, touches: [{ clientX, clientY }] }: TouchEvent) => {
    if (type === 'touchstart') down = [clientX, clientY];
    else if (Math.hypot(clientX - down[0], clientY - down[1]) > SLIP) halt();
  };
  /** Many people tap twice. Under its copy the real card would answer the second tap, open the keyboard and hold the page. */
  const onCard = (e: Event) => { if (gliding) { e.preventDefault(); e.stopPropagation(); } };
  function glide({ to, ms }: { to: number; ms: number }, done?: () => void) {
    if (gliding && to === goal) return;
    halt();
    // Counted in screens, so a keyboard that closes and changes the window doesn't matter
    const from = (scrollY - top) / geo.H, start = performance.now();
    goal = to;
    left = scrollY;
    const step = (t: number) => {
      // The scrollbar or a link has moved the page meanwhile, and that wins. Safari on the iPhone is off by a few pixels all by itself.
      if (view.same() && Math.abs(scrollY - left) > 8) return halt();
      const k = clamp((t - start) / ms);
      jumpTo(top + lerp(from, to, quad(k)) * geo.H);
      left = scrollY;
      gliding = k < 1 ? requestAnimationFrame(step) : 0;
      if (k === 1) done?.();
    };
    gliding = requestAnimationFrame(step);
  }

  /** Takes over the position the page is at */
  function settle() {
    y = scrollY;
    below = belowThe(root);
    target = clamp((y - top) / geo.H, 0, END);
    atOnce();
    bar();
  }

  function go(to: Place) {
    const stops = [0, SAVE.to, ...STOPS.map((_, i) => tabShortcut(i).to)];
    'scene' in to ? backTo(to) : jumpTo(top + stops[to.block] * geo.H);
  }
  /** The address changed while the page is open. Going back and forward does that, too, but there the browser brings back where someone was. */
  let returned = false;
  const onEntry = (e: Event) => { returned = (e as Event & { navigationType: string | null }).navigationType === 'traverse'; };
  const onHash = () => {
    const to = returned ? null : named(root);
    if (!to) return;
    halt();
    go(to);
    settle();
  };

  const view = watchWindow(() => {
    // The same scene in the new size
    const at = ((gliding ? scrollY : y) - top) / geo.H;
    measure();
    if (gliding || y > top) below ? backTo(below) : jumpTo(top + at * geo.H);
    left = scrollY;
    settle();
  }, measure, until);
  measure();
  place ??= isNew() ? named(root) : null;
  if (place) go(place);
  settle();
  entries()?.addEventListener('currententrychange', onEntry, until);
  addEventListener('hashchange', onHash, until);
  addEventListener('keydown', onKey, until);
  const watching = { ...until, passive: true };
  addEventListener('scroll', onScroll, watching);
  addEventListener('wheel', halt, watching);
  addEventListener('touchstart', onTouch, watching);
  addEventListener('touchmove', onTouch, watching);
  hero.addEventListener('mousedown', onCard, { ...until, capture: true });
  hero.addEventListener('click', onCard, { ...until, capture: true });

  return {
    measure, glide, settle,
    stop() {
      halt();
      cancelAnimationFrame(loop);
      view.stop();
      end.abort();
      delete root.dataset.atOnce;
      delete root.dataset.moving;
      wipe();
      taps.forEach(el => { el.inert = false; });
      [ask, list, full, els.toList, els.toName].forEach(el => el.replaceChildren());
      const at = nowAt(target);
      return onPurpose(below ?? { block: at.scene === 'capture' ? 0 : at.scene === 'saved' ? 1 : 2 + at.part });
    },
  };
}

import { useSyncExternalStore } from 'react';
import { createStore } from './store';

/* Does the page move? One class, `run`, on <html> says so, and all pinned layout hangs on it.
   The run script sets it before the first paint; from then on only this file changes it. */

type Size = [width: number, height: number];
declare global {
  interface Window { __runTimer?: number; __runLate?: boolean; __runFor?: Size }
}

/** A phone's address bar changes the height by less than this */
export const BAR = 130;
const MOVES = '(prefers-reduced-motion: no-preference)';
const running = createStore(false);
const chosenStill = createStore(false);
/** The window the version was chosen for */
let chosenFor: Size = [0, 0];

function apply(run: boolean) {
  document.documentElement.classList.toggle('run', run);
  running.set(run);
}

let left = -1000; // when the focus last left something
/** The keyboard is there, or on its way out */
const typing = () => document.activeElement?.matches('textarea') || performance.now() - left < 1000;

/** On a phone the address bar and, in some apps, the keyboard change the height. That is still the same window, and nobody wants the page to change
    under their finger. On a computer every change counts. */
function sameWindow([w, h]: Size) {
  const lower = chosenFor[1] - h;
  return w === chosenFor[0] && matchMedia('(pointer: coarse)').matches && lower > -BAR && (lower < BAR || typing());
}

/** What the page should do now: motion is welcome, the window is high enough, nobody asked for stillness and the script wasn't late. */
function evaluateMotion() {
  // Not innerWidth: that one changes when someone zooms in with two fingers
  const { clientWidth, clientHeight } = document.documentElement, now: Size = [clientWidth, clientHeight];
  if (!sameWindow(now)) chosenFor = now;
  apply(chosenFor[1] >= 520 && matchMedia(MOVES).matches && !chosenStill.get() && !window.__runLate);
}

/** Called once by the journey when it takes over. Ends the 3 s timer and keeps the page in step with the window and the system. */
export function startMotion() {
  clearTimeout(window.__runTimer);
  if (window.__runLate && scrollY < 10) window.__runLate = false; // late, but nobody has scrolled yet
  chosenFor = window.__runFor ?? chosenFor;
  evaluateMotion();
  const end = new AbortController(), until = { signal: end.signal };
  let timer = 0;
  for (const query of [MOVES, '(min-height: 520px)']) matchMedia(query).addEventListener('change', evaluateMotion, until);
  // The query only tells about 520. This one comes for every change, in Safari before the new size can be read.
  addEventListener('resize', () => { clearTimeout(timer); timer = window.setTimeout(evaluateMotion, 120); }, until);
  addEventListener('focusout', () => { left = performance.now(); }, until);
  addEventListener('beforeprint', () => apply(false), until); // paper stands still, too
  addEventListener('afterprint', evaluateMotion, until);
  return () => { clearTimeout(timer); end.abort(); };
}

/** “Show without animation” and back. Lasts until the page is reloaded. */
export function setStill(still: boolean) {
  chosenStill.set(still);
  if (!still) window.__runLate = false;
  chosenFor = [0, 0]; // the window as it is now
  evaluateMotion();
}

/** True while the journey runs. False in the HTML, which is the version standing still. */
export const useRunning = () => useSyncExternalStore(running.subscribe, running.get, () => false);
/** True once someone asked for the page without animation. */
export const useChosenStill = () => useSyncExternalStore(chosenStill.subscribe, chosenStill.get, () => false);
export const isRunning = () => running.get();
/** Movement outside the journey (gliding cards, typing, rings): not with “reduce motion”, and not once stillness was chosen. */
export const calm = () => chosenStill.get() || matchMedia('(prefers-reduced-motion: reduce)').matches;

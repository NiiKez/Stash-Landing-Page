import { useSyncExternalStore } from 'react';
import { createStore } from './store';

/* Does the page move? One class, `run`, on <html> says so, and all pinned layout hangs on it.
   The run script sets it before the first paint; from then on only this file changes it. */

declare global {
  interface Window { __runTimer?: number; __runLate?: boolean }
}

const QUERY = '(prefers-reduced-motion: no-preference) and (min-height: 520px)';
const running = createStore(false);
const chosenStill = createStore(false);

function apply(run: boolean) {
  document.documentElement.classList.toggle('run', run);
  running.set(run);
}

/** What the page should do now: motion is welcome, the window is high enough, nobody asked for stillness and the script wasn't late. */
export function evaluateMotion() {
  apply(matchMedia(QUERY).matches && !chosenStill.get() && !window.__runLate);
}

/** Called once by the journey when it takes over. Ends the 3 s timer and keeps the page in step with the window and the system. */
export function startMotion() {
  clearTimeout(window.__runTimer);
  if (window.__runLate && scrollY < 10) window.__runLate = false; // late, but nobody has scrolled yet
  evaluateMotion();
  const query = matchMedia(QUERY), paper = () => apply(false); // paper stands still, too
  query.addEventListener('change', evaluateMotion);
  addEventListener('beforeprint', paper);
  addEventListener('afterprint', evaluateMotion);
  return () => {
    query.removeEventListener('change', evaluateMotion);
    removeEventListener('beforeprint', paper);
    removeEventListener('afterprint', evaluateMotion);
  };
}

/** “Show without animation” and back. Lasts until the page is reloaded. */
export function setStill(still: boolean) {
  chosenStill.set(still);
  if (!still) window.__runLate = false;
  evaluateMotion();
}

/** True while the journey runs. False in the HTML, which is the version standing still. */
export const useRunning = () => useSyncExternalStore(running.subscribe, running.get, () => false);
/** True once someone asked for the page without animation. */
export const useChosenStill = () => useSyncExternalStore(chosenStill.subscribe, chosenStill.get, () => false);
export const isRunning = () => running.get();
/** Movement outside the journey (gliding cards, typing, rings): not with “reduce motion”, and not once stillness was chosen. */
export const calm = () => chosenStill.get() || matchMedia('(prefers-reduced-motion: reduce)').matches;

'use client';

import { useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';
import { setStill, useChosenStill, useRunning } from '@/lib/motion';
import css from './StillButton.module.css';

const onLate = (fn: () => void) => { addEventListener('run:late', fn); return () => removeEventListener('run:late', fn); };
const isLate = () => Boolean(window.__runLate);

/** The page changes its height a lot, so it starts again at the top. It goes there first: then the scene with the h1 is on, or it would take no focus. */
function choose(still: boolean) {
  scrollTo({ top: 0, behavior: 'instant' });
  flushSync(() => setStill(still));
  const h1 = document.querySelector('h1');
  if (!h1) return;
  h1.tabIndex = -1;
  h1.focus({ preventScroll: true });
}

/** “Show without animation”, and back if `go` has words for it. With “reduce motion” nothing moves, so CSS leaves it out. */
export function StillButton({ stop, go, className = '' }: { stop: string; go?: string; className?: string }) {
  const chosen = useChosenStill();
  const running = useRunning();
  const late = useSyncExternalStore(onLate, isLate, () => false);
  const still = chosen || (late && !running);
  const label = still ? go : stop;
  return label ? <button type="button" className={`needs-js ${css.still} ${className}`} onClick={() => choose(!still)}>{label}</button> : null;
}

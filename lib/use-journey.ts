'use client';

import { useCallback, useLayoutEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { flushSync } from 'react-dom';
import { nowAt, SAVE, tabShortcut, VIEW, type Now } from '@/components/journey/timeline';
import { useIdea } from './idea';
import { run, standStill, type Engine, type Place } from './journey-engine';
import { startMotion, useRunning } from './motion';

/** Headings a shortcut leads to, by their id */
const HEADINGS = { saved: SAVE, project: VIEW };

export type Journey = Now & {
  running: boolean;
  /** Goes to a heading and gives it the focus. Glides while the journey runs, jumps while the page stands still. */
  goTo: (id: keyof typeof HEADINGS, done?: () => void) => void;
  openPart: (index: number) => void;
};

/** The journey's one connection to React. The scroll position never comes through here, only which scene, which part and the count. */
export function useJourney(root: RefObject<HTMLElement | null>): Journey {
  const { idea } = useIdea();
  const running = useRunning();
  const [now, setNow] = useState(() => nowAt(0));
  const engine = useRef<Engine>(null), place = useRef<Place>(null), measured = useRef('');

  useLayoutEffect(startMotion, []);

  useLayoutEffect(() => {
    // Right after loading React doesn't know yet that the page runs
    if (!running && document.documentElement.classList.contains('run')) return;
    engine.current = running ? run(root.current!, place.current, setNow) : standStill(root.current!, place.current);
    measured.current = '';
    return () => { place.current = engine.current?.stop() ?? null; engine.current = null; };
  }, [root, running]);

  useLayoutEffect(() => {
    if (measured.current) engine.current?.measure();
    measured.current = idea;
  }, [idea, running]);

  const goTo = useCallback<Journey['goTo']>((id, done) => {
    const heading = document.getElementById(id);
    // What is on show can lag behind on a slow phone, and a scene that isn't on takes no focus
    const arrive = () => { flushSync(() => engine.current?.settle?.()); heading?.focus({ preventScroll: true }); done?.(); };
    if (engine.current?.glide) return engine.current.glide(HEADINGS[id], arrive);
    heading?.closest('[data-scene]')?.scrollIntoView({ behavior: 'instant' });
    arrive();
  }, []);
  const openPart = useCallback((index: number) => engine.current?.glide?.(tabShortcut(index)), []);

  return useMemo(() => ({ ...now, running, goTo, openPart }), [now, running, goTo, openPart]);
}

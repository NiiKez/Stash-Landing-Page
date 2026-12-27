'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Icon } from '@/components/site/Icon';
import { onScrollFrame } from '@/lib/events';
import { useMode } from '@/lib/mode';
import { calm, useRunning } from '@/lib/motion';
import { loadShotsAhead } from './shots-ahead';
import css from './Strip.module.css';
import { stripShare } from './strip-share';

/** Pantry Pal's screens in a row. On wide windows the page moves it while it scrolls, otherwise it is swiped, or moved with two buttons by a mouse. */
export function Strip({ label, back, next, children }: { label: string; back: string; next: string; children: ReactNode }) {
  const strip = useRef<HTMLDivElement>(null), row = useRef<HTMLDivElement>(null);
  const running = useRunning(), mode = useMode();
  const [wide, setWide] = useState(false);
  const [swiped, setSwiped] = useState(true); // false when all five fit, or when the page moves them
  const [end, setEnd] = useState(-1); // where a swiped row is: -1 at its start, 1 at its end, 0 between
  const goal = useRef<number>(undefined), rest = useRef(0);
  const moved = running && wide;

  const look = () => {
    const { scrollLeft, scrollWidth, clientWidth } = strip.current!;
    setEnd(scrollLeft < 2 ? -1 : scrollLeft > scrollWidth - clientWidth - 2 ? 1 : 0);
  };
  const scrolled = () => {
    look();
    clearTimeout(rest.current);
    rest.current = window.setTimeout(() => { goal.current = undefined; }, 150);
  };
  /** To the next place where the row snaps. A quick second click counts from where the first one is going. */
  const step = (way: 1 | -1) => {
    const box = strip.current!, from = goal.current ?? box.scrollLeft;
    const middle = (el: Element) => { const { left, width } = el.getBoundingClientRect(); return left + width / 2; };
    const stops = [...row.current!.children].map(screen => Math.min(box.scrollWidth - box.clientWidth, Math.max(0, box.scrollLeft + middle(screen) - middle(box))));
    const left = way > 0 ? stops.find(s => s > from + 2) : stops.findLast(s => s < from - 2);
    if (left === undefined) return;
    goal.current = left;
    box.scrollTo({ left, behavior: calm() ? 'instant' : 'smooth' });
  };

  useEffect(() => {
    const narrow = matchMedia('(max-width: 900px)');
    const ask = () => setWide(!narrow.matches);
    ask();
    narrow.addEventListener('change', ask);
    return () => narrow.removeEventListener('change', ask);
  }, []);

  useEffect(() => {
    const box = strip.current, line = row.current;
    if (!box || !line) return;
    const sizes = new ResizeObserver(() => { setSwiped(!moved && line.offsetWidth > box.clientWidth + 1); look(); });
    sizes.observe(box);
    sizes.observe(line);
    return () => sizes.disconnect();
  }, [moved]);

  useEffect(() => {
    const box = strip.current, line = row.current;
    if (!moved || !box || !line) return;
    box.scrollLeft = 0;
    const draw = () => {
      const { top, height, width } = line.getBoundingClientRect();
      line.style.transform = `translate3d(${-stripShare(top, height, innerHeight, innerWidth) * Math.max(0, width - box.clientWidth)}px, 0, 0)`;
    };
    let stop: (() => void) | undefined;
    const near = new IntersectionObserver(entries => {
      const inside = entries[entries.length - 1].isIntersecting;
      if (inside) stop ??= onScrollFrame(draw);
      else { stop?.(); stop = undefined; }
    }, { rootMargin: '50% 0px' });
    near.observe(box);
    return () => { near.disconnect(); stop?.(); line.style.transform = ''; };
  }, [moved]);

  useEffect(loadShotsAhead, [mode]);

  return (
    <div className={css.frame}>
      <div ref={strip} className={css.strip} role="group" aria-label={label} tabIndex={swiped ? 0 : undefined} onScroll={scrolled}>
        <div ref={row} className={css.row}>{children}</div>
      </div>
      <span className={css.ring} />
      {swiped && (
        <div className={`needs-js ${css.arrows}`}>
          <button type="button" aria-label={back} aria-disabled={end < 0} onClick={() => step(-1)}><Icon name="caret-right" /></button>
          <button type="button" aria-label={next} aria-disabled={end > 0} onClick={() => step(1)}><Icon name="caret-right" /></button>
        </div>
      )}
    </div>
  );
}

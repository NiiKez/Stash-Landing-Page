'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { onScrollFrame } from '@/lib/events';
import { useMode } from '@/lib/mode';
import { useRunning } from '@/lib/motion';
import { loadShotsAhead } from './shots-ahead';
import css from './Strip.module.css';
import { stripShare } from './strip-share';

/** Pantry Pal's screens in a row. On wide windows the page moves it while it scrolls, otherwise it is swiped. */
export function Strip({ label, children }: { label: string; children: ReactNode }) {
  const strip = useRef<HTMLDivElement>(null), row = useRef<HTMLDivElement>(null);
  const running = useRunning(), mode = useMode();
  const [wide, setWide] = useState(false);
  const [swiped, setSwiped] = useState(true); // false when all five fit, or when the page moves them
  const moved = running && wide;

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
    const sizes = new ResizeObserver(() => setSwiped(!moved && line.offsetWidth > box.clientWidth + 1));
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
      line.style.transform = `translate3d(${-stripShare(top, height, innerHeight) * Math.max(0, width - box.clientWidth)}px, 0, 0)`;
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
      <div ref={strip} className={css.strip} role="group" aria-label={label} tabIndex={swiped ? 0 : undefined}>
        <div ref={row} className={css.row}>{children}</div>
      </div>
      <span className={css.ring} />
    </div>
  );
}

'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { ProjectCard } from '@/components/app-ui/ProjectCard';
import { WHICH } from '@/content/landing';
import { PROJECTS, projectCount } from '@/content/projects';
import { calm } from '@/lib/motion';
import css from './ProjectGrid.module.css';

type Filter = (typeof WHICH.filters)[number];
type Place = { x: number; y: number; opacity: number };

const cardsOnShow = (list: HTMLElement) => [...list.children].filter((card): card is HTMLElement => card instanceof HTMLElement && !card.hidden);

/** Where a card is drawn right now, also halfway through a glide. Counted from the list, so scrolling doesn't matter. */
function placeOf(card: HTMLElement, list: HTMLElement): Place {
  const a = card.getBoundingClientRect(), b = list.getBoundingClientRect();
  return { x: a.left - b.left, y: a.top - b.top, opacity: Number(getComputedStyle(card).opacity) };
}

/** All, Active, Ready, Draft, and the projects under them. Cards glide to their new place. */
export function ProjectGrid() {
  const [filter, setFilter] = useState<Filter>('All');
  const list = useRef<HTMLUListElement>(null);
  const before = useRef<Map<HTMLElement, Place> | null>(null);
  const isShown = (status: string) => filter === 'All' || filter === status;

  function choose(next: Filter) {
    const el = list.current;
    if (next === filter || !el) return;
    before.current = calm() ? null : new Map(cardsOnShow(el).map(card => [card, placeOf(card, el)]));
    setFilter(next);
  }

  useLayoutEffect(() => {
    const el = list.current, from = before.current;
    before.current = null;
    if (!el || !from) return;
    const timing = { duration: 460, easing: getComputedStyle(el).getPropertyValue('--glide').trim() };
    let fresh = 0;
    for (const card of cardsOnShow(el)) {
      card.getAnimations().forEach(running => running.cancel());
      const a = from.get(card), b = placeOf(card, el);
      if (!a) card.animate([{ transform: 'translateY(18px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { ...timing, delay: fresh++ * 30, fill: 'backwards' });
      else if (a.x !== b.x || a.y !== b.y || a.opacity < 1) card.animate([{ transform: `translate(${a.x - b.x}px, ${a.y - b.y}px)`, opacity: a.opacity }, { transform: 'none', opacity: 1 }], timing);
    }
  }, [filter]);

  return (
    <>
      <div className={`${css.names} t-filter needs-js`} role="group" aria-label={WHICH.group}>
        {WHICH.filters.map(name => (
          <button key={name} type="button" aria-pressed={name === filter} onClick={() => choose(name)}>{name}</button>
        ))}
      </div>
      <p className={`${css.count} tnum`} aria-live="polite">{projectCount(PROJECTS.filter(p => isShown(p.status)).length)}</p>
      <ul ref={list} className={css.grid} role="list">
        {PROJECTS.map(p => <ProjectCard key={p.name ?? ''} as="li" project={p} hidden={!isShown(p.status)} className={css.card} />)}
      </ul>
    </>
  );
}

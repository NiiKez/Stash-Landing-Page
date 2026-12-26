'use client';

import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { onScrollFrame } from '@/lib/events';
import { calm } from '@/lib/motion';
import css from './SectionList.module.css';

type Props = { id: string; label: string; items: readonly { id: string; title: string }[]; /** The first section is also the first sheet. */ fromTop: boolean };

const heading = (id: string) => document.getElementById(id);

/** Plain links. With JavaScript the list also shows where the reader is, and glides there. */
export function SectionList({ id, label, items, fromTop }: Props) {
  const [current, setCurrent] = useState(-1);
  const list = useRef<HTMLOListElement>(null);
  /** The section someone has just chosen, and how far away it still is. It counts until they scroll away from it, also where the page is too short to bring it up. */
  const chosen = useRef<{ index: number; y: number; away: number } | null>(null);

  useEffect(() => onScrollFrame(() => {
    const end = document.documentElement.scrollHeight - innerHeight;
    const goal = chosen.current;
    if (goal) {
      const away = Math.abs(scrollY - Math.min(goal.y, end));
      if (away <= goal.away + 2) { goal.away = away; return; }
      chosen.current = null;
    }
    if (scrollY > 0 && scrollY > end - 40) { setCurrent(items.length - 1); return; }
    const passed = items.findLastIndex(item => (heading(item.id)?.getBoundingClientRect().top ?? Infinity) < innerHeight * .34);
    setCurrent(passed < 0 && fromTop ? 0 : passed);
  }), [items, fromTop]);

  // On narrow or low windows the list scrolls itself
  useEffect(() => {
    const box = list.current;
    const link = box?.querySelectorAll('a')[Math.max(0, current)];
    if (!box || !link) return;
    box.scrollTo({ left: link.offsetLeft - 24, top: link.offsetTop - box.clientHeight / 2, behavior: calm() ? 'instant' : 'smooth' });
  }, [current]);

  function go(event: MouseEvent<HTMLAnchorElement>, index: number) {
    const target = heading(items[index].id);
    if (!target || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    history.pushState(null, '', `#${items[index].id}`);
    const y = scrollY + target.getBoundingClientRect().top - parseFloat(getComputedStyle(target).scrollMarginTop) - parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
    chosen.current = { index, y, away: Infinity };
    setCurrent(index);
    target.scrollIntoView({ behavior: calm() ? 'instant' : 'smooth', block: 'start' });
    target.focus({ preventScroll: true });
  }

  return (
    <nav id={id} className={css.nav} aria-label={label}>
      <ol ref={list} className={css.list}>
        {items.map((item, i) => (
          <li key={item.id}><a href={`#${item.id}`} aria-current={i === current ? 'location' : undefined} onClick={e => go(e, i)}>{item.title}</a></li>
        ))}
      </ol>
    </nav>
  );
}

'use client';

import { useEffect, useRef, useState, type FocusEvent, type MouseEvent } from 'react';
import { onScrollFrame } from '@/lib/events';
import { calm } from '@/lib/motion';
import css from './SectionList.module.css';

type Props = { id: string; label: string; items: readonly { id: string; title: string }[]; /** The first section is also the first sheet. */ fromTop: boolean };

/** How far below its link's landing place a heading already counts as the section being read. Less than the shortest sheet, so a link never marks the next one. */
const EARLY = 64;
/** The width of the fade at the ends of the row, the room a focus ring needs around a name, and both together */
const FADE = 32, RING = 8, EDGE = FADE + RING;

const heading = (id: string) => document.getElementById(id);
/** How far a heading is from where its link puts it, at the top of the window */
const toGo = (el: Element) => el.getBoundingClientRect().top - parseFloat(getComputedStyle(el).scrollMarginTop) - parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);

/** Plain links. With JavaScript the list also shows where the reader is, and glides there. */
export function SectionList({ id, label, items, fromTop }: Props) {
  const [current, setCurrent] = useState(-1);
  const list = useRef<HTMLOListElement>(null);
  /** The section someone has asked for, by a click here or by the address, and how far away it still is. It counts until they scroll
      away from it, also where the page is too short to bring it up. After a click it counts on the way there, too. */
  const chosen = useRef<{ index: number; away: number; clicked?: boolean } | null>(null);

  useEffect(() => {
    const fromAddress = () => {
      const index = items.findIndex(item => `#${item.id}` === location.hash);
      chosen.current = index < 0 ? null : { index, away: Infinity };
    };
    const follow = () => {
      const end = document.documentElement.scrollHeight - innerHeight;
      const goal = chosen.current;
      const target = goal && heading(items[goal.index].id);
      if (goal && target) {
        const away = Math.abs(scrollY - Math.max(0, Math.min(scrollY + toGo(target), end)));
        if (away > goal.away + 2) chosen.current = null;
        else {
          goal.away = away;
          if (goal.clicked || away <= 2) { setCurrent(goal.index); return; }
        }
      }
      if (scrollY > 0 && scrollY > end - 40) { setCurrent(items.length - 1); return; }
      const passed = items.findLastIndex(item => { const el = heading(item.id); return el && toGo(el) < EARLY; });
      setCurrent(passed < 0 && fromTop ? 0 : passed);
    };
    const onHash = () => { fromAddress(); follow(); };
    fromAddress();
    addEventListener('hashchange', onHash);
    const stop = onScrollFrame(follow);
    return () => { removeEventListener('hashchange', onHash); stop(); };
  }, [items, fromTop]);

  // On narrow or low windows the list scrolls itself
  useEffect(() => {
    const box = list.current;
    const link = box?.querySelectorAll('a')[Math.max(0, current)];
    if (!box || !link) return;
    box.scrollTo({ left: link.offsetLeft - EDGE, top: link.offsetTop - box.clientHeight / 2, behavior: calm() ? 'instant' : 'smooth' });
  }, [current]);

  /** The row fades out at an end where there is more of it, but not over the name that has the focus. */
  const fade = () => {
    const box = list.current;
    if (!box) return;
    const { scrollLeft: from, clientWidth: width, scrollWidth } = box;
    const link = box.querySelector<HTMLElement>(':focus-visible');
    const [left, right] = link ? [link.offsetLeft - RING, link.offsetLeft + link.offsetWidth + RING] : [Infinity, -Infinity];
    const set = (name: string, room: number) => box.style.setProperty(name, `${Math.max(0, Math.min(FADE, room))}px`);
    set('--before', Math.min(from, left - from));
    set('--after', Math.min(scrollWidth - width - from, from + width - right));
  };
  useEffect(() => onScrollFrame(fade), []);

  /** Browsers leave a name alone that is only partly in view. Not for a mouse: the name would move away under it before the click. */
  function reveal({ currentTarget: link }: FocusEvent<HTMLAnchorElement>) {
    const box = list.current;
    if (!box || !link.matches(':focus-visible')) return;
    const { offsetLeft: left, offsetWidth: width } = link;
    const edge = Math.max(RING, Math.min(EDGE, (box.clientWidth - width) / 2));
    box.scrollTo({ left: Math.min(left - edge, Math.max(box.scrollLeft, left + width + edge - box.clientWidth)), behavior: calm() ? 'instant' : 'smooth' });
    fade();
  }

  function go(event: MouseEvent<HTMLAnchorElement>, index: number) {
    const target = heading(items[index].id);
    if (!target || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    history.pushState(null, '', `#${items[index].id}`);
    chosen.current = { index, away: Infinity, clicked: true };
    setCurrent(index);
    target.scrollIntoView({ behavior: calm() ? 'instant' : 'smooth', block: 'start' });
    target.focus({ preventScroll: true });
  }

  return (
    <nav id={id} className={css.nav} aria-label={label}>
      <ol ref={list} className={css.list} onScroll={fade} onBlur={fade}>
        {items.map((item, i) => (
          <li key={item.id}><a href={`#${item.id}`} aria-current={i === current ? 'location' : undefined} onFocus={reveal} onClick={e => go(e, i)}>{item.title}</a></li>
        ))}
      </ol>
    </nav>
  );
}

'use client';

import { useEffect, useLayoutEffect } from 'react';
import { applyMode, followOtherTabs, readMode } from '@/lib/mode';

/** Chrome gets the next page ready by itself, see NEXT_PAGE in lib/boot-script.ts. The others fetch it when the pointer or a finger comes to its link,
    and find it in their cache at the click. Not asked with `supports('speculationrules')`: WebKit says yes to that and still does nothing. */
function fetchNextPage() {
  if ('prerendering' in document) return;
  const onOver = ({ target }: PointerEvent) => {
    const link = (target as Element).closest<HTMLAnchorElement>('a[href^="/"]');
    if (link) fetch(link.href).catch(() => { /* the click asks again */ });
  };
  addEventListener('pointerover', onOver);
  return () => removeEventListener('pointerover', onOver);
}

/** Takes over from the head script. React's Strict Mode strips <html> while developing, so its marks are set once more. */
export function Boot() {
  useLayoutEffect(() => {
    document.documentElement.classList.add('js');
    applyMode(readMode());
  }, []);
  useEffect(followOtherTabs, []);
  useEffect(fetchNextPage, []);
  return null;
}

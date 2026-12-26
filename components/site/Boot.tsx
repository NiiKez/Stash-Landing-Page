'use client';

import { useEffect, useLayoutEffect } from 'react';
import { applyMode, followOtherTabs, readMode } from '@/lib/mode';

/** Takes over from the head script. React's Strict Mode strips <html> while developing, so its marks are set once more. */
export function Boot() {
  useLayoutEffect(() => {
    document.documentElement.classList.add('js');
    applyMode(readMode());
  }, []);
  useEffect(followOtherTabs, []);
  return null;
}

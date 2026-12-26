import { flushSync } from 'react-dom';
import { useSyncExternalStore } from 'react';
import { calm } from './motion';
import { createStore } from './store';

/* Auto, Light, Dark. The head script applies the choice before the first paint; this file changes it later. */

export type Mode = 'auto' | 'light' | 'dark';
const KEY = 'theme';
const CANVAS = { light: '#F3F3F4', dark: '#0F0F10' } as const;

const store = createStore<Mode>('auto');
const isMode = (v: unknown): v is 'light' | 'dark' => v === 'light' || v === 'dark';

/** Puts a mode on the page. The browser bar follows through a theme-color of its own, before the two for the system. */
export function applyMode(mode: Mode) {
  const root = document.documentElement;
  let meta = document.getElementById('theme-chosen') as HTMLMetaElement | null;
  if (mode === 'auto') {
    delete root.dataset.theme;
    meta?.remove();
  } else {
    root.dataset.theme = mode;
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'theme-color';
      meta.id = 'theme-chosen';
      document.head.prepend(meta);
    }
    meta.content = CANVAS[mode];
  }
  store.set(mode);
}

export function readMode(): Mode {
  try {
    const saved = localStorage.getItem(KEY);
    return isMode(saved) ? saved : 'auto';
  } catch {
    return 'auto';
  }
}

export function setMode(mode: Mode) {
  try {
    if (mode === 'auto') localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, mode);
  } catch { /* storage is blocked: the choice holds until the page is closed */ }
  const apply = () => flushSync(() => applyMode(mode));
  if (document.startViewTransition && !calm()) document.startViewTransition(apply).ready.catch(() => { /* a second click came sooner; the mode is applied all the same */ });
  else apply();
}

/** Other open tabs follow. */
export function followOtherTabs() {
  const onStorage = (e: StorageEvent) => { if (e.key === KEY || e.key === null) applyMode(readMode()); };
  addEventListener('storage', onStorage);
  return () => removeEventListener('storage', onStorage);
}

export const useMode = (): Mode => useSyncExternalStore(store.subscribe, store.get, () => 'auto');

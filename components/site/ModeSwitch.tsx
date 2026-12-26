'use client';

import { PANTRY } from '@/content/landing';
import { setMode, useMode } from '@/lib/mode';
import css from './ModeSwitch.module.css';

const MODES = ['auto', 'light', 'dark'] as const;

/** The app's own setting, for this page. The look follows <html>, which the head script sets: a stored choice is right from the first paint. */
export function ModeSwitch({ label }: { label: string }) {
  const chosen = useMode();
  return (
    <div className={`${css.switch} needs-js`} role="group" aria-label={label}>
      <span className={css.thumb} />
      {MODES.map(mode => (
        <button key={mode} type="button" className={css[mode]} aria-pressed={mode === chosen} onClick={() => setMode(mode)}>{PANTRY.modes[mode]}</button>
      ))}
    </div>
  );
}

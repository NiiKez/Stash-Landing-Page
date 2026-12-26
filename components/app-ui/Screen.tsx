import type { ReactNode } from 'react';
import { SHOT_ALT, SHOT_WIDTHS, type ShotName } from '@/content/shots';
import css from './app-ui.module.css';

/** A screen of the app on its own: no phone around it, no camera, no buttons. Its size comes from `--u`. */
export const Screen = ({ children, className = '' }: { children: ReactNode; className?: string }) => <div className={`${css.screen} ${className}`} data-screen>{children}</div>;

/** A screenshot, light and dark. CSS shows one; the other isn't downloaded, because it is lazy and not displayed. */
export function Shot({ name, sizes, className }: { name: ShotName; sizes: string; className?: string }) {
  const widest = SHOT_WIDTHS[SHOT_WIDTHS.length - 1];
  return (
    <Screen className={className}>
      {(['light', 'dark'] as const).map(mode => (
        <img
          key={mode}
          className={mode === 'light' ? 'l' : 'd'}
          src={`/shots/${name}-${mode}-${SHOT_WIDTHS[0]}.webp`}
          srcSet={SHOT_WIDTHS.map(w => `/shots/${name}-${mode}-${w}.webp ${w}w`).join(', ')}
          sizes={sizes}
          width={widest}
          height={Math.round((widest * 874) / 402)}
          alt={SHOT_ALT[name]}
          loading="lazy"
          decoding="async"
        />
      ))}
    </Screen>
  );
}

import type { IconName } from './sprite';

export type { IconName };

/** One icon, in the colour of the text beside it. The page has to list it in its <Sprite>; the drawing itself never reaches the JavaScript. */
export function Icon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg className={className} aria-hidden="true" focusable="false" fill="currentColor" viewBox={name.startsWith('mark-') ? '0 0 24 24' : '0 0 256 256'}>
      <use href={`#i-${name}`} />
    </svg>
  );
}

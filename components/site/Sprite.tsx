import { SPRITE, type IconName } from './sprite';

/** The drawings of the icons a page uses. Server only: never import this from a 'use client' file. */
export function Sprite({ names }: { names: readonly IconName[] }) {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      {names.map(name => (
        <symbol key={name} id={`i-${name}`} viewBox={`0 0 ${SPRITE[name].box} ${SPRITE[name].box}`}><path d={SPRITE[name].d} /></symbol>
      ))}
    </svg>
  );
}

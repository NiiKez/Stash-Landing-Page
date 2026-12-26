'use client';

import { createContext, useContext, useRef, type CSSProperties, type MouseEvent, type ReactNode } from 'react';
import { SAVED } from '@/content/landing';
import { useJourney, type Journey } from '@/lib/use-journey';
import { SCREENS, type SceneName } from './timeline';
import css from './Journey.module.css';

const Context = createContext<Journey | null>(null);
export function useStage() {
  const value = useContext(Context);
  if (!value) throw new Error('useStage needs a Stage');
  return value;
}

/** The pinned stage, and the copies that travel over it. lib/journey-engine.ts fills and moves them. */
export function Stage({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const journey = useJourney(root);
  return (
    <Context value={journey}>
      <div ref={root} className={css.journey} style={{ '--screens': SCREENS } as CSSProperties}>
        <div className={css.stage} data-stage>
          {children}
          <div className={css.copies} aria-hidden="true" inert>
            <div className={css.travel} data-travel>
              <i className={css.low} data-low /><i className={css.high} data-high />
              <div className={css.sheet}><div data-ask /><div data-list /><div data-full /><div className={css.flight} data-to-list /></div>
            </div>
            <div className={css.flight} data-to-name />
          </div>
        </div>
      </div>
    </Context>
  );
}

/** One of the three scenes. Nobody can tab into one that isn't on. */
export function Scene({ name, className, children }: { name: SceneName; className: string; children: ReactNode }) {
  const { running, scene } = useStage();
  return <div className={className} data-scene={name} inert={running && scene !== name}>{children}</div>;
}

/** With one of these keys a link opens in another tab or window */
const elsewhere = (e: MouseEvent) => e.metaKey || e.ctrlKey || e.shiftKey || e.altKey;

/** The next stop after “Saved.”, only there for the keyboard. Standing still it is a plain link. */
export function ViewLink({ className }: { className: string }) {
  const { running, goTo } = useStage();
  return <a className={className} href="#project" onClick={e => { if (running && !elsewhere(e)) { e.preventDefault(); goTo('project'); } }}>{SAVED.next}</a>;
}

/** Standing still, every bar is full, the count says 5 and a tab jumps to its part. */
export function Tabs({ names }: { names: readonly string[] }) {
  const { running, part, count, openPart } = useStage();
  return (
    <div className={css.tabs} data-tabs>
      <ol>
        {names.map((tab, i) => (
          <li key={tab}>
            <a
              href={`#part-${tab.toLowerCase()}`} className="t-tab" aria-current={i === (running ? part % 5 : 0) ? 'step' : undefined}
              onClick={e => { if (running && !elsewhere(e)) { e.preventDefault(); openPart(i); } }}
            >
              <span>{tab}</span><i><b data-bar /></i>
            </a>
          </li>
        ))}
      </ol>
      <span className={`t-count ${css.count}`}>{running ? count : 5} of 5</span>
    </div>
  );
}

/** One of the five parts, or the plan. Only the one that is on can be reached. */
export function Pane({ index, id, children }: { index: number; id: string; children: ReactNode }) {
  const { running, part } = useStage();
  const at = index === part ? 'on' : index < part ? 'before' : 'after';
  return <article id={id} className={css.pane} data-pane data-at={at} inert={running && at !== 'on'}>{children}</article>;
}

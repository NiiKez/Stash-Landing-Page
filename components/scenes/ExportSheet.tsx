'use client';

import { useSyncExternalStore } from 'react';
import { exportLines, exportText } from '@/content/export';
import { EXPORT } from '@/content/landing';
import { useIdea } from '@/lib/idea';
import css from './ExportSheet.module.css';
import { spoken } from './spoken';

const PHONE = '(max-width: 600px)';
const onChange = (fn: () => void) => {
  const query = matchMedia(PHONE);
  query.addEventListener('change', fn);
  return () => query.removeEventListener('change', fn);
};

/** The visitor's project as the text the app writes. It scrolls inside, except on phones, where it fades out.
    The marks are for the eyes: a screen reader hears each line once, without them. */
export function ExportSheet() {
  const { idea, done } = useIdea();
  const scrolls = !useSyncExternalStore(onChange, () => matchMedia(PHONE).matches, () => false);
  return (
    <div className={css.sheet} role="group" aria-label={EXPORT.paper} tabIndex={scrolls ? 0 : undefined}>
      <div className={css.lines}>
        {exportLines(exportText(idea, done)).map((line, i) => {
          const heard = spoken(line);
          return (
            <div key={i} className={line.kind === 'text' ? undefined : css[line.kind]} dir={line.kind === 'title' ? 'auto' : undefined}>
              {line.kind === 'blank' ? <br /> : heard === line.text ? line.text : <><span aria-hidden="true">{line.text}</span><span className="sr">{heard}</span></>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

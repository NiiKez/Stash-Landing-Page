import type { ReactNode } from 'react';
import type { Parts, Status } from '@/content/projects';
import { Icon, type IconName } from '@/components/site/Icon';
import css from './app-ui.module.css';
import { Pill } from './Pill';
import { Segments } from './Segments';

export type OverviewRow = { icon: IconName; name: string; fact?: ReactNode };

/** Status, progress and one row per part. A row without a fact is still empty. */
export function OverviewCard({ status, parts, rows }: { status: Status; parts: Parts; rows: OverviewRow[] }) {
  return (
    <div className={`${css.card} ${css.overview}`} data-overview>
      <div className={css.head}><Pill status={status}>{status}</Pill><span className={css.meta}>{parts.filter(Boolean).length} of 5</span></div>
      <Segments parts={parts} thick />
      <ul>
        {rows.map(row => (
          <li key={row.name} className={`${css.row} ${row.fact ? '' : css.empty}`}>
            <Icon name={row.icon} /><b>{row.name}</b>
            {row.fact ? <><span>{row.fact}</span><Icon name="caret-right" className={css.caret} /></> : <Icon name="plus" className={css.plus} />}
          </li>
        ))}
      </ul>
    </div>
  );
}

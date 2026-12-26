import type { ReactNode } from 'react';
import type { Status } from '@/content/projects';
import { Icon } from '@/components/site/Icon';
import css from './app-ui.module.css';

export const StatusDot = ({ status }: { status: Status }) => <i className={`${css.dot} ${css[status.toLowerCase()]}`} aria-hidden="true" />;

/** A pill with a caret, as the app shows a choice. Here it is only a picture of one. */
export function Pill({ status, children }: { status?: Status; children: ReactNode }) {
  return <span className={css.pill}>{status && <StatusDot status={status} />}{children}<Icon name="caret-down" /></span>;
}

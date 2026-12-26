import type { ReactNode } from 'react';
import css from './Sheet.module.css';

/* What a text page is made of. The words are in content/pages. Anything with an id can be linked to, and takes the focus then. */

/** A sheet of paper. `dark` is the one in `dock`, at most one per page. */
export function Paper({ dark, lang, children }: { dark?: boolean; lang?: 'de'; children: ReactNode }) {
  return <section className={`${css.sheet} ${dark ? css.dark : ''} t-reading`} lang={lang}>{children}</section>;
}

export function Sheet({ id, title, lang, children }: { id?: string; title: string; lang?: 'de'; children: ReactNode }) {
  return (
    <Paper lang={lang}>
      <h2 id={id} tabIndex={id ? -1 : undefined} className="t-sheet">{title}</h2>
      {children}
    </Paper>
  );
}

export function Group({ id, title, level = 3, children }: { id?: string; title: string; level?: 2 | 3; children: ReactNode }) {
  const Tag = `h${level}` as const;
  return (
    <div className={css.group}>
      <Tag id={id} tabIndex={id ? -1 : undefined} className={level === 2 ? 't-sheet' : 't-subhead'}>{title}</Tag>
      {children}
    </div>
  );
}

/** The grey box: why something is collected, or a note. */
export const Box = ({ children }: { children: ReactNode }) => <p className={css.box}>{children}</p>;
/** A link that stands alone, so it has to be easy to hit. */
export const Go = ({ href, children }: { href: string; children: ReactNode }) => <p><a className={css.go} href={href}>{children}</a></p>;
/** The quiet last words on a dark sheet. */
export const Aside = ({ children }: { children: ReactNode }) => <p className={css.aside}>{children}</p>;

/** Two columns, stacked on phones. The roles are for browsers that forget them once CSS changes `display`. */
export function Table({ head, rows }: { head: readonly [string, string]; rows: readonly (readonly [string, string])[] }) {
  return (
    <table className={css.table} role="table">
      <thead role="rowgroup"><tr role="row">{head.map(name => <th key={name} role="columnheader" scope="col">{name}</th>)}</tr></thead>
      <tbody role="rowgroup">
        {rows.map(([name, value]) => <tr key={name} role="row"><th role="rowheader" scope="row">{name}</th><td role="cell">{value}</td></tr>)}
      </tbody>
    </table>
  );
}

/** Support begins with the address itself, large. All of it is one link. */
export function MailCard({ id, title, email, href, action, note }: { id: string; title: string; email: string; href: string; action: string; note: string }) {
  const [name, host] = email.split('@');
  return (
    <Paper dark>
      <h2 id={id} tabIndex={-1} className="t-subhead">{title}</h2>
      <a className={css.mail} href={href}>
        <span className="t-which">{name}@<wbr />{host}</span>{' '}
        <span className={css.action}>{action}</span>
      </a>
      <p>{note}</p>
    </Paper>
  );
}

import { LINK_KINDS, LINKS } from '@/content/project';
import { Icon } from '@/components/site/Icon';
import css from './app-ui.module.css';

export function LinkCards() {
  return (
    <div>
      <div className={css.pills} aria-hidden="true"><span className={css.chosen}>All</span>{LINK_KINDS.map(kind => <span key={kind}>{kind}</span>)}</div>
      <ul>
        {LINKS.map(link => (
          <li key={link.url} className={css.link}>
            <div className={css.card}>
              <span className={css.mark} aria-hidden="true">{link.mark ? <Icon name={link.mark} /> : link.title[0]}</span>
              <div><b>{link.title}</b><span>{link.address}</span></div>
            </div>
            {link.note && <p className={css.why}>{link.note}</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}

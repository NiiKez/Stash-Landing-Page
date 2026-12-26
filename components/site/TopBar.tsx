import { FRAME } from '@/content/pages/frame';
import { SITE, TOP_LINKS } from '@/content/site';
import { NavLinks } from './Path';
import css from './TopBar.module.css';

/** On the landing page the header stays while the journey is pinned, and leaves with its lower end. */
export function TopBar() {
  return (
    <header className={css.bar} data-topbar>
      <a className={css.brand} href="/" aria-label={FRAME.home}><img src="/icon.svg" width="34" height="34" alt="" />{SITE.name}</a>
      <nav className={css.nav} aria-label={FRAME.topNav}><NavLinks links={TOP_LINKS} /></nav>
    </header>
  );
}

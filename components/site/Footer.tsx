import { FRAME } from '@/content/pages/frame';
import { OWNER } from '@/content/owner';
import { FOOT, FOOT_LINKS, SITE } from '@/content/site';
import { NavLinks, OnHome } from './Path';
import { StillButton } from './StillButton';
import css from './Footer.module.css';

/** The app's dock, grown. The credit line for Apple and the way out of the animation stand on the landing page only. */
export function Footer() {
  return (
    <footer className={css.foot}>
      <div className={css.dock}>
        <a className={css.brand} href="/" aria-label={FRAME.home}><img src="/icon.svg" width="44" height="44" alt="" />{SITE.name}</a>
        <nav className={css.nav} aria-label={FRAME.footNav}><NavLinks links={FOOT_LINKS} /></nav>
        <div className={css.end}>
          <p>{FOOT.ask}<br /><a href={`mailto:${OWNER.email}`}>{OWNER.email}</a></p>
          <div className={css.last}>
            <p>© {SITE.year} {SITE.name}</p>
            <OnHome><StillButton stop={FOOT.still} go={FOOT.moving} /></OnHome>
          </div>
        </div>
        <OnHome><p className={css.marks}>{FOOT.trademarks}</p></OnHome>
      </div>
    </footer>
  );
}

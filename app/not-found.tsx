import type { Metadata } from 'next';
import { ButtonLink } from '@/components/site/Button';
import css from '@/components/site/Lost.module.css';
import { LOST } from '@/content/pages/frame';
import { FOOT_LINKS, SITE } from '@/content/site';

export const metadata: Metadata = { title: `${LOST.title} · ${SITE.name}`, description: LOST.description };

/** One card like Capture, on the paper that lies behind it. */
export default function NotFound() {
  return (
    <main id="main" tabIndex={-1} className={css.lost}>
      <div className={`paper-behind ${css.card}`}>
        <h1 className="t-idea">{LOST.h1}</h1>
        <p className="t-lead">{LOST.sentence}</p>
        <ButtonLink size="get" className={css.button} href="/">{LOST.button}</ButtonLink>
        <nav className={css.links} aria-label={LOST.nav}>{FOOT_LINKS.map(({ href, label }) => <a key={href} href={href}>{label}</a>)}</nav>
      </div>
    </main>
  );
}

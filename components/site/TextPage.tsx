import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { FRAME } from '@/content/pages/frame';
import { SITE } from '@/content/site';
import { SectionList } from './SectionList';
import { Sheet } from './Sheet';
import css from './TextPage.module.css';

type Section = { id: string; title: string; body: ReactNode; lang?: 'de' };

export type PageText = {
  path: string;
  title: string;
  titleLang?: 'de';
  description: string;
  lead: string;
  /** A small line under the sentence. The legal pages have their date there. */
  under?: ReactNode;
  updated?: string;
  /** The section list, with its name and its id. */
  list?: { id: string; label: string };
  /** Sheets before the sections. They aren't in the list. */
  first?: ReactNode;
  sections: readonly Section[];
};

const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/** Title, description, address, the card for shared links, and Safari’s banner for the app. The landing page has the badge instead, and needs its first screen whole. */
export function textMetadata({ path, title, description }: PageText): Metadata {
  const full = `${title} · ${SITE.name}`;
  return {
    title: full,
    description,
    alternates: { canonical: path },
    itunes: { appId: SITE.appId },
    openGraph: { type: 'website', siteName: SITE.name, title: full, description, url: path, images: [{ url: '/og.png', width: 1200, height: 630, alt: 'What’s the idea?' }] },
    twitter: { card: 'summary_large_image' },
  };
}

export function TextPage({ page }: { page: PageText }) {
  const { title, titleLang, lead, under, updated, list, first, sections } = page;
  return (
    <main id="main" tabIndex={-1} data-text>
      <div className={css.head}>
        <h1 className="t-legal" lang={titleLang}>{title}</h1>
        <div className={css.intro}>
          <p className="t-lead">{lead}</p>
          {under && <p className={`${css.under} t-small`}>{under}</p>}
          {updated && <p className={`${css.under} t-small`}>{FRAME.updated} <time dateTime={updated}>{day.format(new Date(updated))}</time></p>}
        </div>
      </div>
      <div className={css.body}>
        {list && <SectionList id={list.id} label={list.label} items={sections.map(({ id, title }) => ({ id, title }))} fromTop={!first} />}
        <div className={css.sheets}>
          {first}
          {sections.map(({ body, ...rest }) => <Sheet key={rest.id} {...rest}>{body}</Sheet>)}
        </div>
      </div>
    </main>
  );
}

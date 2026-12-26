import { Group } from '@/components/site/Sheet';
import type { PageText } from '@/components/site/TextPage';
import { OWNER } from '@/content/owner';

/* German first, then in English. The page itself is `lang="en"`, so everything German says that it is. */
export const IMPRESSUM: PageText = {
  path: '/impressum',
  title: 'Impressum',
  titleLang: 'de',
  description: 'Impressum (legal notice) of the Stash app and website: who runs Stash and how to reach them.',
  lead: 'Legal notice: who runs Stash and how to reach them, as German law requires.',
  updated: '2026-10-28',
  sections: [
    {
      id: 'anbieter',
      title: 'Angaben gemäß § 5 DDG',
      lang: 'de',
      body: (
        <>
          <p>{OWNER.name}<br />Deutschland</p>
          <Group id="kontakt" title="Kontakt">
            <p>E-Mail: <a href={`mailto:${OWNER.email}`}>{OWNER.email}</a></p>
          </Group>
        </>
      ),
    },
    {
      id: 'english',
      title: 'In English',
      body: <p>Stash, its app and this website are run by {OWNER.name}, an independent developer based in Germany. The quickest way to reach us is email. How we handle your personal data is explained in the <a href="/privacy">privacy policy</a>.</p>,
    },
  ],
};

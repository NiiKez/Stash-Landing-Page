import { createElement, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import DeleteAccount from '@/app/delete-account/page';
import Impressum from '@/app/impressum/page';
import Privacy from '@/app/privacy/page';
import Support from '@/app/support/page';
import Terms from '@/app/terms/page';
import { OWNER } from '@/content/owner';

type Page = { name: string; view: () => ReactElement; sections: number; owner: boolean };
const pages: Page[] = [
  { name: 'privacy', view: Privacy, sections: 6, owner: true },
  { name: 'terms', view: Terms, sections: 5, owner: true },
  { name: 'support', view: Support, sections: 10, owner: false },
  { name: 'delete-account', view: DeleteAccount, sections: 5, owner: false },
  { name: 'impressum', view: Impressum, sections: 0, owner: true },
];

describe.each(pages)('$name', ({ view, sections, owner }) => {
  const html = renderToStaticMarkup(createElement(view));

  test('takes the name and the email address from the settings', () => {
    if (owner) expect(html).toContain(OWNER.name);
    const mails = [...html.matchAll(/href="mailto:([^"?]*)/g)].map(match => match[1]);
    expect(mails.length).toBeGreaterThan(0);
    expect(new Set(mails)).toEqual(new Set([OWNER.email]));
  });

  test('has a section list, and every link in the page leads to an id', () => {
    const nav = html.match(/<nav[\s\S]*?<\/nav>/)?.[0] ?? '';
    expect(nav.match(/href="#/g) ?? []).toHaveLength(sections);
    for (const [, id] of html.matchAll(/href="#([^"]*)"/g)) expect(html).toContain(` id="${id}"`);
  });

  test('uses curly quotes', () => {
    expect(html.replace(/<[^>]*>/g, '')).not.toMatch(/["']|&quot;|&#x27;/);
  });
});

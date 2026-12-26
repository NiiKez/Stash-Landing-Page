import type { PageText } from '@/components/site/TextPage';
import { OWNER } from '@/content/owner';

/* A legal text. Change its words only on purpose, and `updated` with them. */
export const TERMS: PageText = {
  path: '/terms',
  title: 'Terms of use',
  description: 'The terms for a Stash account: your content stays yours, what isn’t allowed, and how we act on it.',
  lead: 'The rules for a Stash account. What you save stays yours.',
  updated: '2026-12-26',
  list: { id: 'toc-title', label: 'On this page' },
  sections: [
    {
      id: 'about',
      title: 'Your account',
      body: (
        <>
          <p>These terms are between you and {OWNER.name}, Germany (“we”), who runs Stash. You agree to them when you create an account. Stash is free.</p>
          <p>You must be at least 16 years old to create an account. Keep your password to yourself.</p>
          <p>You can <a href="/delete-account">delete your account</a> at any time, in the app or by email.</p>
        </>
      ),
    },
    {
      id: 'content',
      title: 'Your content',
      body: <p>What you save in Stash stays yours. We may store, copy and process it only as far as that is needed to run Stash for you, for example to sync it and to make backups.</p>,
    },
    {
      id: 'use',
      title: 'What isn’t allowed',
      body: (
        <>
          <p>Don’t use Stash to break the law, to store illegal content or content that violates other people’s rights, or to attack, overload or get around the protection of the service.</p>
          <p>There are limits on how much an account can store and how often it can make changes.</p>
        </>
      ),
    },
    {
      id: 'action',
      title: 'What we do about it',
      body: (
        <>
          <p>We don’t check what you save. If we learn of illegal content or another serious breach of these terms, we may remove the content, or block or close the account. A person decides that, not a program, and we tell you why.</p>
          <p>If you disagree, write to us and we will look at it again.</p>
        </>
      ),
    },
    {
      id: 'contact',
      title: 'Contact',
      body: <p><a href={`mailto:${OWNER.email}`}>{OWNER.email}</a>, in German or English. This is also where to report illegal content, and the contact point for users and authorities under Articles 11 and 12 of the EU Digital Services Act.</p>,
    },
  ],
};

import { Aside, Box, Go, Group, Paper } from '@/components/site/Sheet';
import type { PageText } from '@/components/site/TextPage';
import { OWNER } from '@/content/owner';

const REQUEST = `mailto:${OWNER.email}?subject=Delete%20my%20Stash%20account&body=Please%20delete%20my%20Stash%20account%20and%20all%20of%20its%20data.`;

export const DELETE_ACCOUNT: PageText = {
  path: '/delete-account',
  title: 'Delete your account',
  description: 'How to delete your Stash account in the app or by email, what gets deleted, and what stays for a short time.',
  lead: 'You can delete your Stash account and everything in it at any time, in the app or by email. It can’t be undone.',
  updated: '2026-12-26',
  list: { id: 'toc-title', label: 'On this page' },
  first: (
    <Paper dark>
      <Group level={2} id="route-app" title="Have the app?">
        <p>Open Settings, tap your email address and then <strong>Delete account</strong>. It takes a minute, and your account is gone at once.</p>
        <Go href="#in-app">Steps in the app</Go>
      </Group>
      <Group level={2} id="route-email" title="No app, or forgot your password?">
        <p>Email us from your account’s address and we will delete everything within 30 days, usually much sooner.</p>
        <Go href={REQUEST}>Email a deletion request</Go>
      </Group>
      <Aside>Never made an account? There is nothing on our server to delete: just delete the app.</Aside>
    </Paper>
  ),
  sections: [
    {
      id: 'in-app',
      title: 'In the app',
      body: (
        <>
          <ol>
            <li>Open Stash and sign in.</li>
            <li>On the Capture tab, tap the gear icon at the top to open <strong>Settings</strong>.</li>
            <li>If you want to keep a copy, tap <strong>Export everything</strong> first and choose <strong>JSON</strong> or <strong>Markdown</strong>.</li>
            <li>Tap your email address at the top, then <strong>Delete account</strong>.</li>
            <li>Enter your password and tap <strong>Delete</strong>.</li>
          </ol>
          <p>Your account is deleted immediately, and every device signed in to it is signed out.</p>
          <Box>Forgot your password? Reset it first: on the sign-in screen, tap <strong>Forgot password?</strong> and we will email you a code. Or ask us by email, as below.</Box>
        </>
      ),
    },
    {
      id: 'by-email',
      title: 'By email, without the app',
      body: (
        <ol>
          <li>Send an email to <a href={REQUEST}>{OWNER.email}</a> from the email address of your Stash account, with the subject “Delete my Stash account”.</li>
          <li>We may reply to confirm the request came from you. If you can no longer use that address, tell us and we will find another way to check.</li>
          <li>We delete the account and all of its data, and email you when it’s done: within 30 days, usually much sooner.</li>
        </ol>
      ),
    },
    {
      id: 'deleted',
      title: 'What gets deleted',
      body: (
        <ul>
          <li>Your account: email address and password hash.</li>
          <li>All of your ideas and projects, with their notes, tags, platforms, tech stack, links, features and sub-tasks.</li>
          <li>Every photo you uploaded, deleted from the server’s storage.</li>
          <li>Your sign-in sessions on every device, and any password reset codes.</li>
        </ul>
      ),
    },
    {
      id: 'kept',
      title: 'What stays for a short time',
      body: (
        <>
          <p>Deleted data can remain in our <strong>backups</strong> for about 7 days.</p>
          <p><strong>Server logs</strong>, <strong>error reports</strong>, <strong>counters against abuse</strong> and <strong>emails</strong> you sent us are kept as long as the <a href="/privacy#retention">privacy policy</a> says. Some of them contain your user ID, a random identifier that no longer leads to any account.</p>
          <p>Exports you saved yourself are yours to keep or delete.</p>
        </>
      ),
    },
    {
      id: 'guest',
      title: 'Using Stash without an account',
      body: <p>If you chose “Continue without an account”, there is nothing on our server to delete: your ideas are stored only on your phone. Delete the app to remove them.</p>,
    },
  ],
};

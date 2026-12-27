import { Box, Group, Table } from '@/components/site/Sheet';
import type { PageText } from '@/components/site/TextPage';
import { OWNER } from '@/content/owner';
import { SITE } from '@/content/site';

/* A legal text. Change its words only on purpose, and SITE.privacyUpdated with them.
   It says what the law and the App Store ask for, and no more: every extra sentence is one that can become wrong. */

export const PRIVACY: PageText = {
  path: '/privacy',
  title: 'Privacy policy',
  description: 'What the Stash app collects and why, who receives it, how long it is kept and what your rights are.',
  lead: 'What Stash collects and why, who receives it, how long we keep it and what your rights are.',
  updated: SITE.privacyUpdated,
  list: { id: 'toc-title', label: 'On this page' },
  sections: [
    {
      id: 'who',
      title: 'Who is responsible',
      body: (
        <>
          <p>{OWNER.name}, Germany<br /><a href={`mailto:${OWNER.email}`}>{OWNER.email}</a></p>
          <p>“We” in this policy means {OWNER.name}, who runs Stash alone. This policy covers the Stash app for iPhone, its server and this website. If you choose Light or Dark on this website, your browser remembers that choice. It is never sent to us.</p>
        </>
      ),
    },
    {
      id: 'collect',
      title: 'What we collect and why',
      body: (
        <>
          <Group title="Your account">
            <p>We store your email address, when you signed up and confirmed it, and your password and sign-in tokens as hashes only. We email you codes, notices about your account and important changes to this policy.</p>
            <p>An account is optional, but we can’t create one without an email address and a password.</p>
            <Box>Why: to give you an account. Legal basis: contract (GDPR Art. 6(1)(b)).</Box>
          </Group>
          <Group title="What you save">
            <p>With an account, we store what you put into Stash, such as ideas, notes, links and photos, and a few details about it, such as when it was changed and whether an idea was typed or spoken.</p>
            <p>Without an account, your ideas stay on your phone. If you sign up or sign in there later, they move into the account.</p>
            <Box>Why: to save your ideas and sync them. Legal basis: contract (Art. 6(1)(b)).</Box>
          </Group>
          <Group title="Voice">
            <p>Apple’s speech recognition turns your voice into text. Your iPhone may send Apple the audio and, to help with spelling, the titles of your projects. We never receive the audio.</p>
            <Box>Why: to write down what you say. Legal basis: contract (Art. 6(1)(b)).</Box>
          </Group>
          <Group title="Links">
            <p>When you add or change a link, our server opens the page to read its title and icon. The app then loads the icon from the address the website gives for it, which sees your IP address.</p>
            <Box>Why: to show you what a link is. Legal basis: contract (Art. 6(1)(b)).</Box>
          </Group>
          <Group title="Errors and crashes">
            <p>When something goes wrong, the app sends our server a report: the error message and where in the app it happened, the steps just before it, the app and iOS version, the iPhone model if the app crashed or froze, and your user ID if you are signed in.</p>
            <p>The app also reports each use: when it started, how long it lasted, how it ended (for example, in a crash), and the app and iOS version. These session reports carry no user ID, email address or device ID.</p>
            <Box>Why: to find and fix errors. Legal basis: our legitimate interest in an app that works (Art. 6(1)(f)).</Box>
          </Group>
          <Group title="Updates and connection">
            <p>When the app starts, it asks Expo for updates. Expo sees your IP address, a random ID for this installation, the version you have and, if the app failed to start before, the error message.</p>
            <p>While the app is open, it regularly asks a Google address whether the internet can be reached. Google sees your IP address.</p>
            <Box>Why: to keep the app up to date and to sync when you are online. Legal basis: our legitimate interest in an app that works (Art. 6(1)(f)).</Box>
          </Group>
          <Group title="Server logs and security">
            <p>Our server logs the requests it gets: IP address, user ID, time, the address requested (including words you search for in your projects), and the app and system version. We also use them to count traffic.</p>
            <p>To stop abuse, the server counts attempts per IP address, account and email address (as a hash), and recognises phones that have signed in before.</p>
            <Box>Why: to run and protect Stash. Legal basis: our legitimate interest in a secure service (Art. 6(1)(f)).</Box>
          </Group>
          <Group title="When you email us">
            <p>We receive your email address and what you write.</p>
            <Box>Why: to answer you. Legal basis: our legitimate interest in answering (Art. 6(1)(f)), or contract if it is about your account.</Box>
          </Group>
          <p>You can take back the app’s access to the microphone, speech recognition, camera and photos at any time in your iPhone’s settings.</p>
        </>
      ),
    },
    {
      id: 'recipients',
      title: 'Who receives data',
      body: (
        <>
          <ul>
            <li><strong>OVHcloud</strong> rents us our server in France, where everything we store is kept.</li>
            <li><strong>Resend</strong> (USA) sends our emails. It gets your email address and the message.</li>
            <li><strong>Expo</strong> (USA) delivers updates to the app.</li>
            <li><strong>Google</strong> (Ireland and USA) answers the app’s connection check, and keeps the emails you send us in our Gmail mailbox.</li>
            <li><strong>name.com</strong> (USA) forwards those emails to that mailbox.</li>
            <li><strong>GitHub</strong> (USA) hosts this website and sees the IP address of its visitors.</li>
            <li><strong>Apple</strong> provides the speech recognition, under its own privacy policy.</li>
          </ul>
          <p>Resend, Expo, Google, name.com and GitHub may process data in the USA. They are certified under the EU–US Data Privacy Framework, for which the European Commission has decided that data is adequately protected.</p>
        </>
      ),
    },
    {
      id: 'retention',
      title: 'How long we keep it',
      body: (
        <>
          <Table
            head={['Data', 'Kept']}
            rows={[
              ['Account and what you save', 'Until you delete it or your account'],
              ['Accounts not confirmed', 'About 24 hours after sign-up'],
              ['Hashes of sign-in tokens and codes', 'At the latest until your account is deleted'],
              ['Counters against abuse', 'Used for up to 24 hours; those for password resets are deleted the next time anyone resets a password'],
              ['Server logs (including IP addresses)', 'Up to 30 days'],
              ['Traffic counts', '180 days'],
              ['Error reports', '30 days; a summary without your user ID until 180 days after the error last happened'],
              ['Session reports', '90 days'],
              ['Emails you send us', 'Until your question is settled, at most 2 years after our last message'],
            ]}
          />
          <p>Backups are kept for about 7 days, so deleted data can remain in them that much longer.</p>
        </>
      ),
    },
    {
      id: 'rights',
      title: 'Your rights',
      body: (
        <>
          <p>You have the right to access your data, to have it corrected or deleted, to have its use restricted, and to receive a copy you can take elsewhere. In the app’s Settings you can export everything and <a href="/delete-account">delete your account</a>. For anything else, write to <a href={`mailto:${OWNER.email}`}>{OWNER.email}</a>.</p>
          <p>You can also complain to a data protection authority, for example where you live.</p>
        </>
      ),
    },
    {
      id: 'object',
      title: 'Your right to object',
      body: <p><strong>Where the legal basis is our legitimate interest, you can object at any time, for reasons that arise from your particular situation.</strong> Write to <a href={`mailto:${OWNER.email}`}>{OWNER.email}</a>. We can’t tell which session reports are yours, because nothing in them points to you.</p>,
    },
  ],
};

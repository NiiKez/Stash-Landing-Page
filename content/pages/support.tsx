import { MailCard, Sheet } from '@/components/site/Sheet';
import type { PageText } from '@/components/site/TextPage';
import { OWNER } from '@/content/owner';

export const SUPPORT: PageText = {
  path: '/support',
  title: 'Support',
  description: 'Get help with the Stash app: contact, password reset by emailed code, exports, offline use, voice capture and account deletion.',
  lead: 'A bug, a question about your data, something that looks wrong: write to us, and a person will read it.',
  under: <>Forgot your password? <a href="#reset-password">Reset it in the app</a> in a minute. Want to delete your account? <a href="/delete-account">Here is how</a>.</>,
  list: { id: 'faq-title', label: 'Questions and answers' },
  first: (
    <>
      <MailCard
        id="write-title"
        title="Write to us"
        email={OWNER.email}
        href={`mailto:${OWNER.email}?subject=Stash%20support&body=What%20happened%3A%0A%0AiOS%20version%3A%0A%0AStash%20version%20(bottom%20of%20Settings)%3A%0A`}
        action="Email support"
        note="We aim to reply within a few days."
      />
      <Sheet title="What helps us help you">
        <ul>
          <li>What you did, and what happened instead</li>
          <li>Your iPhone’s iOS version</li>
          <li>The Stash version, shown at the bottom of Settings</li>
          <li>A screenshot, if something looks wrong</li>
        </ul>
        <p>Never send us your password. We will never ask for it.</p>
      </Sheet>
    </>
  ),
  sections: [
    {
      id: 'reset-password',
      title: 'I forgot my password. How do I reset it?',
      body: (
        <>
          <ol>
            <li>On the sign-in screen, tap <strong>Forgot password?</strong></li>
            <li>Enter your account’s email address and tap <strong>Send code</strong>.</li>
            <li>We email you a 6-digit code from noreply@mail.prodstack.live. It is valid for 15 minutes and works once.</li>
            <li>Enter the code, choose a new password of at least 12 characters, and tap <strong>Reset password</strong>.</li>
          </ol>
          <p>You are signed in on that phone right away, and every other device is signed out. We also send a short email to confirm the password was changed.</p>
        </>
      ),
    },
    {
      id: 'reset-code',
      title: 'The reset code didn’t arrive',
      body: (
        <>
          <p>Check your spam folder, and make sure you typed the email address of your Stash account. For privacy, the app shows the same message whether or not an account exists, and only an existing account gets a code.</p>
          <p>You can ask for up to 3 codes in 15 minutes and 5 in a day; each new code replaces the one before. A code allows 5 tries. Still stuck? <a href={`mailto:${OWNER.email}?subject=Password%20reset`}>Write to us</a> from the account’s email address.</p>
        </>
      ),
    },
    {
      id: 'sign-up-code',
      title: 'I didn’t get my sign-up code',
      body: <p>We email you a code to confirm your address. It is valid for 30 minutes. Look in your spam folder, or ask for a new one in the app. An account that isn’t confirmed is deleted after 24 hours.</p>,
    },
    {
      id: 'delete',
      title: 'How do I delete my account?',
      body: (
        <>
          <p>In the app: on the Capture tab, tap the gear icon at the top to open <strong>Settings</strong>, tap your email address, then <strong>Delete account</strong>, enter your password and tap <strong>Delete</strong>. Everything in the account is deleted at once.</p>
          <p>No longer have the app, or forgot your password? See <a href="/delete-account">Delete your account</a> for how to ask by email, and what gets deleted.</p>
        </>
      ),
    },
    {
      id: 'no-account',
      title: 'Can I use Stash without an account?',
      body: <p>Yes. On the first screen, tap <strong>Continue without an account</strong>. Your ideas stay on that phone only: they are not backed up or synced, and deleting the app deletes them. Links, feature lists, tags and photos need an account. You can create one at any time.</p>,
    },
    {
      id: 'export',
      title: 'How do I get a copy of my data?',
      body: <p>Open <strong>Settings</strong>, tap <strong>Export everything</strong> and choose <strong>JSON</strong> or <strong>Markdown</strong>. JSON keeps everything and can be brought back with <strong>Import from a file</strong>; Markdown is easy to read in any notes app.</p>,
    },
    {
      id: 'offline',
      title: 'Does Stash work offline?',
      body: <p>Yes. Changes you make offline wait on your phone and sync when you are back online. A few things need a connection: changing the stack of a project that has already synced, deleting a project, and fetching a link’s title and icon. If you sign out while changes are still waiting, they are discarded; the app warns you before that happens.</p>,
    },
    {
      id: 'voice',
      title: 'Is my voice recorded or uploaded?',
      body: <p>Stash never records or keeps your audio and never sends it to us; only the text is saved. Your iPhone turns speech into text with Apple’s speech recognition, which may send the audio to Apple. Details are in the <a href="/privacy#collect">privacy policy</a>.</p>,
    },
    {
      id: 'permissions',
      title: 'Why does Stash ask for the microphone, camera or photos?',
      body: <p>Only for the features that need them: the microphone and speech recognition for voice capture, the camera and photo library to attach a picture to an idea. Stash asks the first time you use each feature. If you say no, everything else keeps working, and you can change your mind in your phone’s settings.</p>,
    },
    {
      id: 'who-sees',
      title: 'Who can see my ideas?',
      body: <p>In Stash, only you. Each account can reach only its own data, and photos are shown through private links that expire after an hour. We don’t read them, unless you ask us for help with them, we have to in order to keep Stash running, or the law requires it. Stash has no ads and no tracking. When you add or change a link, our server opens that page to fetch its title and icon.</p>,
    },
  ],
};

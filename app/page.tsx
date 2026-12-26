import type { Metadata } from 'next';
import { Journey } from '@/components/journey/Journey';
import { Export } from '@/components/scenes/Export';
import { Facts } from '@/components/scenes/Facts';
import { NextIdea } from '@/components/scenes/NextIdea';
import { PantryPal } from '@/components/scenes/PantryPal';
import { Photo } from '@/components/scenes/Photo';
import { Voice } from '@/components/scenes/Voice';
import { WhichOne } from '@/components/scenes/WhichOne';
import { Sprite } from '@/components/site/Sprite';
import { META } from '@/content/landing';
import { RUN_SCRIPT } from '@/lib/boot-script';
import { IdeaProvider } from '@/lib/idea';

export const metadata: Metadata = {
  title: META.title,
  description: META.description,
  alternates: { canonical: '/' },
  openGraph: { type: 'website', siteName: 'Stash', title: META.title, description: META.description, url: '/', images: [{ url: '/og.png', width: 1200, height: 630, alt: 'What’s the idea?' }] },
  twitter: { card: 'summary_large_image' },
};

export default function Home() {
  return (
    <IdeaProvider>
      <script dangerouslySetInnerHTML={{ __html: RUN_SCRIPT }} />
      <Sprite names={[
        'image', 'microphone', 'stack', 'note', 'link-simple', 'list-checks', 'plus', 'caret-right', 'caret-down', 'check', 'magnifying-glass', 'faders-horizontal',
        'copy', 'hand-coins', 'wifi-slash', 'user-circle', 'hard-drives', 'bell-slash', 'trash', 'shield-check',
        'mark-react', 'mark-expo', 'mark-typescript', 'mark-hono', 'mark-postgresql', 'mark-flyio', 'mark-anthropic', 'mark-sentry', 'mark-producthunt',
      ]} />
      <main id="main" tabIndex={-1}>
        <Journey />
        <PantryPal />
        <div data-black>
          <Voice />
          <Photo />
        </div>
        <WhichOne />
        <Export />
        <Facts />
        <NextIdea />
      </main>
    </IdeaProvider>
  );
}

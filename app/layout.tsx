import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '@/styles/tokens.css';
import '@/styles/global.css';
// The text pages' own styles, 2 KB. Here every page brings them along, and the first text page someone opens doesn't have to wait for them.
import '@/components/site/TextPage.module.css';
import '@/components/site/SectionList.module.css';
import '@/components/site/Sheet.module.css';
import { Boot } from '@/components/site/Boot';
import { Footer } from '@/components/site/Footer';
import { SkipLinks } from '@/components/site/SkipLinks';
import { Toast } from '@/components/site/Toast';
import { TopBar } from '@/components/site/TopBar';
import { SITE } from '@/content/site';
import { HEAD_SCRIPT, NEXT_PAGE } from '@/lib/boot-script';
import { latin, latinExt } from './fonts';

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  icons: { icon: [{ url: '/icon.svg', type: 'image/svg+xml' }, { url: '/favicon.png', type: 'image/png', sizes: '48x48' }], apple: '/apple-touch-icon.png' },
  formatDetection: { telephone: false },
  // The name under the icon on a home screen, for Android and for the iPhone. Without `capable: false` Next asks for a window without the browser's bars.
  applicationName: SITE.name,
  appleWebApp: { capable: false, title: SITE.name },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  colorScheme: 'light dark',
  themeColor: [{ media: '(prefers-color-scheme: light)', color: '#F3F3F4' }, { media: '(prefers-color-scheme: dark)', color: '#0F0F10' }],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${latin.variable} ${latinExt.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: HEAD_SCRIPT }} />
        <link rel="license" href="/licences.txt" />
      </head>
      <body>
        <SkipLinks />
        <TopBar />
        {children}
        <Footer />
        <Toast />
        <Boot />
        <script type="speculationrules" dangerouslySetInnerHTML={{ __html: NEXT_PAGE }} />
      </body>
    </html>
  );
}

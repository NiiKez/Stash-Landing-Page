'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

/** The address as the links write it. GitHub Pages also answers /privacy.html. */
const usePath = () => usePathname().replace(/(\/index)?\.html$/, '') || '/';

/** Links that know which page they are on. */
export function NavLinks({ links }: { links: readonly { href: string; label: string; main?: boolean }[] }) {
  const path = usePath();
  return links.map(({ href, label, main }) => <a key={href} href={href} data-main={main} aria-current={path === href ? 'page' : undefined}>{label}</a>);
}

/** What only the landing page has. */
export function OnHome({ children }: { children: ReactNode }) {
  return usePath() === '/' ? children : null;
}

import { CAPTURE } from '@/content/landing';
import { SITE } from '@/content/site';
import css from './Badge.module.css';

/** Apple's own file, unchanged. One per site page: no shadow, no hover, no movement. */
export function Badge({ className = '' }: { className?: string }) {
  return (
    <a className={`${css.badge} ${className}`} href={SITE.appStore} data-badge>
      <img className="l" src="/app-store-badge-black.svg" width="120" height="40" alt={CAPTURE.badge} />
      <img className="d" src="/app-store-badge-white.svg" width="120" height="40" alt={CAPTURE.badge} />
    </a>
  );
}

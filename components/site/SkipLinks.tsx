import { FRAME } from '@/content/pages/frame';
import { OnHome } from './Path';
import { StillButton } from './StillButton';
import css from './SkipLinks.module.css';

/** The first two stops for the keyboard. They show when they have the focus. */
export function SkipLinks() {
  return (
    <>
      <a className={css.skip} href="#main">{FRAME.skip}</a>
      <OnHome><StillButton className={css.skip} stop={FRAME.still} /></OnHome>
    </>
  );
}

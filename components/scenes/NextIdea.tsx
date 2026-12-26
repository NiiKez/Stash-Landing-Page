import { ButtonLink } from '@/components/site/Button';
import { NEXT } from '@/content/landing';
import { SITE } from '@/content/site';
import css from './NextIdea.module.css';
import { NextCaret } from './NextCaret';

export function NextIdea() {
  // The last two words and the caret stay together
  const words = NEXT.second.split(' ');
  const last = words.splice(-2).join(' ');
  return (
    <section className={css.next} aria-labelledby="next-h">
      <div className={`${css.card} paper-behind`}>
        <h2 id="next-h" className="t-next"><span className={css.first}>{NEXT.first}</span> {words.join(' ')} <span className={css.last}>{last}<NextCaret /></span></h2>
        <div className={css.end}>
          <p className="t-lead">{NEXT.free}</p>
          <ButtonLink size="get" href={SITE.appStore}>{NEXT.button}</ButtonLink>
        </div>
      </div>
    </section>
  );
}

'use client';

import { MVP, POST_MVP } from '@/content/project';
import { useIdea } from '@/lib/idea';
import { Icon } from '@/components/site/Icon';
import css from './app-ui.module.css';
import { DoneCount, DoneSegments } from './Live';

/** The four MVP boxes work, and Post-MVP opens. */
export function Features({ heading: H = 'h4' }: { heading?: 'h3' | 'h4' }) {
  const { done, toggle } = useIdea();
  return (
    <div className={css.features}>
      <div className={css.card}>
        <div className={css.head}><H>MVP</H><span className={css.meta}><DoneCount live /></span></div>
        <DoneSegments />
        <ul>
          {MVP.map((feature, i) => (
            <li key={feature.text}>
              <button type="button" className={css.feature} aria-pressed={done[i]} onClick={() => toggle(i)}>
                <span className={css.box}><Icon name="check" /></span>
                <span className={css.name}>
                  <span>{feature.text}</span>
                  {feature.sub && <>{' '}<small>{feature.sub.filter(s => s.done).length} of {feature.sub.length}</small></>}
                </span>
                <span className={css.estimate}>{feature.estimate}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <details className={`${css.card} ${css.post}`}>
        <summary><H>Post-MVP</H><span className={css.meta}>{POST_MVP.length}</span><Icon name="caret-down" /></summary>
        <ul>{POST_MVP.map(feature => <li key={feature.text}>{feature.text}<span>{feature.estimate}</span></li>)}</ul>
      </details>
    </div>
  );
}

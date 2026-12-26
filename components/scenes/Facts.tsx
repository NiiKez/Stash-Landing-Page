import { Icon } from '@/components/site/Icon';
import { FACTS, type Fact } from '@/content/facts';
import { FACTS_H2 } from '@/content/landing';
import css from './Facts.module.css';

const Words = ({ icon, name, text }: Fact) => (
  <>
    <Icon name={icon} className={css.icon} />
    <b className="t-fact">{name}</b>
    <span className="t-lead">{text}</span>
  </>
);

/** A list and not a <dl>, because the last row is one link and a <dl> can't hold that. */
export function Facts() {
  return (
    <section className={css.facts} aria-labelledby="facts-h">
      <h2 id="facts-h" className="t-h2">{FACTS_H2}</h2>
      <ul className={css.card} role="list">
        {FACTS.map(fact => (
          <li key={fact.name}>
            {fact.href
              ? <a className={css.row} href={fact.href}><Words {...fact} /><Icon name="caret-right" className={css.caret} /></a>
              : <div className={css.row}><Words {...fact} /></div>}
          </li>
        ))}
      </ul>
    </section>
  );
}

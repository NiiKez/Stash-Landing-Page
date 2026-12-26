import { WHICH } from '@/content/landing';
import { ProjectGrid } from './ProjectGrid';
import css from './WhichOne.module.css';

export function WhichOne() {
  return (
    <section className={css.which} aria-labelledby="which-h">
      <div className={css.say}>
        <h2 id="which-h" className="t-which">{WHICH.h2}</h2>
        <p className="t-lead">{WHICH.sentence}</p>
      </div>
      <ProjectGrid />
    </section>
  );
}

import { Shot } from '@/components/app-ui/Screen';
import { ModeSwitch } from '@/components/site/ModeSwitch';
import { PANTRY } from '@/content/landing';
import { PANTRY_SHOTS } from '@/content/shots';
import css from './PantryPal.module.css';
import { Strip } from './Strip';

export function PantryPal() {
  return (
    <section className={css.scene} aria-labelledby="pantry-title">
      <div className={css.words}>
        <h2 id="pantry-title" className="t-h2">{PANTRY.h2}</h2>
        <div className={css.side}>
          <p className="t-lead">{PANTRY.sentence}</p>
          <ModeSwitch label={PANTRY.switch} />
        </div>
      </div>
      <Strip label={PANTRY.strip} back={PANTRY.back} next={PANTRY.next}>
        {PANTRY_SHOTS.map(name => <Shot key={name} name={name} sizes="(max-width: 900px) 322px, 28vw" className={css.shot} />)}
      </Strip>
    </section>
  );
}

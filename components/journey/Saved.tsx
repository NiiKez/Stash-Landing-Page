import { ProjectsScreen } from '@/components/app-ui/ProjectsScreen';
import { SAVED } from '@/content/landing';
import css from './Journey.module.css';
import { Scene, ViewLink } from './Stage';

export function Saved() {
  return (
    <Scene name="saved" className={css.saved}>
      <div className={css.say} data-say>
        <h2 id="saved" className="t-saved" tabIndex={-1}>{SAVED.h2}</h2>
        <p className="t-lead-big">{SAVED.sentence}</p>
        <ViewLink className={css.view} />
      </div>
      <ProjectsScreen />
    </Scene>
  );
}

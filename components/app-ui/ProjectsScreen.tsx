import { JUST_SAVED, PROJECTS, projectCount } from '@/content/projects';
import { Icon } from '@/components/site/Icon';
import css from './app-ui.module.css';
import { ProjectCard } from './ProjectCard';
import { Screen } from './Screen';

/** 9:41, full signal, full battery */
const StatusBar = () => (
  <div className={css.statusbar} aria-hidden="true">
    <span>9:41</span>
    <svg viewBox="0 0 78 14">
      <g fill="currentColor">
        <rect x="0" y="8.4" width="3.2" height="4.2" rx="1" /><rect x="5" y="5.9" width="3.2" height="6.7" rx="1" /><rect x="10" y="3.1" width="3.2" height="9.5" rx="1" /><rect x="15" y=".4" width="3.2" height="12.2" rx="1" />
        <path d="M33.6 2.8c2.4 0 4.6.9 6.3 2.5.1.1.3.1.4 0l1.2-1.2a.4.4 0 0 0 0-.5 11.4 11.4 0 0 0-15.8 0 .4.4 0 0 0 0 .5l1.2 1.2c.1.1.3.1.4 0a9.1 9.1 0 0 1 6.3-2.5zm0 4c1.3 0 2.5.5 3.5 1.3.1.1.3.1.4 0l1.2-1.2a.4.4 0 0 0 0-.5 7.4 7.4 0 0 0-10.2 0 .4.4 0 0 0 0 .5l1.2 1.2c.1.1.3.1.4 0 .9-.8 2.2-1.3 3.5-1.3zm2.3 2.7c.1-.1.1-.4 0-.5a3.6 3.6 0 0 0-4.7 0 .4.4 0 0 0 0 .5l2.1 2.1c.1.1.3.1.4 0z" />
        <rect x="51.5" y="2" width="19" height="9" rx="2.6" /><path d="M74.5 4.6v3.9c.8-.3 1.3-1.1 1.3-1.95s-.5-1.6-1.3-1.95z" opacity=".4" />
      </g>
      <rect x="49.5" y=".1" width="23" height="12.8" rx="4.2" fill="none" stroke="currentColor" opacity=".35" />
    </svg>
  </div>
);

/** The app's Projects screen with the new idea on top. `data-slot` and `data-others` are what the journey moves. */
export function ProjectsScreen() {
  const [, ...others] = PROJECTS;
  return (
    <Screen>
      <StatusBar />
      <div className={css.bar}>
        <span className={css.meta}>{projectCount(PROJECTS.length)}</span>
        <span className={css.round}><Icon name="magnifying-glass" /></span><span className={css.round}><Icon name="faders-horizontal" /></span>
      </div>
      <div className={css.filters} aria-hidden="true"><b>All</b><span>Active</span><span>Ready</span><span>Draft</span></div>
      <div className={css.list}>
        <div data-slot><ProjectCard project={JUST_SAVED} /></div>
        <div className={css.others} data-others>{others.slice(0, 3).map(p => <ProjectCard key={p.name} project={p} />)}</div>
      </div>
      <div className={css.dock} aria-hidden="true">
        <span className={css.places}><span>Capture</span><span className={css.here}>Projects</span></span>
        <span className={css.mic}><Icon name="microphone" /></span>
      </div>
    </Screen>
  );
}

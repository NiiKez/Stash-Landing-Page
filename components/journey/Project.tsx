import type { ReactNode } from 'react';
import { Features } from '@/components/app-ui/Features';
import { LinkCards } from '@/components/app-ui/LinkCards';
import { DoneCount, IdeaText } from '@/components/app-ui/Live';
import { Note } from '@/components/app-ui/Note';
import { OverviewCard, type OverviewRow } from '@/components/app-ui/OverviewCard';
import { ToolList } from '@/components/app-ui/ToolList';
import { PARTS, PLAN } from '@/content/landing';
import { LINK_COUNT, TOOL_COUNT, WORD_COUNT } from '@/content/project';
import { JUST_SAVED, PROJECTS } from '@/content/projects';
import css from './Journey.module.css';
import { Pane, Scene, Tabs } from './Stage';

/* The two Overview cards: just saved, and the plan at the end */
const FIRST: { parts: typeof JUST_SAVED.parts; rows: OverviewRow[] } = {
  parts: JUST_SAVED.parts,
  rows: [{ icon: 'stack', name: 'Stack' }, { icon: 'note', name: 'Notes' }, { icon: 'link-simple', name: 'Links' }, { icon: 'list-checks', name: 'Features' }],
};
const FULL: typeof FIRST = {
  parts: PROJECTS[0].parts,
  rows: [
    { icon: 'stack', name: 'Stack', fact: TOOL_COUNT },
    { icon: 'note', name: 'Notes', fact: WORD_COUNT },
    { icon: 'link-simple', name: 'Links', fact: LINK_COUNT },
    { icon: 'list-checks', name: 'Features', fact: <DoneCount /> },
  ],
};

const PANES: { id: string; h3: string; sentence: string; picture: ReactNode }[] = [
  <OverviewCard key="0" status="Draft" {...FIRST} />, <ToolList key="1" />, <Note key="2" />, <LinkCards key="3" />, <Features key="4" heading="h4" />,
].map((picture, i) => ({ ...PARTS[i], id: `part-${PARTS[i].tab.toLowerCase()}`, picture }));
PANES.push({ ...PLAN, id: 'plan', picture: <OverviewCard status="Ready" {...FULL} /> });

export function Project() {
  return (
    <Scene name="project" className={css.project}>
      <div className={css.space}><h2 id="project" className={`t-project ${css.name}`} data-name data-size="m" dir="auto" tabIndex={-1}><IdeaText /></h2></div>
      <Tabs names={PARTS.map(p => p.tab)} />
      <div className={css.panes}>
        {PANES.map(({ id, h3, sentence, picture }, i) => (
          <Pane key={id} index={i} id={id}>
            <div className={css.words} data-words><h3 className="t-pane">{h3}</h3><p className="t-lead">{sentence}</p></div>
            <div className={css.picture}>{picture}</div>
          </Pane>
        ))}
      </div>
    </Scene>
  );
}

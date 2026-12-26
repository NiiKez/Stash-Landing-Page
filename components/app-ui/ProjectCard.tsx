import type { Ref } from 'react';
import type { Project } from '@/content/projects';
import css from './app-ui.module.css';
import { IdeaText } from './Live';
import { Segments } from './Segments';
import { StatusDot } from './Pill';

/** A project in a list. Without a preview the title takes two lines. `data-title` is what the journey measures. */
export function ProjectCard({ project, as: Tag = 'div', className = '', ref, hidden }: {
  project: Project; as?: 'div' | 'li'; className?: string; ref?: Ref<never>; hidden?: boolean;
}) {
  const filled = project.parts.filter(Boolean).length;
  return (
    <Tag ref={ref} hidden={hidden} className={`${css.card} ${css.project} ${project.preview ? '' : css.two} ${className}`}>
      <span className={css.title} dir="auto" data-title>{project.name ?? <IdeaText />}</span>
      {project.preview && <span className={css.preview}>{project.preview}</span>}
      <span className={css.foot} data-foot>
        <span className={css.status}><StatusDot status={project.status} />{project.status}</span>
        <Segments parts={project.parts} label={`, ${filled} of 5 parts filled`} />
      </span>
    </Tag>
  );
}

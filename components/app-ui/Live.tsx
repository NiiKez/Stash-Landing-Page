'use client';

import { doneLabel } from '@/content/project';
import { useIdea } from '@/lib/idea';
import { Segments } from './Segments';

/* The few words inside the app parts that change with the visitor. */

export const IdeaText = () => <span data-idea>{useIdea().idea}</span>;

/** “1 of 4 done”. `live` where the boxes are, so it is spoken once. */
export function DoneCount({ live }: { live?: boolean }) {
  return <span aria-live={live ? 'polite' : undefined}>{doneLabel(useIdea().done)}</span>;
}

/** One segment per MVP feature, filled from the left. */
export function DoneSegments() {
  const { done } = useIdea();
  const n = done.filter(Boolean).length;
  return <Segments parts={done.map((_, i) => i < n)} thick />;
}

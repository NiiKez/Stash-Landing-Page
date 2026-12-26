export type Status = 'Draft' | 'Active' | 'Ready';
/** The five parts in their order: Overview, Stack, Notes, Links, Features */
export type Parts = readonly [boolean, boolean, boolean, boolean, boolean];
/** `name: null` is the visitor’s idea */
export type Project = { name: string | null; preview?: string; status: Status; parts: Parts };

const upTo = (n: number): Parts => [n > 0, n > 1, n > 2, n > 3, n > 4];
const withoutNotes: Parts = [true, true, false, true, true];

export const JUST_SAVED: Project = { name: null, status: 'Draft', parts: upTo(1) };

/** The grid in “Know which one is ready.” Last Stop is the bus idea from the voice demo and the napkin. */
export const PROJECTS: Project[] = [
  { name: null, status: 'Ready', parts: upTo(5) },
  { name: 'Pantry Pal', preview: 'Half the food we throw out was edible.', status: 'Active', parts: upTo(5) },
  { name: 'Merge Memo', preview: 'Turns merged pull requests into release notes.', status: 'Ready', parts: withoutNotes },
  { name: 'Night Pager', preview: 'Wakes you only for alerts that matter.', status: 'Active', parts: withoutNotes },
  { name: 'Polite Invoice', preview: 'Chases late payments so you don’t have to.', status: 'Draft', parts: upTo(2) },
  { name: 'Last Stop', preview: 'Wakes you one stop before yours.', status: 'Draft', parts: upTo(1) },
];

/** “1 project”, “6 projects” */
export const projectCount = (n: number) => `${n} ${n === 1 ? 'project' : 'projects'}`;

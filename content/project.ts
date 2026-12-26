import type { IconName } from '@/components/site/sprite';

/* The example project behind {idea}. It has to fit any idea, so it never says what the idea is.
   Every number on the page (8 tools, 49 words, 4 links, 1 of 4 done) and the exported text are computed from here. */

export type Tool = { name: string; mark: IconName };
const KINDS = ['Inspiration', 'Competitor', 'Resource'] as const;
export type LinkKind = (typeof KINDS)[number];
export type Link = { title: string; url: string; address: string; kind: LinkKind; note?: string; mark: IconName | null };
export type SubTask = { text: string; done: boolean };
export type Feature = { text: string; estimate: string; done: boolean; sub?: SubTask[] };
export type NoteBlock = { type: 'p'; text: string } | { type: 'ul'; items: string[] };

export const PLATFORMS = ['Web', 'Mobile'] as const;

export const STACK: { category: string; tools: Tool[] }[] = [
  { category: 'Frontend', tools: [{ name: 'React Native', mark: 'mark-react' }, { name: 'Expo', mark: 'mark-expo' }, { name: 'TypeScript', mark: 'mark-typescript' }] },
  { category: 'Backend', tools: [{ name: 'Hono', mark: 'mark-hono' }] },
  { category: 'Database', tools: [{ name: 'PostgreSQL', mark: 'mark-postgresql' }] },
  { category: 'Infrastructure', tools: [{ name: 'Fly.io', mark: 'mark-flyio' }] },
  { category: 'Services', tools: [{ name: 'Claude API', mark: 'mark-anthropic' }, { name: 'Sentry', mark: 'mark-sentry' }] },
];

export const NOTE: NoteBlock[] = [
  { type: 'p', text: 'Wrote this down before breakfast. Still like it after lunch.' },
  { type: 'p', text: 'Who it is for:' },
  { type: 'ul', items: ['Me, first', 'Anyone who has tried it with a spreadsheet'] },
  { type: 'p', text: 'Open questions:' },
  { type: 'ul', items: ['Does it need an account on day one?', 'What is the smallest version I’d use myself?'] },
  { type: 'p', text: 'North star: useful within the first minute.' },
];

export const LINKS: Link[] = [
  { title: 'Product Hunt', url: 'https://www.producthunt.com', address: 'producthunt.com', kind: 'Competitor', note: 'Check that nobody launched it on Tuesday.', mark: 'mark-producthunt' },
  // No Apple logo on websites without a licence, so this one shows its first letter
  { title: 'Human Interface Guidelines', url: 'https://developer.apple.com/design/human-interface-guidelines', address: 'developer.apple.com', kind: 'Resource', mark: null },
  { title: 'Expo documentation', url: 'https://docs.expo.dev', address: 'docs.expo.dev', kind: 'Resource', note: 'Start with the tutorial, then the camera.', mark: 'mark-expo' },
  { title: 'Hono', url: 'https://hono.dev', address: 'hono.dev', kind: 'Resource', mark: 'mark-hono' },
];

/** The app offers a filter only for the kinds that have a link */
export const LINK_KINDS = KINDS.filter(kind => LINKS.some(link => link.kind === kind));

export const MVP: Feature[] = [
  { text: 'Write the idea down', estimate: '1m', done: true },
  {
    text: 'The one thing it must do', estimate: '5d', done: false,
    sub: [{ text: 'Draw it on a napkin', done: true }, { text: 'Show it to someone honest', done: false }, { text: 'Cut it in half', done: false }],
  },
  { text: 'Works without a connection', estimate: '2d', done: false },
  { text: 'Send it to five friends', estimate: '2h', done: false },
];

export const POST_MVP: Feature[] = [
  { text: 'A widget', estimate: '2d', done: false },
  { text: 'Share it with someone', estimate: '3d', done: false },
  { text: 'The second platform', estimate: '2w', done: false },
];

const plural = (n: number, one: string) => `${n} ${n === 1 ? one : `${one}s`}`;
const noteText = NOTE.flatMap(b => (b.type === 'p' ? [b.text] : b.items)).join(' ');

export const TOOL_COUNT = plural(STACK.reduce((n, c) => n + c.tools.length, 0), 'tool');
export const WORD_COUNT = plural(noteText.split(/\s+/).filter(Boolean).length, 'word');
export const LINK_COUNT = plural(LINKS.length, 'link');
export const MVP_START: readonly boolean[] = MVP.map(f => f.done);

/** “1 of 4 done”, or “All done” */
export function doneLabel(done: readonly boolean[]) {
  const n = done.filter(Boolean).length;
  return n === done.length ? 'All done' : `${n} of ${done.length} done`;
}

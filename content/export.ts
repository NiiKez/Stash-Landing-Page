import { LINKS, MVP, NOTE, PLATFORMS, POST_MVP, STACK, type Feature } from './project';

/** What a line is, for its look on the page. The marks (#, **, - [ ]) stay visible. */
export type ExportLine = { kind: 'title' | 'heading' | 'text' | 'blank'; text: string };

const box = (done: boolean) => (done ? '[x]' : '[ ]');

function features(list: Feature[], done?: readonly boolean[]) {
  return list.flatMap((f, i) => [
    `- ${box(done ? done[i] : f.done)} ${f.text} (estimate: ${f.estimate})`,
    ...(f.sub ?? []).map(s => `  - ${box(s.done)} ${s.text}`),
  ]);
}

/** The whole project as one text, in the format the app itself writes. `done` are the four MVP boxes. */
export function exportText(idea: string, done: readonly boolean[]): string {
  return [
    `# ${idea}`, '',
    '**Status:** Ready · **Priority:** High', '',
    '## Background', '',
    ...NOTE.flatMap(b => (b.type === 'p' ? [b.text, ''] : [...b.items.map(t => `- ${t}`), ''])),
    '## Target Stack', '',
    `**Platforms:** ${PLATFORMS.map(p => p.toLowerCase()).join(', ')}`, '',
    '**Technologies:**',
    ...STACK.flatMap(c => c.tools.map(t => `- ${t.name} — ${c.category.toLowerCase()}`)), '',
    '## Features', '',
    '### MVP', '', ...features(MVP, done), '',
    '### Post-MVP', '', ...features(POST_MVP), '',
    '## Reference Links', '',
    ...LINKS.flatMap(l => [`- [${l.title}](${l.url}) (${l.kind})`, ...(l.note ? [`  > ${l.note}`] : [])]),
  ].join('\n');
}

export function exportLines(text: string): ExportLine[] {
  return text.split('\n').map((line, i) => ({
    kind: i === 0 ? 'title' : line === '' ? 'blank' : /^#{2,3} /.test(line) ? 'heading' : 'text',
    text: line,
  }));
}

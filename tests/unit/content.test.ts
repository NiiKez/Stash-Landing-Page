import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { exportText } from '@/content/export';
import { doneLabel, LINK_COUNT, MVP_START, TOOL_COUNT, WORD_COUNT } from '@/content/project';

const sample = readFileSync(new URL('./export-sample.md', import.meta.url), 'utf8').trimEnd();

test('the exported text is the one in export-sample.md, letter for letter', () => {
  expect(exportText('{idea}', MVP_START)).toBe(sample);
});
test('ticking a box changes only that box', () => {
  expect(exportText('{idea}', [true, true, false, false])).toBe(sample.replace('- [ ] The one thing', '- [x] The one thing'));
});
test('the numbers on the page', () => {
  expect([TOOL_COUNT, WORD_COUNT, LINK_COUNT, doneLabel(MVP_START), doneLabel([true, true, true, true])]).toEqual(['8 tools', '49 words', '4 links', '1 of 4 done', 'All done']);
});

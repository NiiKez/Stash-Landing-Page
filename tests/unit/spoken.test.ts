import { expect, test } from 'vitest';
import { spoken } from '@/components/scenes/spoken';
import { exportLines, exportText } from '@/content/export';
import { MVP_START } from '@/content/project';

const heard = (idea: string) => exportLines(exportText(idea, MVP_START)).map(spoken);

test('no mark of the exported text is heard', () => {
  const text = heard('A map').join('\n');
  expect(text).not.toMatch(/[#*[\]<>]|https?:|^ *- /m);
  expect(text).toContain('Status: Ready · Priority: High\n\nBackground\n');
  expect(text).toContain('Done: Write the idea down (estimate: 1m)\nTo do: The one thing it must do (estimate: 5d)\nDone: Draw it on a napkin\n');
  expect(text).toContain('Product Hunt (Competitor)\nCheck that nobody launched it on Tuesday.\n');
});
test('the visitor’s words are heard as they were typed', () => {
  expect(heard('**#1** [app](x) - for me')[0]).toBe('**#1** [app](x) - for me');
});

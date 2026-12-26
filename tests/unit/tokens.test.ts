import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

const css = readFileSync(new URL('../../styles/tokens.css', import.meta.url), 'utf8');
const lines = (block: string) => block.split('\n').map(l => l.trim()).filter(Boolean);

test('dark from the system and dark by choice are the same', () => {
  const system = css.match(/:root:not\(\[data-theme="light"\]\) \{([^}]*)\}/)![1];
  const chosen = css.match(/:root\[data-theme="dark"\] \{([^}]*)\}/)![1];
  expect(lines(system)).toEqual(lines(chosen));
});

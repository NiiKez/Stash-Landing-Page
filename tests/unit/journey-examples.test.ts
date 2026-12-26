import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { EXAMPLES } from '@/content/examples';
import { createExamples } from '@/lib/journey-examples';

beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); });

function start() {
  const seen: string[] = [], state = { text: EXAMPLES[0] as string, awake: false };
  const examples = createExamples({ show: text => { state.text = text; }, next: text => seen.push(text), awake: on => { state.awake = on; } });
  return { examples, seen, state };
}

test('waits 3 s, erases two letters every 16 ms, pauses 420 ms and types', () => {
  const { examples, state } = start();
  examples.resume(3000);
  vi.advanceTimersByTime(2999);
  expect(state).toEqual({ text: EXAMPLES[0], awake: true });
  vi.advanceTimersByTime(1);
  expect(state.text).toBe(EXAMPLES[0].slice(0, -2));
  vi.advanceTimersByTime(16 * EXAMPLES[0].length / 2 + 419);
  expect(state.text).toBe('');
  vi.advanceTimersByTime(100);
  expect(EXAMPLES[1].startsWith(state.text) && state.text.length > 0).toBe(true);
});

test('all five once, then the first one comes back and stays', () => {
  const { examples, seen, state } = start();
  examples.resume(3000);
  vi.runAllTimers();
  expect(seen).toEqual([...EXAMPLES.slice(1), EXAMPLES[0]]);
  expect(state).toEqual({ text: EXAMPLES[0], awake: false });
  examples.resume(2600);
  expect([vi.getTimerCount(), state.awake]).toEqual([0, false]);
});

test('stopping shows the whole sentence, also when it is half typed', () => {
  const { examples, state } = start();
  examples.resume(0);
  vi.advanceTimersByTime(1200);
  expect(state.text).not.toBe(EXAMPLES[1]);
  examples.pause();
  expect(state).toEqual({ text: EXAMPLES[1], awake: false });
  expect([examples.current(), vi.getTimerCount()]).toEqual([EXAMPLES[1], 0]);
});

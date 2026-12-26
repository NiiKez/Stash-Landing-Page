import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { copyText } from '@/lib/copy';

class Field {
  value = ''; readOnly = false; style = { cssText: '' }; focus = vi.fn(); select = vi.fn(); remove = vi.fn();
}
const button = new Field(), field = new Field();
const execCommand = vi.fn();

beforeEach(() => {
  vi.stubGlobal('HTMLElement', Field);
  vi.stubGlobal('document', { activeElement: button, createElement: () => field, body: { append: vi.fn() }, execCommand });
});
afterEach(() => { vi.unstubAllGlobals(); vi.clearAllMocks(); });

test('the clipboard takes the whole text', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal('navigator', { clipboard: { writeText } });
  expect(await copyText('# Idea\n')).toBe(true);
  expect(writeText).toHaveBeenCalledWith('# Idea\n');
  expect(execCommand).not.toHaveBeenCalled();
});

test.each([
  ['refuses', { clipboard: { writeText: () => Promise.reject(new Error('no')) } }],
  ['is missing', {}],
])('the old way when the clipboard %s, and the focus goes back', async (_, navigator) => {
  vi.stubGlobal('navigator', navigator);
  execCommand.mockReturnValue(true);
  expect(await copyText('# Idea\n')).toBe(true);
  expect(field.value).toBe('# Idea\n');
  expect(field.remove).toHaveBeenCalled();
  expect(button.focus).toHaveBeenCalledWith({ preventScroll: true });
});

test('says so when nothing works', async () => {
  vi.stubGlobal('navigator', {});
  execCommand.mockReturnValueOnce(false).mockImplementationOnce(() => { throw new Error('no'); });
  expect(await copyText('a')).toBe(false);
  expect(await copyText('a')).toBe(false);
  expect(field.remove).toHaveBeenCalledTimes(2);
});

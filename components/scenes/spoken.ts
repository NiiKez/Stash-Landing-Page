import type { ExportLine } from '@/content/export';
import { EXPORT } from '@/content/landing';

/** A line of the exported text the way it should be heard: without the marks, and with a word for each box. */
export function spoken({ kind, text }: ExportLine): string {
  if (kind === 'title') return text.slice(2); // the visitor's own words stay as they are
  return text
    .replace(/^#+ /, '')
    .replace(/^ *- \[x\] /, EXPORT.done)
    .replace(/^ *- \[ \] /, EXPORT.open)
    .replace(/^ *[->] /, '')
    .replace(/\[(.+?)\]\(\S+\)/, '$1')
    .replaceAll('**', '');
}

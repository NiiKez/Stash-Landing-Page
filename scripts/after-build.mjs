/* Runs at the end of `npm run build` and corrects two things Next gets wrong in the files it writes. Once Next does them right by
   itself, this changes nothing and can go.

   1. The font. Next tells the browser to fetch it at once on every page but the 404, because it looks the font up under another name
      there than it saved it. Without that the text is painted in a system font first and jumps when ours arrives. So the 404 gets the
      same tag as the landing page.
   2. The stylesheet of the 404. Next has every page fetch it ahead, in case the page turns out not to exist. A page that is a plain
      file always exists, so that is 8 KB for nothing, and Chrome says so in the console. The hint stands twice: as a tag, and as a
      line in the data for React, which would put the tag back. */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUT = join(import.meta.dirname, '..', 'out');
const read = name => readFileSync(join(OUT, name), 'utf8');
const tagsIn = html => html.match(/<link\b[^>]*>/g) ?? [];
const has = (tag, name, value) => tag.includes(` ${name}="${value}"`);

const isFont = tag => has(tag, 'rel', 'preload') && has(tag, 'as', 'font');
const font = tagsIn(read('index.html')).find(isFont);
if (!font) throw new Error('out/index.html preloads no font. Has Next changed how it writes the tag? See scripts/after-build.mjs.');

for (const name of readdirSync(OUT).filter(file => file.endsWith('.html'))) {
  const before = read(name);
  let html = before;

  if (!tagsIn(html).some(isFont)) {
    const at = html.indexOf('<link ');
    if (at < 0) throw new Error(`out/${name} has no <link> to put the font before.`);
    html = html.slice(0, at) + font + html.slice(at);
  }

  const used = tagsIn(html).filter(tag => has(tag, 'rel', 'stylesheet')).join();
  for (const tag of tagsIn(html).filter(tag => has(tag, 'rel', 'preload') && has(tag, 'as', 'style'))) {
    const href = tag.match(/ href="([^"]+)"/)[1];
    if (!used.includes(` href="${href}"`)) html = html.replace(tag, '').replaceAll(`:HL[\\"${href}\\",\\"style\\"]\\n`, '');
  }

  if (html !== before) writeFileSync(join(OUT, name), html);
}

/* Runs at the end of `npm run build`. It corrects two things Next gets wrong in the files it writes, and adds two. Once Next does
   the first two right by itself, they change nothing and can go. The others have to stay.

   1. The font. Next tells the browser to fetch it at once on every page but the 404, because it looks the font up under another name
      there than it saved it. Without that the text is painted in a system font first and jumps when ours arrives. So the 404 gets the
      same tag as the landing page.
   2. The stylesheet of the 404. Next has every page fetch it ahead, in case the page turns out not to exist. A page that is a plain
      file always exists, so that is 8 KB for nothing, and Chrome says so in the console. The hint stands twice: as a tag, and as a
      line in the data for React, which would put the tag back.
   3. Addresses with a slash at the end. GitHub Pages answers /privacy with privacy.html, but /privacy/ only with privacy/index.html, and
      Next writes one or the other. So every text page is there twice. With both files /privacy still answers directly: only a folder
      without a page of the same name beside it is sent on to the address with the slash. The canonical link of both names /privacy.
   4. The landing page's stylesheet, fetched ahead by the other pages. So whoever starts on one of them doesn't wait for it on the way to `/`. */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUT = join(import.meta.dirname, '..', 'out');
const read = name => readFileSync(join(OUT, name), 'utf8');
const tagsIn = html => html.match(/<link\b[^>]*>/g) ?? [];
const has = (tag, name, value) => tag.includes(` ${name}="${value}"`);

const isFont = tag => has(tag, 'rel', 'preload') && has(tag, 'as', 'font');
const font = tagsIn(read('index.html')).find(isFont);
if (!font) throw new Error('out/index.html preloads no font. Has Next changed how it writes the tag? See scripts/after-build.mjs.');
const sheetsOf = html => tagsIn(html).filter(tag => has(tag, 'rel', 'stylesheet')).map(tag => tag.match(/ href="([^"]+)"/)[1]);
const landing = sheetsOf(read('index.html'));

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

  // Fetched when nothing else is to do, and only by browsers that know the hint
  const ahead = landing.filter(href => !sheetsOf(html).includes(href)).map(href => `<link rel="prefetch" as="style" href="${href}"/>`).join('');
  if (!html.includes(ahead)) html = html.replace('</head>', `${ahead}</head>`);

  if (html !== before) writeFileSync(join(OUT, name), html);

  const page = name.slice(0, -'.html'.length);
  if (page !== 'index' && page !== '404' && !page.startsWith('_')) {
    mkdirSync(join(OUT, page), { recursive: true });
    writeFileSync(join(OUT, page, 'index.html'), html);
  }
}

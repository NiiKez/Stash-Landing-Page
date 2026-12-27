/* Weighs what a first visit downloads, from the files in out/, and fails over the limits below.

   First view = the HTML, every stylesheet and script it names (and the chunks those name), the fonts its letters need, the
   tab icon and all pictures that aren't lazy. All in = the same and the lazy pictures: the landing page fetches its screenshots
   ahead once it has loaded. Of those the widest file counts, and only the heavier of light and dark, because a visitor gets one
   of the two. GitHub Pages compresses with gzip, so gzip counts. Brotli is shown for comparison.

   Our own JavaScript: a chunk is a list of modules, and Turbopack writes the two kinds differently. Next and React come as
   CommonJS, `(a,b,c)=>{…}`. Our files are ES modules, `a=>{…}`, and so would be any library somebody adds, which should count
   as ours. So: run every chunk against an empty list, take the functions with one parameter, compress them. `npx next analyze`
   finds the same modules and the same sizes. Our two inline scripts are added. */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runInNewContext } from 'node:vm';
import { brotliCompressSync, gzipSync } from 'node:zlib';

const OUT = join(import.meta.dirname, '..', 'out');
const KB = 1000;
const LIMIT = { landing: 700 * KB, text: 250 * KB, own: 21 * KB };

if (!existsSync(join(OUT, 'index.html'))) {
  console.error('There is no out/index.html. Run `npm run build` first.');
  process.exit(1);
}

const PACKED = /\.(woff2|webp|png)$/;
const files = new Map();
/** A file of out/ with its sizes */
function weigh(path) {
  if (!files.has(path)) {
    const body = readFileSync(join(OUT, path));
    const packed = PACKED.test(path);
    files.set(path, { path, body, gzip: packed ? body.length : gzipSync(body, { level: 9 }).length, brotli: packed ? body.length : brotliCompressSync(body).length });
  }
  return files.get(path);
}

const chunksIn = text => [...text.matchAll(/static\/chunks\/[\w.~-]+\.(?:js|css)/g)].map(m => `_next/${m[0]}`);

/** The scripts and stylesheets of a page, and the chunks they load themselves */
function chunksOf(html) {
  const old = new Set([...html.matchAll(/<script[^>]*src="([^"]+)"[^>]*\bnomodule/gi)].flatMap(m => chunksIn(m[1]))); // for browsers of 2017
  const seen = new Set();
  const queue = chunksIn(html);
  while (queue.length) {
    const chunk = queue.pop();
    if (seen.has(chunk) || old.has(chunk) || !existsSync(join(OUT, chunk))) continue;
    seen.add(chunk);
    if (chunk.endsWith('.js')) queue.push(...chunksIn(weigh(chunk).body.toString()));
  }
  return [...seen];
}

const own = new Map();
/** Our modules in a chunk, as text */
function ownCode(chunk) {
  if (!own.has(chunk)) {
    const page = { TURBOPACK: [] };
    page.globalThis = page;
    try { runInNewContext(weigh(chunk).body.toString(), page); } catch { /* Turbopack's own loader wants a document. It isn't ours. */ }
    const modules = Array.isArray(page.TURBOPACK) ? page.TURBOPACK.flat(2).filter(m => typeof m === 'function' && m.length === 1) : [];
    own.set(chunk, modules.map(String).join(','));
  }
  return own.get(chunk);
}

/** The font files a page needs: a file is only fetched when one of its letters is on the page */
function fontsOf(html, css) {
  const text = html.replace(/<(script|style)[\s\S]*?<\/\1>|<[^>]*>/g, ' ').replace(/&#x([\da-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)));
  const letters = [...new Set(text)].map(c => c.codePointAt(0));
  const faces = css.flatMap(file => [...weigh(file).body.toString().matchAll(/@font-face\s*\{([^}]*)\}/g)].map(m => ({ file, rule: m[1] })));
  return faces.flatMap(({ file, rule }) => {
    const url = rule.match(/url\(["']?([^"')]+)/)?.[1];
    if (!url || url.startsWith('data:')) return [];
    const ranges = [...(rule.match(/unicode-range:([^;]*)/)?.[1] ?? 'U+0-10FFFF').matchAll(/U\+([\dA-F?]+)(?:-([\dA-F]+))?/gi)]
      .map(([, from, to]) => [parseInt(from.replaceAll('?', '0'), 16), parseInt(to ?? from.replaceAll('?', 'F'), 16)]);
    return letters.some(c => ranges.some(([from, to]) => c >= from && c <= to)) ? [new URL(url, `http://x/${file}`).pathname.slice(1)] : [];
  });
}

const attr = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
const local = url => url && /^\/(?!\/)/.test(url) && url.slice(1);

function measure(page) {
  const { body } = weigh(page);
  const html = body.toString();
  const chunks = chunksOf(html);
  const links = html.match(/<link [^>]*>/g) ?? [];
  const css = chunks.filter(c => c.endsWith('.css'));
  const icon = links.filter(l => attr(l, 'type') === 'image/svg+xml').map(l => local(attr(l, 'href')));
  const images = html.match(/<img [^>]*>/g) ?? [];
  const pictures = images.filter(i => attr(i, 'loading') !== 'lazy').map(i => local(attr(i, 'src')));
  const widest = i => local(attr(i, 'srcSet')?.split(',').at(-1).trim().split(' ')[0] ?? attr(i, 'src'));
  const later = [...new Set(images.filter(i => attr(i, 'loading') === 'lazy').map(widest))].filter(Boolean);
  const oneMode = mode => later.filter(path => !path.includes(mode));
  const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).filter(code => code.startsWith('(function(d)'));
  const ours = [...chunks.filter(c => c.endsWith('.js')).map(ownCode), inline.join(';')].filter(Boolean);
  const groups = {
    html: [page], css, js: chunks.filter(c => c.endsWith('.js')),
    font: [...new Set(fontsOf(html, css))], pictures: [...new Set([...icon, ...pictures])].filter(Boolean),
  };
  const sum = (list, kind) => list.reduce((n, path) => n + weigh(path)[kind], 0);
  const parts = Object.fromEntries(Object.entries(groups).map(([name, list]) => [name, sum(list, 'gzip')]));
  const first = sum(Object.values(groups).flat(), 'gzip');
  return {
    page, ...parts, first,
    all: first + Math.max(sum(oneMode('-light-'), 'gzip'), sum(oneMode('-dark-'), 'gzip')),
    brotli: sum(Object.values(groups).flat(), 'brotli'),
    own: ours.reduce((n, code) => n + gzipSync(code, { level: 9 }).length, 0),
    ownBrotli: ours.reduce((n, code) => n + brotliCompressSync(code).length, 0),
  };
}

const pages = readdirSync(OUT).filter(f => f.endsWith('.html') && !f.startsWith('_')).sort((a, b) => (b === 'index.html') - (a === 'index.html') || a.localeCompare(b));
const rows = pages.map(measure);
const kb = n => (n / KB).toFixed(1);
console.log('What a first visit downloads, in KB, gzip\n');
const limit = r => (r.page === 'index.html' ? LIMIT.landing : LIMIT.text);
console.table(Object.fromEntries(rows.map(r => [r.page, {
  HTML: kb(r.html), CSS: kb(r.css), JS: kb(r.js), Font: kb(r.font), Pictures: kb(r.pictures), 'First view': kb(r.first), 'in Brotli': kb(r.brotli), 'All in': kb(r.all), Limit: kb(limit(r)),
  'Our JS': kb(r.own), 'Our JS, Brotli': kb(r.ownBrotli),
}])));

const landing = rows.find(r => r.page === 'index.html');
if (landing.own < 200) {
  console.error('None of our own JavaScript was found on the landing page. Turbopack’s output has changed: look at ownCode() in scripts/budget.mjs.');
  process.exit(1);
}
const over = [
  ...rows.filter(r => r.all > limit(r)).map(r => `${r.page}: ${kb(r.all)} KB, the limit is ${kb(limit(r))}`),
  ...rows.filter(r => r.own > LIMIT.own).map(r => `${r.page}: ${kb(r.own)} KB of our own JavaScript, the limit is ${kb(LIMIT.own)}`),
];
if (over.length) {
  console.error(`Over budget:\n${over.map(line => `- ${line}`).join('\n')}\nIf new screenshots are the reason: lower QUALITY in scripts/shots.mjs and run it again.`);
  process.exit(1);
}
console.log(`Within budget. Our own JavaScript on the landing page: ${kb(landing.own)} of ${kb(LIMIT.own)} KB.`);

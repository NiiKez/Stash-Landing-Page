/* Says what would be wrong to publish today, as a plain list, and fails while there is something on it.
   Run it after a build. It needs nothing from node_modules. The checks only a person can do are not in here. */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { PLACEHOLDER } from '../content/owner.ts';
import { SHOT_WIDTHS, SHOTS_READY } from '../content/shots.ts';
import { SITE } from '../content/site.ts';

const OUT = join(import.meta.dirname, '..', 'out');
const problems = [];

// Screenshots
if (!SHOTS_READY) problems.push('The final screenshots are missing. Run `npm run shots -- <folder>`.');

// The date under the privacy policy. "Today" is any day it is somewhere on earth.
const today = new Date(Date.now() + 14 * 3600e3).toISOString().slice(0, 10);
const date = SITE.privacyUpdated;
const isDate = /^\d{4}-\d\d-\d\d$/.test(date) && !Number.isNaN(Date.parse(date)) && new Date(date).toISOString().startsWith(date);
if (!isDate) problems.push(`SITE.privacyUpdated in content/site.ts is “${date}”, which is not a date like 2026-12-31.`);
else if (date > today) problems.push(`SITE.privacyUpdated is ${date}, and that is in the future.`);

// Pages and files
const TEXT_PAGES = ['privacy', 'terms', 'support', 'delete-account', 'impressum'];
// The text pages twice: /privacy/ with a slash at the end is a file of its own, see scripts/after-build.mjs
const PAGES = ['index.html', '404.html', ...TEXT_PAGES.flatMap(name => [`${name}.html`, `${name}/index.html`])];
const FILES = ['icon.svg', 'favicon.png', 'apple-touch-icon.png', 'og.png', 'robots.txt', 'sitemap.xml', 'napkin.webp', 'app-store-badge-black.svg', 'app-store-badge-white.svg', 'licences.txt'];
const SHOTS = ['overview', 'stack', 'links', 'features', 'notes', 'export'].flatMap(name => ['light', 'dark'].flatMap(mode => SHOT_WIDTHS.map(width => `shots/${name}-${mode}-${width}.webp`)));

if (!existsSync(OUT)) problems.push('There is no folder out/. Run `npm run build` first.');
else {
  for (const file of [...PAGES, ...FILES, ...SHOTS]) if (!existsSync(join(OUT, file))) problems.push(`out/${file} is missing.`);
  const size = file => { const png = readFileSync(join(OUT, file)); return `${png.readUInt32BE(16)} × ${png.readUInt32BE(20)}`; };
  for (const [file, want] of [['og.png', '1200 × 630'], ['favicon.png', '48 × 48'], ['apple-touch-icon.png', '180 × 180']]) {
    if (existsSync(join(OUT, file)) && size(file) !== want) problems.push(`out/${file} is ${size(file)}, not ${want}.`);
  }
  // Every address on this site that a page names has to lead somewhere
  const isFile = path => statSync(join(OUT, path), { throwIfNoEntry: false })?.isFile() ?? false;
  const leadsTo = path => path === '/' || isFile(path) || isFile(`${path}.html`);
  for (const page of readdirSync(OUT).filter(f => f.endsWith('.html') && !f.startsWith('_'))) {
    const html = readFileSync(join(OUT, page), 'utf8').replace(/<script>[\s\S]*?<\/script>/g, '');
    const named = [...html.matchAll(/\s(?:href|src)="([^"]*)"/g)].map(m => m[1]).concat([...html.matchAll(/\ssrcset="([^"]*)"/gi)].flatMap(m => m[1].split(',').map(s => s.trim().split(' ')[0])));
    for (const [key, setting] of [['name', 'OWNER_NAME'], ['email', 'SUPPORT_EMAIL']]) {
      if (html.includes(PLACEHOLDER[key])) problems.push(`out/${page} says “${PLACEHOLDER[key]}”. Set ${setting}, in .env.local or in the repository’s Actions variables, and build again.`);
    }
    // The pages promise that nothing comes from other servers
    const foreign = new Set([...html.matchAll(/<(?:img|script|iframe|source|video|audio)\b[^>]*\ssrc="(https?:\/\/[^"]+)"/g), ...html.matchAll(/<link\b(?=[^>]*\brel="(?:stylesheet|preload|icon|preconnect|dns-prefetch)")[^>]*\shref="(https?:\/\/[^"]+)"/g)].map(m => m[1]).filter(url => !url.startsWith(SITE.url)));
    for (const url of foreign) problems.push(`out/${page} loads ${url} from another server.`);
    const lost = new Set(named.map(url => url.replace(SITE.url, '')).filter(url => /^\/(?!\/)/.test(url)).map(url => url.split(/[?#]/)[0]).filter(url => !leadsTo(url)));
    for (const url of lost) problems.push(`out/${page} names ${url}, and that doesn’t exist.`);
  }
}

if (problems.length) {
  console.error(`Not ready to publish:\n${problems.map(p => `- ${p}`).join('\n')}`);
  process.exit(1);
}
console.log('Nothing here stands in the way. Some checks still need a person.');

/* Runs after publishing: does the site answer with the very files in out/? Every page at its address, with and without a slash at
   the end, every other file, and the 404. GitHub Pages can take a moment, so what is wrong is asked for again, for two minutes.
   `npm run live-check -- http://localhost:4173` asks another address. Needs nothing from node_modules. */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { SITE } from '../content/site.ts';

const OUT = join(import.meta.dirname, '..', 'out');
const WAIT = 10_000, ROUNDS = 13, AT_ONCE = 8;
const base = (process.argv[2] ?? SITE.url).replace(/\/$/, '');

if (!existsSync(join(OUT, 'index.html'))) {
  console.error('There is no out/index.html. Run `npm run build` first.');
  process.exit(1);
}

/** Where GitHub Pages serves a file */
const address = file => `/${file.replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '')}`;
const files = readdirSync(OUT, { recursive: true, withFileTypes: true }).filter(f => f.isFile())
  .map(f => relative(OUT, join(f.parentPath, f.name)).split(sep).join('/')).filter(f => !f.split('/').some(part => part.startsWith('.')));
const checks = files.map(file => (file === '404.html' ? { file, path: '/no-such-page', status: 404 } : { file, path: address(file), status: 200 }));

/** What is wrong with an address, or nothing */
async function wrong({ file, path, status }) {
  try {
    const answer = await fetch(base + path, { redirect: 'manual', signal: AbortSignal.timeout(15_000) });
    const body = Buffer.from(await answer.arrayBuffer());
    if (answer.status !== status) return `${path} answers ${answer.status}, not ${status}`;
    if (!body.equals(readFileSync(join(OUT, file)))) return `${path} is not the file that was published, out/${file}`;
  } catch (error) {
    return `${path} doesn’t answer: ${error.cause?.code ?? error.message}`;
  }
}

let left = checks, problems = [];
for (let round = 1; round <= ROUNDS; round++) {
  const queue = [...left];
  left = [];
  problems = [];
  await Promise.all(Array.from({ length: AT_ONCE }, async () => {
    for (let check = queue.shift(); check; check = queue.shift()) {
      const problem = await wrong(check);
      if (problem) { left.push(check); problems.push(problem); }
    }
  }));
  if (!left.length) break;
  if (round < ROUNDS) {
    console.log(`${left.length} of ${checks.length} not right yet, asking again in ${WAIT / 1000} s`);
    await new Promise(done => setTimeout(done, WAIT));
  }
}

if (problems.length) {
  console.error(`${base} is not what was published:\n${problems.sort().map(p => `- ${p}`).join('\n')}`);
  process.exit(1);
}
console.log(`${base} serves all ${checks.length} files as they were published.`);

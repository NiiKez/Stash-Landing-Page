// Turns the twelve real screenshots into the pictures of the site: node scripts/shots.mjs <folder>
import { mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import sharp from 'sharp';

const root = join(import.meta.dirname, '..');
const NAMES = ['overview', 'stack', 'links', 'features', 'notes', 'export'];
const WIDTH = 1206, HEIGHT = 2622;
// The wide ones are for screens with two or three dots per pixel, where nobody sees the lower quality. The six of one mode should stay under 370 KB, or the page is over its budget.
const QUALITY = { 804: 82, [WIDTH]: 72 };
const WIDTHS = Object.keys(QUALITY).map(Number);

function stop(problems) {
  console.error(`Nothing was changed.\n${problems.map(p => `- ${p}`).join('\n')}`);
  process.exit(1);
}

const from = process.argv[2] && resolve(process.argv[2]);
if (!from) stop(['Say where the screenshots are: node scripts/shots.mjs <folder>']);
if (from.startsWith(join(root, 'public'))) stop(['The screenshots can’t be in public/: that folder is replaced. Put them somewhere else.']);
const list = folder => { try { return readdirSync(folder); } catch { return null; } };
if (!list(from)) stop([`There is no folder ${from}`]);
// Either overview-light.png, or a folder for each mode with 03-overview.png in it
const found = [...list(from), ...['light', 'dark'].flatMap(mode => (list(join(from, mode)) ?? []).map(file => `${mode}/${file}`))];
const fileOf = (name, mode) => found.find(file => new RegExp(`^${mode}/(\\d+-)?${name}\\.png$`).test(file)) ?? `${name}-${mode}.png`;

const wanted = NAMES.flatMap(name => ['light', 'dark'].map(mode => ({ name, mode, file: fileOf(name, mode) })));
const problems = wanted.filter(w => !found.includes(w.file)).map(w => `${w.file} is missing`);
const brightness = {};
for (const { name, mode, file } of wanted.filter(w => found.includes(w.file))) {
  try {
    const picture = sharp(join(from, file));
    const { format, width, height } = await picture.metadata();
    if (format !== 'png') problems.push(`${file} is a ${format} file, not a PNG`);
    if (width !== WIDTH || height !== HEIGHT) problems.push(`${file} is ${width} × ${height}, not ${WIDTH} × ${HEIGHT}`);
    const { channels } = await picture.removeAlpha().greyscale().stats();
    (brightness[name] ??= {})[mode] = channels[0].mean;
  } catch (error) {
    problems.push(`${file} can’t be read: ${error.message}`);
  }
}
for (const [name, { light, dark }] of Object.entries(brightness)) if (light <= dark) problems.push(`${name}-light.png is darker than ${name}-dark.png. Are they swapped?`);
if (problems.length) stop(problems);

const code = join(root, 'content/shots.ts');
const before = readFileSync(code, 'utf8');
const after = before
  .replace(/(export const SHOTS_READY(?:: boolean)? = )\w+;/, '$1true;')
  .replace(/(export const SHOT_WIDTHS: readonly number\[\] = )\[[^\]]*\];/, `$1[${WIDTHS.join(', ')}];`);
if (!after.includes('SHOTS_READY = true;') || !after.includes(`= [${WIDTHS.join(', ')}];`)) stop(['content/shots.ts looks different than this script expects']);

// First all of them beside the old ones, then in their place, so a failure never leaves half a set
const to = join(root, 'public/shots');
const beside = join(root, 'public/.shots-new');
rmSync(beside, { recursive: true, force: true });
mkdirSync(beside, { recursive: true });
const sizes = await Promise.all(wanted.flatMap(({ name, mode, file }) => WIDTHS.map(async width => {
  const as = `${name}-${mode}-${width}.webp`;
  // sharp turns the phone's wide colours into sRGB and leaves out everything about the phone
  const { size } = await sharp(join(from, file)).removeAlpha().resize({ width }).webp({ quality: QUALITY[width], effort: 6, smartSubsample: true }).toFile(join(beside, as));
  return { mode, width, size };
})));
rmSync(to, { recursive: true, force: true });
renameSync(beside, to);
writeFileSync(code, after);

console.log(`${sizes.length} pictures in public/shots. Six of them together, in KB:`);
for (const width of WIDTHS) {
  const kb = mode => Math.round(sizes.filter(s => s.width === width && s.mode === mode).reduce((n, s) => n + s.size, 0) / 1000);
  console.log(`${width} wide: light ${kb('light')}, dark ${kb('dark')}`);
}
console.log('Now check the texts in SHOT_ALT against the new pictures.');

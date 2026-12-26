// Makes the pictures other places show of the site, from the real tokens and the mark: og.png, favicon.png and apple-touch-icon.png in public/
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { CAPTURE } from '../content/landing.ts';
import { SITE } from '../content/site.ts';

const root = join(import.meta.dirname, '..');
const read = (path, as = 'utf8') => readFileSync(join(root, path), as);
const icon = read('public/icon.svg');

// The Capture card with its question, the caret where the idea begins, and the mark with its name. The window is 1200 wide, so the tokens fit it.
const html = `<!doctype html><html lang="en" data-theme="light"><meta charset="utf-8"><style>
@font-face { font-family: "Inter Tight"; font-weight: 100 900; src: url(data:font/woff2;base64,${read('fonts/inter-tight-latin-wght-normal.woff2', 'base64')}) format("woff2"); }
:root { --latin: "Inter Tight"; --latin-ext: "Inter Tight"; }
${read('styles/tokens.css')}
${read('styles/global.css')}
body { position: relative; z-index: 0; height: 630px; padding: 56px 64px 72px; }
.card { height: 100%; padding: 44px 60px; }
.t-idea { font-size: 132px; }
.question { color: var(--hint); }
.caret { display: block; width: 7px; height: .9em; margin: 18px 0 0; }
.name { position: absolute; right: 60px; bottom: 52px; display: flex; align-items: center; gap: 26px; font-size: 76px; font-weight: 600; letter-spacing: -.045em; }
.mark { width: 108px; height: 108px; }
</style><body><div class="card paper-behind"><p class="t-idea question">${CAPTURE.label}</p><p class="t-idea"><i class="caret"></i></p><div class="name"><div class="mark">${icon}</div>${SITE.name}</div></div>`;

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
const og = await page.screenshot();
await browser.close();
await sharp(og).removeAlpha().png({ compressionLevel: 9 }).toFile(join(root, 'public/og.png'));

const mark = size => sharp(Buffer.from(icon), { density: 72 * (size / 100) * 4 }).resize(size, size);
await mark(48).png({ compressionLevel: 9 }).toFile(join(root, 'public/favicon.png'));
// iOS rounds the corners itself and turns see-through ones black, so the tile's own colour runs to the edge
const tile = icon.match(/<rect width="100" height="100"[^>]*fill="(#\w{6})"/)[1];
await mark(180).flatten({ background: tile }).png({ compressionLevel: 9 }).toFile(join(root, 'public/apple-touch-icon.png'));
console.log('public/og.png, favicon.png and apple-touch-icon.png');

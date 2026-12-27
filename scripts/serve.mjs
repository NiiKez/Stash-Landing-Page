// Serves out/ the way GitHub Pages does: /privacy is privacy.html even though a folder privacy/ exists, /privacy/ is privacy/index.html, unknown addresses get 404.html.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const root = join(import.meta.dirname, '..', 'out');
const port = Number(process.env.PORT ?? 4173);
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.json': 'application/json', '.xml': 'application/xml' };
const isFile = async path => (await stat(path).catch(() => null))?.isFile() ?? false;

createServer(async (req, res) => {
  let path = ''; // stays empty for an address nobody can read, like /%zz, and nothing is found
  try { path = normalize(decodeURIComponent(req.url.split('?')[0])).replace(/^(\.\.[/\\])+/, ''); } catch { /* 404 */ }
  const tries = path.endsWith('/') ? [join(root, path, 'index.html')] : [join(root, path), join(root, `${path}.html`)];
  let file = null;
  for (const candidate of tries) if (await isFile(candidate)) { file = candidate; break; }
  const status = file ? 200 : 404;
  file ??= join(root, '404.html');
  res.writeHead(status, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
  res.end(await readFile(file));
}).listen(port, 'localhost', () => console.log(`http://localhost:${port}`));

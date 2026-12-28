// Static file server for local play: node tools/serve.mjs [port]
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = normalize(fileURLToPath(new URL('..', import.meta.url)));
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
const port = Number(process.argv[2] || 5173);
createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
  const target = join(root, path.endsWith(sep) ? join(path, 'index.html') : path);
  if (!target.startsWith(root) || target.includes(`${sep}.`)) return res.writeHead(403).end();
  try {
    const body = await readFile(target);
    const part = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || ''); // a film is asked for in pieces
    if (part && +part[1] < body.length) { const from = +part[1], to = Math.min(part[2] ? +part[2] : Infinity, body.length - 1); res.writeHead(206, { 'content-type': types[extname(target)] || 'application/octet-stream', 'cache-control': 'no-store', 'accept-ranges': 'bytes', 'content-range': `bytes ${from}-${to}/${body.length}` }); return res.end(body.subarray(from, to + 1)); }
    res.writeHead(200, { 'content-type': types[extname(target)] || 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(body);
  } catch { res.writeHead(404).end('not found'); }
}).listen(port, '127.0.0.1', () => console.log(`KONERU at http://127.0.0.1:${port}/`));

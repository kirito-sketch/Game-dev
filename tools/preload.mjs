// Names in index.html every file the title needs, so the browser asks for all of them at once instead of finding them
// one inside another. Later chapters are fetched by the story and must never be listed. Usage: node tools/preload.mjs
// Run it after adding or removing an import. The tests fail if the list is out of date.
import { readFileSync, writeFileSync } from 'node:fs';
import { posix } from 'node:path';
import { pathToFileURL } from 'node:url';
const root = new URL('..', import.meta.url), read = f => readFileSync(new URL(f, root), 'utf8');
export function needed() {
  const seen = ['src/main.js'];
  for (const f of seen) for (const [, to] of read(f).matchAll(/^(?:import|export)\s[^'"]*?\sfrom\s'(\.[^']+)';/gm)) { const g = posix.join(posix.dirname(f), to); if (!seen.includes(g)) seen.push(g); }
  return seen;
}
export const listed = html => [...html.matchAll(/<link rel="modulepreload" href="([^"]+)">/g)].map(m => m[1]);
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const html = read('index.html').replace(/<link rel="modulepreload"[^>]*>\n/g, ''), links = needed().map(f => `<link rel="modulepreload" href="${f}">\n`).join('');
  writeFileSync(new URL('index.html', root), html.replace('</head>', () => links + '</head>')); console.log(needed().length + ' files named');
}

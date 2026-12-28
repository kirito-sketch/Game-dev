// Packs the game into one self-contained HTML file: node tools/bundle.mjs [out.html]
// With --review it holds #visualreview as well, and opens there (docs/VISUAL-REVIEW.md)
// With --upstream it holds the new opening, and opens there; assets/illustrated/opening/ has to lie beside it (docs/UPSTREAM-OPENING.md)
// Handles exactly the module syntax used in src/: named and namespace imports, `export` declarations and
// `export { a }` lists. It throws on anything else rather than guessing.
import { readFileSync, readdirSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = resolve(fileURLToPath(new URL('..', import.meta.url))), asked = process.argv.slice(2), review = asked.includes('--review'), upstream = asked.includes('--upstream'), out = resolve(asked.find(a => !a.startsWith('-')) || (review ? 'dist/koneru-review.html' : 'dist/koneru.html'));
const done = new Map(), lives = new Map(), has = new Map(), order = [];
function add(file) {
  if (done.has(file)) return;
  done.set(file, null);
  let code = readFileSync(file, 'utf8'); const names = new Set(), live = new Set(), head = [];
  code = code.replace(/^import\s+(?:\*\s+as\s+(\w+)|\{([^}]*)\})\s+from\s+'([^']+)';$/gm, (_, star, list, from) => {
    const dep = resolve(dirname(file), from); add(dep);
    if (!star) for (const n of list.split(',')) if (lives.get(dep).has(n.trim())) throw new Error(`${file}: ${n.trim()} changes while the game runs; import the whole module`); else if (!has.get(dep).has(n.split(' as ')[0].trim())) throw new Error(`${file}: ${from} does not export ${n.trim()}`);
    head.push(star ? `const ${star} = M[${JSON.stringify(relative(root, dep))}];` : `const {${list.replace(/ as /g, ': ')}} = M[${JSON.stringify(relative(root, dep))}];`);
    return '';
  });
  code = code.replace(/^export const \{([^}]*)\}/gm, (_, l) => { l.split(',').forEach(n => names.add(n.split(':').pop().trim())); return `const {${l}}`; });
  // `export let a, b = 1;` names are rebound while the game runs, so they are read through the module: R.pix
  code = code.replace(/^export let ([^;]*);/gm, (_, l) => { l.split(',').forEach(n => live.add(n.split('=')[0].trim())); return `let ${l};`; });
  // a chapter fetched later is simply there already
  code = code.replace(/import\('(\.[^']*)'\)/g, (all, from) => { const dep = resolve(dirname(file), from); if (!dep.includes('chapters') && !dep.includes('presentation') && !(review && dep.includes('review')) && !(upstream && dep.includes('upstream'))) return all; add(dep); return `Promise.resolve(M[${JSON.stringify(relative(root, dep))}])`; });
  // `export const a = 1, b = 2;` gives both: every `, name =` that is not inside brackets or a string, up to the end of the statement
  for (const m of code.matchAll(/^export const \w+ = /gm)) { let deep = 0, quote = ''; for (let i = m.index + m[0].length; i < code.length; i++) { const c = code[i]; if (quote) { if (c === '\\') i++; else if (c === quote) quote = ''; } else if ('\'"`'.includes(c)) quote = c; else if ('([{'.includes(c)) deep++; else if (')]}'.includes(c)) deep--; else if (!deep && (c === ';' || c === '\n')) break; else if (!deep && c === ',') { const n = code.slice(i).match(/^,\s*(\w+) = /); if (n) names.add(n[1]); } } }
  code = code.replace(/^export (const|(?:async )?function\*?) (\w+)/gm, (_, k, n) => { names.add(n); return `${k} ${n}`; });
  code = code.replace(/^export \{([^}]*)\};$/gm, (_, l) => { l.split(',').forEach(n => names.add(n.trim())); return ''; });
  if (/(^|;)[ \t]*(import|export)\s+[\w{*]/m.test(code)) throw new Error('unsupported module syntax in ' + file);
  lives.set(file, live); has.set(file, new Set([...names, ...live]));
  order.push(`// ${relative(root, file)}\nM[${JSON.stringify(relative(root, file))}] = (() => {\n${head.join('\n')}\n${code}\nreturn { ${[...names, ...[...live].map(n => `get ${n}() { return ${n}; }`)].join(', ')} };\n})();`);
}
// every licence text in the notices travels with the file
const licences = () => readFileSync(resolve(root, 'THIRD_PARTY_NOTICES.md'), 'utf8').split('MIT License\n').slice(1).map(t => 'MIT License\n' + t.split('\n## ')[0].trim()).join('\n\n');
add(resolve(root, 'src/main.js'));
const said = resolve(root, 'assets/audio/voice'), voices = Object.fromEntries(readdirSync(said).filter(f => f.endsWith('.mp3')).map(f => [f.slice(0, -4), readFileSync(resolve(said, f)).toString('base64')])); // a page opened from a disk cannot fetch
const art = {}; for (const pack of readdirSync(resolve(root, 'assets/illustrated')).filter(d => !['trial', 'incoming', 'opening'].includes(d) && statSync(resolve(root, 'assets/illustrated', d)).isDirectory())) for (const f of readdirSync(resolve(root, 'assets/illustrated', pack))) { const kind = f.split('.').pop(); if (kind === 'png' || f === 'manifest.json') art[`assets/illustrated/${pack}/${f}`] = `data:${kind === 'png' ? 'image/png' : 'application/json'};base64,${readFileSync(resolve(root, 'assets/illustrated', pack, f)).toString('base64')}`; }
const html = readFileSync(resolve(root, 'index.html'), 'utf8').replace(/<link rel="modulepreload"[^>]*>\n/g, '')
  .replace('<link rel="stylesheet" href="style.css">', () => `<style>\n${readFileSync(resolve(root, 'style.css'), 'utf8').replace(/url\("([^"]+\.woff2)"\)/g, (_, f) => `url("data:font/woff2;base64,${readFileSync(resolve(root, f)).toString('base64')}")`)}</style>`)
  .replace('<script type="module" src="src/main.js"></script>', () => `<script type="application/json" id="voices">${JSON.stringify(voices)}</script>\n<script type="application/json" id="art">${JSON.stringify(art)}</script>\n<script>\n/* KONERU. Renderer adapted from Pixel Plays, Copyright (c) 2026 Amir Mushich.\nEffects adapted from PixelFX, Copyright (c) 2026 Patch, Copyright (c) 2026 Hugo Duprez.\nSound maker adapted from ZzFX, Copyright (c) 2019 Frank Force.\n${licences()}\n*/\n'use strict';
${upstream ? "history.replaceState(null, '', '#upstream');\n" : ''}${review ? "self.onlyReview = 1; history.replaceState(null, '', '#visualreview');\n" : ''}const M = {};\n${order.join('\n')}\n</script>`);
mkdirSync(dirname(out), { recursive: true }); writeFileSync(out, html);
console.log(`${out} (${(html.length / 1024).toFixed(0)} KB)`);

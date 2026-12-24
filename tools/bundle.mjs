// Packs the game into one self-contained HTML file: node tools/bundle.mjs [out.html]
// Handles exactly the module syntax used in src/: named and namespace imports, `export` declarations and
// `export { a }` lists. It throws on anything else rather than guessing.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = resolve(fileURLToPath(new URL('..', import.meta.url))), out = resolve(process.argv[2] || 'dist/koneru.html');
const done = new Map(), order = [];
function add(file) {
  if (done.has(file)) return;
  done.set(file, null);
  let code = readFileSync(file, 'utf8'); const names = new Set(), head = [];
  code = code.replace(/^import\s+(?:\*\s+as\s+(\w+)|\{([^}]*)\})\s+from\s+'([^']+)';$/gm, (_, star, list, from) => {
    const dep = resolve(dirname(file), from); add(dep);
    head.push(star ? `const ${star} = M[${JSON.stringify(relative(root, dep))}];` : `const {${list.replace(/ as /g, ': ')}} = M[${JSON.stringify(relative(root, dep))}];`);
    return '';
  });
  code = code.replace(/^export const \{([^}]*)\}/gm, (_, l) => { l.split(',').forEach(n => names.add(n.split(':').pop().trim())); return `const {${l}}`; });
  code = code.replace(/^export (const|let|function) (\w+)/gm, (_, k, n) => { names.add(n); return `${k} ${n}`; });
  code = code.replace(/^export \{([^}]*)\};$/gm, (_, l) => { l.split(',').forEach(n => names.add(n.trim())); return ''; });
  if (/^\s*(import|export)\b/m.test(code)) throw new Error('unsupported module syntax in ' + file);
  // exports nobody caught, e.g. a second name on one `export const a = 1, b = 2`, fail loudly at start-up
  order.push(`// ${relative(root, file)}\nM[${JSON.stringify(relative(root, file))}] = (() => {\n${head.join('\n')}\n${code}\nreturn { ${[...names].join(', ')} };\n})();`);
}
add(resolve(root, 'src/main.js'));
const html = readFileSync(resolve(root, 'index.html'), 'utf8')
  .replace('<link rel="stylesheet" href="style.css">', () => `<style>\n${readFileSync(resolve(root, 'style.css'), 'utf8')}</style>`)
  .replace('<script type="module" src="src/main.js"></script>', () => `<script>\n/* KONERU. Renderer adapted from Pixel Plays, Copyright (c) 2026 Amir Mushich.\n${readFileSync(resolve(root, 'THIRD_PARTY_NOTICES.md'), 'utf8').split('MIT License\n')[1].trim()}\n*/\n'use strict';\nconst M = {};\n${order.join('\n')}\n</script>`);
mkdirSync(dirname(out), { recursive: true }); writeFileSync(out, html);
console.log(`${out} (${(html.length / 1024).toFixed(0)} KB)`);

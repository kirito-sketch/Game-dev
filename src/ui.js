// The few interface elements, drawn at native resolution so text stays sharp over the pixel world.
import { cue } from './audio.js';
const $ = id => document.getElementById(id);
export const ui = { objective: $('objective'), goal: $('goal'), goalText: $('goal-text'), prompt: $('prompt'), box: $('dialogue'), who: $('who'), line: $('line'), next: $('next'), picture: $('picture'), pause: $('pause-menu'), end: $('end-card') };

let queue = null, done = null, auto = false, clock = 0, openedAt = 0;
export const talking = () => !!queue && !auto;
export const speaker = () => queue && queue[0] && queue[0][0];
function show() {
  const [who, text, extra] = queue[0];
  ui.box.hidden = false;
  ui.box.classList.toggle('caption', auto);
  ui.box.classList.toggle('memory', extra === 'memory');
  ui.who.textContent = who; ui.who.dataset.who = who; ui.who.hidden = !who;
  ui.line.textContent = text;
  ui.next.hidden = auto;
  ui.picture.hidden = extra !== 'cuts' && extra !== 'diary';
  if (!ui.picture.hidden) drawPicture(extra);
  clock = 1.5 + text.length * .045;
  cue('line', { who, text });
}
// lines: [[speaker, text, extra?], ...]. With { auto: true } they pass by themselves and the player keeps moving
export function say(lines, then, opts = {}) {
  const old = done; done = null; if (old && queue) old();
  queue = lines.slice(); done = then || null; auto = !!opts.auto; openedAt = performance.now();
  show();
}
export function advance() {
  if (!queue || performance.now() - openedAt < 120) return;
  queue.shift();
  if (queue.length) { openedAt = performance.now(); return show(); }
  const fn = done;
  queue = null; done = null; ui.box.hidden = true;
  if (fn) fn();
}
export function hush() { queue = null; done = null; ui.box.hidden = true; }
export function tickDialogue(dt) { if (queue && auto && (clock -= dt) <= 0) { openedAt = 0; advance(); } }
// small original icons, one letter per colour
const INK = { k: '#3b2430', w: '#fffaec', s: '#d8cbb4', b: '#2f7f8c', c: '#8fd0c8', r: '#c0503a', o: '#e0a24a', g: '#8b7f78', y: '#ffd56a' };
const ICONS = {
  boat: ['......k......', '.....kwk.....', '....kwwsk....', '....kwwsk....', '...kwwwssk...', '...kwwwssk...', 'kkkkkkkkkkkkk', 'kwwwwwwwwwssk', '.kwwwwwwwssk.', '..kkkkkkkkk..', 'bbcbbbcbbbcbb', '.bbbcbbbcbbb.'],
  drop: ['......k......', '.....kck.....', '.....kck.....', '....kcbbk....', '...kccbbbk...', '...kcbbbbk...', '..kccbbbbbk..', '..kcbbbbbbk..', '..kcbbbbbbk..', '..kwcbbbbbk..', '...kwcbbbk...', '....kkkkk....'],
  stone: ['..kkkkkkkkk..', '.ksssssssssk.', 'kssskssksskgk', 'kssskssksskgk', 'ksskssksskgk.', 'ksskssksskgk.', 'kskssksskggk.', 'kskssksskggk.', 'ksssssssgggk.', '.kggggggggk..', '..kkkkkkkk...', '.............'],
  person: ['....kkkkk....', '...kggggggk..', '..kggwwwggk..', '..kgooooogk..', '..kgokokogk..', '...kooooook..', '....kooook...', '...krrwwrrk..', '..krrwwrrrrk.', '.krrwwrrrrrk.', '.krwwrrrrrrk.', '.kkkkkkkkkkk.'],
  trail: ['.........kkk.', '........kcbbk', '.........kkk.', '.....kkk.....', '....kcbbk....', '.....kkk.....', '..kkkk.......', '.kccbbk......', '..kkkk.......', '.....kkkkk...', '....kccbbbk..', '.....kkkkk...'],
};
function drawIcon(c, rows) {
  const g = c.getContext('2d'); c.width = 13; c.height = 12;
  rows.forEach((row, y) => [...row].forEach((k, x) => { if (k !== '.') { g.fillStyle = INK[k]; g.fillRect(x, y, 1, 1); } }));
}
export function setObjective(icon, text) {
  ui.objective.hidden = !text;
  if (!text || ui.goalText.textContent === text) { if (!text) ui.goalText.textContent = ''; return; }
  ui.goalText.textContent = text; drawIcon(ui.goal, ICONS[icon]);
  ui.objective.classList.remove('new'); void ui.objective.offsetWidth; ui.objective.classList.add('new');
}
export function setPrompt(label, x, y) {
  ui.prompt.hidden = !label;
  if (!label) return;
  if (ui.prompt.dataset.label !== label) { ui.prompt.dataset.label = label; ui.prompt.lastElementChild.textContent = label; }
  const half = ui.prompt.offsetWidth / 2 + 12, low = innerHeight - 20, high = ui.objective.getBoundingClientRect().bottom + ui.prompt.offsetHeight + 16;
  ui.prompt.style.transform = `translate(-50%, -100%) translate(${Math.round(Math.max(half, Math.min(innerWidth - half, x)))}px, ${Math.round(Math.max(high, Math.min(low, y)))}px)`;
}
// two tiny pictures: the brushed stone, and the last page of the diary
function drawPicture(kind) {
  const c = ui.picture, W = c.width = 56, H = c.height = 36, g = c.getContext('2d');
  const px = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const n = (x, y) => { const s = Math.sin(x * 12.9 + y * 78.2) * 43758.5; return s - Math.floor(s); };
  if (kind === 'cuts') {
    px(0, 0, W, H, '#b6ac9e');
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const e = Math.min(x, y, W - 1 - x, H - 1 - y) + n(x >> 1, y >> 1) * 5;
      if (e < 5) px(x, y, 1, 1, n(x, y) > .7 ? '#a9634a' : '#8f4d3a'); else if (n(x, y) > .9) px(x, y, 1, 1, n(y, x) > .5 ? '#cbc1b0' : '#988d86');
    }
    for (let k = 0; k < 3; k++) for (let y = 0; y < 18; y++) { const x = 17 + k * 10 + Math.round((18 - y) * .4); px(x, 9 + y, 3, 1, '#3a2c44'); px(x + 3, 9 + y, 1, 1, '#d9cfba'); }
  } else {
    px(0, 0, W, H, '#8a5a3c'); px(2, 2, 25, 32, '#cfc0a0'); px(29, 2, 25, 32, '#efe2c2');
    for (let y = 2; y < 34; y++) { const t = 7 + (n(1, y) * 5 | 0); px(2 + t, y, 25 - t, 1, '#6d452f'); } // the facing page is torn out
    const ink = '#4a3a5c';
    for (const [x, y, w] of [[40, 8, 1], [39, 9, 3], [38, 10, 5], [34, 11, 13], [35, 12, 11], [37, 13, 7]]) px(x, y, w, 1, ink); // a paper boat
    px(40, 11, 1, 2, '#efe2c2');
    for (let y = 16; y < 22; y++) px(40, y, 2, 1, ink);
    for (let k = 0; k < 8; k++) { px(39 - k, 22 + k, 2, 1, ink); px(42 + k, 22 + k, 2, 1, ink); }
  }
}

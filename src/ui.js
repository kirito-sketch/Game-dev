// The few interface elements, drawn at native resolution so text stays sharp over the pixel world.
import { cue } from './audio.js';
import { drawPicture } from './pictures.js';
import { END, CREDITS } from './data/interface.js';
import { NAME_TE } from './data/lettering.js';
const $ = id => document.getElementById(id);
export const ui = { objective: $('objective'), goal: $('goal'), goalText: $('goal-text'), prompt: $('prompt'), box: $('dialogue'), who: $('who'), line: $('line'), next: $('next'), picture: $('picture'), pause: $('pause-menu'), end: $('end-card'), title: $('title'), settings: $('settings-view'), credits: $('credits-view') };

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
  ui.picture.hidden = !extra || extra === 'memory';
  if (!ui.picture.hidden) drawPicture(ui.picture, extra);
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
  house: ['......k......', '.....krk.....', '....krrrk....', '...krrrrrk...', '..krrrrrrrk..', '.kkkkkkkkkkk.', '..kwwwwwwwk..', '..kwwkbkwwk..', '..kwwkbkwwk..', '..kwwkbkwwk..', '..kkkkkkkkk..', '.............'],
  book: ['.............', '.kkkkkkkkkkk.', '.kooooooooyk.', '.kowwwwwwwyk.', '.kowwwwwwwyk.', '.kowwwwwwwyk.', '.kooooooooyk.', '.kooooooooyk.', '.kooooooooyk.', '.kwwwwwwwwwk.', '.kkkkkkkkkkk.', '.............'],
  box: ['.............', '..kkkkkkkkk..', '.kooooooooyk.', '.koyoyoyooyk.', '.kooooooooyk.', '.kkkkkkkkkkk.', '.koookyykook.', '.koookkkkook.', '.kooooooooyk.', '.kooooooooyk.', '.kkkkkkkkkkk.', '.............'],
  well: ['..kkkkkkkkk..', '..kgkkkkkgk..', '..kg..r..gk..', '..kg..r..gk..', '..kg..r..gk..', '.kkkkkkkkkkk.', '.kbbbbbbbbbk.', '.kkkkkkkkkkk.', '.ksssksssksk.', '.kskssskssgk.', '.kkkkkkkkkkk.', '.............'],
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
let measured = '', promptTop = 0; ui.promptHalf = 40;
export function setPrompt(label, x, y) {
  ui.prompt.hidden = !label;
  if (!label) return;
  const key = [label, innerWidth, innerHeight, ui.goalText.textContent, document.body.className].join('|');
  if (key !== measured) { // reading sizes back makes the browser lay the page out, so only when something changed
    measured = key; ui.prompt.lastElementChild.textContent = label;
    ui.promptHalf = ui.prompt.offsetWidth / 2; promptTop = ui.objective.offsetTop + ui.objective.offsetHeight + ui.prompt.offsetHeight + 16;
  }
  const half = ui.promptHalf + 12, low = innerHeight - 20, high = promptTop;
  ui.prompt.style.transform = `translate(-50%, -100%) translate(${Math.round(Math.max(half, Math.min(innerWidth - half, x)))}px, ${Math.round(Math.max(high, Math.min(low, y)))}px)`;
}

/* ---------- the opening and the way between places ---------- */
const sub = $('subtitle'), letter = $('letter'), chapter = $('chapter'), way = $('travel');
let lineId = null, chapterLeft = 0;
export function subtitle(c) { // a line from data/opening.js, or null
  const id = c && c.id; if (id === lineId) return; lineId = id;
  const note = c && c.kind === 'message';
  sub.hidden = !c || note; letter.hidden = !note;
  if (!c) return;
  if (note) { $('letter-who').textContent = c.voice; $('letter-text').textContent = c.text; return; }
  const told = c.voice.includes('narration'); $('sub-who').textContent = told ? '' : c.voice; $('sub-text').textContent = c.text;
  cue('subtitle', c.id);
}
export function chapterCard(c) { chapterLeft = c ? c.seconds : 0; chapter.hidden = !c; if (c) { $('chapter-over').textContent = c.over; $('chapter-title').textContent = c.title; } }
chapterCard.tick = dt => { if (chapterLeft > 0 && (chapterLeft -= dt) <= 0) chapter.hidden = true; };
export function travelCard(name, t = 0) { // a boat on its way, shown only while the next place is being built
  way.hidden = !name; if (!name) return;
  $('travel-name').textContent = name; const c = $('travel-art'), g = c.getContext('2d'); c.width = 48; c.height = 16;
  g.fillStyle = '#2f7f8c'; for (let x = 0; x < 48; x++) g.fillRect(x, 12 + Math.round(Math.sin(x * .5 + t * 6)), 1, 1);
  const x = 4 + (t * 14 % 30 | 0); g.fillStyle = '#fffaec'; [[5, 0, 1], [4, 2, 3], [3, 4, 5], [0, 6, 11], [1, 7, 9], [2, 8, 7]].forEach(([a, b, w]) => g.fillRect(x + a, b + 2, w, 2));
}
export function hideHud(on) { document.body.classList.toggle('no-hud', on); }
// a yes or no question. Resolves to true or false
export function ask(title, text) {
  const d = $('confirm'); $('confirm-title').textContent = title; $('confirm-text').textContent = text; d.returnValue = 'no'; d.showModal(); $('confirm-no').focus();
  return new Promise(done => { d.addEventListener('close', () => done(d.returnValue === 'yes'), { once: true }); });
}
$('end-title').textContent = END.title; $('end-text').textContent = END.text; $('end-note').textContent = END.note;
for (const [role, who] of CREDITS) { const a = document.createElement('dt'), b = document.createElement('dd'); a.textContent = role; b.textContent = who; $('credits-list').append(a, b); }
drawIcon($('journal-icon'), ICONS.book);
for (const c of [$('telugu')]) { // drawn with the same dark edge as the English name
  const w = NAME_TE[0].length + 2, h = NAME_TE.length + 3, g = c.getContext('2d'), each = fn => NAME_TE.forEach((row, y) => [...row].forEach((v, x) => { if (v === '#') fn(x + 1, y + 1); }));
  c.width = w; c.height = h; c.style.aspectRatio = `${w} / ${h}`;
  g.fillStyle = '#2c1a28'; each((x, y) => g.fillRect(x - 1, y - 1, 3, 4)); g.fillStyle = '#ffcf70'; each((x, y) => g.fillRect(x, y, 1, 1));
}

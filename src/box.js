// The puzzle box, held close. Three carved discs, a lid that is felt rather than seen, and a worn patch to knock on.
// Drawn in game pixels like everything else. Works with a pointer, touch or the keyboard. Nothing here can be failed.
import { noted } from './notes.js';
import { drawSymbol } from './pictures.js';
import { BOX } from './data/house-dialogue.js';
import { cue } from './audio.js';
import { calm } from './calm.js';
import { ladder } from './guide.js';
import { settings } from './save.js';
import { CLUES } from './data/journal.js';
import { drawPicture } from './pictures.js';

export const SYMBOLS = ['sun', 'leaf', 'boat', 'fork', 'well', 'cuts'];
export const START = [0, 1, 2];
export const SOLVED = [2, 3, 5]; // sun, leaf, boat, then: first the boat, then the fork, then his work
const $ = id => document.getElementById(id), W = 168, H = 92, AT = [36, 84, 132], CY = 38;
let on = null, spin = [0, 0, 0], shown = [0, 0, 0], lift = 0, knocks = 0, thud = 0, running = false, last = 0;
let help = null, stage = '', glow = 0, mark = false; // help inside the box: its clock, what it is about, a passing glint, and the last step

const aligned = () => on.discs.every((d, k) => d === SOLVED[k]);
const pegs = () => on.discs.filter((d, k) => d === SOLVED[k]).length;
const note = text => { $('box-note').textContent = text; };
function label() { [0, 1, 2].forEach(k => { const b = $('disc-' + k); b.setAttribute('aria-label', `${BOX.turn} ${k + 1}, now ${BOX.symbols[SYMBOLS[on.discs[k]]]}`); }); }
export function openBox(options) {
  on = { help: {}, helped() {}, ...options }; on.discs = on.discs.slice(); shown = on.discs.slice(); spin = [0, 0, 0]; lift = 0; knocks = 0; thud = 0;
  stage = ''; glow = 0; mark = false; $('box-diary').hidden = true; $('box-read').textContent = BOX.read; $('box-read').setAttribute('aria-expanded', false); $('box-ask').hidden = !settings.hints; aim();
  note(BOX.start); label(); $('box-view').showModal(); $('disc-0').focus();
  last = performance.now(); if (!running) { running = true; requestAnimationFrame(frame); }
}
// what he is trying to work out: which symbols, then that it is open to a knock
function aim() {
  const s = !aligned() ? 'discs' : on.felt ? 'knock' : 'lid'; if (s === stage) return;
  keep(); stage = s; mark = false; help = ladder(BOX.help[s].at, on.help[s]);
}
function keep() { if (help && on) { on.help[stage] = { t: Math.round(help.t), level: help.level, tries: help.tries }; on.helped(on.help); } }
function give(step, asked) {
  if (!step) return; noted('hint', { asked }); const h = BOX.help[stage]; mark = step === 4; glow = 3;
  if (step > 1) note(h.say[step - 2]); cue('glint'); keep();
}
function askHelp() { if (on && !lift && settings.hints) { cue('hint'); give(help.ask(), true); } }
function read() { const d = $('box-diary'), show = d.hidden; d.hidden = !show; $('box-read').setAttribute('aria-expanded', show); if (show) { drawPicture(d.querySelector('canvas'), CLUES.diary[0]); d.querySelector('p').textContent = CLUES.diary[2]; } cue('paper'); }
export function turn(k) {
  if (!on || lift) return;
  on.discs[k] = (on.discs[k] + 1) % 6; spin[k] = calm.matches ? 0 : 1; if (calm.matches) shown[k] = on.discs[k]; knocks = 0;
  cue('disc', k); note(BOX.symbols[SYMBOLS[on.discs[k]]].replace(/^./, c => c.toUpperCase()) + '.'); label(); on.changed(on.discs); mark = false; aim();
}
export function tryLid() {
  if (!on || lift) return;
  knocks = 0; thud = 1; const n = pegs(); cue('lid', n); note(BOX.pegs[n]); if (n < 3) { on.tries = on.tried(); help.tried(5); } else { if (!on.felt) noted('further'); on.felt = true; } aim();
}
export function knock() {
  if (!on || lift) return;
  thud = 1; cue('knock', knocks + 1);
  if (!aligned()) { help.tried(4); noted('try'); return note(BOX.dull); }
  on.felt = true; aim(); knocks++; note(BOX.knocks[Math.min(3, knocks)]);
  if (knocks >= 3) { lift = .01; cue('lid', 'open'); }
}
function close() { if ($('box-view').open) $('box-view').close(); }
$('box-view').addEventListener('close', () => { keep(); const o = on; on = null; help = null; if (!o) return; if (o.done) o.solved(); else o.left(o.tries, o.felt && o.discs.every((d, k) => d === SOLVED[k])); });
[0, 1, 2].forEach(k => $('disc-' + k).addEventListener('click', () => turn(k)));
$('box-lid').addEventListener('click', tryLid); $('box-knock').addEventListener('click', knock); $('box-leave').addEventListener('click', close); $('box-ask').addEventListener('click', askHelp); $('box-read').addEventListener('click', read);
$('box-view').addEventListener('keydown', e => { // a key still held from the walk over here must not press anything
  if (e.repeat && (e.code === 'Enter' || e.code === 'Space' || e.code === 'NumpadEnter')) e.preventDefault(); else if (e.code === 'KeyH' && !e.repeat) askHelp();
});
$('box-art').addEventListener('pointerdown', e => { // the discs themselves can be turned too, and the patch knocked on
  const r = e.currentTarget.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H, k = AT.findIndex(a => Math.hypot(x - a, y - CY) < 22);
  if (k >= 0) turn(k); else if (Math.hypot(x - 84, y - 77) < 14) knock();
});
function frame(now) {
  if (!on) { running = false; return; }
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  spin = spin.map((s, k) => { const n = Math.max(0, s - dt * 5); if (s > .5 && n <= .5) shown[k] = on.discs[k]; return n; });
  glow = Math.max(0, glow - dt); if (!lift && settings.hints && !document.hidden) give(help.tick(dt));
  thud = Math.max(0, thud - dt * 7);
  if (lift) { lift = Math.min(2, lift + dt * (calm.matches ? 4 : 1.1)); if (lift >= 2) { on.done = true; close(); } }
  draw(); requestAnimationFrame(frame);
}
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
function draw() {
  const c = $('box-art'), g = c.getContext('2d'); if (c.width !== W) { c.width = W; c.height = H; }
  const px = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  g.setTransform(1, 0, 0, 1, 0, 0); px(0, 0, W, H, '#6d3130'); // the rug
  for (let y = 0; y < H; y += 2) for (let x = y % 4; x < W; x += 4) px(x, y, 2, 1, '#7d3a34');
  if (lift) { // inside: a folded map on a lining of old red cloth
    px(5, 5, 158, 82, '#3b2430'); px(8, 8, 152, 76, '#58262c'); for (let y = 9; y < 84; y += 3) px(8, y, 152, 1, '#64302f');
    px(48, 22, 72, 46, '#2f1a26'); px(46, 20, 72, 46, '#efe2c2'); px(46, 42, 72, 1, '#cdb98f'); px(70, 20, 1, 46, '#cdb98f'); px(94, 20, 1, 46, '#dccba4');
    g.fillStyle = '#5b4a6b'; for (let k = 0; k < 40; k++) g.fillRect(52 + k, 36 + Math.round(Math.sin(k * .2) * 4), 1, 1); for (let k = 0; k < 3; k++) px(96 + k * 4, 46, 2, 8, '#a83c2a');
  }
  g.save(); g.translate(Math.round(thud * 1.6), -Math.round((lift > 1 ? 1 : lift * lift) * 100));
  const wood = ['#7a4a30', '#86543a', '#925e40', '#9d6848'];
  px(3, 4, 162, 85, '#3b2430');
  for (let y = 6; y < 86; y++) for (let x = 5; x < 163; x++) { const v = Math.sin(y * .55 + Math.sin(x * .035) * 2.4) * .5 + .5 + (hash(x >> 3, y) - .5) * .7; px(x, y, 1, 1, wood[Math.max(0, Math.min(3, Math.floor(v * 3.4)))]); }
  px(5, 6, 158, 1, '#c08a5e'); px(5, 6, 1, 80, '#b57e54'); px(5, 85, 158, 1, '#5c3626'); px(162, 6, 1, 80, '#5c3626');
  for (const x of [9, 155]) for (const y of [10, 78]) { px(x, y, 4, 4, '#deac46'); px(x, y, 2, 1, '#fff0b8'); px(x, y + 3, 4, 1, '#8e6428'); }
  for (let x = 16; x < 152; x++) { const y = CY + 27 + Math.round(Math.sin(x * .23) * 1.6); px(x, y, 1, 2, '#4e2c22'); px(x, y + 2, 1, 1, '#a97650'); } // the carved water, running left to right
  for (const [x, h] of [[152, 5], [153, 3], [154, 1]]) px(x, CY + 28 - (h >> 1), 1, h, '#4e2c22');
  AT.forEach((cx, k) => {
    const turnBy = (1 - spin[k]) * Math.PI / 3 * (spin[k] ? 1 : 0);
    for (let y = -21; y <= 21; y++) for (let x = -21; x <= 21; x++) {
      const q = Math.hypot(x, y); if (q > 21) continue;
      let col = '#3b2430';
      if (q < 20) { const l = -(x + y) / 28; col = q > 17 ? l > .3 ? '#d9a468' : l > -.3 ? '#b9834f' : '#8c5c38' : hash(x + k * 50 >> 2, y) > .7 ? '#caa06c' : '#d4ac78'; }
      px(cx + x, CY + y, 1, 1, col);
    }
    for (let n = 0; n < 12; n++) { const a = n / 12 * 6.283 + turnBy; px(cx + Math.round(Math.cos(a) * 18.4), CY + Math.round(Math.sin(a) * 18.4), 1, 1, '#4e2c22'); }
    drawSymbol(g, SYMBOLS[shown[k]], cx - 11, CY - 11, '#4e2c22', '#eccb98', 2);
    px(cx, CY - 24, 1, 3, '#deac46');
  });
  const ready = stage === 'knock'; // once the pegs have dropped the worn place stands a little proud of the lid
  for (let y = -7; y <= 7; y++) for (let x = -11; x <= 11; x++) { const q = Math.hypot(x / 11, y / 7); if (q < 1) px(84 + x, 77 + y, 1, 1, q < .5 ? ready ? '#f3d3a4' : '#e0b88a' : q < .8 || (x + y) % 2 ? ready ? '#deb282' : '#c4966a' : '#a87650'); } // worn pale by a knuckle
  if (ready) { for (let a = .4; a < 2.8; a += .08) px(84 + Math.round(Math.cos(a) * 12), 77 + Math.round(Math.sin(a) * 8), 1, 1, '#5c3626'); for (let k = 0; k < 3; k++) px(80 + k * 4, 76, 1, 3, '#a87650'); }
  const lit = (x, y, rx, ry) => { for (let a = 0; a < 6.283; a += .5 / rx) px(x + Math.round(Math.cos(a) * rx), y + Math.round(Math.sin(a) * ry), 1, 1, '#fff0b8'); };
  if (mark) { if (stage === 'discs') lit(AT[on.discs.findIndex((d, k) => d !== SOLVED[k])], CY, 23, 23); else if (stage === 'knock') lit(84, 77, 14, 9); }
  else if (glow) { const u = calm.matches ? .5 : 1 - glow / 3; if (stage === 'discs') { const x = 16 + Math.round(u * 134); for (let k = 0; k < 9; k++) px(x - k, CY + 27 + Math.round(Math.sin((x - k) * .23) * 1.6), 1, 2, k < 4 ? '#fff0b8' : '#deac46'); } else if (stage === 'knock') lit(84, 77, 12 + Math.round(Math.sin(u * 9) * 1), 8); else for (const x of [9, 155]) px(x, 10, 4, 4, '#fff0b8'); }
  g.restore();
}

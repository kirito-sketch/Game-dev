// The diary laid open: first the torn page is fitted back, then the survey is laid over the finished drawing.
// Drawn in game pixels. Works with a pointer or the keyboard, forgives a near miss, and nothing here can be failed.
import { noted } from './notes.js';
import { PAGES as WORDS } from './data/cave-dialogue.js';
import { poly, stroke, grain, px } from './closeup.js';
import { cue } from './audio.js';
import { calm } from './calm.js';
import { ladder } from './guide.js';
import { settings } from './save.js';
const $ = id => document.getElementById(id), view = $('pages-view'), canvas = $('pages-art'), W = 240, H = 136, RAD = Math.PI / 180;
canvas.width = W; canvas.height = H; const ctx = canvas.getContext('2d');
export const PIECES = { page: { centre: [70, 68], start: { x: -34, y: 24, a: 120 }, step: 30, reach: 17 }, map: { centre: [116, 76], start: { x: 30, y: -26, a: 60 }, step: 15, reach: 13 } };
// the three places both drawings share. They are also what the player lines up
export const ANCHORS = [[176, 92], [98, 70], [48, 53]];
const tear = y => 111 + Math.round((grain(3, y >> 2) - .5) * 9 + (grain(5, y) - .5) * 3 + Math.sin(y * .16) * 4), PENCIL = '#4a3f58', PALE = '#8a7d92', RED = '#a83c2a', BLUE = '#2f7f8c';
const CHANNEL = [[56, 50], [64, 60], [80, 63], [98, 70], [118, 77], [142, 83], [168, 91]], BRANCH = [[98, 70], [101, 86], [94, 101], [90, 122]];
const LETTERS = { S: '.##|#..|.#.|..#|##.', O: '.#.|#.#|#.#|#.#|.#.', L: '#..|#..|#..|#..|###', I: '###|.#.|.#.|.#.|###', D: '##.|#.#|#.#|#.#|##.', R: '##.|#.#|##.|#.#|#.#', C: '.##|#..|#..|#..|.##', K: '#.#|#.#|##.|#.#|#.#' };
const write = (g, text, x, y, c) => [...text].forEach((l, k) => LETTERS[l] && LETTERS[l].split('|').forEach((r, j) => [...r].forEach((q, i) => { if (q === '#') px(g, x + k * 4 + i, y + j, 1, 1, c); })));
const sheet = draw => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }); draw(g); return g.getImageData(0, 0, W, H).data; };
const cutTo = (g, keep) => { const d = g.getImageData(0, 0, W, H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!keep(x, y)) d.data[(y * W + x) * 4 + 3] = 0; g.putImageData(d, 0, 0); };
const PAPER = (g, x0, x1, tones) => { for (let y = 14; y < 122; y++) for (let x = x0; x < x1; x++) px(g, x, y, 1, 1, grain(x, y) > .94 ? tones[1] : y === 121 ? tones[1] : tones[0]); };
const part = (pts, u) => { const f = u * (pts.length - 1), k = Math.min(pts.length - 2, Math.floor(f)), v = f - k; return u >= 1 ? pts : [...pts.slice(0, k + 1), [pts[k][0] + (pts[k + 1][0] - pts[k][0]) * v, pts[k][1] + (pts[k + 1][1] - pts[k][1]) * v]]; };
function valley(g) { // two hills, a fall between them, a river, and his three cuts beside a door
  stroke(g, [[28, 42], [36, 28], [44, 22], [50, 31]], PENCIL); stroke(g, [[54, 31], [62, 20], [72, 26], [82, 42]], PENCIL); for (const x of [51, 53]) stroke(g, [[x, 31], [x, 42]], BLUE); for (let k = 0; k < 3; k++) for (let x = 30; x < 82; x++) if (grain(x >> 2, k) > .25) px(g, x, 43 + k * 2 + Math.round(Math.sin(x * .4 + k)), 1, 1, BLUE);
}
const cuts = (g, x, y) => { for (let k = 0; k < 3; k++) stroke(g, [[x - 4 + k * 4, y + 4], [x - 2 + k * 4, y - 4]], RED, 2); };
const well = (g, x, y) => { px(g, x - 8, y, 17, 2, PENCIL); px(g, x - 7, y + 2, 15, 6, '#cfc0a0'); stroke(g, [[x - 8, y + 2], [x - 7, y + 8], [x + 7, y + 8], [x + 8, y + 2]], PENCIL); stroke(g, [[x - 6, y], [x - 6, y - 11], [x + 6, y - 11], [x + 6, y]], PENCIL); px(g, x, y - 10, 1, 11, RED); };
const ring = (g, x, y, r, c) => { for (let a = 0; a < 6.283; a += .5 / r) px(g, x + Math.cos(a) * r, y + Math.sin(a) * r, 1, 1, c); };
const art = {};
function make() {
  if (art.page) return;
  art.base = sheet(g => { // the broken table, and the diary open on it
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = grain(x >> 2, y >> 1) * .5 + grain(x, y) * .3 - Math.hypot(x - 110, (y - 60) * 1.3) / 420; px(g, x, y, 1, 1, v > .42 ? '#6c6270' : v > .12 ? '#5d5464' : '#4e4657'); }
    px(g, 101, 12, 120, 116, '#2a2030'); px(g, 100, 10, 120, 116, '#6d452f'); px(g, 101, 11, 118, 1, '#9a6a48'); PAPER(g, 123, 216, ['#efe2c2', '#dccaa0']); px(g, 121, 11, 2, 114, '#5c3626'); for (let y = 14; y < 122; y++) px(g, 123, y, 3, 1, '#d9c79f');
    for (let y = 14; y < 122; y++) { const t = tear(y); px(g, t + 1, y, 121 - t - 1, 1, '#e6d7b2'); px(g, t + 1, y, 1, 1, '#fbf3de'); }
    stroke(g, [[150, 34], [158, 22], [166, 34], [176, 34], [170, 41], [148, 41], [140, 33], [150, 34]], PENCIL); stroke(g, [[158, 44], [158, 52]], PALE); for (let k = 0; k < 3; k++) px(g, 184, 24 + k * 4, 24 - k * 6, 1, PALE); // the last sketch
    well(g, ...ANCHORS[0]); stroke(g, [[196, 112], [196, 104], [202, 98], [208, 104], [208, 112], [196, 112]], PENCIL); stroke(g, [[130, 117], [160, 112], [190, 115], [214, 113]], PALE);
  });
  art.page = sheet(g => { PAPER(g, 27, 124, ['#ead9b2', '#d8c496']); for (const x of [56, 84]) for (let y = 14; y < 122; y++) px(g, x, y, 1, 1, '#d6c393'); px(g, 27, 68, 97, 1, '#d6c393'); valley(g); cuts(g, ...ANCHORS[2]); cutTo(g, (x, y) => x <= tear(y)); for (let y = 14; y < 122; y++) px(g, tear(y), y, 1, 1, '#fbf3de'); });
  art.map = sheet(g => { // the official half survey, on thin paper: the same three places, and rock between two of them
    const edge = y => 196 + Math.round((grain(7, y >> 1) - .5) * 9); for (let y = 36; y < 116; y++) for (let x = 34; x < 202; x++) px(g, x, y, 1, 1, y === 36 || x === 34 ? '#9fb0a4' : (x - 34) % 24 === 0 || (y - 36) % 20 === 0 ? '#d3dccb' : '#e8ecd9');
    for (let y = 40; y < 92; y++) for (let x = 38; x < 93; x++) if ((x + y) % 5 === 0 && Math.hypot(x - 48, y - 53) > 9) px(g, x, y, 1, 1, '#a89c98'); stroke(g, [[92, 40], [93, 58], [91, 76], [93, 91]], '#8c8086'); stroke(g, [[38, 92], [92, 92]], '#8c8086');
    px(g, 51, 73, 43 - 2, 9, '#e8ecd9'); write(g, 'SOLID ROCK', 53, 75, '#6b4a50');
    stroke(g, [[168, 91], [142, 83], [118, 77], [98, 70]], BLUE, 2); stroke(g, [[98, 70], [101, 86], [94, 101], [90, 114]], BLUE, 2); stroke(g, [[110, 112], [140, 104], [164, 108], [196, 103]], '#b09a70', 2); px(g, 184, 94, 8, 6, RED); px(g, 183, 93, 10, 1, '#7a2c22');
    ring(g, ...ANCHORS[0], 9, RED); px(g, 172, 88, 8, 8, PENCIL); px(g, 174, 90, 4, 4, '#e8ecd9'); ring(g, ...ANCHORS[1], 5, RED); cuts(g, ...ANCHORS[2]); cutTo(g, (x, y) => x >= 34 && x <= edge(y) && y >= 36 && y < 116);
  });
}
let on = null, piece = null, phase = '', drawn = 0, lifted = 0, up = false, dirty = true, running = false, last = 0, time = 0, help = null, glow = 0, met = 0, drag = null, from = null;
const picture = ctx.createImageData(W, H), note = text => { $('pages-note').textContent = text; }, kind = () => phase.startsWith('page') ? PIECES.page : PIECES.map, turnOf = a => ((a + 180) % 360 + 360) % 360 - 180;
const free = () => phase === 'page' || phase === 'map';
export function openPages(options) {
  make(); on = { help: {}, helped() {}, ...options }; phase = on.stage; piece = Number.isFinite(on.at.x) ? { x: on.at.x, y: on.at.y, a: on.at.a } : { ...PIECES[phase].start }; drawn = phase === 'map' ? 1 : 0; begin();
  view.showModal(); canvas.focus(); cue('paper'); last = performance.now(); if (!running) { running = true; requestAnimationFrame(frame); }
}
function begin() { time = 0; glow = 0; met = 0; help = free() ? ladder(WORDS.help[phase].at, on.help[phase]) : null; up = false; lifted = 0; dirty = true; drag = null; note(WORDS[phase]); buttons(); }
function keep() { if (help && on && free()) { on.help[phase] = { t: Math.round(help.t), level: help.level, tries: help.tries }; on.helped(on.help); } }
function give(step, asked) { if (!step) return; noted('hint', { asked }); glow = step === 4 ? 14 : 3; dirty = true; if (step > 1) note(WORDS.help[phase].say[step - 2]); cue('glint'); keep(); }
function askHelp() { if (on && free() && settings.hints) { cue('hint'); give(help.ask(), true); } }
function buttons() { const f = free(); $('pages-ask').hidden = !f || !settings.hints; $('pages-left').hidden = $('pages-right').hidden = !f; $('pages-lift').hidden = phase !== 'map-in'; $('pages-lift').textContent = up ? WORDS.lower : WORDS.lift; $('pages-leave').textContent = phase === 'map-in' ? WORDS.done : WORDS.leave; }
const where = ([x, y]) => { const c = kind().centre, r = piece.a * RAD, dx = x - c[0], dy = y - c[1]; return [c[0] + piece.x + dx * Math.cos(r) - dy * Math.sin(r), c[1] + piece.y + dx * Math.sin(r) + dy * Math.cos(r)]; };
export const marksMet = () => phase === 'map' ? ANCHORS.map(p => { const q = where(p); return Math.hypot(q[0] - p[0], q[1] - p[1]) < 9; }) : [];
export function nudge(dx, dy) { if (!on || !free()) return; const c = kind().centre; piece.x = Math.max(10 - c[0], Math.min(W - 10 - c[0], piece.x + dx)); piece.y = Math.max(8 - c[1], Math.min(H - 8 - c[1], piece.y + dy)); dirty = true; if (phase === 'map') { const n = marksMet().filter(Boolean).length; if (n !== met) { if (n > met) { cue('mark', n); help.t = 0; noted('further'); } met = n; note(n ? WORDS.marks[n] : WORDS.map); } } }
export function rotate(way) { if (!on || !free()) return; piece.a = turnOf(piece.a + way * kind().step); cue('paper-turn'); nudge(0, 0); rest(); }
// let go: if it is nearly there it goes the rest of the way by itself
export function rest() {
  if (!on || !free()) return; const k = kind(), off = Math.hypot(piece.x, piece.y);
  if (off > k.reach || Math.abs(piece.a) > (phase === 'map' ? 15 : 1)) { on.moved({ ...piece }); help.tried(1.5); noted('try', { puzzle: phase }); return; }
  from = { ...piece, t: 0 }; phase += '-in'; dirty = true; const joined = phase === 'page-in'; cue(joined ? 'page-fit' : 'align'); note(joined ? WORDS.joined : WORDS.same); buttons(); if (phase === 'map-in') $('pages-lift').focus();
}
function lift() { up = !up; cue('paper'); note(up ? WORDS.lifted : WORDS.same); buttons(); dirty = true; }
function frame(now) {
  if (!on) { running = false; return; } const dt = Math.min(.05, (now - last) / 1000); last = now; time += dt;
  if (free() && settings.hints && !document.hidden) give(help.tick(dt)); if (glow) { glow = Math.max(0, glow - dt); dirty = true; }
  if (from) { from.t = Math.min(1, from.t + dt * (calm.matches ? 99 : 4)); const k = 1 - from.t; piece = { x: from.x * k, y: from.y * k, a: from.a * k }; dirty = true; if (from.t >= 1) { from = null; piece = { x: 0, y: 0, a: 0 }; if (phase === 'page-in') cue('pencil'); } }
  if (phase === 'page-in' && !from) { drawn = Math.min(1, drawn + dt * (calm.matches ? 9 : .42)); dirty = true; if (drawn >= 1 && !on.joinedAt) { on.joinedAt = now; on.joined(); } if (on.joinedAt && now - on.joinedAt > 1500) { on.joinedAt = 0; phase = 'map'; piece = { ...PIECES.map.start }; cue('paper'); begin(); } }
  if (phase === 'map-in') { const to = up ? 1 : 0; lifted += Math.sign(to - lifted) * Math.min(Math.abs(to - lifted), dt * (calm.matches ? 99 : 3)); dirty = true; }
  if (dirty) draw(now / 1000); requestAnimationFrame(frame);
}
function lay(data, alpha, dx = 0, dy = 0) { // the piece, moved and turned, with a soft edge of shadow. Whole pixels, no smoothing
  const c = kind().centre, r = -piece.a * RAD, cos = Math.cos(r), sin = Math.sin(r), out = picture.data, ox = c[0] + piece.x + dx, oy = c[1] + piece.y + dy;
  const at = (x, y) => { const u = x - ox, v = y - oy, sx = Math.round(u * cos - v * sin + c[0]), sy = Math.round(u * sin + v * cos + c[1]); return sx < 0 || sy < 0 || sx >= W || sy >= H ? -1 : (sy * W + sx) * 4; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const o = (y * W + x) * 4, i = at(x, y); if (i >= 0 && data[i + 3]) { for (let k = 0; k < 3; k++) out[o + k] = data[i + k] * alpha + out[o + k] * (1 - alpha); continue; }
    if (from || free() || lifted) { const s = at(x - 2, y - 2); if (s >= 0 && data[s + 3]) for (let k = 0; k < 3; k++) out[o + k] *= .62; }
  }
}
function draw(t) {
  dirty = false;
  if (phase.startsWith('page')) { picture.data.set(art.base); lay(art.page, 1); ctx.putImageData(picture, 0, 0); if (drawn > 0) pencil(drawn); if (glow && free()) stub(); return; }
  if (!art.whole) { // the mended page and the finished drawing, which no longer change
    const now = [piece, phase, lifted, from]; piece = { x: 0, y: 0, a: 0 }; phase = 'page-in'; lifted = 0; from = null; picture.data.set(art.base); lay(art.page, 1); ctx.putImageData(picture, 0, 0); pencil(1); art.whole = ctx.getImageData(0, 0, W, H).data; [piece, phase, lifted, from] = now;
  }
  picture.data.set(art.whole); lay(art.map, phase === 'map' || from ? .72 : .8, 0, -lifted * 74); ctx.putImageData(picture, 0, 0);
  if (phase === 'map') { marks(); if (glow) { const c = help.level > 3 ? ANCHORS : [ANCHORS[0]], u = calm.matches ? 1 : 1 + Math.sin(time * 4) * .12; for (const p of c) { ring(ctx, p[0], p[1], 14 * u, '#fff0b8'); const q = where(p); if (help.level > 3) ring(ctx, q[0], q[1], 10 * u, '#a83c2a'); } } } else if (!from) difference(t);
}
function pencil(u) { stroke(ctx, part(CHANNEL, Math.min(1, u * 1.5)), PENCIL, 2); if (u > .5) stroke(ctx, part(BRANCH, Math.min(1, (u - .5) * 2)), PENCIL, 2); const all = part(CHANNEL, Math.min(1, u * 1.5)); for (let k = 1; k < all.length; k++) stroke(ctx, [[all[k - 1][0], all[k - 1][1] + 3], [all[k][0], all[k][1] + 3]], BLUE); if (u > .9) ring(ctx, ...ANCHORS[1], 5, RED); }
// the ragged stub catches the light; in the end the whole place where the page goes is shown
function stub() { const u = calm.matches ? 1 : .5 + .5 * Math.sin(time * 5); for (let y = 14; y < 122; y++) if (u > .4 || y % 2) px(ctx, tear(y) + 1, y, 2, 1, '#fff0b8'); if (help.level > 3) for (let k = 0; k < 96; k += 4) { px(ctx, 27 + k, 14, 2, 1, '#fff0b8'); px(ctx, 27 + k, 121, 2, 1, '#fff0b8'); if (k < 96) px(ctx, 27, 14 + k * 1.1, 1, 2, '#fff0b8'); } }
function marks() { marksMet().forEach((ok, k) => { const p = ANCHORS[k], q = where(p); if (!ok) return; ring(ctx, p[0], p[1], 12, '#ffd98a'); ring(ctx, q[0], q[1], 13, '#deac46'); }); }
function difference(t) { // his line, going through what the survey calls solid
  const u = calm.matches ? 1 : (t * .45) % 1.25, run = CHANNEL.slice(0, 4); stroke(ctx, run, up ? BLUE : '#e2f6f2', 3); stroke(ctx, run, BLUE); const p = part(run, Math.min(1, 1 - Math.min(1, u))), e = p[p.length - 1]; if (!calm.matches) { ring(ctx, e[0], e[1], 3, '#ffffff'); px(ctx, e[0] - 1, e[1] - 1, 3, 3, '#7fe0dc'); }
}
view.addEventListener('close', () => { const o = on; if (!o) return; keep(); on = null; const done = phase === 'map-in'; if (free()) o.moved({ ...piece }); if (phase === 'page-in' && !o.joinedAt) o.joined(); from = null; cue('paper'); o.left(done); });
$('pages-left').addEventListener('click', () => rotate(-1)); $('pages-right').addEventListener('click', () => rotate(1)); $('pages-lift').addEventListener('click', lift); $('pages-leave').addEventListener('click', () => view.close()); $('pages-ask').addEventListener('click', () => { askHelp(); canvas.focus(); });
const spot = e => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
canvas.addEventListener('pointerdown', e => { if (!on || !free()) return; drag = spot(e); canvas.setPointerCapture(e.pointerId); cue('paper-turn'); });
canvas.addEventListener('pointermove', e => { if (!drag) return; const p = spot(e); nudge(p[0] - drag[0], p[1] - drag[1]); drag = p; });
for (const kind of ['pointerup', 'pointercancel']) canvas.addEventListener(kind, () => { if (drag) { drag = null; rest(); } });
canvas.addEventListener('wheel', e => { e.preventDefault(); rotate(e.deltaY > 0 ? 1 : -1); }, { passive: false });
const KEYS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], KeyA: [-1, 0], KeyD: [1, 0], KeyW: [0, -1], KeyS: [0, 1] };
view.addEventListener('keydown', e => { if (e.repeat && ['Enter', 'Space', 'NumpadEnter'].includes(e.code)) return e.preventDefault(); if (e.code === 'KeyH' && !e.repeat) return askHelp(); const k = KEYS[e.code]; if (k) { e.preventDefault(); nudge(k[0] * 4, k[1] * 4); } else if (e.code === 'KeyQ' || e.code === 'KeyE') { e.preventDefault(); if (!e.repeat) rotate(e.code === 'KeyQ' ? -1 : 1); } });
view.addEventListener('keyup', e => { if (KEYS[e.code]) rest(); });

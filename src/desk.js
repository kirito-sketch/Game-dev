// Papers and instruments, close up: one board that several puzzles share. A table says how it is drawn and what can be touched;
// this file gives it a dialog, a pointer, the keyboard, help, and somewhere to put it away. Nothing here can be failed.
// table: { title, note, words: { leave }, help: { at, say } or null, book, booked(help), open(ui), draw(g, t, ui), spots() -> [{ id, x, y, w, h, label, act }],
//          buttons() -> [{ label, act }], key(code) -> true, tick(dt, ui), hint(level) , left() }
import { noted } from './notes.js';
import { px } from './closeup.js';
import { cue } from './audio.js';
import { calm } from './calm.js';
import { ladder } from './guide.js';
import { settings } from './save.js';
export const W = 240, H = 136;
const $ = id => document.getElementById(id), view = $('desk-view'), canvas = $('desk-art'); let ctx = null, on = null, help = null, time = 0, last = 0, running = false, focus = 0, glow = 0, hover = -1;
/* ---------- lettering: the game's own, cut to whole pixels ---------- */
const sheet = document.createElement('canvas'), ink = {}; let sg = null;
export function width(text) { sg = sg || sheet.getContext('2d', { willReadFrequently: true }); sg.font = '10px "Koneru Pixel"'; return Math.ceil(sg.measureText(text).width); }
export function write(g, text, x, y, colour = '#4a3a5c', align = 'left') {
  const key = text + colour; let c = ink[key];
  if (!c) { const w = width(text) + 2; sheet.width = w; sheet.height = 14; sg.font = '10px "Koneru Pixel"'; sg.textBaseline = 'alphabetic'; sg.fillStyle = colour; sg.fillText(text, 0, 10); const d = sg.getImageData(0, 0, w, 14); for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 110 ? 255 : 0; c = document.createElement('canvas'); c.width = w; c.height = 14; c.getContext('2d').putImageData(d, 0, 0); if (document.fonts.check('10px "Koneru Pixel"')) ink[key] = c; }
  g.drawImage(c, Math.round(x - (align === 'center' ? c.width / 2 : align === 'right' ? c.width : 0)), Math.round(y));
}
/* ---------- the board ---------- */
const ui = { say(text) { $('desk-note').textContent = text; }, get level() { return help ? help.level : 0; }, get glow() { return glow; }, close: () => view.close(), tried(s = 6) { if (help) help.tried(s); noted('try', { puzzle: on && on.title }); keep(); }, further() { if (help) help.t = 0; noted('further'); }, refresh: () => { buttons(); }, solved() { help = null; glow = 0; buttons(); } };
function keep() { if (help && on && on.booked) on.booked({ t: Math.round(help.t), level: help.level, tries: help.tries }); }
export const deskOpen = () => !!on;
export function openDesk(table) {
  on = table; canvas.width = W; canvas.height = H; ctx = canvas.getContext('2d'); time = 0; glow = 0; focus = 0; hover = -1; view.setAttribute('aria-label', table.title); help = table.help ? ladder(table.help.at, table.book) : null; ui.say(table.note || '');
  if (table.open) table.open(ui); buttons(); view.showModal(); canvas.focus(); cue('paper'); last = performance.now(); if (!running) { running = true; requestAnimationFrame(frame); }
}
function buttons() {
  const row = $('desk-row'); row.replaceChildren(); const add = (label, act, id) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; if (id) b.id = id; b.addEventListener('click', () => { act(); if (on) canvas.focus(); }); row.append(b); };
  for (const b of on.buttons ? on.buttons(ui) : []) add(b.label, b.act, b.id); if (help && settings.hints) add('Hint', askHelp, 'desk-ask'); add(on.leave || 'Put it away', () => view.close(), 'desk-leave');
}
function give(step, asked) { if (!step || !on) return; noted('hint', { asked }); glow = step === 4 ? 14 : 3; if (step > 1) ui.say(on.help.say[step - 2]); cue('glint'); keep(); }
function askHelp() { if (help && settings.hints) { cue('hint'); give(help.ask(), true); } }
function frame(now) {
  if (!on) { running = false; return; } const dt = Math.min(.05, (now - last) / 1000); last = now; time += dt; if (glow) glow = Math.max(0, glow - dt);
  if (help && settings.hints && !document.hidden) give(help.tick(dt)); if (on && on.tick) on.tick(dt, ui); if (on) paint(); requestAnimationFrame(frame);
}
function paint() {
  on.draw(ctx, calm.matches ? 2 : time, ui); const all = on.spots ? on.spots() : []; if (focus >= all.length) focus = 0; const k = hover >= 0 ? hover : focus, s = all[k]; if (s && !s.plain) { const c = '#deac46', a = 5; for (const [x, y, q, r] of [[s.x, s.y, 1, 1], [s.x + s.w, s.y, -1, 1], [s.x, s.y + s.h, 1, -1], [s.x + s.w, s.y + s.h, -1, -1]]) { px(ctx, q > 0 ? x : x - a, r > 0 ? y : y - 1, a, 1, c); px(ctx, q > 0 ? x : x - 1, r > 0 ? y : y - a, 1, a, c); } }
}
view.addEventListener('close', () => { const o = on; if (!o) return; keep(); on = null; help = null; cue('paper'); if (o.left) o.left(); });
const spot = e => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }, under = ([x, y]) => (on.spots ? on.spots() : []).findIndex(s => x >= s.x - 1 && x <= s.x + s.w + 1 && y >= s.y - 1 && y <= s.y + s.h + 1);
let drag = null;
canvas.addEventListener('pointerdown', e => { if (!on) return; const p = spot(e), k = under(p); if (k >= 0) { focus = k; on.spots()[k].act(); } else if (on.drag) { drag = p; canvas.setPointerCapture(e.pointerId); } });
canvas.addEventListener('pointermove', e => { if (!on) return; const p = spot(e); if (drag) { on.drag(drag, p); drag = p; } else { hover = under(p); canvas.style.cursor = hover >= 0 ? 'pointer' : on.drag ? 'grab' : 'default'; } });
for (const kind of ['pointerup', 'pointercancel']) canvas.addEventListener(kind, () => { if (drag) { drag = null; if (on && on.drop) on.drop(); } });
canvas.addEventListener('pointerleave', () => { hover = -1; });
canvas.addEventListener('wheel', e => { if (on && on.wheel) { e.preventDefault(); on.wheel(Math.sign(e.deltaY)); } }, { passive: false });
const STEP = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] };
view.addEventListener('keydown', e => {
  if (!on) return; if (e.code === 'KeyH' && !e.repeat) return askHelp(); if (on.key && on.key(e.code)) { e.preventDefault(); hover = -1; return; }
  const all = on.spots ? on.spots() : [], d = STEP[e.code]; if (d && all.length) { // to the nearest thing that way
    e.preventDefault(); hover = -1; const a = all[focus], ax = a.x + a.w / 2, ay = a.y + a.h / 2; let best = -1, bd = 1e9; all.forEach((s, k) => { const x = s.x + s.w / 2 - ax, y = s.y + s.h / 2 - ay, on = x * d[0] + y * d[1], off = Math.abs(x * d[1]) + Math.abs(y * d[0]); if (k !== focus && on > 2 && on + off * 2.5 < bd) { bd = on + off * 2.5; best = k; } }); if (best >= 0) { focus = best; cue('ui-move'); const s = all[best]; if (s.label) canvas.setAttribute('aria-label', s.label); } return;
  }
  if (['Enter', 'Space', 'KeyE', 'NumpadEnter'].includes(e.code) && document.activeElement === canvas) { e.preventDefault(); if (!e.repeat && all[focus]) all[focus].act(); }
});
// paper with a little grain in it
export function sheetOf(g, x, y, w, h, a = '#efe2c2', b = '#e0cfa6') { px(g, x + 2, y + 2, w, h, 'rgba(40,24,30,.35)'); px(g, x, y, w, h, a); for (let j = 0; j < h; j += 1) for (let i = 0; i < w; i += 1) { const n = Math.sin((x + i) * 12.9898 + (y + j) * 78.233) * 43758.5453; if (n - Math.floor(n) > .94) px(g, x + i, y + j, 1, 1, b); } }

// Her drawing, laid on the floor of the pool room. The needle knows north and so does the paper: turn one until it agrees with the other,
// and his marks lie where the room's channels are. An ordinary compass; it points north and nothing else.
import { openDesk, sheetOf, write, W, H } from './desk.js';
import { SURVEY as WORDS } from './data/pool-dialogue.js';
import { px, stroke, poly } from './closeup.js';
import { cue } from './audio.js';
const RAD = Math.PI / 180, MID = [132, 70], NORTH = -112, ROUTES = { north: [2, -1], east: [2, 1], south: [-2, 1] }, STEP = 15, INK = '#4a3a5c', RED = '#a83c2a', BLUE = '#2f7f8c';
const along = (d, r) => { const l = Math.hypot(...d); return [d[0] / l * r, d[1] / l * r]; };
let paper = null;
function drawing() { // drawn once, the way it lies when it is right
  const c = document.createElement('canvas'), w = c.width = 112, h = c.height = 92, g = c.getContext('2d'), o = [w / 2, h / 2], at = (d, r) => { const p = along(d, r); return [o[0] + p[0], o[1] + p[1]]; }; sheetOf(g, 1, 1, w - 4, h - 4, '#e8ecd9', '#d3dccb');
  px(g, w - 22, 1, 20, 12, 'rgba(0,0,0,0)'); g.clearRect(w - 20, 0, 20, 13); stroke(g, [[w - 20, 0], [w - 20, 13], [w, 13]], '#b9c2ac'); // the corner that is a boat now
  for (let a = 0; a < 6.3; a += .05) px(g, o[0] + Math.cos(a) * 13, o[1] + Math.sin(a) * 9, 1, 1, BLUE); for (let y = -7; y < 8; y += 3) px(g, o[0] - 8 + Math.abs(y), o[1] + y, 16 - Math.abs(y) * 2, 1, '#7fb3b4');
  stroke(g, [o, at([-2, -1], 40)], BLUE); for (let k = 0; k < 3; k++) stroke(g, [[10, 10 + k * 3], [14, 8 + k * 3], [18, 10 + k * 3], [22, 8 + k * 3]], BLUE); // where it comes in: the river
  const n = at(ROUTES.north, 34), e = at(ROUTES.east, 36), s = at(ROUTES.south, 34); stroke(g, [at(ROUTES.north, 14), n], INK); stroke(g, [[n[0] - 4, n[1] - 4], [n[0] + 4, n[1] + 4]], RED, 2); stroke(g, [[n[0] + 4, n[1] - 4], [n[0] - 4, n[1] + 4]], RED, 2);
  stroke(g, [at(ROUTES.south, 14), s], INK); for (let k = 0; k < 4; k++) stroke(g, [s, [s[0] - 5 + k * 3, s[1] + 5]], INK); // runs away into cracks
  stroke(g, [at(ROUTES.east, 14), e], INK, 2); for (let k = 0; k < 3; k++) stroke(g, [[e[0] - 12 + k * 4, e[1] - 13], [e[0] - 14 + k * 4, e[1] - 6]], RED, 2); // three cuts on the old road, and the well at the end of it
  const q = [e[0] + 4, e[1] + 2]; px(g, q[0] - 4, q[1], 9, 5, INK); px(g, q[0] - 3, q[1] - 5, 1, 5, INK); px(g, q[0] + 3, q[1] - 5, 1, 5, INK); px(g, q[0] - 5, q[1] - 6, 11, 1, INK);
  const a = [Math.cos(NORTH * RAD), Math.sin(NORTH * RAD)], f = [54, h - 19], tip = [f[0] + a[0] * 14, f[1] + a[1] * 14]; stroke(g, [[f[0] - a[0] * 6, f[1] - a[1] * 6], tip], RED); poly(g, [tip, [tip[0] - a[0] * 6 - a[1] * 3, tip[1] - a[1] * 6 + a[0] * 3], [tip[0] - a[0] * 6 + a[1] * 3, tip[1] - a[1] * 6 - a[0] * 3]], RED); write(g, 'N', f[0] + 5, f[1] - 8, RED);
  return c;
}
const near = a => { a = (a % 360 + 540) % 360 - 180; return a; };
// o: { angle, book, booked(help), moved(angle), solved(), left(done) }
export function openSurvey(o) {
  let a = near(o.angle), shown = a, done = false; paper = paper || drawing();
  const turn = way => { if (done) return; a = near(a + way * STEP); shown = near(shown); if (shown - a > 180) shown -= 360; if (a - shown > 180) shown += 360; cue('paper-turn'); o.moved(a); if (Math.abs(a) < 1) { done = true; } else ui && ui.tried(1); }; let ui = null, told = false;
  openDesk({
    title: WORDS.title, note: WORDS.note, leave: WORDS.leave, help: WORDS.help, book: o.book, booked: o.booked, open(u) { ui = u; },
    buttons: () => done ? [] : [{ label: WORDS.left, act: () => turn(-1) }, { label: WORDS.right, act: () => turn(1) }],
    key: code => { if (code === 'KeyQ' || code === 'ArrowLeft' || code === 'KeyA') { turn(-1); return true; } if (code === 'KeyE' || code === 'ArrowRight' || code === 'KeyD') { turn(1); return true; } return false; },
    wheel: d => turn(d), drag(p, q) { if (done) return; const t = ([x, y]) => Math.atan2(y - MID[1], x - MID[0]) / RAD; a = near(a + near(t(q) - t(p))); shown = a; }, drop() { if (done) return; if (Math.abs(a) < 10) { a = 0; done = true; } o.moved(a); if (!done) ui.tried(1); },
    tick(dt) { shown += (a - shown) * Math.min(1, dt * 14); if (Math.abs(a - shown) < .4) shown = a; if (done && !told && shown === 0) { told = true; cue('align'); ui.solved(); ui.say(WORDS.right_way); o.solved(); } },
    left: () => o.left(done),
    draw(g, t, ui) {
      px(g, 0, 0, W, H, '#5b5468'); for (let y = 0; y < H; y += 1) for (let x = (y * 7) % 11; x < W; x += 11) px(g, x, y, 1, 1, (x * y) % 3 ? '#645c72' : '#524b5f'); // the floor
      for (const id in ROUTES) { const d = ROUTES[id], p = along(d, 12), q = along(d, 100), lit = done && id === 'east' && t % 1 < .7; stroke(g, [[MID[0] + p[0], MID[1] + p[1]], [MID[0] + q[0], MID[1] + q[1]]], '#2c2638', 7); stroke(g, [[MID[0] + p[0], MID[1] + p[1]], [MID[0] + q[0], MID[1] + q[1]]], lit ? '#4f9da0' : '#3a3448', 5); }
      thing(g, 'north', 214, 22); thing(g, 'east', 214, 118); thing(g, 'south', 52, 118);
      g.save(); g.imageSmoothingEnabled = false; g.translate(...MID); g.rotate(shown * RAD); g.globalAlpha = .9; g.drawImage(paper, -paper.width / 2, -paper.height / 2); g.restore();
      const c = [36, 38]; for (let y = -26; y <= 26; y++) for (let x = -26; x <= 26; x++) { const r = Math.hypot(x, y); if (r < 26) px(g, c[0] + x, c[1] + y, 1, 1, r > 24.6 ? '#5a3a1c' : r > 20 ? x + y < -8 ? '#f4d27a' : x + y > 12 ? '#a5742f' : '#d2a044' : r > 19 ? '#8a6a3a' : '#f6ecd4'); }
      const n = [Math.cos(NORTH * RAD), Math.sin(NORTH * RAD)], w = Math.sin(t * 5) * (t < 2 ? .3 * (2 - t) : 0), v = [n[0] * Math.cos(w) - n[1] * Math.sin(w), n[0] * Math.sin(w) + n[1] * Math.cos(w)]; stroke(g, [[c[0] - v[0] * 15, c[1] - v[1] * 15], c], '#6c7a86', 2); stroke(g, [c, [c[0] + v[0] * 16, c[1] + v[1] * 16]], RED, 2); px(g, c[0] - 1, c[1] - 1, 3, 3, '#5a3a1c');
      if (ui.glow > 0 && !done) { const u = [MID[0], MID[1]], f = [0, 25], r = shown * RAD, p = [u[0] + f[0] * Math.cos(r) - f[1] * Math.sin(r), u[1] + f[0] * Math.sin(r) + f[1] * Math.cos(r)]; for (const [x, y, k] of ui.level > 2 ? [[...p, 15], [...c, 28]] : [[...p, 15]]) for (let q = 0; q < 6.3; q += .12) px(g, x + Math.cos(q) * k, y + Math.sin(q) * k, 1, 1, '#fff0b8'); }
    },
  });
}
// what stands beside each sluice, so that the drawing can be carried back to the room
function thing(g, id, x, y) {
  if (id === 'north') for (const [a, b, r] of [[0, -8, 3], [5, -12, 2], [-6, -10, 2]]) { stroke(g, [[x + a, y + b], [x + a + 2, y], [x + a - 2, y + 9]], '#7a5c48', r); stroke(g, [[x + a, y + 7], [x + a + 6, y + 11]], '#7a5c48'); }
  if (id === 'east') { px(g, x - 12, y - 4, 24, 8, '#a59a9a'); px(g, x - 12, y - 4, 24, 2, '#c4b9b4'); for (const q of [-7, 1, 8]) px(g, x + q, y - 5, 2, 10, '#7d7380'); }
  if (id === 'south') for (let k = 0; k < 4; k++) px(g, x - 12 + k * 6, y - 6 + k * 3, 6, 12 - k * 3, k % 2 ? '#a59a9a' : '#93898f');
}

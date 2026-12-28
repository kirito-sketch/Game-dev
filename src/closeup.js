// Something held close: a picture above the words, for the few things worth looking at properly.
// closeup(draw) shows it, closeup(null) puts it away. draw(g, t) paints one frame, W x H game pixels, t seconds since it opened.
import { calm } from './calm.js';
export const W = 160;
export const H = 84;
const canvas = document.getElementById('closeup');
let now = null, from = 0, running = false;
export function closeup(draw, w = W, h = H) { // w, h: for a picture that was painted finer
  now = draw; canvas.hidden = !draw; if (!draw) return;
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } from = performance.now(); paint(from); if (!running) { running = true; requestAnimationFrame(frame); }
}
export const lookingClose = () => !!now;
function paint(at) { const g = canvas.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); now(g, calm.matches ? 9 : (at - from) / 1000); }
function frame(at) { if (!now) { running = false; return; } paint(at); requestAnimationFrame(frame); }

/* ---------- drawing ---------- */
export const grain = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export const px = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
export function poly(g, pts, c) { // whole pixels only: no soft edges
  g.fillStyle = typeof c === 'string' ? c : '#000'; const ys = pts.map(p => p[1]);
  for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
    const xs = []; pts.forEach(([x0, y0], k) => { const [x1, y1] = pts[(k + 1) % pts.length], v = y + .5; if (y0 <= v !== y1 <= v) xs.push(x0 + (v - y0) / (y1 - y0) * (x1 - x0)); }); xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2) { const a = Math.round(xs[k]), b = Math.round(xs[k + 1]); if (typeof c === 'string') g.fillRect(a, y, b - a, 1); else for (let x = a; x < b; x++) { g.fillStyle = c(x, y); g.fillRect(x, y, 1, 1); } }
  }
}
export function stroke(g, pts, c, w = 1) { for (let k = 1; k < pts.length; k++) { const [x0, y0] = pts[k - 1], [x1, y1] = pts[k], n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1; for (let q = 0; q <= n; q++) px(g, x0 + (x1 - x0) * q / n, y0 + (y1 - y0) * q / n, w, w, c); } }
const STAR = ['...#...', '...#...', '#######', '.#####.', '..###..', '.##.##.', '.#...#.'], MARK = ['.ccccccccc.', 'cc...b...cc', 'cb..bbb..bc', 'cbb.bbb.bbc', 'c.bb.b.bb.c', 'c..bb.bb..c', 'c...bbb...c', 'cc...b...cc', '.ccccccccc.'];
const stampOn = (g, rows, x, y, k, colours, squash = 1) => rows.forEach((r, j) => [...r].forEach((q, i) => { if (colours[q]) px(g, x + (i - r.length / 2) * k * squash, y + j * k, Math.max(1, Math.round(k * squash)), k, colours[q]); }));
// Kavya's boat: a pale blue Vardhana receipt, her red star, and one crooked fold. fold: 0 still open at one corner, 1 finished.
// turn: 1 her side with the star, -1 the other with the faded mark, in between edge on
export function receiptBoat(g, x, y, k, fold = 1, turn = 1) {
  const s = Math.sign(turn) * Math.max(.12, Math.abs(turn)), P = pts => pts.map(([a, b]) => [x + a * s * k, y - b * k]), front = turn > 0;
  const up = (1 - fold) * 26;
  poly(g, P([[-26, 0], [9, 41], [27, 0]]), front ? '#c3dcf1' : '#a9c8e4'); poly(g, P([[9, 41], [27, 0], [12, 0]]), front ? '#8fb2d6' : '#7f9fc6');
  poly(g, P([[-52, 4], [-27, 0], [-30, -23], [-37, -21]]), '#a9c8e4'); poly(g, P([[-52, 4], [0, -3], [50 - up * .3, 8 + up], [36, -20], [-36, -22]]), front ? '#b6d3ec' : '#9dbfe0');
  poly(g, P([[50 - up * .3, 8 + up], [24, 2], [36, -20]]), '#8fb2d6'); stroke(g, P([[24, 2], [36, -20]]), '#6f93bd'); // the last fold, which never was straight
  stroke(g, P([[-52, 4], [0, -3], [50 - up * .3, 8 + up]]), '#eaf4fc'); stroke(g, P([[-36, -22], [36, -20], [50 - up * .3, 8 + up]]), '#5b7ba6'); stroke(g, P([[-52, 4], [-36, -22]]), '#5b7ba6'); stroke(g, P([[-26, 0], [9, 41], [27, 0]]), '#5b7ba6');
  if (Math.abs(turn) < .45) return;
  if (front) stampOn(g, STAR, x + 22 * s * k, y + 5 * k, Math.max(1, Math.round(k * 1.6)), { '#': '#b92c3a' }, Math.abs(turn)); // in the corner, where she always puts it
  for (let j = 0; j < 4; j++) for (let i = 0; i < 7; i++) if (grain(i + j * 9, 3) > .3 && !(front && i > 4)) px(g, x + (-29 + i * 6.4) * s * k, y + (5 + j * 3.6) * k, Math.max(1, Math.round(4 * k * Math.abs(turn))), 1, '#86a7cd'); // printed lines
  stampOn(g, MARK, x + 5 * s * k, y - 22 * k, Math.max(1, Math.round(k * .9)), { b: front ? '#86a7cd' : '#5f86b8', c: front ? '#b0cbe6' : '#c3dcf1' }, Math.abs(turn));
}
const skin = ['#8a5a42', '#a8714f', '#c68860', '#d89d74'];
function palm(g, y) { // an open hand below
  poly(g, [[30, 84], [38, y + 8], [64, y], [104, y], [124, y + 9], [132, 84]], (x, q) => skin[Math.max(0, Math.min(3, 3 - Math.floor((q - y) / 9 + grain(x >> 2, q >> 2) * .8)))]);
  for (const [a, b] of [[36, 60], [104, 128]]) stroke(g, [[a, y + 14], [b, y + 10]], skin[1]);
}
const dark = (g, a = '#241c30', b = '#2c2338') => { px(g, 0, 0, W, H, a); for (let y = 0; y < H; y += 2) for (let x = (y % 4); x < W; x += 4) px(g, x, y, 2, 1, b); };
export const showBoat = folding => closeup((g, t) => { px(g, 0, 0, W, H, '#c99a68'); for (let y = 0; y < H; y += 2) for (let x = y % 4; x < W; x += 4) px(g, x, y, 2, 1, '#d2a573'); palm(g, 58); receiptBoat(g, 80, 49, 1, folding ? Math.min(1, t / 1.2) : 0); });
// the leaf cup, as the stranger holds it
export const showFound = () => closeup((g, t) => { dark(g, '#152632', '#1a303d'); for (let k = 0; k < 5; k++) px(g, 8 + k * 31 + Math.sin(t + k) * 3, 70 + (k % 3) * 4, 18, 1, '#3f8a94'); palm(g, 60); cup(g, 80, 30, Math.max(0, Math.min(1, (t - .4) / 1.4))); });
const LEAF = ['#2f4f28', '#446f30', '#5f8f3a', '#7fae48', '#a9d064'];
function cup(g, cx, y, u) { // three leaves and a red thread, turned round once in her fingers
  for (let h = 0; h < 32; h++) { const half = 13 + (32 - h) * .72 - (h > 26 ? (h - 26) * 1.5 : 0); for (let i = -half; i <= half; i++) { const a = Math.asin(i / half) + u * 6.283, lobe = Math.abs(Math.sin(a * 1.5)), top = 6 - lobe * 6; if (h < top) continue; const q = i / half; px(g, cx + i, y + h, 1, 1, LEAF[Math.max(0, Math.min(4, Math.round((h < top + 1.5 ? 4 : lobe < .1 ? 0 : 2.6 - q * 1.3 + (grain(i >> 1, h >> 1) - .5)))))]); } }
  for (let n = 0; n < 12; n++) { const a = n * .5236 - u * 6.283, c = Math.cos(a); if (c < .1) continue; const off = n === 1 ? 5 : 0; for (let k = 0; k < 5; k++) px(g, Math.round(cx + Math.sin(a) * 28 + k * .6), y + 11 + k + off, 2, 1, '#c23a34'); }
}

const BRASS = ['#6e4a22', '#a5742f', '#d2a044', '#f0c868', '#ffeeb0'];
function brassCase(g, x, y, r) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const q = Math.hypot(i, j) / r; if (q > 1) continue; const l = -(i * .6 + j * .8) / r, v = q > .86 ? 2 + l * 2.2 : q > .78 ? 1 : 2.2 + l * 1.4 + (grain(x + i >> 1, y + j) - .5) * .7; px(g, x + i, y + j, 1, 1, BRASS[Math.max(0, Math.min(4, Math.round(v)))]); } }
function hinge(g, x, y) { // his own repair: silver solder, more of it than was needed
  px(g, x - 3, y - 8, 7, 17, BRASS[1]); px(g, x - 2, y - 8, 2, 17, BRASS[3]); for (const j of [-5, 0, 5]) px(g, x - 3, y + j, 7, 1, BRASS[0]);
  for (const [a, b, r] of [[1, -5, 4], [3, 0, 5], [0, 4, 4], [5, 5, 3]]) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.hypot(i, j * 1.2) < r) px(g, x + a + i, y + b + j, 1, 1, i + j < -r * .5 ? '#f4f6fa' : i + j < r * .5 ? '#c3cad6' : '#8d95a8');
}
// wedged between the door and its rest. shine: 0..1 a glint going over the hinge
export const showWedged = () => closeup((g, t) => {
  dark(g); for (let y = 0; y < 19; y++) for (let x = 0; x < W; x++) px(g, x, y, 1, 1, y > 16 ? '#3a3346' : grain(x >> 2, y >> 1) > .6 ? '#8a8490' : '#7a7482'); // the door's foot
  for (let y = 66; y < H; y++) for (let x = 0; x < W; x++) px(g, x, y, 1, 1, y < 68 ? '#a7a0a6' : grain(x >> 2, y) > .55 ? '#6c6574' : '#5f5868');
  brassCase(g, 76, 42, 24); px(g, 60, 41, 32, 1, BRASS[1]); for (let a = 0; a < 8; a++) px(g, 76 + Math.cos(a * .785) * 13, 42 + Math.sin(a * .785) * 13, 2, 2, BRASS[0]); hinge(g, 101, 41);
  for (let k = 0; k < 40; k++) px(g, 20 + grain(k, 1) * 120, 65 + grain(k, 2) * 4, 2, 1, grain(k, 3) > .5 ? '#8f7a68' : '#4a4152'); const u = t % 3.4; if (u < .5) for (let q = -4; q <= 4; q++) { px(g, 96 + u * 22 + q, 38, 1, 1, '#ffffff'); px(g, 96 + u * 22, 38 + q, 1, 1, '#ffffff'); }
});
// open in his hand, the needle swinging and coming to rest
export const needleAt = t => -.62 + Math.exp(-t * .9) * Math.cos(t * 5.2) * 2.2;
export const showNeedle = () => closeup((g, t) => {
  dark(g, '#1c2436', '#212b40'); palm(g, 56); brassCase(g, 80, 40, 30); hinge(g, 112, 39);
  for (let j = -23; j <= 23; j++) for (let i = -23; i <= 23; i++) if (Math.hypot(i, j) < 23.4) px(g, 80 + i, 40 + j, 1, 1, Math.hypot(i, j) > 21 ? '#b8a688' : '#f0e6cc');
  for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, r = k % 4 ? 18 : 16; stroke(g, [[80 + Math.cos(a) * r, 40 + Math.sin(a) * r], [80 + Math.cos(a) * 20, 40 + Math.sin(a) * 20]], k % 4 ? '#b09a80' : '#5b4650'); }
  const a = needleAt(t), c = Math.cos(a), s = Math.sin(a); poly(g, [[80 + c * 16, 40 + s * 16], [80 - s * 3, 40 + c * 3], [80 + s * 3, 40 - c * 3]], '#b92c3a'); poly(g, [[80 - c * 16, 40 - s * 16], [80 - s * 3, 40 + c * 3], [80 + s * 3, 40 - c * 3]], '#3d4a66'); px(g, 79, 39, 3, 3, BRASS[3]);
});

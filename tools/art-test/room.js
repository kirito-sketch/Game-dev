// The first painted place, to be walked in and judged. It is not part of the game: nothing in src/ knows about it, and it saves nothing.
// Every picture is the one supplied, laid down at its own size. The only thing drawn here is the soft shadow at his feet.
// Start tools/serve.mjs and open /tools/art-test/.
import { wide } from '../../src/look/cameras.js';

const PACK = '../../docs/illustrated/waterfall-pack/', W = 1280, H = 720;
// picture pixels a second across, and how much slower up and down it. Each walk covers 56 pixels in eight frames, along the way he faces
const PACE = 91, DEEP = .75, CYCLE = 56, ZOOM_TALL = 180, CELL = [96, 128], FOOT = [48, 116], START = [72, 552];
const WAYS = [{ name: 'the lane', at: (x, y) => x < 640, back: START, dir: 'side', left: false }, { name: 'the channel', at: x => x > 640, back: [995, 131], dir: 'down', left: false }]; // where each way out goes, and where he comes in again
const image = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(src)); i.src = src; });
const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, data = i => { const c = sheet(i.width, i.height), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0); return x.getImageData(0, 0, i.width, i.height).data; };
const $ = id => document.getElementById(id), canvas = $('view'), ctx = canvas.getContext('2d'), clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const list = await (await fetch(PACK + 'house/layers.json')).json(), names = ['house/background', 'house/walk-mask', 'house/height', ...['right', 'towards', 'away'].flatMap(d => [`people/vinay-walk-${d}`, `people/vinay-stand-${d}`])];
const [[ground, maskPic, heightPic, ...his], pics] = await Promise.all([Promise.all(names.map(n => image(PACK + n + '.png'))), Promise.all(list.map(l => image(PACK + 'house/' + l.file)))]);
const mask = data(maskPic), tall = data(heightPic), free = (x, y) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H) return false; const i = (y * W + x) * 4; return mask[i] > 0 || mask[i + 1] > 0; };
const under = (x, y) => { const i = (Math.floor(y) * W + Math.floor(x)) * 4; return mask[i] && mask[i + 1] ? '' : mask[i + 1] ? 'way out' : 'something to use'; }, heightAt = (x, y) => tall[(Math.floor(y) * W + Math.floor(x)) * 4];
// each layer cut down to what is on it, in order of its base line
const layers = list.map((l, k) => { const d = data(pics[k]); let a = W, b = H, c = 0, e = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3]) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x + 1); e = Math.max(e, y + 1); } const s = sheet(c - a, e - b); s.getContext('2d').drawImage(pics[k], -a, -b); return { ...l, x: a, y: b, art: s }; }).sort((p, q) => p.baseline - q.baseline);
// how bright the ground is around each foot, for the two shadows the pack suggests
const lit = (() => { const d = data(ground); return (x, y) => { let s = 0, n = 0; for (let j = -4; j <= 4; j += 2) for (let i = -10; i <= 10; i += 2) { const k = (clamp(Math.floor(y + j), 0, H - 1) * W + clamp(Math.floor(x + i), 0, W - 1)) * 4; s += d[k] * .3 + d[k + 1] * .59 + d[k + 2] * .11; n++; } return clamp((s / n - 45) / 50, 0, 1); }; })();

/* ---------- him ---------- */
const him = { x: START[0], y: START[1], left: false, dir: 'side', gone: 0, moving: false, sun: 1 };
const art = { side: his.slice(0, 2), down: his.slice(2, 4), up: his.slice(4, 6) };
const keys = new Set(); let way = null, watch = { slipped: 0 };
function face(dx, dy) { // the way he goes on the picture. He keeps the facing he has until the other is clearly nearer, and keeps his stride through a turn
  const steep = Math.abs(dy) * DEEP / (Math.abs(dx) + 1e-6); him.dir = steep < (him.dir === 'side' ? 1.15 : .85) ? 'side' : dy > 0 ? 'down' : 'up'; if (him.dir === 'side') him.left = dx < 0;
}
function walk(dt) {
  let dx = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0), dy = (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) - (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0), left = 1e9;
  if (dx || dy) way = null; else if (way) { const [x, y] = way[0]; dx = x - him.x; dy = (y - him.y) / DEEP; left = Math.hypot(dx, dy); if (left < 1.5) { way.shift(); if (!way.length) way = null; return walk(dt); } }
  const far = Math.hypot(dx, dy); const was = him.moving; him.moving = false; if (!far) return; dx /= far; dy /= far; face(dx, dy);
  const go = Math.min(PACE * dt, left), nx = him.x + dx * go, ny = him.y + dy * go * DEEP, x0 = him.x, y0 = him.y;
  if (free(nx, ny)) { him.x = nx; him.y = ny; } else if (dx && free(nx, him.y)) him.x = nx; else if (dy && free(him.x, ny)) him.y = ny;
  else for (const s of [1, -1]) { const a = dx * .6 - dy * .8 * s, b = dy * .6 + dx * .8 * s, qx = him.x + a * go * .6, qy = him.y + b * go * .6 * DEEP; if (free(qx, qy)) { him.x = qx; him.y = qy; break; } } // along a slanting edge
  const did = Math.hypot(him.x - x0, (him.y - y0) / DEEP); him.moving = did > go * .12; if (him.moving && !was) him.gone = CYCLE * 2 / 8; // he sets off with his feet together
  him.gone += Math.abs(him.dir === 'side' ? him.x - x0 : him.y - y0); // so that the foot on the ground stays there if (!him.moving) way = null;
}
// a way there for the mouse: the shortest over squares of four pixels, then pulled straight
const roomy = (x, y) => free(x - 3, y) && free(x + 3, y) && free(x, y - 2) && free(x, y + 2); // a little clear of every corner
function route(tx, ty) {
  const S = 4, w = W / S, h = H / S, at = (x, y) => y * w + x, open = (x, y) => x >= 0 && y >= 0 && x < w && y < h && roomy(x * S + 2, y * S + 2); let gx = Math.floor(tx / S), gy = Math.floor(ty / S);
  if (!open(gx, gy)) { let best = 1e9, to = null; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (open(x, y)) { const d = (x - gx) ** 2 + (y - gy) ** 2; if (d < best) { best = d; to = [x, y]; } } [gx, gy] = to; }
  const from = new Int32Array(w * h).fill(-1); let sx = Math.floor(him.x / S), sy = Math.floor(him.y / S); if (!open(sx, sy)) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1], [2, 0], [-2, 0], [0, 2], [0, -2]]) if (open(sx + i, sy + j)) { sx += i; sy += j; break; }
  const cost = new Float64Array(w * h).fill(1e9), heap = [[0, sx, sy]]; cost[at(sx, sy)] = 0;
  while (heap.length) { let m = 0; for (let i = 1; i < heap.length; i++) if (heap[i][0] < heap[m][0]) m = i; const [c, x, y] = heap.splice(m, 1)[0]; if (x === gx && y === gy) break; if (c > cost[at(x, y)]) continue;
    for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { if (!i && !j || !open(x + i, y + j) || !open(x + i, y) || !open(x, y + j)) continue; const d = c + Math.hypot(i, j / DEEP), k = at(x + i, y + j); if (d < cost[k]) { cost[k] = d; from[k] = at(x, y); heap.push([d, x + i, y + j]); } } }
  let k = at(gx, gy); if (cost[k] > 1e8) return null; const cells = []; for (; k !== at(sx, sy) && k >= 0; k = from[k]) cells.unshift([k % w * S + 2, Math.floor(k / w) * S + 2]);
  const clear = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])); for (let i = 0; i <= n; i++) if (!roomy(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; };
  const out = []; let here = [him.x, him.y]; for (let i = 0; i < cells.length;) { let j = cells.length - 1; while (j > i && !clear(here, cells[j])) j--; out.push(here = cells[j]); i = j + 1; } return out.length ? out : null;
}

/* ---------- the view ---------- */
const drive = wide(() => {}); let unit = 2, vw = 642, vh = 362, cam = null, last = 0; const show = { mask: false, lines: false, whole: false };
const bound = (x, y) => [clamp(x, vw / 4, (W - vw / 2) / 2), clamp(y, vh / 4, (H - vh / 2) / 2)]; // in the game's pixels, two of these to one
const zone = () => ({ px: him.x / 2, py: (him.y - 34) / 2 });
function fit() {
  const r = devicePixelRatio || 1, k = Math.max(1, Math.round(Math.min(innerHeight / ZOOM_TALL, innerWidth / 230) * r), Math.ceil(Math.max(innerWidth / 480, innerHeight / 360) * r)); unit = show.whole ? Math.min(innerWidth / W, innerHeight / H) : k / r / 2;
  vw = show.whole ? W : Math.ceil(innerWidth / unit); vh = show.whole ? H : Math.ceil(innerHeight / unit); canvas.width = vw; canvas.height = vh; Object.assign(canvas.style, { width: vw * unit + 'px', height: vh * unit + 'px', left: show.whole ? (innerWidth - W * unit) / 2 + 'px' : 0 });
  const p = zone(); drive.snap(); cam = bound(p.px, p.py);
}
const frame = () => ({ pic: art[him.dir][him.moving ? 0 : 1], n: him.moving ? Math.floor(him.gone / CYCLE * 8) % 8 : 0, flip: him.dir === 'side' && him.left });
function draw() {
  const l = show.whole ? 0 : cam[0] * 2 - vw / 2, t = show.whole ? 0 : cam[1] * 2 - vh / 2, X = Math.round(l * unit) / unit, Y = Math.round(t * unit) / unit, ox = Math.floor(X), oy = Math.floor(Y); // whole pixels, and the rest by sliding the finished picture
  ctx.imageSmoothingEnabled = false; ctx.setTransform(1, 0, 0, 1, -ox, -oy); ctx.drawImage(ground, 0, 0); if (show.mask) { ctx.globalAlpha = .4; ctx.drawImage(maskPic, 0, 0); ctx.globalAlpha = 1; }
  const x = Math.round(him.x), y = Math.round(him.y), f = frame(), put = q => ctx.drawImage(q.art, q.x, q.y); let k = 0; for (; k < layers.length && layers[k].baseline <= y; k++) put(layers[k]);
  him.sun += (lit(x, y) - him.sun) * .12; const s = him.sun, ink = [19 + 53 * s, 26 + 10 * s, 40 - 10 * s].map(Math.round), a = .22 + .11 * s; for (const [rx, ry, v] of [[22, 7, .5], [17, 5, .6]]) { ctx.fillStyle = `rgba(${ink},${a * v})`; for (let j = -ry; j <= ry; j++) { const w = Math.round(rx * Math.sqrt(1 - (j / (ry + .5)) ** 2)); ctx.fillRect(x - w, y - 1 + j, w * 2, 1); } }
  // turned about his foot, so that a mirrored step lands on the same spot
  ctx.save(); ctx.translate(f.flip ? x + 1 : x, y); if (f.flip) ctx.scale(-1, 1); ctx.drawImage(f.pic, f.n * CELL[0], 0, ...CELL, -FOOT[0], -FOOT[1], ...CELL); ctx.restore();
  for (; k < layers.length; k++) put(layers[k]);
  if (show.lines) { ctx.font = '9px sans-serif'; for (const q of layers) { ctx.fillStyle = '#ff5fd0'; ctx.fillRect(q.x, q.baseline, q.art.width, 1); ctx.fillText(q.file.replace('.png', ''), q.x, q.baseline - 2); } ctx.fillStyle = '#5ff'; ctx.fillRect(x - 6, y, 13, 1); ctx.fillRect(x, y - 6, 1, 13); }
  if (dark > 0) { ctx.globalAlpha = Math.min(1, dark); ctx.fillStyle = '#0a1012'; ctx.fillRect(ox, oy, vw + 1, vh + 1); ctx.globalAlpha = 1; }
  canvas.style.transform = show.whole ? '' : `translate(${(ox - X) * unit}px, ${(oy - Y) * unit}px)`;
}
// the ways out: he walks on as it darkens, and there being nowhere to go yet, he comes in again by the same way
let dark = 0, leaving = null, inside = true;
function tick(dt) {
  const out = under(him.x, him.y) === 'way out'; if (!out) inside = true;
  if (out && inside && !leaving) { leaving = WAYS.find(w => w.at(him.x, him.y)); keys.clear(); way = null; }
  if (leaving) { dark += dt / .45; if (dark >= 1.5) { const w = leaving; Object.assign(him, { x: w.back[0], y: w.back[1], dir: w.dir, left: w.left, moving: false }); leaving = null; dark = 1; inside = false; seen.push(w.name); fit(); } } else { dark = Math.max(0, dark - dt / .45); if (!dark || dark < .6) walk(dt); }
  const p = zone(); cam = drive.move(dt, { x: cam[0], y: cam[1], ...p, focus: null, covered: 0, w: vw / 2, h: vh / 2, calm: false, bound });
}
const seen = [];

/* ---------- the page ---------- */
const say = () => { const u = under(him.x, him.y), h = heightAt(him.x, him.y); $('note').textContent = `Arrow keys, W A S D, or click. Feet ${Math.round(him.x)}, ${Math.round(him.y)}${h ? `, raised ${h}` : ''}${u ? `, ${u}` : ''}`; };
for (const [key, label] of [['whole', 'Whole picture'], ['mask', 'Where he can walk'], ['lines', 'Depth lines']]) { const b = document.createElement('button'); b.textContent = label; b.type = 'button'; b.id = key; b.setAttribute('aria-pressed', false); b.onclick = () => { show[key] = !show[key]; b.setAttribute('aria-pressed', show[key]); fit(); canvas.focus(); }; $('bar').append(b); }
addEventListener('keydown', e => { if (/^(Arrow|Key[WASD]$)/.test(e.code) && !leaving && !e.metaKey && !e.ctrlKey) { keys.add(e.code); e.preventDefault(); } }); addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => keys.clear()); addEventListener('resize', fit);
canvas.addEventListener('pointerdown', e => { const r = canvas.getBoundingClientRect(), l = show.whole ? 0 : Math.floor(Math.round((cam[0] * 2 - vw / 2) * unit) / unit), t = show.whole ? 0 : Math.floor(Math.round((cam[1] * 2 - vh / 2) * unit) / unit); way = route(clamp((e.clientX - r.left) / unit + l, 0, W - 1), clamp((e.clientY - r.top) / unit + t, 0, H - 1)); });
fit(); canvas.focus();
const times = []; let held = false; requestAnimationFrame(function go(now) { requestAnimationFrame(go); const dt = Math.min(.05, (now - last) / 1000); times.push(now - last); last = now; if (held) return; tick(dt); draw(); say(); });
window.room = { him, seen, under, get dark() { return dark; }, layers, free, heightAt, frame, times, hold: v => { held = v; }, put(x, y, dir = 'side', left = false, moving = false, gone = 0) { Object.assign(him, { x, y, dir, left, moving, gone }); way = null; fit(); for (let i = 0; i < 60; i++) draw(); }, tick, draw, to: (x, y) => { way = route(x, y); return !!way; }, get way() { return way; }, get view() { return { cam, unit, vw, vh }; } };
document.documentElement.dataset.ready = '1';

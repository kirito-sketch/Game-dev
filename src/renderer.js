// Low-resolution software renderer: orthographic projection, depth buffer, hue-shifted ramps, ordered
// dither, projected shadows and depth-buffer outlines.
// Adapted from Pixel Plays engine.js, Copyright (c) 2026 Amir Mushich, MIT. See THIRD_PARTY_NOTICES.md.
// KONERU changes: ES module, a scrolling camera over a baked world, three cached surfaces, outlines limited to
// actors, shadow de-duplication, sunken ground, sprite capture and the hidden-player silhouette.
import { VIEW } from './config.js';

/* ---------- surfaces ----------
   Everything is drawn in world pixels: (0, 0) is a fixed spot in the village and never moves, so dither and
   grain stay glued to the ground when the camera travels. A surface is a window on to that plane.
     world    the whole village, baked once in sections
     ambient  the camera's view plus a margin, redrawn at 8 fps
     frame    exactly what the camera sees, redrawn every frame with the people on top
   The names below always point at the surface being drawn into. */
export const S = VIEW.SCALE;
export const WORLD = VIEW.world;
const SIN = .5, COS = Math.sqrt(3) / 2;
export const R2 = Math.SQRT2;
export const OX = 180;
export const OY = 153;
const COOL = [46, 38, 84], WARM = [255, 232, 180];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
const GRADIENT_Y = COS / (S * SIN), EDGE = .28, NOTHING = -1e9;
const PAD = 2, MARGIN = 14; // hidden rims: outlines read their neighbours, and the ambient layer outlives small camera moves

function surface(x0, y0, w, h) {
  const n = w * h;
  return { x0, y0, w, h, pix: new Uint32Array(n), zb: new Float32Array(n).fill(NOTHING), gz: new Float32Array(n).fill(NOTHING), cast: new Uint8Array(n), settled: new Uint8Array(n) };
}
export let W = 0, H = 0, X0 = 0, Y0 = 0, pix = null, zb = null, groundZ = null;
let N = 0, shadow = null, settledShadow = null; // shadows being cast, and shadows already painted by a lower layer
function use(s) { W = s.w; H = s.h; X0 = s.x0; Y0 = s.y0; N = W * H; pix = s.pix; zb = s.zb; groundZ = s.gz; shadow = s.cast; settledShadow = s.settled; }
const world = surface(WORLD.x, WORLD.y, WORLD.w, WORLD.h);
let ambient = null, frame = null, drawn = null; // drawn: pixels owned by the actor layer (2 = the player)
export let image = null;
// the size of the camera's view, in game pixels
export const view = { x: 0, y: 0, w: 0, h: 0 };
export function resize(w, h) {
  if (view.w === w && view.h === h) return;
  view.w = w; view.h = h;
  ambient = surface(0, 0, w + MARGIN * 2, h + MARGIN * 2); ambient.valid = false;
  frame = surface(0, 0, w + PAD * 2, h + PAD * 2);
  image = new ImageData(new Uint8ClampedArray(frame.pix.buffer), frame.w, frame.h);
  drawn = new Uint8Array(frame.w * frame.h);
}
export const present = ctx => ctx.putImageData(image, -PAD, -PAD);
// index of a world pixel in the current surface, or -1
export function at(ix, iy) { ix -= X0; iy -= Y0; return ix < 0 || iy < 0 || ix >= W || iy >= H ? -1 : iy * W + ix; }
// is any of this world-pixel box inside the current surface?
export const inView = (x0, y0, x1, y1) => x1 >= X0 && y1 >= Y0 && x0 < X0 + W && y0 < Y0 + H;

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = t => t * t * (3 - 2 * t);
export const rgb = (r, g, b) => (255 << 24 | clamp(b, 0, 255) << 16 | clamp(g, 0, 255) << 8 | clamp(r, 0, 255)) >>> 0;
export function hash(x, y) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}
// noise reads the same whole-number corners again and again, so those are remembered
const memo = new Float64Array(1 << 16), memoX = new Int32Array(1 << 16).fill(0x7fffffff), memoY = new Int32Array(1 << 16);
function corner(ix, iy) {
  const k = (ix * 7919 ^ iy * 104729) & 65535;
  if (memoX[k] === ix && memoY[k] === iy) return memo[k];
  memoX[k] = ix; memoY[k] = iy;
  return memo[k] = hash(ix, iy);
}
export function noise(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = ease(x - ix), fy = ease(y - iy);
  const a = corner(ix, iy), b = corner(ix + 1, iy), c = corner(ix, iy + 1), d = corner(ix + 1, iy + 1), p = a + (b - a) * fx;
  return p + (c + (d - c) * fx - p) * fy;
}
export const bayerAt = (ix, iy) => BAYER[(iy & 3) * 4 + (ix & 3)];
// five shades per colour: shadows drift to violet, lights to warm yellow
const ramps = new WeakMap();
export function rampOf(c) {
  let r = ramps.get(c);
  if (r) return r;
  const mix = (m, t, k) => rgb(lerp(c[0] * m, t[0], k), lerp(c[1] * m, t[1], k), lerp(c[2] * m, t[2], k));
  r = [mix(.4, COOL, .34), mix(.62, COOL, .18), mix(.84, COOL, .05), mix(1, WARM, 0), mix(1.1, WARM, .22)];
  ramps.set(c, r);
  return r;
}
export const shade = (c, level) => rampOf(c)[clamp(level | 0, 0, 4)];
export function tint(i, r, g, b) {
  const c = pix[i];
  pix[i] = rgb((c & 255) * r, (c >> 8 & 255) * g, (c >> 16 & 255) * b);
}
export function project(x, y, z) {
  const u = (x - y) / R2, v = (x + y) / R2;
  return { sx: OX + u * S, sy: OY + (v * SIN - z * COS) * S, d: v * COS + z * SIN };
}
export function unproject(sx, sy) {
  const u = (sx - OX) / S, v = (sy - OY) / (S * SIN);
  return { x: (u + v) / R2, y: (v - u) / R2 };
}
// how far the view ray drifts along both ground axes for each unit it sinks below the ground plane
export const SINK = COS / SIN / R2;

/* ---------- drawing ---------- */
let capture = null, actor = 0;
const hiddenPlayer = [];
// records what fn draws as [ix, iy, depth, colour, worldX] instead of drawing it
export function captured(fn) { capture = []; fn(); const out = capture; capture = null; return out; }
export function asActor(id, fn) { actor = id; fn(); actor = 0; }
function put(ix, iy, d, c, wx) { // world pixels
  if (capture) { capture.push(ix, iy, d, c, wx); return; }
  ix -= X0; iy -= Y0;
  if (ix < 0 || iy < 0 || ix >= W || iy >= H) return;
  const i = iy * W + ix;
  if (actor === 2) hiddenPlayer.push(i);
  if (d <= zb[i]) return;
  zb[i] = d; pix[i] = c;
  if (actor) drawn[i] = actor;
}
export function plot(x, y, z, c) {
  const u = (x - y) / R2, v = (x + y) / R2;
  put(Math.floor(OX + u * S), Math.floor(OY + (v * SIN - z * COS) * S), v * COS + z * SIN, c, x);
}
// a flat pixel picture facing the camera; '.' is clear. Rows are centred on the point
export function stamp(x, y, z, rows, colors, lift = .1) {
  const p = project(x, y, z), w = rows[0].length;
  rows.forEach((row, j) => { for (let i = 0; i < w; i++) if (row[i] !== '.') put(Math.floor(p.sx) - (w >> 1) + i, Math.floor(p.sy) - (rows.length >> 1) + j, p.d + lift, colors[row[i]], x); });
}
// shifts captured pixels by whole pixels; keep(worldX, ix, iy) can dissolve part of the sprite
export function drawSprite(s, wdx, wdy, wdz = 0, keep) {
  const o = project(wdx, wdy, wdz), dx = Math.round(o.sx - OX), dy = Math.round(o.sy - OY);
  for (let n = 0; n < s.length; n += 5) {
    const ix = s[n] + dx, iy = s[n + 1] + dy;
    if (keep && !keep(s[n + 4] + wdx, ix, iy)) continue;
    put(ix, iy, s[n + 2] + o.d, s[n + 3], s[n + 4]);
  }
}
// mode: undefined = dithered, 'rough' = grainy, 'solid' = flat bands for people, 'gloss' = with a highlight
export function sphere(x, y, z, r, c, mode) {
  const ramp = rampOf(c), p = project(x, y, z), rp = Math.max(r * S, .75);
  let y0 = Math.floor(p.sy - rp), y1 = Math.ceil(p.sy + rp), x0 = Math.floor(p.sx - rp), x1 = Math.ceil(p.sx + rp);
  if (!capture) { y0 = Math.max(Y0, y0); y1 = Math.min(Y0 + H - 1, y1); x0 = Math.max(X0, x0); x1 = Math.min(X0 + W - 1, x1); }
  for (let iy = y0; iy <= y1; iy++) for (let ix = x0; ix <= x1; ix++) {
    const dx = (ix + .5 - p.sx) / rp, dy = (iy + .5 - p.sy) / rp, nn = dx * dx + dy * dy;
    if (nn > 1) continue;
    const nz = Math.sqrt(1 - nn), d = p.d + r * nz;
    let l = clamp(-.55 * dx - .6 * dy + .58 * nz, 0, 1);
    if (mode === 'rough') l += (hash(ix, iy) - .5) * .55;
    if (dy > .35) l = Math.max(l, .12 + dy * .24); // light bouncing off the ground
    let c2;
    if ((mode === 'gloss') && l > .9) c2 = rgb(255, 250, 232);
    else if (mode === 'solid') c2 = ramp[clamp(Math.floor(l * 4 + .85), 1, 4)];
    else c2 = ramp[clamp(Math.floor(l * 4.4 + .2 + (bayerAt(ix, iy) - .5) * .7), 0, 4)];
    put(ix, iy, d, c2, x);
  }
}
export function capsule(a, b, r0, r1, c, mode) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const n = Math.max(1, Math.ceil(len / (Math.min(r0, r1) * .6)));
  for (let k = 0; k <= n; k++) {
    const t = k / n;
    sphere(lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t), lerp(r0, r1, t), c, mode);
  }
}
const STEP = .045;
// a rectangle on one of the two visible vertical faces. side 'y' faces down-left (lit), 'x' down-right
export function face(side, at, a0, a1, z0, z1, colorAt) {
  for (let a = a0; a <= a1; a += STEP) for (let z = z0; z <= z1; z += STEP) {
    const c = colorAt(a, z);
    if (c == null) continue;
    if (side === 'y') plot(a, at, z, c); else plot(at, a, z, c);
  }
}
export function top(x0, y0, x1, y1, z, colorAt) {
  for (let x = x0; x <= x1; x += STEP) for (let y = y0; y <= y1; y += STEP) {
    const c = colorAt(x, y);
    if (c != null) plot(x, y, z, c);
  }
}
export function box(x0, y0, z0, x1, y1, z1, c, seed = 0) {
  const ramp = rampOf(c), longX = x1 - x0 >= y1 - y0;
  const tone = (base, grain) => ramp[clamp(Math.floor(base + (grain - .5) * 1.3), 0, 4)];
  top(x0, y0, x1, y1, z1, (a, b) => tone(3.5, longX ? noise(a * .8 + seed, b * 9) : noise(a * 9, b * .8 + seed)));
  face('y', y1, x0, x1, z0, z1, (a, z) => tone(2.8, noise(a * .8 + seed, z * 9)));
  face('x', x1, y0, y1, z0, z1, (a, z) => tone(1.6, noise(a * .8 + seed, z * 9)));
}
// an upright cylinder: colorAt(angle, z, level) optional
export function drum(x, y, r, z0, z1, c, colorAt, open) {
  const ramp = rampOf(c), da = .035 / Math.max(r, .3);
  for (let a = -Math.PI / 4 - .2; a < Math.PI * .75 + .2; a += da) for (let z = z0; z <= z1; z += STEP) {
    const nx = Math.cos(a), ny = Math.sin(a), lv = clamp(Math.round(2.3 - .7 * nx + .9 * ny), 0, 4);
    plot(x + nx * r, y + ny * r, z, colorAt ? colorAt(a, z, lv) : ramp[lv]);
  }
  if (open) return;
  for (let a = 0; a < 6.283; a += .06) for (let q = 0; q < r; q += STEP) plot(x + Math.cos(a) * q, y + Math.sin(a) * q, z1, ramp[q > r - .09 ? 4 : 3]);
}

/* ---------- shadows and outlines ---------- */
export function castShadow(x, y, z, r, strength = 1, dither = .4) {
  const p = project(x + VIEW.shadow.x * z, y + VIEW.shadow.y * z, 0), rx = r * S * 1.05, ry = rx * SIN + 1;
  if (capture) return;
  const y0 = Math.max(Y0, Math.floor(p.sy - ry)), y1 = Math.min(Y0 + H - 1, Math.ceil(p.sy + ry));
  const x0 = Math.max(X0, Math.floor(p.sx - rx)), x1 = Math.min(X0 + W - 1, Math.ceil(p.sx + rx));
  for (let iy = y0; iy <= y1; iy++) for (let ix = x0; ix <= x1; ix++) {
    const dx = (ix + .5 - p.sx) / rx, dy = (iy + .5 - p.sy) / ry;
    if (dx * dx + dy * dy + (bayerAt(ix, iy) - .5) * dither > 1) continue;
    const i = (iy - Y0) * W + ix - X0;
    if (shadow[i] < strength) shadow[i] = strength;
  }
}
export function shadowBox(x0, y0, x1, y1, z1) {
  for (let x = x0; x <= x1; x += .45) for (let y = y0; y <= y1; y += .45) for (let z = .25; z <= z1; z += .5) castShadow(x, y, z, .45);
}
// only open ground takes a shadow, and only where a lower layer has not already darkened it
function settleShadows(x0 = 0, y0 = 0, x1 = W, y1 = H) {
  for (let iy = y0; iy < y1; iy++) for (let i = iy * W + x0, e = iy * W + x1; i < e; i++) {
    const s = shadow[i];
    if (!s) continue;
    shadow[i] = 0;
    if (zb[i] !== groundZ[i]) continue;
    const was = settledShadow[i];
    if (was >= s) continue;
    settledShadow[i] = s;
    if (was) tint(i, .74, .74, .82);
    else if (s === 1) tint(i, .56, .53, .72);
    else tint(i, .4, .37, .58);
  }
}
// an object darkens its own silhouette against the ground and gets a warm rim over another object
function outline(i) {
  const d = zb[i];
  if (d < -1e8 || d === groundZ[i]) return;
  const a = i - W, b = i + W, c = i - 1, e = i + 1;
  if (zb[a] === groundZ[a] || zb[b] === groundZ[b] || zb[c] === groundZ[c] || zb[e] === groundZ[e]) tint(i, .66, .62, .74);
  else if (d - zb[a] - GRADIENT_Y > EDGE || d - zb[c] > EDGE) {
    const p = pix[i];
    pix[i] = rgb(lerp(p & 255, WARM[0], .28), lerp(p >> 8 & 255, WARM[1], .28), lerp(p >> 16 & 255, WARM[2], .2));
  } else if (zb[e] - d > EDGE || zb[b] - GRADIENT_Y - d > EDGE) tint(i, .72, .69, .8);
}
// soft darkening where things meet the ground
const nearby = [];
for (const r of [2, 4]) for (let k = 0; k < 8; k++) nearby.push(Math.round(Math.cos(k * Math.PI / 4) * r), Math.round(Math.sin(k * Math.PI / 4) * r * .7));
function occlude(x0, y0, x1, y1) {
  const off = Int32Array.from({ length: 16 }, (_, k) => nearby[k * 2 + 1] * W + nearby[k * 2]), z = zb, g = groundZ;
  x0 = Math.max(4, x0); x1 = Math.min(W - 4, x1);
  for (let iy = Math.max(4, y0), end = Math.min(H - 4, y1); iy < end; iy++) for (let i = iy * W + x0, ix = x0; ix < x1; ix++, i++) {
    if (z[i] !== g[i]) continue;
    let hits = 0;
    for (let k = 0; k < 16; k++) { const j = i + off[k]; if (z[j] !== g[j]) hits++; }
    if (!hits) continue;
    if (hits >= 8) tint(i, .6, .56, .72);
    else if (hits / 8 > bayerAt(ix + X0, iy + Y0)) tint(i, .78, .74, .84);
  }
}

/* ---------- layers ---------- */
export const toWorld = () => use(world);
// objects may be drawn before the ground under a neighbouring section, so ground is depth-tested too
export function putGround(ix, iy, d, c) {
  const i = (iy - Y0) * W + ix - X0;
  groundZ[i] = d;
  if (d > zb[i]) { zb[i] = d; pix[i] = c; }
}
// once a section's ground and every object touching it are in place
export function finishSection(b) { settleShadows(b.x0 - X0, b.y0 - Y0, b.x1 - X0, b.y1 - Y0); occlude(b.x0 - X0, b.y0 - Y0, b.x1 - X0, b.y1 - Y0); }
function copy(from, to) { // the part of `from` that `to` looks at
  const dx = to.x0 - from.x0, dy = to.y0 - from.y0;
  for (let y = 0; y < to.h; y++) {
    const a = (y + dy) * from.w + dx, b = a + to.w, o = y * to.w;
    to.pix.set(from.pix.subarray(a, b), o); to.zb.set(from.zb.subarray(a, b), o); to.gz.set(from.gz.subarray(a, b), o); to.settled.set(from.settled.subarray(a, b), o);
  }
}
// the camera's top left corner in whole world pixels. True when the ambient layer no longer covers the view
export function look(x, y) {
  view.x = x; view.y = y;
  frame.x0 = x - PAD; frame.y0 = y - PAD;
  return !ambient.valid || Math.abs(ambient.x0 + MARGIN - x) > MARGIN - PAD || Math.abs(ambient.y0 + MARGIN - y) > MARGIN - PAD;
}
export function beginAmbient() {
  ambient.x0 = clamp(view.x - MARGIN, world.x0, world.x0 + world.w - ambient.w); ambient.y0 = clamp(view.y - MARGIN, world.y0, world.y0 + world.h - ambient.h);
  copy(world, ambient); use(ambient); ambient.valid = true;
}
export function endAmbient() {
  settleShadows();
  for (let iy = 1; iy < H - 1; iy++) for (let i = iy * W + 1, e = i + W - 2; i < e; i++) outline(i);
}
export function beginActors() { copy(ambient, frame); use(frame); drawn.fill(0); hiddenPlayer.length = 0; }
export function endActors() {
  settleShadows();
  for (let i = W + 1; i < N - W - 1; i++) if (drawn[i]) outline(i);
  // where something stands in front of the player, a violet checker keeps them findable
  for (const i of hiddenPlayer) {
    if (drawn[i] === 2 || drawn[i] === 3) continue;
    drawn[i] = 3;
    if ((i % W + X0 + (i / W | 0) + Y0) & 1) pix[i] = rgb(70, 52, 104);
  }
}
export function dot(ix, iy, c) {
  const i = at(Math.floor(ix), Math.floor(iy));
  if (i >= 0) pix[i] = c;
}
// how much of the player is on show, for tests: { seen, hidden } in pixels
export function playerPixels() {
  let seen = 0, hidden = 0;
  for (let i = 0; i < N; i++) { if (drawn[i] === 2) seen++; else if (drawn[i] === 3) hidden++; }
  return { seen, hidden };
}
// pixels in the current view with nothing painted on them, for tests
export function blanks() { let n = 0; for (let i = 0; i < N; i++) if (groundZ[i] === NOTHING && zb[i] === NOTHING) n++; return n; }

// Low-resolution software renderer: orthographic projection, depth buffer, hue-shifted ramps, ordered
// dither, projected shadows and depth-buffer outlines.
// Adapted from Pixel Plays engine.js, Copyright (c) 2026 Amir Mushich, MIT. See THIRD_PARTY_NOTICES.md.
// KONERU changes: ES module, a scrolling camera over a baked world, three cached surfaces, outlines limited to
// actors, shadow de-duplication, sunken ground, sprite capture and the hidden-player silhouette.
import { VIEW } from './config.js';
import { LOOK } from './look.js';

/* ---------- surfaces ----------
   Everything is drawn in world pixels: (0, 0) is a fixed spot in the village and never moves, so dither and
   grain stay glued to the ground when the camera travels. A surface is a window on to that plane.
     world    the whole place, baked once in sections. Each place owns one; enter() chooses which is on show
     ambient  the camera's view plus a margin, redrawn at 8 fps
     frame    exactly what the camera sees, redrawn every frame with the people on top
   The names below always point at the surface being drawn into. */
export let S = VIEW.SCALE, FINE = 1; // FINE: pixels of the picture for each game pixel. A look can ask for a finer picture of the same world
export const WORLD = { ...VIEW.world }; // the rectangle of the place on show, in world pixels
const SIN = .5, COS = Math.sqrt(3) / 2;
export const R2 = Math.SQRT2;
export let OX = 180, OY = 153;
const COOL = [46, 38, 84], WARM = [255, 232, 180];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16), SIEVE = [...BAYER]; // BAYER grains colours together; SIEVE is for fading one picture into another
// put a look on; or only while fn runs, which is how a place is built in its own look whatever is on the screen
export function wear(look) { Object.assign(LOOK, look); if (LOOK.fine !== FINE) { FINE = LOOK.fine; S = VIEW.SCALE * FINE; OX = 180 * FINE; OY = 153 * FINE; GRADIENT_Y = COS / (S * SIN); } SIEVE.forEach((v, k) => { BAYER[k] = LOOK.dither ? v : .5; }); const edge = LOOK.dither ? GRAINY : LEAFY; if (edge !== rim) { rim = edge; pools.length = 0; } }
export function wearing(look, fn) { const was = { ...LOOK }; wear(look); try { return fn(); } finally { wear(was); } }
let GRADIENT_Y = COS / (S * SIN), MARGIN = 14; const EDGE = .28, NOTHING = -1e9;
const PAD = 2; // hidden rims: outlines read their neighbours, and the ambient layer outlives small camera moves

export function surface(x0, y0, w, h) {
  const n = w * h;
  return { x0, y0, w, h, pix: new Uint32Array(n), zb: new Float32Array(n).fill(NOTHING), gz: new Float32Array(n).fill(NOTHING), cast: new Uint8Array(n), settled: new Uint8Array(n) };
}
export let W = 0, H = 0, X0 = 0, Y0 = 0, pix = null, zb = null, groundZ = null;
let N = 0, shadow = null, settledShadow = null; // shadows being cast, and shadows already painted by a lower layer
function use(s) { W = s.w; H = s.h; X0 = s.x0; Y0 = s.y0; N = W * H; pix = s.pix; zb = s.zb; groundZ = s.gz; shadow = s.cast; settledShadow = s.settled; }
let both = null, rows = null, kit = null, kits = [], castTop = 0, castEnd = 0; // rows: which lines the actors touched. castTop to castEnd: the lines that took a shadow
let world = null, ambient = null, frame = null, drawn = null; // drawn: pixels owned by the actor layer (2 = the player)
export let image = null;
// the size of the camera's view, in game pixels
const NOWHERE = { x: 0, y: 0, w: 0, h: 0 };
export let view = NOWHERE;
export function resize(w, h) {
  const key = w + ' ' + h + ' ' + FINE; if (kit && kit.key === key) return; if (kit) Object.assign(kit, { ambient, frame, image, drawn, rows, both, riders, stills });
  // two are kept, one for each way of drawing, so that going from one to the other makes nothing new
  const was = kits.find(k => k.key === key); MARGIN = 14 * FINE; if (was) { kit = was; ({ view, ambient, frame, image, drawn, rows, both, riders, stills } = was); return; }
  view = { x: 0, y: 0, w, h }; riders = []; stills = new Map();
  // these two share their memory, so that one can be laid over the other every frame without making any garbage
  const a = [w + MARGIN * 2, h + MARGIN * 2], f = [w + PAD * 2, h + PAD * 2], n = a[0] * a[1], all = both = surface(0, 0, n + f[0] * f[1], 1);
  const cut = (from, to, [w, h]) => ({ x0: 0, y0: 0, w, h, ...Object.fromEntries(['pix', 'zb', 'gz', 'cast', 'settled'].map(k => [k, all[k].subarray(from, to)])) });
  ambient = cut(0, n, a); ambient.valid = false; frame = cut(n, all.w, f);
  image = new ImageData(new Uint8ClampedArray(all.pix.buffer, n * 4, f[0] * f[1] * 4), frame.w, frame.h);
  drawn = new Uint8Array(frame.w * frame.h); rows = new Uint8Array(frame.h);
  kit = { key, view }; kits = [kit, ...kits.filter(k => k.key.endsWith(' ' + (3 - FINE)))].slice(0, 2);
}
export const lighten = () => { kits = kits.filter(k => k === kit); }; // let the other one go
export const present = ctx => ctx.putImageData(image, -PAD, -PAD);
/* ---------- riders ----------
   Whatever the camera travels with (Vinay, the bus) is drawn on a small surface of its own, standing on whole pixels so that
   its shape never shimmers, and that surface is then laid over the picture at its exact place, between pixels. The world
   under it slides just as smoothly. Without this, one of the two always trembles against the other. */
let riders = [];
export function snapped(x, y, z) { // the nearest spot that stands exactly on a pixel: how far to move, and how far off that is
  const p = project(x, y, z), ex = p.sx - (Math.floor(p.sx / FINE) + .5) * FINE, ey = p.sy - (Math.floor(p.sy / FINE) + .5) * FINE, u = -ex / S, v = -ey / (S * SIN);
  return { x: (u + v) / R2, y: (v - u) / R2, ex, ey, sx: p.sx - ex, sy: p.sy - ey };
}
// box: [left, top, right, bottom] in world pixels. off: how far the true place is from the drawn one
export const rider = k => riders[k];
// soft: somebody who walks with Vinay. Where they hide him, no checker is drawn over them
export function ride(k, box, off, draw, soft = false) {
  const x0 = frame.x0 + (Math.floor((box[0] - frame.x0) / 4) * 4), y0 = frame.y0 + (Math.floor((box[1] - frame.y0) / 4) * 4), w = Math.ceil((box[2] - x0) / 4) * 4, h = Math.ceil((box[3] - y0) / 4) * 4;
  let r = riders[k]; if (!r || r.w !== w || r.h !== h) { const s = surface(0, 0, w, h); r = riders[k] = { ...s, mask: new Uint8Array(w * h), lines: new Uint8Array(h), art: new ImageData(w, h) }; }
  r.x0 = x0; r.y0 = y0; r.off = off; r.on = true; r.soft = soft; r.zb.fill(NOTHING); r.gz.fill(NOTHING); r.mask.fill(0); r.lines.fill(0);
  const a = Math.max(0, frame.x0 - x0), b = Math.min(w, frame.x0 + frame.w - x0); // what stands there already, for its depth
  if (b > a) for (let y = 0; y < h; y++) { const fy = y + y0 - frame.y0; if (fy < 0 || fy >= frame.h) continue; const o = fy * frame.w + x0 - frame.x0; r.pix.set(frame.pix.subarray(o + a, o + b), y * w + a); r.zb.set(frame.zb.subarray(o + a, o + b), y * w + a); r.gz.set(frame.gz.subarray(o + a, o + b), y * w + a); }
  const was = drawn, lines = rows; drawn = r.mask; rows = r.lines; use(r); hiddenPlayer.length = 0; unlit = true; lineless = false; draw(); unlit = false; const clear = LOOK.clear && !LOOK.clear.plain && LOOK.clear; if (clear) clear.begin(drawn);
  const bare = clear && clear.bare; if ((!bare || k === 0) && !(bare && lineless)) for (let iy = 1; iy < H - 1; iy++) if (rows[iy]) for (let i = iy * W + 1, e = i + W - 2; i < e; i++) if (drawn[i]) { if (clear && !bare && drawn[i] === 2) clear.rim(i, drawn); else if (drawn[i] !== 4 && drawn[i] !== 6) outline(i); }
  const f = riders[0]; if (k && f && f.on && f.soft) for (let n = hiddenPlayer.length - 1; n >= 0; n--) { const i = hiddenPlayer[n], x = i % w + x0 - f.x0, y = (i / w | 0) + y0 - f.y0; if (x >= 0 && y >= 0 && x < f.w && y < f.h && f.mask[y * f.w + x]) { hiddenPlayer[n] = hiddenPlayer[hiddenPlayer.length - 1]; hiddenPlayer.pop(); } }
  veilPlayer(); drawn = was; rows = lines; use(frame);
  if (b > a) for (let y = 0; y < h; y++) { const fy = y + y0 - frame.y0; if (fy < 0 || fy >= frame.h) continue; const o = fy * frame.w + x0 - frame.x0; for (let x = a; x < b; x++) if (r.mask[y * w + x] === 1 || r.mask[y * w + x] === 2 || r.mask[y * w + x] === 6) frame.zb[o + x] = r.zb[y * w + x]; }
}
export function shadowsOf(draw) { blind = true; draw(); blind = false; } // on the ground of the picture itself
export const onRiders = paint => { for (const r of riders) if (r && r.on) { use(r); paint(riders.indexOf(r)); } use(frame); }; // light, fades
export const dropRiders = () => { for (const r of riders) if (r) r.on = false; };
// each one as a picture and its exact place, in world pixels
export function lifted() {
  return riders.filter(r => r && r.on).map(r => { const out = new Uint32Array(r.art.data.buffer); for (let i = 0; i < out.length; i++) out[i] = r.mask[i] ? r.pix[i] : 0; return { art: r.art, x: r.x0 + r.off.ex, y: r.y0 + r.off.ey, w: r.w, h: r.h }; });
}
function flatten() { for (const r of riders) if (r && r.on) for (let y = 0, i = 0; y < r.h; y++) for (let x = 0; x < r.w; x++, i++) { const fx = x + r.x0 - frame.x0, fy = y + r.y0 - frame.y0; if (r.mask[i] && fx >= 0 && fy >= 0 && fx < frame.w && fy < frame.h) frame.pix[fy * frame.w + fx] = r.pix[i]; } }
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
// A colour is asked for again and again, so it carries its own shades. One written out in place finds them by its value
const ramps = new Map();
const mix = (c, m, t, k) => rgb(lerp(c[0] * m, t[0], k), lerp(c[1] * m, t[1], k), lerp(c[2] * m, t[2], k));
export function rampOf(c) {
  if (c.ramp) return c.ramp;
  const [r, g, b] = c, whole = (r & 255) === r && (g & 255) === g && (b & 255) === b, key = whole ? r | g << 8 | b << 16 : -1;
  let out = whole && ramps.get(key);
  if (!out) {
    out = [mix(c, .4, COOL, .34), mix(c, .62, COOL, .18), mix(c, .84, COOL, .05), mix(c, 1, WARM, 0), mix(c, 1.1, WARM, .22)];
    if (whole) { if (ramps.size > 4000) ramps.clear(); ramps.set(key, out); }
  }
  return c.ramp = out;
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
let capture = null, actor = 0, dimmed = null, blind = false, unlit = false; // blind: only shadows are drawn. unlit: everything but shadows
const hiddenPlayer = [];
// records what fn draws as [ix, iy, depth, colour, worldX] instead of drawing it
export function captured(fn) { capture = []; fn(); const out = capture; capture = null; return out; }
// Something that seldom changes, drawn among the people. `sign` says how it stands now: while that stays the same,
// what was drawn the first time is laid down again, pixel for pixel, with its shadows. While it moves it is simply drawn
let stills = new Map(), casts = null;
export function still(key, sign, draw) {
  if (blind || unlit || capture || dimmed || actor === 2) return draw(); key = LOOK.id + key;
  let s = stills.get(key); if (!s) stills.set(key, s = { sign: null, art: null, casts: null });
  if (s.sign !== sign) { s.sign = sign; s.art = null; return draw(); }
  if (!s.art) {
    capture = []; casts = []; draw(); const all = capture, near = new Map(); s.casts = casts; capture = casts = null;
    for (let n = 0; n < all.length; n += 5) { const k = (all[n] + 32768) * 65536 + all[n + 1] + 32768, was = near.get(k); if (was === undefined || all[n + 2] > Math.fround(all[was + 2])) near.set(k, n); }
    const at = [...near.values()]; s.art = { at: Int16Array.from({ length: at.length * 2 }, (_, k) => all[at[k >> 1] + (k & 1)]), d: Float64Array.from(at, n => all[n + 2]), c: Uint32Array.from(at, n => all[n + 3]) };
  }
  const { at, d, c } = s.art;
  for (let n = 0; n < d.length; n++) {
    const ix = at[n * 2] - X0, iy = at[n * 2 + 1] - Y0; if (ix < 0 || iy < 0 || ix >= W || iy >= H) continue;
    const i = iy * W + ix; if (d[n] <= zb[i]) continue;
    zb[i] = d[n]; pix[i] = c[n]; if (actor) { drawn[i] = actor; rows[iy] = 1; }
  }
  for (const [f, a] of s.casts) f(...a);
}
// what a rule says about a spot in the world that never changes, worked out once. rect: where it can be asked
export function remember(rect, rule) {
  let kept = null; return (ix, iy) => { const x = ix - rect.x, y = iy - rect.y; if (x < 0 || y < 0 || x >= rect.w || y >= rect.h) return rule(ix, iy); if (!kept) kept = new Float64Array(rect.w * rect.h).fill(-1); const i = y * rect.w + x; return kept[i] < 0 ? kept[i] = rule(ix, iy) : kept[i]; };
}
export function asActor(id, fn) { actor = id; fn(); actor = 0; }
export function unlined(fn) { const was = actor; if (was === 1) actor = 6; else lineless = true; fn(); actor = was; } // somebody painted, who has a line of their own already
// everything fn draws is darkened, for rooms and corners out of the light
export function dim(rgbMul, fn) { const was = dimmed; dimmed = rgbMul; fn(); dimmed = was; }
const darker = (c, m) => rgb((c & 255) * m[0], (c >> 8 & 255) * m[1], (c >> 16 & 255) * m[2]);
export function put(ix, iy, d, c, wx) { // world pixels
  if (blind) return;
  if (dimmed) c = darker(c, dimmed);
  if (capture) { capture.push(ix, iy, d, c, wx); return; }
  ix -= X0; iy -= Y0;
  if (ix < 0 || iy < 0 || ix >= W || iy >= H) return;
  const i = iy * W + ix;
  if (actor === 2) hiddenPlayer.push(i);
  if (d <= zb[i]) return;
  zb[i] = d; pix[i] = c;
  if (actor) { drawn[i] = actor; rows[iy] = 1; }
}
// one dot at a place in the world. Whatever is set down dot by dot was spaced for Classic, so a finer picture may ask for wider dots
export function plot(x, y, z, c) {
  const u = (x - y) / R2, v = (x + y) / R2, ix = Math.floor(OX + u * S), iy = Math.floor(OY + (v * SIN - z * COS) * S), d = v * COS + z * SIN; put(ix, iy, d, c, x);
  if (LOOK.dot > 1) { put(ix + 1, iy, d, c, x); put(ix, iy + 1, d, c, x); put(ix + 1, iy + 1, d, c, x); }
}
// always a single pixel, for what is close enough together to have no holes at any fineness
export function fleck(x, y, z, c) {
  const u = (x - y) / R2, v = (x + y) / R2;
  put(Math.floor(OX + u * S), Math.floor(OY + (v * SIN - z * COS) * S), v * COS + z * SIN, c, x);
}
// a flat pixel picture facing the camera; '.' is clear. Rows are centred on the point
export function stamp(x, y, z, rows, colors, lift = .1) {
  const p = project(x, y, z), w = rows[0].length, k = LOOK.dot;
  rows.forEach((row, j) => { for (let i = 0; i < w; i++) if (row[i] !== '.') for (let b = 0; b < k; b++) for (let a = 0; a < k; a++) put(Math.floor(p.sx) + (i - (w >> 1)) * k + a, Math.floor(p.sy) + (j - (rows.length >> 1)) * k + b, p.d + lift, colors[row[i]], x); });
}
// the same sprite with only the nearest thing at each pixel, which is all that can ever be seen of it
export function thin(s) {
  const best = new Map(); for (let n = 0; n < s.length; n += 5) { const k = s[n] * 4096 + s[n + 1], was = best.get(k); if (was === undefined || s[n + 2] > s[was + 2]) best.set(k, n); }
  const out = []; for (const n of best.values()) out.push(s[n], s[n + 1], s[n + 2], s[n + 3], s[n + 4]); return out;
}
// shifts captured pixels by whole pixels; keep(worldX, ix, iy) can dissolve part of the sprite
export function drawSprite(s, wdx, wdy, wdz = 0, keep) {
  if (blind) return;
  const o = project(wdx, wdy, wdz), dx = Math.round(o.sx - OX), dy = Math.round(o.sy - OY);
  if (!keep && !dimmed && !capture && actor !== 2) { // the usual case, without a call for every pixel
    const ax = dx - X0, ay = dy - Y0;
    for (let n = 0; n < s.length; n += 5) {
      const ix = s[n] + ax, iy = s[n + 1] + ay; if (ix < 0 || iy < 0 || ix >= W || iy >= H) continue;
      const i = iy * W + ix, d = s[n + 2] + o.d; if (d <= zb[i]) continue;
      zb[i] = d; pix[i] = s[n + 3]; if (actor) { drawn[i] = actor; rows[iy] = 1; }
    }
    return;
  }
  for (let n = 0; n < s.length; n += 5) {
    const ix = s[n] + dx, iy = s[n + 1] + dy;
    if (keep && !keep(s[n + 4] + wdx, ix, iy)) continue;
    put(ix, iy, s[n + 2] + o.d, s[n + 3], s[n + 4]);
  }
}
// mode: undefined = dithered, 'rough' = grainy, 'solid' = flat bands for people, 'gloss' = with a highlight
export function sphere(x, y, z, r, c, mode) {
  if (blind) return;
  const ramp = rampOf(c), p = project(x, y, z), rp = Math.max(r * S, .75);
  let y0 = Math.floor(p.sy - rp), y1 = Math.ceil(p.sy + rp), x0 = Math.floor(p.sx - rp), x1 = Math.ceil(p.sx + rp);
  if (!capture) { y0 = Math.max(Y0, y0); y1 = Math.min(Y0 + H - 1, y1); x0 = Math.max(X0, x0); x1 = Math.min(X0 + W - 1, x1); }
  for (let iy = y0; iy <= y1; iy++) for (let ix = x0; ix <= x1; ix++) {
    const dx = (ix + .5 - p.sx) / rp, dy = (iy + .5 - p.sy) / rp, nn = dx * dx + dy * dy;
    if (nn > 1) continue;
    const nz = Math.sqrt(1 - nn), d = p.d + r * nz;
    let l = clamp(-.55 * dx - .6 * dy + .58 * nz, 0, 1);
    if (mode === 'rough') l += (hash(ix, iy) - .5) * .55 * LOOK.grain;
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
    if (side === 'y') fleck(a, at, z, c); else fleck(at, a, z, c);
  }
}
export function top(x0, y0, x1, y1, z, colorAt) {
  for (let x = x0; x <= x1; x += STEP) for (let y = y0; y <= y1; y += STEP) {
    const c = colorAt(x, y);
    if (c != null) fleck(x, y, z, c);
  }
}
export function box(x0, y0, z0, x1, y1, z1, c, seed = 0) {
  if (LOOK.art && LOOK.art.block) return LOOK.art.block(x0, y0, z0, x1, y1, z1, c, seed);
  const ramp = rampOf(c), longX = x1 - x0 >= y1 - y0;
  const tone = (base, grain) => ramp[clamp(Math.floor(base + (grain - .5) * 1.3 * LOOK.grain), 0, 4)];
  top(x0, y0, x1, y1, z1, (a, b) => tone(3.5, longX ? noise(a * .8 + seed, b * 9) : noise(a * 9, b * .8 + seed)));
  face('y', y1, x0, x1, z0, z1, (a, z) => tone(2.8, noise(a * .8 + seed, z * 9)));
  face('x', x1, y0, y1, z0, z1, (a, z) => tone(1.6, noise(a * .8 + seed, z * 9)));
}
// an upright cylinder: colorAt(angle, z, level) optional
export function drum(x, y, r, z0, z1, c, colorAt, open) {
  const ramp = rampOf(c), da = .035 / Math.max(r, .3);
  for (let a = -Math.PI / 4 - .2; a < Math.PI * .75 + .2; a += da) for (let z = z0; z <= z1; z += STEP) {
    const nx = Math.cos(a), ny = Math.sin(a), lv = clamp(Math.round(2.3 - .7 * nx + .9 * ny), 0, 4);
    fleck(x + nx * r, y + ny * r, z, colorAt ? colorAt(a, z, lv) : ramp[lv]);
  }
  if (open) return;
  for (let a = 0; a < 6.283; a += .06) for (let q = 0; q < r; q += STEP) plot(x + Math.cos(a) * q, y + Math.sin(a) * q, z1, ramp[q > r - .09 ? 4 : 3]);
}

/* ---------- shadows and outlines ---------- */
let floor = 0; // how high the ground is that shadows fall on just now: below nothing, for somebody walking down steps
export const onFloor = z => { floor = z; };
export function castShadow(x, y, z, r, strength = 1, dither = .4) {
  if (unlit) return;
  if (capture) { if (casts) casts.push([castShadow, [x, y, z, r, strength, dither]]); return; }
  const h = floor && z ? z - floor : z, p = project(x + VIEW.shadow.x * h, y + VIEW.shadow.y * h, floor), rx = r * S * 1.05, ry = rx * SIN + 1;
  const y0 = Math.max(Y0, Math.floor(p.sy - ry)), y1 = Math.min(Y0 + H - 1, Math.ceil(p.sy + ry));
  const x0 = Math.max(X0, Math.floor(p.sx - rx)), x1 = Math.min(X0 + W - 1, Math.ceil(p.sx + rx));
  castTop = Math.min(castTop, y0 - Y0); castEnd = Math.max(castEnd, y1 - Y0 + 1);
  for (let iy = y0; iy <= y1; iy++) for (let ix = x0; ix <= x1; ix++) {
    const dx = (ix + .5 - p.sx) / rx, dy = (iy + .5 - p.sy) / ry;
    if (dx * dx + dy * dy + (bayerAt(ix, iy) - .5) * dither > 1) continue;
    const i = (iy - Y0) * W + ix - X0;
    if (shadow[i] < strength) shadow[i] = strength;
  }
}
// the shadow of a plain box (light falls towards +x and -y), worked out for each ground pixel. For big things that move
export function boxShadow(x0, y0, x1, y1, h) {
  if (unlit) return;
  if (casts) { casts.push([boxShadow, [x0, y0, x1, y1, h]]); return; }
  const sx = VIEW.shadow.x, sy = VIEW.shadow.y, a = project(x0, y1, 0), b = project(x1 + sx * h, y0 + sy * h, 0), c = project(x0, y0 + sy * h, 0), d = project(x1 + sx * h, y1, 0);
  const l = Math.max(X0, Math.floor(a.sx)), r = Math.min(X0 + W - 1, Math.ceil(b.sx)), t = Math.max(Y0, Math.floor(c.sy)), e = Math.min(Y0 + H - 1, Math.ceil(d.sy));
  castTop = Math.min(castTop, t - Y0); castEnd = Math.max(castEnd, e - Y0 + 1);
  for (let iy = t; iy <= e; iy++) for (let ix = l; ix <= r; ix++) {
    const g = unproject(ix + .5, iy + .5), low = Math.max(0, (g.x - x1) / sx, (g.y - y0) / sy), high = Math.min(h, (g.x - x0) / sx, (g.y - y1) / sy);
    if (low <= high) { const i = (iy - Y0) * W + ix - X0; if (shadow[i] < 1) shadow[i] = 1; }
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
let lineless = false, drawnHere = true; // people and moving things, rather than the scenery
// an object darkens its own silhouette against the ground and gets a warm rim over another object
function outline(i) {
  const d = zb[i];
  if (d < -1e8 || d === groundZ[i]) return;
  if (LOOK.art && !drawnHere) return LOOK.art.edge(i);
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
  const off = Int32Array.from({ length: 16 }, (_, k) => (nearby[k * 2 + 1] * W + nearby[k * 2]) * FINE), z = zb, g = groundZ;
  const rim = 4 * FINE; x0 = Math.max(rim, x0); x1 = Math.min(W - rim, x1);
  for (let iy = Math.max(rim, y0), end = Math.min(H - rim, y1); iy < end; iy++) for (let i = iy * W + x0, ix = x0; ix < x1; ix++, i++) {
    if (z[i] !== g[i]) continue;
    let hits = 0;
    for (let k = 0; k < 16; k++) { const j = i + off[k]; if (z[j] !== g[j]) hits++; }
    if (!hits) continue;
    if (hits >= 8) tint(i, .6, .56, .72);
    else if (hits / 8 > bayerAt(ix + X0, iy + Y0)) tint(i, .78, .74, .84);
  }
}

/* ---------- layers ---------- */
export const into = s => use(s); // bake into a place, whether or not it is on show
export function enter(s, same = false) { world = s; if (!same) stills.clear(); Object.assign(WORLD, { x: s.x0, y: s.y0, w: s.w, h: s.h }); if (ambient && !(same && ambient.of === s)) ambient.valid = false; }
// objects may be drawn before the ground under a neighbouring section, so ground is depth-tested too
export function putGround(ix, iy, d, c) {
  const i = (iy - Y0) * W + ix - X0;
  groundZ[i] = d;
  if (d > zb[i]) { zb[i] = d; pix[i] = c; }
}
// once a section's ground and every object touching it are in place
// what a rule says about the light at each spot, laid over what has been built. A pixel's place is found again from its depth
export function paintLight(rule, b) {
  for (let iy = b.y0 - Y0; iy < b.y1 - Y0; iy++) for (let ix = b.x0 - X0; ix < b.x1 - X0; ix++) {
    const i = iy * W + ix, d = zb[i]; if (d < -1e8) continue; const a = (iy + Y0 + .5 - OY) / S, z = d === groundZ[i] ? 0 : d * SIN - a * COS, v = a * SIN + d * COS, u = (ix + X0 + .5 - OX) / S, m = rule((u + v) / R2, (v - u) / R2, z, ix + X0, iy + Y0);
    if (m) tint(i, m[0], m[1], m[2]);
  }
}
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
  return !ambient.valid || ambient.of !== world || Math.abs(ambient.x0 + MARGIN - x) > MARGIN - PAD || Math.abs(ambient.y0 + MARGIN - y) > MARGIN - PAD;
}
export function beginAmbient() {
  ambient.x0 = clamp(view.x - MARGIN, world.x0, world.x0 + world.w - ambient.w); ambient.y0 = clamp(view.y - MARGIN, world.y0, world.y0 + world.h - ambient.h);
  copy(world, ambient); use(ambient); ambient.valid = true; ambient.of = world; castTop = H; castEnd = 0;
}
export function endAmbient() {
  settleShadows(0, castTop, W, castEnd); if (LOOK.art && LOOK.art.edge === null) return; drawnHere = false;
  for (let iy = 1; iy < H - 1; iy++) for (let i = iy * W + 1, e = i + W - 2; i < e; i++) outline(i);
  drawnHere = true;
}
export function beginActors() {
  const dx = frame.x0 - ambient.x0, dy = frame.y0 - ambient.y0, start = ambient.w * ambient.h, { pix, zb, gz, settled } = both;
  for (let y = 0; y < frame.h; y++) { const a = (y + dy) * ambient.w + dx, b = a + frame.w, o = start + y * frame.w; pix.copyWithin(o, a, b); zb.copyWithin(o, a, b); gz.copyWithin(o, a, b); settled.copyWithin(o, a, b); }
  use(frame); drawn.fill(0); rows.fill(0); castTop = H; castEnd = 0; hiddenPlayer.length = 0;
}
export function endActors() {
  settleShadows(0, castTop, W, castEnd);
  for (let iy = 1; iy < H - 1; iy++) if (rows[iy]) for (let i = iy * W + 1, e = i + W - 2; i < e; i++) if (drawn[i] && drawn[i] !== 6) outline(i);
  veilPlayer();
}
// where something stands in front of the player, a violet checker keeps them findable
function veilPlayer() {
  const ghost = LOOK.art && LOOK.art.ghost || rgb(70, 52, 104);
  for (const i of hiddenPlayer) {
    if (drawn[i] === 2 || drawn[i] === 3) continue;
    drawn[i] = 3;
    if ((i % W + X0 + (i / W | 0) + Y0) & 1) pix[i] = ghost;
  }
}
/* ---------- light and transitions, laid over the finished frame ---------- */
// mul: what the whole picture is multiplied by. lights: [{ x, y (world pixels), r, mul }] pools of lamplight with dithered rims
// Pixels no lamp reaches go through three small tables; only the rows and columns a lamp covers are worked out one by one
const OPAQUE = 255 << 24, LEVELS = 6, TABLE = 768; let tables = new Int32Array(TABLE * LEVELS * 8), made = [], under = new Uint32Array(0); // for each level of light: what every value of red, green and blue becomes, already in its place
function fill(k, r, g, b) { // tables that would come out the same as last time are kept
  const was = made[k]; if (was) { if (was[0] === r && was[1] === g && was[2] === b) return; was[0] = r; was[1] = g; was[2] = b; } else made[k] = [r, g, b];
  if (tables.length < (k + 1) * TABLE) { const t = new Int32Array((k + LEVELS * 4) * TABLE); t.set(tables); tables = t; }
  for (let v = 0, o = k * TABLE; v < 256; v++, o++) { tables[o] = Math.min(255, v * r); tables[o + 256] = Math.min(255, v * g) << 8; tables[o + 512] = Math.min(255, v * b) << 16; }
}
// how brightly a lamp falls on one spot of the world: 0 not at all, 5 in full. The edge between the steps is grainy, or torn like grass
const GRAINY = Float32Array.from({ length: 4096 }, (_, k) => SIEVE[(k >> 6 & 3) * 4 + (k & 3)]), LEAFY = (() => { // soft lobes lying flat on the ground, the same again every 64 pixels each way
  const lobes = (x, y, w, h, seed) => { const ix = Math.floor(x), iy = Math.floor(y), a = x - ix, b = y - iy, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b), c = (i, j) => hash((ix + i) % w + seed, (iy + j) % h); return (c(0, 0) * (1 - u) + c(1, 0) * u) * (1 - v) + (c(0, 1) * (1 - u) + c(1, 1) * u) * v; };
  return Float32Array.from({ length: 4096 }, (_, k) => .5 + (lobes((k & 63) / 16, (k >> 6) / 8, 4, 8, 3) - .5) * 1.1 + (lobes((k & 63) / 4, (k >> 6) / 2, 16, 32, 40) - .5) * .5);
})(); let rim = GRAINY;
const level = (far, r, wx, wy) => { const v = (1 - Math.sqrt(far) / r) * 8.5 + rim[(wy / FINE & 63) << 6 | wx / FINE & 63] | 0; return v > 5 ? 5 : v < 0 ? 0 : v; };
// most lamps stand still and burn evenly, so the shape of their light is kept from one frame to the next
const pools = [];
function poolOf(n, l) {
  let p = pools[n]; if (!p) p = pools[n] = { x: 0, y: 0, r: -1, map: null }; const same = p.x === l.x && p.y === l.y && p.r === l.r;
  if (pix !== frame.pix) return same ? p.map : null;
  if (!same) { p.x = l.x; p.y = l.y; p.r = l.r; p.map = null; return null; }
  if (!p.map) {
    const x0 = Math.floor(l.x - l.r) - 1, y0 = Math.floor(l.y - l.r / 1.5) - 1, w = Math.ceil(l.r * 2) + 4, h = Math.ceil(l.r * 2 / 1.5) + 4, at = new Uint8Array(w * h), rr = l.r * l.r;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = x + x0 - l.x, dy = (y + y0 - l.y) * 1.5, far = dx * dx + dy * dy; if (far < rr) at[y * w + x] = level(far, l.r, x + x0, y + y0); }
    p.map = { x0, y0, w, h, at };
  }
  return p.map;
}
// one lamp on one row: `from` is that row before any light, P what the lamps so far have made of it. The brighter lamp wins
function shine(P, from, t, first, row, a, z, l, dyy, wy, map) {
  const lx = l.x, r = l.r, rr = r * r, at = map && map.at, shift = map ? (wy - map.y0) * map.w - map.x0 + X0 : 0;
  for (let ix = a; ix < z; ix++) {
    let v; if (at) v = at[ix + shift]; else { const d = ix + X0 - lx, far = d * d + dyy; if (far >= rr) continue; v = level(far, r, ix + X0, wy); }
    if (v === 0) continue;
    const c = from[ix], o = first + v * TABLE, was = P[row + ix], r1 = t[o + (c & 255)], g1 = t[o + 256 + (c >> 8 & 255)], b1 = t[o + 512 + (c >> 16 & 255)], r0 = was & 255, g0 = was & 65280, b0 = was & 16711680;
    P[row + ix] = (r1 > r0 ? r1 : r0) | (g1 > g0 ? g1 : g0) | (b1 > b0 ? b1 : b0) | OPAQUE;
  }
}
// lamps of one colour are joined first, the brightest at each spot, and laid over once: the same picture for a fraction of the work
let joined = new Uint8Array(0);
function join(l, dy, wy, a, z, map) {
  const lx = l.x, r = l.r, rr = r * r, dyy = dy * dy, at = map && map.at, shift = map ? (wy - map.y0) * map.w - map.x0 + X0 : 0;
  for (let ix = a; ix < z; ix++) {
    let v; if (at) v = at[ix + shift]; else { const d = ix + X0 - lx, far = d * d + dyy; if (far >= rr) continue; v = level(far, r, ix + X0, wy); }
    if (v > joined[ix]) joined[ix] = v;
  }
}
// Lamps that have stood still for a while are worked out together, once: for each spot of the world, which table its colour goes
// through. It is built a few rows a frame, and gives what laying them over one by one gives. A lamp that has ever moved stays out
export const laid = { made: [], who: '', bed: null };
function settled(mul, lights) {
  if (pix === frame.pix) {
    const who = `${lights.length} ${FINE} ${LOOK.dot} ${rim === GRAINY} ${mul}`; if (who !== laid.who) { laid.who = who; laid.made = []; laid.bed = null; }
    if (laid.made.length && lights.filter((l, n) => laid.made[n].x !== l.x || laid.made[n].y !== l.y).length > 3) { laid.made = []; laid.bed = null; } // another place
    lights.forEach((l, n) => { const m = laid.made[n]; if (!m) { laid.made[n] = { x: l.x, y: l.y, r: l.r, mul: l.mul, still: 0, moves: false }; return; }
      if (m.x !== l.x || m.y !== l.y) m.moves = true; if (m.moves || m.r !== l.r || m.mul.some((v, i) => v !== l.mul[i])) { m.x = l.x; m.y = l.y; m.r = l.r; m.mul = l.mul; if (m.still >= STILL) laid.bed = null; m.still = 0; } else m.still++; });
    const still = laid.made.map((m, n) => m.still >= STILL ? n : -1).filter(n => n >= 0), key = still.join();
    if (still.length < 2) laid.bed = null; else if (!laid.bed || laid.bed.key !== key) laid.bed = bedOf(mul, still.map(n => laid.made[n]), key, still);
    if (laid.bed && laid.bed.row < laid.bed.h) lay(laid.bed);
  }
  return laid.bed && laid.bed.row >= laid.bed.h && !laid.bed.full ? laid.bed : null;
}
const STILL = 20, ROWS = 24, MOST = 1500;
function bedOf(mul, lamps, key, still) {
  const x0 = Math.floor(Math.min(...lamps.map(l => l.x - l.r))) - 1, y0 = Math.floor(Math.min(...lamps.map(l => l.y - l.r / 1.5))) - 1, w = Math.ceil(Math.max(...lamps.map(l => l.x + l.r))) + 2 - x0, h = Math.ceil(Math.max(...lamps.map(l => l.y + l.r / 1.5))) + 2 - y0;
  return { mul, lamps, key, still, x0, y0, w, h, row: 0, at: new Uint16Array(w * h), tables: new Int32Array(TABLE * 32), kinds: new Map(), mixes: new Map(), full: lamps.length > 19 };
}
function tableOf(b, seen) { // the brightest of each colour, as when each is laid over the last
  const c = b.mul.slice(); seen.forEach((v, n) => { if (v) for (let i = 0; i < 3; i++) c[i] = Math.max(c[i], b.mul[i] + (b.lamps[n].mul[i] - b.mul[i]) * (v / 5)); });
  const name = c.join(); let k = b.kinds.get(name); if (k !== undefined) return k;
  k = b.kinds.size; if (k >= MOST) { b.full = true; return 0; } b.kinds.set(name, k);
  if (b.tables.length < (k + 1) * TABLE) { const t = new Int32Array(b.tables.length * 2); t.set(b.tables); b.tables = t; }
  for (let v = 0, o = k * TABLE; v < 256; v++, o++) { b.tables[o] = Math.min(255, v * c[0]); b.tables[o + 256] = Math.min(255, v * c[1]) << 8; b.tables[o + 512] = Math.min(255, v * c[2]) << 16; }
  return k;
}
function lay(b) {
  const seen = b.lamps.map(() => 0), end = Math.min(b.h, b.row + ROWS); if (b.full) { b.row = b.h; return; } if (!b.kinds.size) tableOf(b, seen);
  for (; b.row < end && !b.full; b.row++) {
    const wy = b.row + b.y0, near = b.lamps.map((l, n) => ({ l, n, dy: ((wy - l.y) * 1.5) ** 2 })).filter(q => q.dy < q.l.r * q.l.r); let was = -1, kind = 0; if (!near.length) continue;
    for (let x = 0; x < b.w; x++) {
      const wx = x + b.x0; let mix = 0; for (const { l, dy, n } of near) { const d = wx - l.x, far = d * d + dy, v = far < l.r * l.r ? level(far, l.r, wx, wy) : 0; mix += v * 6 ** n; }
      if (mix !== was) { was = mix; kind = b.mixes.get(mix); if (kind === undefined) { let m = mix; for (let n = 0; n < seen.length; n++) { seen[n] = m % 6; m = Math.floor(m / 6); } b.mixes.set(mix, kind = tableOf(b, seen)); } }
      b.at[b.row * b.w + x] = kind;
    }
  }
}
// a row as the lamps that stand still leave it
function under0(P, row, w, wy, bed) {
  const y = bed ? wy - bed.y0 : -1; if (y < 0 || y >= bed.h) return flat(P, tables, row, row + w);
  const a = Math.min(w, Math.max(0, bed.x0 - X0)), z = Math.max(a, Math.min(w, bed.x0 + bed.w - X0)), at = bed.at, t = bed.tables, shift = y * bed.w - bed.x0 + X0; flat(P, tables, row, row + a); flat(P, tables, row + z, row + w);
  for (let ix = a; ix < z; ix++) { const c = P[row + ix], o = at[ix + shift] * TABLE; P[row + ix] = t[o + (c & 255)] | t[o + 256 + (c >> 8 & 255)] | t[o + 512 + (c >> 16 & 255)] | OPAQUE; }
}
const GROUP = { x: 0, r: 0 }, JOINED = { x0: 0, y0: 0, w: 0, at: null };
function flat(P, t, a, z) { for (let i = a; i < z; i++) { const c = P[i]; P[i] = t[c & 255] | t[256 + (c >> 8 & 255)] | t[512 + (c >> 16 & 255)] | OPAQUE; } }
export let spared = false; // while this is so nothing is graded: Vinay's own picture is shown as it was painted
export function sparing(fn) { spared = true; try { fn(); } finally { spared = false; } }
export function grade(mul, lights = []) {
  if (spared) return; if (LOOK.dot > 1) lights = lights.map(l => ({ ...l, r: l.r * LOOK.dot }));
  const P = pix, w = W, [r, g, b] = mul; fill(0, r, g, b);
  lights.forEach((l, n) => { for (let q = 1; q < LEVELS; q++) { const v = q / 5, m = l.mul; fill(n * LEVELS + q, Math.max(r, r + (m[0] - r) * v), Math.max(g, g + (m[1] - g) * v), Math.max(b, b + (m[2] - b) * v)); } });
  if (!lights.length) return flat(P, tables, 0, w * H);
  const bed = settled(mul, lights), kept = bed ? new Set(bed.still) : null;
  const mates = lights.map((l, n) => kept && kept.has(n) ? -1 : lights.findIndex((o, k) => !(kept && kept.has(k)) && o.mul[0] === l.mul[0] && o.mul[1] === l.mul[1] && o.mul[2] === l.mul[2])), alone = mates.map((m, n) => m === n && mates.lastIndexOf(n) === n);
  if (under.length < w) { under = new Uint32Array(w); joined = new Uint8Array(w); } const maps = lights.map((l, n) => poolOf(n, l));
  for (let iy = 0; iy < H; iy++) {
    const row = iy * w, wy = iy + Y0; let lit = false;
    for (let n = 0; n < lights.length; n++) {
      if (mates[n] !== n) continue; // laid over with the first of its colour
      if (!alone[n]) {
        let from = w, to = 0;
        for (let k = n; k < lights.length; k++) { if (mates[k] !== n) continue; const l = lights[k], dy = (wy - l.y) * 1.5, left = l.r * l.r - dy * dy; if (left <= 0) continue; const half = Math.sqrt(left), a = Math.max(0, Math.floor(l.x - X0 - half)), z = Math.min(w, Math.ceil(l.x - X0 + half)); if (z <= a) continue; if (a < from) from = a; if (z > to) to = z; join(l, dy, wy, a, z, maps[k]); }
        if (to <= from) continue;
        if (!lit) { lit = true; for (let ix = 0; ix < w; ix++) under[ix] = P[row + ix]; under0(P, row, w, wy, bed); }
        JOINED.x0 = X0; JOINED.y0 = wy; JOINED.w = w; JOINED.at = joined; shine(P, under, tables, n * LEVELS * TABLE, row, from, to, GROUP, 0, wy, JOINED); joined.fill(0, from, to); continue;
      }
      const l = lights[n], dy = (wy - l.y) * 1.5, left = l.r * l.r - dy * dy; if (left <= 0) continue;
      const half = Math.sqrt(left), a = Math.max(0, Math.floor(l.x - X0 - half)), z = Math.min(w, Math.ceil(l.x - X0 + half)); if (z <= a) continue;
      if (!lit) { lit = true; for (let ix = 0; ix < w; ix++) under[ix] = P[row + ix]; under0(P, row, w, wy, bed); }
      shine(P, under, tables, n * LEVELS * TABLE, row, a, z, l, dy * dy, wy, maps[n]);
    }
    if (!lit) under0(P, row, w, wy, bed);
  }
}
const INKY = rgb(34, 22, 40);
export function fade(k) { if (k > 0) for (let iy = 0, i = 0; iy < H; iy++) for (let ix = 0; ix < W; ix++, i++) if (SIEVE[(iy & 3) * 4 + (ix & 3)] < k) pix[i] = INKY; }
// heavy eyes: two dark lids that meet in the middle of the picture. open: 0 shut, 1 out of the way
export function lids(open) {
  if (open >= 1) return; const cx = view.x + view.w / 2, cy = view.y + view.h * .46, tall = view.h * .78 * open;
  for (let iy = 0, i = 0; iy < H; iy++) for (let ix = 0; ix < W; ix++, i++) { const nx = (ix + X0 - cx) / view.w, edge = tall * (1 - nx * nx * 1.9), d = Math.abs(iy + Y0 - cy) - edge; if (open <= 0 || d + (SIEVE[(iy & 3) * 4 + (ix & 3)] - .5) * 16 > 0) pix[i] = INKY; }
}
// keep the picture as it is now, to dissolve from later
let kept = null;
export function keep() { flatten(); kept = frame.pix.slice(); }
export function dissolve(k) {
  if (!kept || kept.length !== frame.w * frame.h || k >= 1) return; const dx = X0 - frame.x0, dy = Y0 - frame.y0;
  for (let iy = 0, i = 0; iy < H; iy++) for (let ix = 0; ix < W; ix++, i++) if (SIEVE[(iy & 3) * 4 + (ix & 3)] > k) { const a = ix + dx, b = iy + dy; if (a >= 0 && b >= 0 && a < frame.w && b < frame.h) pix[i] = kept[b * frame.w + a]; }
}
export function dot(ix, iy, c) {
  for (let y = 0; y < LOOK.dot; y++) for (let x = 0; x < LOOK.dot; x++) { const i = at(Math.floor(ix) + x, Math.floor(iy) + y); if (i >= 0) pix[i] = c; }
}
// how much of the player is on show, for tests: { seen, hidden } in pixels
export function playerPixels() {
  let seen = 0, hidden = 0;
  for (const d of [drawn, ...riders.filter(r => r && r.on).map(r => r.mask)]) for (let i = 0; i < d.length; i++) { if (d[i] === 2) seen++; else if (d[i] === 3) hidden++; }
  return { seen, hidden };
}
// pixels in the current view with nothing painted on them, for tests
export function blanks() { let n = 0; for (let i = 0; i < N; i++) if (groundZ[i] === NOTHING && zb[i] === NOTHING) n++; return n; }

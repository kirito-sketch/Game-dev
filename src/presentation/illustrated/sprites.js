// Painted pictures standing in the world. Each has a real place and a real depth, pixel by pixel, so that people pass behind and in
// front of it as they do with everything else. Nothing here is drawn as a flat picture over the scene.
import * as R from '../../renderer.js';
const SIN = .5, COS = Math.sqrt(3) / 2;
export const each = (s, f) => { const px = new Uint32Array(s.w * s.h); for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) px[y * s.w + x] = f(x, y); return { ...s, px }; };
const parts = c => [c & 255, c >> 8 & 255, c >> 16 & 255];
export const mirror = s => ({ ...each(s, (x, y) => s.px[y * s.w + s.w - 1 - x]), ax: s.w - 1 - s.ax });
// the same picture in other light. Its own shapes are kept, only the colours move
export const toned = (s, m, to = null, k = 0) => each(s, (x, y) => { const c = s.px[y * s.w + x]; return c && R.rgb(...parts(c).map((v, i) => { const q = v * m[i]; return to ? q + (to[i] - q) * k : q; })); });
// one stone out of a heap of them: a rectangle, and an oval inside it that leaves the neighbours out
export function cut(s, [x0, y0, x1, y1], round = 0) {
  const w = x1 - x0, h = y1 - y0, px = new Uint32Array(w * h); let low = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (round && Math.abs((x + .5) / w * 2 - 1) ** 3 + Math.abs((y + .5) / h * 2 - 1) ** 3 > round) continue; const c = s.px[(y + y0) * s.w + x + x0]; if (c) { px[y * w + x] = c; low = Math.max(low, y); } }
  return { w, h, ax: w >> 1, ay: low, px };
}
// another size, once and for all: each new pixel is the colour that covers most of it, always one that is in the picture already
export function sized(s, kx, ky = kx) {
  const w = Math.round(s.w * kx), h = Math.round(s.h * ky), px = new Uint32Array(w * h), own = [...new Set(s.px)].filter(Boolean).map(c => [c, ...parts(c)]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let n = 0, all = 0, r = 0, g = 0, b = 0; for (let v = Math.floor(y / ky); v < Math.min(s.h, Math.ceil((y + 1) / ky)); v++) for (let u = Math.floor(x / kx); u < Math.min(s.w, Math.ceil((x + 1) / kx)); u++) { const over = Math.min(u + 1, (x + 1) / kx) - Math.max(u, x / kx), down = Math.min(v + 1, (y + 1) / ky) - Math.max(v, y / ky), k = over * down, c = s.px[v * s.w + u]; all += k; if (c) { n += k; r += (c & 255) * k; g += (c >> 8 & 255) * k; b += (c >> 16 & 255) * k; } }
    if (n < all * .5) continue; r /= n; g /= n; b /= n; let best = 0, bd = 1e9; for (const [c, a, d, e] of own) { const q = (a - r) ** 2 * .3 + (d - g) ** 2 * .59 + (e - b) ** 2 * .11; if (q < bd) { bd = q; best = c; } } px[y * w + x] = best;
  }
  return { w, h, ax: Math.round(s.ax * kx), ay: Math.round(s.ay * ky), px };
}
// a thing that stands up from the ground at (x, y). What is painted below its foot lies on the ground in front of it.
// deep: how much of it, in world units, comes forward of the spot it stands on, for things as thick as they are wide
export function stand(s, x, y, { z = 0, deep = 0, flip = false, lift = .04 + (x * 7.31 + y * 3.17 + 90) % 1 * .24 } = {}) { // no two of them at quite the same depth
  if (flip) s = mirror(s); const p = R.project(x, y, z), ix = Math.round(p.sx) - s.ax, iy = Math.round(p.sy) - s.ay, up = SIN / (R.S * COS), out = COS / (R.S * SIN);
  for (let j = 0; j < s.h; j++) { const above = s.ay - j, d = p.d + lift + deep * COS + (above > 0 ? above * up : -above * out); for (let i = 0; i < s.w; i++) { const c = s.px[j * s.w + i]; if (c) R.put(ix + i, iy + j, d, c, x); } }
}
// a front view laid on to a wall that faces down and to the left: every column drops half a pixel for each it goes to the right,
// which is how the renderer draws such a wall. mid: which column stands at x. foot: which row stands at z. keep(across, up) in world units
export function onWall(s, x, y, z, { mid = s.ax, foot = s.ay, keep = null, lift = .03 } = {}) {
  const step = R.S / Math.SQRT2;
  for (let i = 0; i < s.w; i++) {
    const a = (i + .5 - mid) / step, p = R.project(x + a, y, z), sx = Math.floor(p.sx), sy = Math.round(p.sy);
    for (let j = 0; j < s.h; j++) { const c = s.px[j * s.w + i]; if (!c) continue; const up = (foot - j) / (R.S * COS); if (keep && !keep(a, up)) continue; R.put(sx, sy - foot + j, p.d + lift + up * SIN, c, x + a); }
  }
}
export const grove = list => list.forEach(([x, y, z, r, k = 1]) => R.castShadow(x, y, z, r, k, .12)); // the shadow of something painted, thrown by round things nobody sees
// a thing with corners, on the ground it stands on: [x0, y0] to [x1, y1]. The picture's anchor is its near corner, at [x1, y1], and each
// column takes its depth from the wall behind it, so that people pass before and behind it as they would a real one
export function onBox(s, x1, y1, { z = 0, lift = .04 } = {}) {
  const p = R.project(x1, y1, z), px = Math.round(p.sx), py = Math.round(p.sy), up = SIN / (R.S * COS), out = COS / (R.S * SIN), back = COS / R.S; // back: a wall goes away from us as fast as its foot climbs
  for (let i = 0; i < s.w; i++) { const off = Math.abs(i - s.ax), climb = off * .5; for (let j = 0; j < s.h; j++) { const c = s.px[j * s.w + i]; if (!c) continue; const above = s.ay - climb - j; R.put(px + i - s.ax, py + j - s.ay, p.d + lift - off * back + (above > 0 ? above * up : -above * out), c, x1); } }
}

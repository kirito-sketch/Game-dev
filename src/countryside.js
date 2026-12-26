// The country round the village: trees, houses, walls, farm things and animals of the Telangana Deccan.
// Everything is generated here and placed by the scene. Trees are captured once and stamped wherever they are needed.
import { PALETTE as C, SEASON } from './config.js';
import { LOOK, own } from './look.js';
import { plot, face, top, box, drum, sphere, capsule, castShadow, shadowBox, captured, shade, hash, noise, clamp, rgb, project } from './renderer.js';
import * as R from './renderer.js';
import { plaster, roof, door, windowBars, line } from './props.js';

/* ---------- trees ----------
   A kind is { leaves, reach, height, trunk(x, y) }. Leaves are captured at the origin; a placed tree only holds offsets. */
const leaf = (x, y, z, k, draw) => ({ x, y, z, k, px: captured(draw) });
// Leaves nobody could ever see, buried behind others, are dropped; the rest go into flat typed arrays, which is what
// lets several full trees sway at once on a phone
export function pack(leaves) {
  const top = new Map(), seen = new Uint16Array(leaves.length), key = (x, y) => (x + 2048) * 8192 + y + 2048;
  leaves.forEach(({ px }, n) => { for (let i = 0; i < px.length; i += 5) { const k = key(px[i], px[i + 1]), t = top.get(k); if (!t || t.d < px[i + 2]) top.set(k, { d: px[i + 2], n }); } });
  for (const t of top.values()) seen[t.n]++;
  const kept = leaves.filter((l, n) => seen[n] > 1), total = kept.reduce((a, l) => a + l.px.length / 5, 0), m = kept.length;
  const f = { count: m, x: new Float32Array(m), y: new Float32Array(m), z: new Float32Array(m), k: new Float32Array(m), sx: new Int16Array(m), sy: new Int16Array(m), start: new Int32Array(m + 1), ix: new Int16Array(total), iy: new Int16Array(total), d: new Float32Array(total), c: new Uint32Array(total) };
  let o = 0;
  kept.forEach((l, n) => {
    f.x[n] = l.x; f.y[n] = l.y; f.z[n] = l.z; f.k[n] = l.k; f.start[n] = o; f.sx[n] = l.px[0]; f.sy[n] = l.px[1];
    for (let i = 0; i < l.px.length; i += 5) { f.ix[o] = l.px[i]; f.iy[o] = l.px[i + 1]; f.d[o] = l.px[i + 2]; f.c[o++] = l.px[i + 3]; }
  });
  f.start[m] = o;
  return f;
}
function tamarindKind(seed, size, dry) { // wide, low and dense, the shade tree of the road
  const clumps = [[0, 0, 5.2, 2], [-2.3, -.5, 4.4, 1.7], [2.3, .7, 4.3, 1.7], [.2, -2.3, 4.6, 1.6], [-.4, 2.3, 4.1, 1.6], [1.4, -1.4, 5.3, 1.4], [-1.5, 1.1, 5, 1.4]], leaves = [];
  for (let n = 0; n < 620; n++) {
    const [cx, cy, cz, r] = clumps[n % clumps.length], a = hash(n, seed) * 6.283, t = hash(n, seed + 1) * 2 - 1, d = Math.cbrt(hash(n, seed + 2)) * r, f = Math.sqrt(1 - t * t);
    const x = (cx + Math.cos(a) * f * d) * size, y = (cy + Math.sin(a) * f * d) * size, z = (cz + t * d * .66) * size;
    const tone = hash(n, seed + 3) * .7 + t * d / r * .45 + (z / size - 4.6) * .14;
    const c = tone > .7 ? C.tamarind[dry ? 3 : 2] : tone > .16 ? C.tamarind[1] : C.tamarind[0];
    leaves.push(leaf(x, y, z, n, () => sphere(x, y, z, (.15 + hash(n, seed + 4) * .15) * size, c, 'rough')));
  }
  return { leaves, trunk(x, y) {
    const k = size, fork = [x + .1, y + .1, 2 * k];
    capsule([x, y, 0], fork, .5 * k, .36 * k, C.bark, 'rough');
    for (const [a, b, c] of [[-2, -.3, 3.9], [2, .6, 3.8], [.2, -2, 4], [-.3, 2, 3.7], [.1, 0, 4.6]]) capsule(fork, [x + a * k * .85, y + b * k * .85, c * k], .24 * k, .1 * k, C.bark, 'rough');
    for (let n = 0; n < leaves.length; n += 3) { const l = leaves[n]; castShadow(x + l.x, y + l.y, l.z, .42 * k); }
  } };
}
function coconutKind(seed, h, leanX) {
  const leaves = [], cx = leanX, cy = .2;
  for (let n = 0; n < 15; n++) {
    const a = n / 15 * 6.283 + hash(n, seed) * .3, old = n % 5 === 0, len = 2.5 + hash(n, seed + 1) * .5, lift = old ? .1 : .5 + hash(n, seed + 2) * .9, c = old ? C.dryGrass[2] : n % 3 ? C.palm[1] : C.palm[0];
    leaves.push(leaf(cx + Math.cos(a), cy + Math.sin(a), h, n * 3, () => {
      for (let t = .05; t <= 1; t += .025) {
        const r = t * len, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r, z = h + Math.sin(t * 2.6) * lift - t * t * (old ? 2.6 : 1.5), w = .52 * Math.sin(Math.min(1, t * 1.15) * 3) + .08;
        plot(x, y, z + .03, shade(C.palm[2], 3));
        for (const s of [-1, 1]) for (let q = .06; q < w; q += .07) if ((t * 40 | 0) % 3) plot(x - Math.sin(a) * q * s, y + Math.cos(a) * q * s, z - q * .85, shade(c, q < w * .45 ? 3 : 2));
      }
    }));
  }
  leaves.push(leaf(cx, cy, h, 1, () => { for (let k = 0; k < 5; k++) sphere(cx + Math.cos(k * 1.3) * .24, cy + Math.sin(k * 1.3) * .24, h - .22, .15, k % 2 ? C.palm[1] : C.thatch, 'solid'); }));
  return { leaves, trunk(x, y) {
    for (let t = 0; t <= 1; t += .012) sphere(x + leanX * t * t, y + .2 * t, h * t, .2 - .07 * t + (t < .05 ? .1 : 0), (t * 26 | 0) % 2 ? C.bark : C.palmBark, 'solid');
    for (let z = 0; z < h; z += .3) castShadow(x + leanX * (z / h) ** 2, y, z, .17);
    for (let n = 0; n < 15; n++) for (let r = .4; r < 2.7; r += .4) castShadow(x + leanX + Math.cos(n * .42) * r, y + Math.sin(n * .42) * r, h - r * .3, .2, 1, .9);
  } };
}
function palmyraKind(seed, h) { // the toddy palm of the Deccan: a dark straight stem and a round head of fans
  const leaves = [];
  for (let n = 0; n < 24; n++) {
    const a = hash(n, seed) * 6.283, up = n < 6 ? -.75 + hash(n, seed + 1) * .3 : -.2 + hash(n, seed + 1) * 1.15, dead = n < 6, c = dead ? C.dryGrass[1] : [C.palm[0], C.palm[1], C.palm[1], C.tamarind[1]][n % 4];
    const f = Math.cos(up), dx = Math.cos(a) * f, dy = Math.sin(a) * f, dz = Math.sin(up), sx = -Math.sin(a), sy = Math.cos(a);
    leaves.push(leaf(dx, dy, h + dz, n * 3, () => {
      for (let q = 0; q < .7; q += .06) plot(dx * q, dy * q, h + dz * q, shade(C.dryGrass[2], 2));
      for (let s = -1.15; s <= 1.15; s += .19) for (let q = .1; q < .95 - Math.abs(s) * .15; q += .055) {
        const u = .55 + Math.cos(s) * q, w = Math.sin(s) * q;
        plot(dx * u + sx * w, dy * u + sy * w, h + dz * u - q * q * (dead ? .5 : .16), shade(c, q > .7 ? 3 : 2 + (Math.round(s / .19) & 1)));
      }
    }));
  }
  return { leaves, trunk(x, y) {
    capsule([x, y, 0], [x, y, h], .24, .17, C.palmBark, 'rough');
    for (let z = 0; z < h; z += .3) castShadow(x, y, z, .19);
    for (let k = 0; k < 10; k++) castShadow(x + Math.cos(k * .63) * .8, y + Math.sin(k * .63) * .8, h, .5);
    castShadow(x, y, h, .9);
  } };
}
function bushKind(seed, r, tones) {
  const leaves = [];
  for (let n = 0; n < 24; n++) {
    const a = hash(n, seed) * 6.283, d = Math.sqrt(hash(n, seed + 1)) * r, z = hash(n, seed + 2) * r * 1.3 * (1 - d / r * .5) + .1, x = Math.cos(a) * d, y = Math.sin(a) * d;
    leaves.push({ ...leaf(x, y, z, n * 2 + 1, () => sphere(x, y, z, .15 + hash(n, 3) * .1, tones[n % tones.length], 'rough')), z: 1.2 + z });
  }
  return { leaves, trunk(x, y) { for (const l of leaves) castShadow(x + l.x, y + l.y, l.z - 1.2, .22); } };
}
const kinds = {}, makers = {
  tamarind: () => tamarindKind(301, 1.12), tamarindDry: () => tamarindKind(401, .92, true),
  coconut: () => coconutKind(501, 6.9, .9), coconutTall: () => coconutKind(601, 8.2, -.7), palmyra: () => palmyraKind(701, 6.6), palmyraShort: () => palmyraKind(801, 5),
  bush: () => bushKind(31, .7, [C.leafMid, C.tamarind[1], C.leafMid, C.leafDeep]), scrub: () => bushKind(41, .6, [C.dryGrass[2], C.dryGrass[2], C.dryGrass[1]]), thorn: () => bushKind(51, .9, [C.tamarind[1], C.dryGrass[1], C.bark, C.tamarind[3]]),
};
// [reach, height] are known in advance; the leaves are only drawn the first time a tree is needed
const SIZES = { tamarind: [4.5, 7.8], tamarindDry: [3.7, 6.4], coconut: [4.1, 8.2], coconutTall: [3.9, 9.5], palmyra: [1.9, 8.3], palmyraShort: [1.9, 6.7], bush: [1, 1.2], scrub: [.9, 1.1], thorn: [1.2, 1.6] };
export function kindOf(name) { const id = LOOK.id + SEASON.now + name, own = LOOK.art && LOOK.art.trees[name]; if (!kinds[id]) { const k = kinds[id] = own ? own() : makers[name](); k.flat = pack(k.leaves); } return kinds[id]; }
export const sizeOf = name => SIZES[name];
export function placed(name, x, y) {
  const [reach, height] = SIZES[name], p = project(x, y, 0), dx = Math.round(p.sx - R.OX), dy = Math.round(p.sy - R.OY), f = R.FINE, r = (reach * 10 + 4) * f;
  return { get flat() { return kindOf(name).flat; }, x, y, dx, dy, dd: p.d, box: [p.sx - r, p.sy - (height * 8.66 + 6) * f, p.sx + r, p.sy + (reach * 5 + 4) * f] };
}

/* ---------- buildings ---------- */
export function house({ x0, y0, x1, y1, h = 2.7, rise = 1.6, ridge = 'x', wall = C.limewash, trim = C.doorBlue, seed = 1, verandah, tile }) { if (own('house', { x0, y0, x1, y1, h, rise, ridge, wall, trim, seed, verandah, tile })) return;
  const alongX = ridge === 'x', front = plaster(wall, seed, alongX ? 3 : 2, .6), side = plaster(wall, seed + 4, alongX ? 2 : 3, .6), mid = (a, b, t) => a + (b - a) * t;
  face('y', y1, x0, x1, 0, alongX ? h - .08 : h, alongX ? front : side);
  face('x', x1, y0, y1, 0, alongX ? h : h - .08, alongX ? side : front);
  // white dots along the red-ochre band, painted for festivals and left to fade
  for (let a = x0 + .3; a < x1 - .1; a += .42) plot(a, y1 + .04, .42, shade(C.cream, 3));
  for (let a = y0 + .3; a < y1 - .1; a += .42) plot(x1 + .04, a, .42, shade(C.cream, 2));
  roof(x0, y0, x1, y1, h, rise, ridge, side, .5, tile);
  if (alongX) { door('y', y1, mid(x0, x1, .5), trim); windowBars('y', y1, mid(x0, x1, .2), 1.2, trim); windowBars('y', y1, mid(x0, x1, .8), 1.2, trim); windowBars('x', x1, mid(y0, y1, .5), 1.2, trim); }
  else { door('x', x1, mid(y0, y1, .62), trim); windowBars('x', x1, mid(y0, y1, .25), 1.2, trim); windowBars('y', y1, mid(x0, x1, .5), 1.2, trim); }
  if (verandah && alongX) {
    box(x0, y1, 0, x1, y1 + 1, .35, C.ochre, seed);
    const fine = LOOK.dot, dab = fine > 1 ? R.fleck : plot; for (let x = x0 - .4; x <= x1 + .4; x += .04 / fine) for (let q = 0; q <= 1; q += .028 / fine) {
      const row = Math.floor(q * 4), f = q * 4 - row, col = Math.floor(x / .24 + (row % 2) * .5), gap = x / .24 + (row % 2) * .5 - col < .35;
      dab(x, y1 + .1 + q * 1.05, h - q * .45, LOOK.art ? LOOK.art.tile(x, q, 1.1, 3, tile || C.tile) : shade(tile || C.tile, 3 - (gap ? 1 : 0) - (f > .78 ? 1 : 0) + (hash(col * 3 + 1, row) > .88 ? 1 : 0)));
    }
    for (let x = x0 + .12; x <= x1; x += (x1 - x0 - .24) / 3) box(x - .08, y1 + .8, .35, x + .08, y1 + .96, h - .4, C.wood, x);
  }
  shadowBox(x0, y0, x1, y1 + (verandah ? .8 : 0), h + .5);
}
// a cattle shed or store: posts, an open front and a heavy palm-thatch roof
export function shed({ x0, y0, x1, y1, h = 2, rise = 1.5, seed = 1 }) { if (own('shed', { x0, y0, x1, y1, h, rise, seed })) return;
  face('y', y0 + .1, x0, x1, 0, h, (a, z) => shade(C.wood, (a * 3 + 40) % 1 < .14 ? 0 : 1));
  face('x', x0 + .1, y0, y1, 0, h, (a, z) => shade(C.wood, (a * 3 + 40) % 1 < .14 ? 0 : 1));
  for (const x of [x0 + .1, (x0 + x1) / 2, x1 - .1]) box(x - .08, y1 - .2, 0, x + .08, y1 - .04, h, C.darkWood, x);
  box(x1 - .2, y0, 0, x1 - .04, y0 + .16, h, C.darkWood, 2);
  const mid = (y0 + y1) / 2, half = (y1 - y0) / 2, reach = half + .7, slope = rise / half;
  for (let u = x0 - .5; u <= x1 + .5; u += .045) for (let q = 0; q <= 1; q += .035 / reach) for (const s of [-1, 1]) {
    if (s < 0 && q * reach > half * .9) continue;
    const ragged = q > .95 && hash(Math.floor(u * 9), seed) > .5, n = noise(u * 7, q * 3 + seed), layer = (q * 4) % 1 < .12;
    if (!ragged) plot(u, mid + s * q * reach, h + rise - q * reach * slope, shade(C.thatchOld, clamp((s > 0 ? 3 : 1) + (n > .7 ? 1 : n < .3 ? -1 : 0) - (layer ? 1 : 0), 0, 4)));
  }
  for (let v = -half; v <= half; v += .045) for (let k = 0; k <= rise * (1 - Math.abs(v) / half); k += .045) plot(x1 + .3, mid + v, h + k, shade(C.thatchOld, noise(v * 8, k * 2) > .5 ? 1 : 0));
  shadowBox(x0, y0, x1, y1, h + .5);
}
/* ---------- farm things ---------- */
export function haystack(x, y, r, h) { if (own('haystack', x, y, r, h)) return;
  for (let z = 0; z <= h; z += .05) {
    const q = r * Math.pow(1 - Math.pow(z / h, 2.1), .62) * (z < .3 ? .9 + z * .33 : 1);
    for (let a = -1; a < 2.7; a += .045 / Math.max(.3, q)) {
      const n = noise(a * 9 + x, z * 2.2), lv = 2.35 - .7 * Math.cos(a) + .9 * Math.sin(a) + z / h * .5;
      plot(x + Math.cos(a) * q, y + Math.sin(a) * q, z, shade(C.straw, clamp(Math.round(lv + (n - .5) * 1.9), 0, 4)));
    }
  }
  capsule([x, y, h - .1], [x + .05, y, h + .45], .06, .04, C.wood, 'solid');
  for (let z = 0; z < h; z += .25) castShadow(x, y, z, r * Math.sqrt(1 - z / h));
}
// dry-stone wall. Runs along whichever axis is longer
export function wall(x0, y0, x1, y1, h = .85) {
  const stone = (a, z, base) => {
    if (LOOK.art) return LOOK.art.rubble(a, z, base);
    const row = Math.floor(z / .26), f = a / .62 + (row % 2) * .5 + hash(row, 3) * .3, b = Math.floor(f), t = hash(b, row * 5 + 1);
    if (z / .26 - row < .16 || f - b < .1) return shade(C.stone, 0);
    return shade(t > .72 ? C.laterite : t > .4 ? C.stone : C.boulder, clamp(base + (t > .9 ? 1 : 0) - (t < .12 ? 1 : 0), 0, 4));
  };
  face('y', y1, x0, x1, 0, h, (a, z) => stone(a, z, 3)); face('x', x1, y0, y1, 0, h, (a, z) => stone(a + 9, z, 2));
  top(x0, y0, x1, y1, h, (a, b) => stone(x1 - x0 > y1 - y0 ? a : b, .1 + (x1 - x0 > y1 - y0 ? b - y0 : a - x0) * .4, 4));
  shadowBox(x0, y0, x1, y1, h);
}
// wooden rails on rough posts
export function fence(x0, y0, x1, y1, seed = 1) {
  const len = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(len / 1.5)), at = t => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t];
  for (let k = 0; k <= n; k++) { const [x, y] = at(k / n), h = .95 + hash(k, seed) * .25; box(x - .07, y - .07, 0, x + .07, y + .07, h, C.darkWood, k); for (let z = 0; z < h; z += .3) castShadow(x, y, z, .11); }
  for (const z of [.42, .8]) for (let k = 0; k < n; k++) {
    if (hash(k, seed + z * 10) > .93) continue; // a rail has gone for firewood
    const a = at(k / n), b = at((k + 1) / n), d0 = (hash(k, seed + 5) - .5) * .12, d1 = (hash(k + 1, seed + 6) - .5) * .12;
    line([...a, z + d0], [...b, z + d1], shade(C.thatchOld, 3), .06);
    for (let t = 0; t <= 1; t += .15) castShadow(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, z, .1, 1, 0);
  }
}
// granite slabs set on end with wire between them, a common Deccan field boundary
export function slabFence(x0, y0, x1, y1) {
  const len = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(len / 1.7)), at = t => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t];
  for (let k = 0; k <= n; k++) { const [x, y] = at(k / n), h = 1 + hash(k, 77) * .35; box(x - .17, y - .05, 0, x + .17, y + .07, h, C.boulder, k * 3); for (let z = 0; z < h; z += .3) castShadow(x, y, z, .16); }
  for (const z of [.45, .85]) line([x0, y0, z], [x1, y1, z], shade(C.steel, 2));
}
export function bambooGate(x0, x1, y) { if (own('bambooGate', x0, x1, y)) return;
  for (const x of [x0, x1]) { box(x - .1, y - .1, 0, x + .1, y + .1, 1.5, C.darkWood, x); for (let z = 0; z < 1.5; z += .3) castShadow(x, y, z, .14); }
  for (const z of [.35, .75, 1.15]) capsule([x0, y + .02, z], [x1, y + .02, z], .055, .055, C.thatch, 'solid');
  line([x0, y + .1, .35], [x1, y + .1, 1.15], shade(C.thatchOld, 3), .05);
  for (let x = x0; x < x1; x += .3) castShadow(x, y, .75, .14);
}
export const POLE = 7.3;
export function pole(x, y) { // a cast concrete pole with one steel arm
  box(x - .1, y - .1, 0, x + .1, y + .1, POLE, C.concrete, 3);
  box(x - .05, y - .75, POLE - .5, x + .05, y + .75, POLE - .4, C.steel, 1);
  for (const s of [-.65, 0, .65]) sphere(x, y + s, s ? POLE - .3 : POLE + .1, .09, C.cream, 'solid');
  castShadow(x, y, 0, .25, 2);
  for (let z = 0; z < POLE; z += .25) castShadow(x, y, z, .12);
}
export const wireZ = (t, s) => (s ? POLE - .3 : POLE + .1) - Math.sin(t * Math.PI) * .75;
export function wires(xa, xb, y) {
  for (const s of [-.65, 0, .65]) for (let k = 0, n = (xb - xa) * 9; k <= n; k++) plot(xa + (xb - xa) * k / n, y + s, wireZ(k / n, s), shade(C.steel, 1));
}
// weathered pink granite: rounded blocks split along flat joints, one balanced on the others
function rock(x, y, z, rx, rz, seed) {
  const da = .075 / Math.max(rx, .5);
  for (let e = -.5; e <= 1.5708; e += da) for (let a = -1.3; a < 2.9; a += da / Math.max(.25, Math.cos(e))) {
    const ca = Math.cos(a), sa = Math.sin(a), ce = Math.cos(e), se = Math.sin(e), bump = .8 + noise(ca * 1.3 + seed, sa * 1.3 + se * 1.7 + 5) * .36, box4 = 1 / Math.pow(Math.pow(Math.abs(ce), 3.4) + Math.pow(Math.abs(se), 3.4), .294);
    const r = bump * box4, fa = Math.round(a * 1.6 + seed) / 1.6 - seed / 1.6, lv = 2.05 - .75 * Math.cos(fa) * ce + .85 * Math.sin(fa) * ce + 1.5 * Math.max(0, se - .25);
    const stain = noise(a * 5 + seed, e * 1.4) > .74 ? 1 : 0, joint = Math.abs(noise(a * 1.1 + seed * 3, e * 1.6) - .5) < .014 ? 2 : 0;
    plot(x + ca * ce * rx * r, y + sa * ce * rx * r, z + se * rz * r, shade(C.boulder, clamp(Math.floor(lv + hash(Math.floor(a * 40), Math.floor(e * 40)) * .9) - stain - joint, 0, 4)));
  }
  for (let q = 0; q < rz; q += .3) castShadow(x, y, z + q, rx);
}
export function boulders(x, y, k, seed) {
  if (LOOK.art) return LOOK.art.boulders(x, y, k, seed);
  const at = (a, b, z, r, h, n) => rock(x + a * k, y + b * k, z * k, r * k, h * k, seed * 7 + n);
  at(0, 0, .3, 1.5, 1.25, 1); at(-2, .9, .1, .95, .75, 2); at(1.9, -.2, .15, 1.1, .8, 3); at(.9, 1.6, .05, .7, .5, 4);
  at(.15, 0, 2, .95, .7, 5);
}
export function cart(x, y) { if (own('cart', x, y)) return; // a bullock cart waiting for work, wheel towards us, shaft down on the road
  const wheel = v => {
    for (let a = 0; a < 6.283; a += .03) for (const [q, c, l] of [[.98, C.darkWood, 1], [.9, C.wood, 3], [.83, C.wood, 2]]) plot(x + Math.cos(a) * q, y + v, 1 + Math.sin(a) * q, shade(c, l));
    for (let k = 0; k < 8; k++) for (let q = .12; q < .84; q += .05) plot(x + Math.cos(k * .785 + .3) * q, y + v, 1 + Math.sin(k * .785 + .3) * q, shade(C.thatchOld, 3));
    sphere(x, y + v + .04, 1, .17, C.darkWood, 'solid');
  };
  wheel(-1);
  for (let u = -1.9; u <= 1.7; u += .045) for (let v = -.72; v <= .72; v += .045) plot(x + u, y + v, 1.3 + u * .1, shade(C.thatchOld, (v * 3.5 + 9) % 1 < .16 ? 1 : 3));
  for (const s of [-.75, .75]) {
    for (let u = -1.9; u <= 1.7; u += .04) for (let z = 0; z < .16; z += .04) plot(x + u, y + s, 1.2 + u * .1 + z, shade(C.wood, 3));
    line([x - 1.9, y + s, 1.75], [x + 1.7, y + s, 2.1], shade(C.wood, 4), .06);
    for (let u = -1.8; u <= 1.7; u += .58) line([x + u, y + s, 1.3 + u * .1], [x + u, y + s, 1.93 + u * .1], shade(C.wood, 2));
  }
  wheel(1);
  capsule([x - 1.8, y, 1.1], [x - 3.9, y, .14], .09, .07, C.thatchOld, 'solid');
  capsule([x - 3.8, y - .9, .2], [x - 3.8, y + .9, .2], .08, .08, C.wood, 'solid');
  for (let u = -1.9; u <= 1.7; u += .3) for (const v of [-.6, 0, .6]) castShadow(x + u, y + v, 1.2, .34);
  for (let a = 0; a < 6.283; a += .3) castShadow(x + Math.cos(a), y + 1, 1 + Math.sin(a), .1);
}
export function branch(x, y, a, len) { // brought down by the wind
  const e = [x + Math.cos(a) * len, y + Math.sin(a) * len, .12];
  capsule([x, y, .1], e, .09, .04, C.bark, 'solid');
  for (const [t, b] of [[.4, .8], [.6, -.7], [.8, .6]]) { const p = [x + Math.cos(a) * len * t, y + Math.sin(a) * len * t]; line([...p, .12], [p[0] + Math.cos(a + b) * len * .35, p[1] + Math.sin(a + b) * len * .35, .22], shade(C.bark, 3)); }
  for (let t = 0; t <= 1; t += .2) castShadow(x + Math.cos(a) * len * t, y + Math.sin(a) * len * t, .1, .1);
}
export function cottonRow(x0, y0, x1, y1) { // last season's stalks, a few bolls the pickers missed
  for (let y = y0 + .8, r = 0; y < y1 - .5; y += 1.05, r++) for (let x = x0 + .8, k = 0; x < x1 - .5; x += .8, k++) {
    if (hash(k, r * 3 + 1) < .16) continue;
    const jx = x + (hash(k, r) - .5) * .3, h = .35 + hash(k * 2, r) * .45;
    for (let z = 0; z < h; z += .08) plot(jx + Math.sin(z * 9 + k) * .05, y, z, shade(C.bark, z > h * .5 ? 3 : 1));
    for (const s of [-1, 1]) for (let q = 0; q < .24; q += .06) plot(jx + s * q, y, h * .55 + q, shade(C.bark, 2));
    if (hash(k, r * 7) > .62) plot(jx + .12, y + .02, h, rgb(248, 242, 230));
  }
}
export function milestone(x, y) {
  box(x - .14, y - .3, 0, x + .14, y + .3, .7, C.limewash, 1); box(x - .15, y - .31, .7, x + .15, y + .31, .92, [230, 178, 70], 1);
  for (let z = 0; z < .9; z += .2) castShadow(x, y, z, .28);
}

/* ---------- animals, drawn on the 8 fps layer ---------- */
export function buffalo(x, y, t) { if (own('buffalo', x, y, t)) return; // lying down, chewing, its head turned towards us
  const c = C.buffalo, b = Math.sin(t * 1.1) * .03, hx = x - .75, hy = y + .85, chew = Math.max(0, Math.sin(t * 5)) * .05;
  capsule([x - .5, y, .52], [x + .85, y, .5 + b], .48, .5, c, 'solid'); sphere(x - .45, y, .86, .3, c, 'solid');
  capsule([x - .65, y + .2, .8], [hx, hy, .98], .29, .23, c, 'solid');
  capsule([hx, hy, .98], [hx - .06, hy + .34, .74 - chew], .23, .16, c, 'solid'); sphere(hx - .06, hy + .42, .7 - chew, .13, C.boulder, 'solid');
  for (const s of [-1, 1]) for (let a = 0; a < 2.3; a += .1) { // long horns swept back, then in
    const q = .2 + Math.sin(a) * .42, z = 1.12 + a * .16; for (const e of [0, .06]) plot(hx + s * q * .72, hy - s * q * .72, z + e, shade(C.stone, a > 1.7 ? 4 : 3));
  }
  for (const s of [-1, 1]) capsule([hx + s * .2, hy - s * .2, 1], [hx + s * .38, hy - s * .38, .93], .07, .05, c, 'solid');
  capsule([x - .3, y + .55, .14], [x + .25, y + .75, .1], .13, .1, c, 'solid'); capsule([x + .75, y + .5, .16], [x + 1.15, y + .62, .1], .16, .1, c, 'solid');
  const tail = Math.sin(t * 2.3) > .7 ? .3 : 0; line([x + 1.32, y + .1, .6], [x + 1.45, y + .35 + tail, .12 + tail], shade(c, 1), .05);
  for (let k = -.9; k <= 1.3; k += .3) castShadow(x + k, y, .4, .45);
}
export function goat(x, y, t, k, c, flip = 1) { if (own('goat', x, y, t, k, c, flip)) return;
  const graze = Math.sin(t * .5 + k * 2) > -.3, nod = graze ? Math.sin(t * 5 + k) * .03 : 0, hx = x + flip * .62, hz = graze ? .24 + nod : .95;
  capsule([x - flip * .3, y, .62], [x + flip * .3, y, .64], .21, .2, c, 'solid');
  for (const [a, b] of [[-.3, -.1], [-.3, .12], [.3, -.1], [.3, .12]]) line([x + a, y + b, .5], [x + a, y + b, 0], shade(c, 1));
  capsule([x + flip * .36, y, .72], [hx, y + .06, hz], .11, .1, c, 'solid'); sphere(hx + flip * .1, y + .08, hz - .03, .1, c, 'solid');
  plot(hx - flip * .04, y, hz + .16, shade(C.stone, 4)); plot(hx - flip * .1, y, hz + .2, shade(C.stone, 3));
  for (let q = -.4; q <= .4; q += .2) castShadow(x + q, y, .55, .2);
}
export function hen(x, y, t, k, c) { if (own('hen', x, y, t, k)) return;
  const peck = Math.sin(t * 1.7 + k * 2.1) > .4 && Math.sin(t * 8) > 0;
  sphere(x, y, .2, .16, c, 'solid'); sphere(x + .17, y + .08, peck ? .08 : .36, .08, c, 'solid'); plot(x + .19, y + .1, peck ? .16 : .46, shade(C.red, 3)); plot(x - .2, y - .06, .34, shade(C.dark, 2));
  castShadow(x, y, .1, .15);
}
export function crow(x, y, z, t, k) { if (own('crow', x, y, z, t, k)) return; const c = [58, 52, 66], bob = Math.sin(t * 1.3 + k * 3) > .8 ? .08 : 0; sphere(x, y, z + .13, .11, c, 'solid'); sphere(x + .1, y + .04, z + .26 - bob, .075, c, 'solid'); plot(x - .18, y - .04, z + .06, shade(c, 1)); }

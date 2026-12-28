// The rest of the world in the Illustrated Edition: how every place but the Hidden Valley is painted. The places themselves are
// the same ones Classic draws. They ask the look for their ground, trees, rock, walls, tiles and water, and this is what it answers:
// the painted pictures again, in the light of the place, and the ground and stone of paint.js in dry colours.
// Green is scarce until the water comes back, so nothing here is green in the dry season but what grows beside water.
import { PALETTE as C } from '../../config.js';
import * as R from '../../renderer.js';
import { clump, blocks, trailing, torn, step, strokeAt, ink, inks, GRASS, MOSS, FLAG } from './paint.js';
import { stand, sized, mirror, each, toned } from './sprites.js';
import { makeThings } from './things.js';
import { makeCast } from './cast.js';
const { noise, hash, clamp, shade, rgb } = R, wet = () => C.leafMid[0] < 80, light = c => ((c & 255) * .3 + (c >> 8 & 255) * .59 + (c >> 16 & 255) * .11) / 255;
const patch = (x, y, size, much, seed) => noise(x / size + seed, y / size - seed) > 1 - much;

/* ---------- colours ---------- */
const SOIL = inks([[150, 98, 76], [166, 110, 82], [180, 122, 89], [193, 135, 98], [205, 149, 109]]), WAY = inks([[190, 145, 112], [203, 159, 122], [214, 172, 134], [224, 185, 146]]);
const STRAW = inks([[126, 96, 62], [152, 120, 70], [178, 146, 84], [202, 172, 104]]), LAWN = inks([[66, 104, 60], [84, 126, 64], [104, 146, 70], [128, 168, 80], [156, 188, 94]]), PEBBLE = inks([[132, 108, 100], [164, 138, 122], [196, 172, 150]]);
const LEAF = { dry: inks([[42, 46, 42], [62, 68, 48], [86, 92, 54], [114, 116, 64], [144, 140, 78], [172, 164, 96]]), late: inks([[56, 48, 40], [82, 70, 48], [110, 94, 56], [140, 120, 68], [168, 146, 84], [194, 172, 106]]), wet: inks([[28, 54, 48], [42, 78, 54], [62, 104, 58], [88, 132, 64], [120, 160, 76], [156, 188, 96]]), neem: inks([[40, 54, 44], [58, 80, 50], [80, 106, 56], [108, 132, 64], [138, 156, 78], [170, 180, 98]]) };
const BARK = inks([[52, 38, 42], [78, 56, 52], [104, 76, 64], [130, 98, 78], [156, 122, 96]]), WARM = inks([[70, 54, 62], [104, 82, 82], [138, 114, 106], [170, 146, 130], [196, 172, 152], [216, 196, 174]]), COOL = inks([[44, 46, 60], [70, 72, 88], [98, 100, 114], [126, 128, 138], [154, 154, 160], [182, 180, 180]]);
// six tones of any one colour, dark to light, for stone and wood cut in blocks
const ramps = new Map(), rampOf = c => { const key = c[0] << 16 ^ c[1] << 8 ^ c[2]; let r = ramps.get(key); if (!r) { ramps.set(key, r = [[.36, [44, 34, 70], .3], [.56, [44, 36, 76], .2], [.74, [52, 42, 80], .1], [.9, [60, 50, 80], .02], [1.03, [255, 232, 190], .05], [1.12, [255, 236, 196], .24]].map(([k, to, u]) => ink(c.map((v, n) => v * k + (to[n] - v * k) * u)))); if (ramps.size > 600) ramps.delete(ramps.keys().next().value); } return r; };

/* ---------- ground ---------- */
// earth in broad quiet patches, with a few stones and, where asked, clumps of dry grass lying over it
const thickly = much => (px, py) => { const g = R.unproject(px, py); return much * clamp((noise(g.x * .5 + 3, g.y * .5) - .42) * 3.2, 0, 1); };
const SOME = thickly(.55), MANY = thickly(.95);
function tuftsAt(ix, iy, much) { const t = clump(ix, iy, 13, 8, much, 0); return t < 0 ? 0 : wet() ? step(LAWN, .25 + t * .72) : step(STRAW, .1 + t * .86); }
const stones = (ix, iy) => { const t = clump(ix, iy, 30, 18, () => .045, 20); return t < 0 ? 0 : step(PEBBLE, t * .95); };
const soil = (ix, iy, x, y, v = 0) => step(SOIL, clamp(.44 + v + (noise(x * .26 + 3, y * .26) - .5) * .9 + torn(ix, iy) * .2, 0, .99));
const lawn = (ix, iy, x, y) => step(LAWN, clamp(.3 + (noise(x * .28 + 3, y * .28) - .5) * .8 + torn(ix, iy) * .22, 0, .99));
function yard(x, y, ix, iy, w, stage) {
  const t = torn(ix, iy);
  if (w.road < t * .24) { const rut = w.main > 0 ? Math.min(Math.abs(x - w.lane - .5), Math.abs(x - w.lane + .5)) : Math.min(Math.abs(y - 1.35 - noise(x * .4, 1) * .25), Math.abs(y - 2.95 - noise(x * .4, 1) * .25)); return stones(ix, iy) && noise(x, y) > .55 ? stones(ix, iy) : step(WAY, clamp(.6 + (noise(x * .22, y * .7) - .5) * .8 + t * .12 - (rut < .12 + t * .05 && noise(x * .5, y) > .42 ? .26 : 0), 0, .99)); }
  const swept = w.swept < 3.6, rim = w.edge > .84 && w.edge < 1.08;
  if (!swept) { const g = tuftsAt(ix, iy, wet() ? MANY : rim ? MANY : w.road > .3 ? SOME : () => 0); if (g) return g; if (wet() && w.swept > 2.6 && noise(x * .34 + 2, y * .34 + 8) - .34 + clamp(w.road, 0, 2) * .16 + t * .14 > 0) return lawn(ix, iy, x, y); const s = stones(ix, iy); if (s) return s; }
  if (w.neem < 3.6 && patch(x, y, .8, .3, 13) && hash(ix >> 1, iy >> 1) > .8) return STRAW[3];
  return soil(ix, iy, x, y, Math.max(0, 1 - w.swept / 3.6) * .24);
}
const PLOUGH = { furrow: [[126, 80, 66], [150, 98, 76], [170, 114, 86], [184, 128, 96]], stubble: [[160, 118, 78], [178, 136, 88], [194, 152, 100], [208, 168, 112]], beds: [[132, 86, 68], [154, 104, 78], [172, 120, 88], [186, 134, 98]], regur: [[88, 72, 76], [104, 86, 84], [120, 100, 94], [134, 114, 104]], cotton: [[96, 78, 80], [112, 92, 88], [128, 106, 98], [142, 120, 108]] }, TILLED = {}; for (const k in PLOUGH) TILLED[k] = inks(PLOUGH[k]);
const CROP = inks([[62, 70, 50], [70, 108, 56], [94, 138, 62], [124, 166, 76]]);
function field(f, x, y, ix, iy, e, stage) {
  const [x0, , , , kind, alongX] = f, t = torn(ix, iy);
  if (e < .5) return tuftsAt(ix, iy, MANY) || (wet() ? lawn(ix, iy, x, y) : soil(ix, iy, x, y, e < .14 ? -.24 : .06));
  const a = alongX ? y : x, b = alongX ? x : y, soft = noise(x * .3 + x0, y * .3), r = ((a + (noise(b * .4, a * .6) - .5) * .2) / 1.05 % 1 + 1) % 1, tones = TILLED[kind];
  if (wet()) { const g = clump(ix, iy, 11, 8, () => r > .26 && r < .86 ? .95 : .1, 9); return g < 0 ? CROP[r < .3 ? 0 : 1] : step(CROP, .3 + g * .68); }
  if (kind === 'beds') { const g = ((b / .8) % 1 + 1) % 1, leaf = r > .28 && r < .74 && g < .66 + t * .3 && soft > .34 ? clump(ix, iy, 9, 7, () => .95, 4) : -1; return leaf >= 0 ? LEAF.neem[clamp(1 + Math.floor(leaf * 4), 0, 4)] : tones[r < .1 ? 0 : r < .5 ? 2 : 1]; }
  if (kind === 'stubble') { const g = r < .34 ? clump(ix, iy, 9, 7, () => .5, 4) : -1; return g >= 0 ? step(STRAW, .3 + g * .68) : step(tones, clamp(.5 + (soft - .5) * .9 + t * .2, 0, .99)); }
  return step(tones, clamp((kind === 'furrow' ? r < .32 ? .2 : r < .62 ? .52 : .72 : .5) + (soft - .5) * .7 + t * .16, 0, .99));
}
// any ground given as one colour: the same colour in a few broad steps
const STEP = .055, mix = (c, v, ix, iy) => { const k = Math.round((v + torn(ix, iy) * .075) / STEP) * STEP; return rgb(c[0] * k, c[1] * k, c[2] * k); };
// a paved floor, laid in rows, every stone with a worn edge of its own. c its colour, v how light it is there
function paved(c, v, x, y, ix, iy, h = 1.3, w = 1.9) {
  const row = Math.floor(y / h), u = x / w + (row & 1) * .5, col = Math.floor(u), a = (y / h - row) * h, b = (u - col) * w, near = Math.min(a, h - a, b, w - b) + torn(ix, iy) * .07, own = hash(col, row);
  const k = near < .045 ? .56 : near < .12 && (a > h / 2 || b > w / 2) ? 1.13 : near < .12 ? .9 : 1 + (own - .5) * .15 + Math.round((noise(x * .9, y * .9) - .5) * 4) * .035; return rgb(c[0] * v * k, c[1] * v * k, c[2] * v * k);
}

/* ---------- things that grow ---------- */
const onto = (s, leaf, other = null) => each(s, (x, y) => { const c = s.px[y * s.w + x]; if (!c) return 0; const g = c >> 8 & 255, r = c & 255; return g >= r - 4 || r > 110 && (c >> 16 & 255) > g ? step(leaf, clamp((light(c) - .1) * 1.75, 0, .99)) : other ? step(other, clamp((light(c) - .1) * 2, 0, .99)) : c; });
// a painted crown in some thirty pieces, each of which sways by itself. They overlap by a little, so that no gap opens between them
function pieces(s, z0, size, keep = () => true) {
  const n = 34, seeds = Array.from({ length: n }, (_, k) => [hash(k, 5) * s.w, hash(k, 6) * s.h]), own = new Int8Array(s.w * s.h).fill(-1);
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (s.px[y * s.w + x] && keep(x, y)) { let best = 0, bd = 1e9; seeds.forEach(([a, b], k) => { const d = (x - a) ** 2 + (y - b) ** 2 * 1.6; if (d < bd) { bd = d; best = k; } }); own[y * s.w + x] = best; }
  const up = .5 / (R.S * Math.sqrt(3) / 2), out = [];
  for (let k = 0; k < n; k++) { const px = []; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const i = y * s.w + x, o = own[i]; if (o < 0) continue; let rim = 0; if (o !== k) { for (let b = -2; b <= 2 && !rim; b++) for (let a = -2; a <= 2; a++) if (own[i + b * s.w + a] === k && Math.abs(x + a - x) < 3) rim = 1; if (!rim) continue; } px.push(R.OX + x - s.ax, R.OY + y - s.ay, .3 + (s.ay - y) * up - rim * .02 + k * 1e-4, s.px[i], 0); }
    if (px.length) { const [a, b] = seeds[k]; out.push({ x: (a - s.ax) / R.S * .7, y: -(a - s.ax) / R.S * .7, z: z0 + (s.ay - b) / (R.S * .866), k: k * 3, r: size, px }); } }
  return out;
}
// palms, frond by frond and leaflet by leaflet
function fronds(h, lean, seed, tones, n = 17) {
  const out = []; for (let k = 0; k < n; k++) {
    const a = k / n * 6.283 + hash(k, seed) * .3, old = k % 6 === 0, len = 2.5 + hash(k, seed + 1) * .5, lift = old ? .1 : .5 + hash(k, seed + 2) * .9, list = old && !wet() ? LEAF.late : tones, ca = Math.cos(a), sa = Math.sin(a), lit = clamp(.5 - (ca - sa) * .2, .2, .8);
    out.push({ x: lean + ca, y: sa, z: h, k: k * 3, r: .3, px: R.captured(() => { for (let t = .04; t <= 1; t += .008) { const r = t * len, x = lean + ca * r, y = .2 + sa * r, z = h + Math.sin(t * 2.6) * lift - t * t * (old ? 2.6 : 1.5), w = .6 * Math.sin(Math.min(1, t * 1.15) * 3) + .08, one = Math.floor(t * 30), gap = t * 30 - one;
      R.fleck(x, y, z + .03, STRAW[2]); R.fleck(x, y, z + .06, STRAW[3]); if (gap > .66) continue; for (const s of [-1, 1]) for (let q = .03; q < w * (.82 + hash(one, k + s) * .2); q += .03) R.fleck(x - sa * q * s + ca * q * .35, y + ca * q * s + sa * q * .35, z - q * .8, step(list, clamp(lit + (q < w * .4 ? .16 : -.04) - (gap > .44 ? .24 : 0), 0, .99))); } }) });
  }
  return out;
}
function stem(x, y, h, lean, r0, r1) { // a palm's trunk, with the rings its old leaves have left
  for (let z = 0; z < h; z += .035) { const t = z / h, cx = x + lean * t * t, cy = y + .2 * t, r = r0 + (r1 - r0) * t + Math.max(0, .1 - z * .2) , ring = z * 3.1 % 1 < .3; for (let a = -.9; a < 2.5; a += .03 / r) { const v = .5 - Math.cos(a) * .24 + Math.sin(a) * .28 - (ring ? .2 : 0); R.fleck(cx + Math.cos(a) * r, cy + Math.sin(a) * r, z, step(BARK, clamp(v, 0, .99))); } }
  for (let z = 0; z < h; z += .3) R.castShadow(x + lean * (z / h) ** 2, y, z, .17);
}
function coconut(seed, h, lean) {
  const leaves = fronds(h, lean, seed, wet() ? LEAF.wet : LEAF.neem); leaves.push({ x: lean, y: .2, z: h, k: 1, r: .2, px: R.captured(() => { for (let k = 0; k < 5; k++) R.sphere(lean + Math.cos(k * 1.3) * .24, .2 + Math.sin(k * 1.3) * .24, h - .22, .15, k % 2 ? [122, 132, 70] : [170, 132, 78], 'solid'); }) });
  return { leaves, trunk(x, y) { stem(x, y, h, lean, .21, .13); for (let n = 0; n < 15; n++) for (let r = .4; r < 2.7; r += .4) R.castShadow(x + lean + Math.cos(n * .42) * r, y + Math.sin(n * .42) * r, h - r * .3, .2, 1, .5); } };
}
function palmyra(seed, h) {
  const leaves = []; for (let n = 0; n < 26; n++) {
    const a = hash(n, seed) * 6.283, dead = n < 6, up = dead ? -.75 + hash(n, seed + 1) * .3 : -.2 + hash(n, seed + 1) * 1.15, list = dead ? LEAF.late : wet() ? LEAF.wet : LEAF.neem, f = Math.cos(up), dx = Math.cos(a) * f, dy = Math.sin(a) * f, dz = Math.sin(up), sx = -Math.sin(a), sy = Math.cos(a), lit = clamp(.42 + up * .16 - (dx - dy) * .14, .1, .8);
    leaves.push({ x: dx, y: dy, z: h + dz, k: n * 3, r: .5, px: R.captured(() => { for (let q = 0; q < .6; q += .03) R.fleck(dx * q, dy * q, h + dz * q, STRAW[2]);
      for (let s = -1.2; s <= 1.2; s += .035) { const rib = (s + 1.2) / .2, one = Math.floor(rib), gap = rib - one; for (let q = .08; q < .98 - Math.abs(s) * .14 - Math.abs(gap - .5) * .3; q += .03) { const u = .55 + Math.cos(s) * q, w = Math.sin(s) * q; R.fleck(dx * u + sx * w, dy * u + sy * w, h + dz * u - q * q * (dead ? .5 : .16), step(list, clamp(lit + (gap < .5 ? .1 : -.1) + q * .12, 0, .99))); } } }) });
  }
  return { leaves, trunk(x, y) { stem(x, y, h, 0, .25, .17); for (let k = 0; k < 10; k++) R.castShadow(x + Math.cos(k * .63) * .8, y + Math.sin(k * .63) * .8, h, .5); R.castShadow(x, y, h, .9); } };
}

/* ---------- stone and wood ---------- */
// anything with six sides: a worn, lit rim, a darker foot, and grain that runs along it
function block(x0, y0, z0, x1, y1, z1, c, seed = 0) {
  const list = rampOf(c), big = Math.min(x1 - x0, y1 - y0), wood = c[0] > c[2] * 1.5 && c[0] < 180, longX = x1 - x0 >= y1 - y0, e = Math.min(.07, big * .3, (z1 - z0) * .4), t = (a, b, base) => list[clamp(Math.floor(base + (wood ? (noise(a * .8 + seed, b * 7) - .5) * 1.1 : (noise(a * 1.9 + seed, b * 1.9 + seed) - .5) * 1.15)), 0, 5)];
  R.top(x0, y0, x1, y1, z1, (x, y) => t(longX ? x : y, longX ? y : x, x1 - x < e || y1 - y < e ? 5.2 : x - x0 < e * .7 || y - y0 < e * .7 ? 3.4 : 4.35));
  R.face('y', y1, x0, x1, z0, z1, (a, z) => t(a, z, 3.7 + (z1 - z < e ? .8 : 0) - (z - z0 < .07 ? .8 : 0) - (x1 - a < e * .5 ? -.5 : 0)));
  R.face('x', x1, y0, y1, z0, z1, (a, z) => t(a, z, 2.35 + (z1 - z < e ? .7 : 0) - (z - z0 < .07 ? .7 : 0)));
}
function rubble(a, z, base) { return blocks(a, z + 3, 11, [.1, .2, .34, .52, .74][clamp(base, 0, 4)], .62, WARM); }
// roof tiles, each one round, in rows that overlap. Seen from here they are a texture, so their light and dark stay close together
function tile(u, q, len, base, c) {
  const row = Math.floor(q * len / .3), f = q * len / .3 - row, g0 = u / .24 + (row & 1) * .5 + 40, col = Math.floor(g0), g = g0 - col, one = hash(col * 3 + 1, row), old = noise(u * .5 + base * 9, row * .45), list = rampOf(c);
  return list[clamp(Math.floor(base + .75 + (g > .3 && g < .62 ? .45 : g < .14 ? -.75 : 0) - (f > .8 ? .8 : 0) + (f < .2 ? .25 : 0) + (one > .9 ? .7 : one < .08 ? -.6 : 0) + (old - .5) * 1.1), 0, 5)];
}
function cliff(side, a, z, h, slope, under, seed, c, moss) {
  const green = wet() && moss >= .5, list = green ? undefined : rampOf(c), ix = Math.floor(a * 14.2), iy = Math.floor(-z * 17.3 + (side === 'y' ? a : -a) * 7);
  if (side === 'top') { const t = clump(Math.floor(a * 14), Math.floor(z * 14), 15, 11, green ? () => .8 : (x, y) => moss ? noise(x * .02, y * .03 + 7) > .5 ? .5 : .06 : 0, 60), n = noise(a * .5, z * .5) + torn(Math.floor(a * 14), Math.floor(z * 14)) * .3; return green ? GRASS[t < 0 ? 0 : t > .66 ? 2 : t > .3 ? 1 : 0] : t >= 0 ? step(STRAW, t * .8) : list[h < .12 ? 4 : n > .55 ? 3 : 2]; }
  return green && trailing(ix, iy, a, h - z, seed, side === 'y' ? 3.4 : 2.4) || blocks(a, z, seed, (side === 'y' ? .5 : .3) + slope * .14 - under * .05 + Math.min(0, z - .6) * .18 + (h - z < .16 ? .16 : 0), 1.5, list);
}

/* ---------- water ---------- */
// it runs in flat strokes that lie along the channel, dark in the middle and light where it catches on something
const CLEAR = inks([[18, 58, 74], [26, 78, 92], [40, 104, 114], [66, 138, 140], [122, 188, 178], [216, 242, 230]]), DARKER = inks([[8, 24, 42], [12, 36, 56], [18, 54, 76], [30, 78, 98], [70, 128, 140], [176, 218, 220]]), QUICK = inks([[30, 92, 110], [44, 116, 130], [70, 146, 152], [112, 184, 184], [176, 224, 216], [244, 255, 250]]), GLOW = inks([[24, 82, 98], [34, 108, 120], [54, 138, 142], [92, 180, 174], [156, 224, 210], [232, 255, 246]]);
const stroke = (list, s, more) => { const v = s + more; return list[v > 214 ? 5 : v > 190 ? 4 : v > 150 ? 3 : v > 112 ? 2 : v > 78 ? 1 : 0]; };
const K = 16;
function stream(net, px, sheet, rect, t, { depthOf, brimOf, FALL }) {
  for (let n = 0; n < px.length; n++) {
    const p = px[n], at = (p.iy - rect.y) * rect.w + p.ix - rect.x; sheet[at] = 0; const x = p.ix - R.X0, y = p.iy - R.Y0; if (x < 0 || y < 0 || x >= R.W || y >= R.H) continue; const i = y * R.W + x, k = p.c, L = net.level[k]; if (!L && !net.damp[k] || R.zb[i] !== R.groundZ[i]) continue;
    const D = depthOf(k), s = D - L * (D - brimOf(k));
    if (p.h <= s + .012 || L < .03) { const w = net.damp[k] * (p.h > .03 ? 1 : clamp(1 - p.e / .42, 0, 1)); if (w > .42) { const m = p.h > .03 ? .62 : .74; R.tint(i, m * .92, m, m * 1.08); } continue; }
    const f = net.flow[k], kind = net.kind(k), dir = net.sign[k], held = net.held[k] && net.up[k] === -2, pace = kind === 'current' ? 74 : kind === 'deep' ? 9 : 30, run = strokeAt(Math.floor(p.u * dir * K - t * pace * Math.min(1, f * 1.6) - Math.abs(p.v) * 9 + Math.sin(t * .5) * 2 * (1 - f)), Math.floor(p.v * K + k * 0)), shore = p.h - s;
    let more = -14 + f * 26 + (shore < .1 ? 38 : 0); if (kind === 'deep') more = -34 - (shore < .16 ? 0 : 6); else if (kind === 'current') more = 26 + (shore < .14 ? 52 : 0); if (held) more = 14 + Math.sin(p.u * 5.2) * Math.sin(t * 1.5 + p.v * .6) * 34; const foam = net.foam[k]; if (foam) more += foam * 96 * (strokeAt(Math.floor(p.u * 40 - t * 22 * dir), Math.floor(p.v * 40)) / 255);
    R.pix[i] = stroke(held ? GLOW : kind === 'deep' ? DARKER : kind === 'current' ? QUICK : CLEAR, run, more); const d = p.base - s * FALL; R.zb[i] = d; R.groundZ[i] = d; sheet[at] = 40 + L * 215;
  }
}
const tonesOf = new WeakMap(), six = tones => { let r = tonesOf.get(tones); if (!r) tonesOf.set(tones, r = inks([tones[0].map(v => v * .82), tones[0], tones[1], tones[2], tones[3], tones[4]])); return r; };
function water(list, t, { flow = [0, 0], tones, along = 'x' }) {
  const lit = six(tones), a = along === 'x' ? 0 : 1, go = flow[a] * t * K * .75, side = flow[1 - a] * t * K * .4;
  for (const p of list) { const x = p.ix - R.X0, y = p.iy - R.Y0; if (x < 0 || y < 0 || x >= R.W || y >= R.H) continue; const i = y * R.W + x; if (R.zb[i] !== R.groundZ[i]) continue; R.pix[i] = stroke(lit, strokeAt(Math.floor((a ? p.y : p.x) * K - go), Math.floor((a ? p.x : p.y) * K - side)), p.low < .2 ? 34 : 0); }
}
const channel = (along, lane, edge, t, flow) => stroke(CLEAR, strokeAt(Math.floor(along * K - t * flow * 26), Math.floor(lane * 3)), edge > .84 ? 44 : flow ? 8 : -20);
// standing water over a field: the sky in it, broken by young plants
const SKY = inks([[70, 112, 136], [92, 138, 156], [122, 166, 174], [158, 194, 192], [206, 222, 206], [246, 238, 212]]), flooded = (x, y, t) => stroke(SKY, strokeAt(Math.floor((x - y) * 9 + t * 3), Math.floor((x + y) * 9)), 6);

const WET_BLADES = inks([[62, 98, 58], [78, 120, 62], [100, 142, 68], [128, 168, 80], [158, 190, 96]]), DRY_BLADES = inks([[132, 100, 62], [150, 118, 70], [172, 140, 82], [194, 162, 98], [212, 184, 118]]), dimmed = new Map();
function blade(lit, x, y, ix, iy, deep) {
  const lay = lit ? lit.at(x, y, 0, ix, iy) : null, m = deep ? lay ? deep.map((v, k) => v * lay[k]) : deep : lay, own = wet() ? WET_BLADES : DRY_BLADES; if (!m) return own;
  const key = (wet() ? 'w' : 'd') + m.join(); if (!dimmed.has(key)) dimmed.set(key, own.map(c => rgb((c & 255) * m[0], (c >> 8 & 255) * m[1], (c >> 16 & 255) * m[2]))); return dimmed.get(key);
}
// scenery is lined only where it stands against open ground, or well in front of something else, and never in black
function edge(i) {
  const { zb, groundZ: g, W } = R, d = zb[i], a = i - W, b = i + W, c = i - 1, e = i + 1;
  if (zb[b] === g[b] || zb[c] === g[c] || zb[e] === g[e] || zb[a] === g[a]) R.tint(i, .7, .66, .78); else if (zb[e] - d > 1.6 || zb[b] - .087 - d > 1.6) R.tint(i, .8, .77, .87);
}

// moss on stone: small dabs with the stone between them, thickest in the middle of a patch
const MOSSY = [rgb(52, 62, 52), rgb(62, 78, 54), rgb(80, 98, 60)]; function moss(x, y, stone) { const n = noise(x * 5.5, y * 5.5) * .65 + noise(x * 13, y * 13) * .35; return n < .42 ? stone : MOSSY[n < .54 ? 0 : n < .66 ? 1 : 2]; }
/* ---------- what lies beyond a hall under the hill ---------- */
// The room stands like a block of masonry in something far larger and older. Its own foundations go down from the edge of the floor,
// and past them is the painted cistern, which stays where it is in the world: it never slides against the room.
const DROP = 4.6, FADE = 90; let bases = null;
const under = () => [0, 1, 2, 3, 4, 5].map(n => WARM.map(c => { const q = 1 - n * .14; return rgb((c & 255) * q, (c >> 8 & 255) * q, (c >> 16 & 255) * (q + n * .03)); }));
export const beyondWith = (far, { bright = 2.5, down = 40, soft = 110, across = 0 } = {}) => {
  const DEEP = [9, 14, 24], tones = new Map(), tone = (q, k) => { const key = q * 8 + k; let c = tones.get(key); if (c === undefined) { const r = q & 255, g = q >> 8 & 255, b = q >> 16 & 255, l = r * .3 + g * .59 + b * .11, m = k / 7; c = rgb(DEEP[0] + ((r + l) * .5 * bright - DEEP[0]) * m, DEEP[1] + ((g + l) * .5 * bright - DEEP[1]) * m, DEEP[2] + ((b * 1.2 + l) * .45 * bright - DEEP[2]) * m); tones.set(key, c); } return c; };
  return function beyond(x, y, ix, iy, room) {
    let c; if (typeof room === 'function') { for (let h = .1; h < 2.7; h += .13) if (room(x - h * R.SINK, y - h * R.SINK)) { const a = (x - y) * .7, k = h / 2.7; bases ||= under(); return h < .2 ? WARM[2] : blocks(a, 8 - h, 73, .42 - k * .1, 1.5, bases[Math.min(5, Math.floor(1 + k * 5 + torn(ix, iy) * .8))]); } c = R.project(0, 0, 0); }
    else { const [x0, y0, x1, y1] = room, over = Math.max(y - y1, x - x1), k = 1 / R.SINK; // follow the view ray down past the rim
      if (over > 0 && over * k < DROP) { const h = over * k, right = x - x1 > y - y1, a = right ? y - h * R.SINK : x - h * R.SINK; if (right ? a > y0 - .2 && a < y1 + .05 : a > x0 - .2 && a < x1 + .05) { bases ||= under(); return blocks(a, 8 - h, right ? 71 : 77, (right ? .3 : .5) + (h < .14 ? .3 : 0), 1.15, bases[Math.min(5, Math.floor(h / DROP * 6 + torn(ix, iy) * .8 + .1))]); } }
      c = R.project((x0 + x1) / 2, (y0 + y1) / 2, 0); }
    const u = ix - Math.round(c.sx) + (far.w >> 1) + across, v = iy - Math.round(c.sy) + (far.h >> 1) - down, m = ((u % (far.w * 2)) + far.w * 2) % (far.w * 2), col = m < far.w ? m : far.w * 2 - 1 - m;
    const edge = Math.min(v, far.h - 1 - v), dim = clamp((edge + torn(ix, iy) * 16) / soft, 0, 1); if (dim <= 0) return tone(0, 0); return tone(far.px[v * far.w + col] & 0xffffff, Math.ceil(dim * 7));
  };
};

/* ---------- the pictures, in the sizes and seasons they are needed ---------- */
export function countryArt(p, place) {
  const kept = new Map(), once = (key, make) => { if (!kept.has(key)) kept.set(key, make()); return kept.get(key); }, season = () => wet() ? 'wet' : 'dry', hall = !!p.spires;
  const leafy = c => (c >> 8 & 255) >= (c & 255) * .98 && (c >> 8 & 255) > (c >> 16 & 255) + 8, isLeaf = (s, x, y) => leafy(s.px[y * s.w + x]);
  // the leaves keep every shape they were painted with, and lose their green as far as the season asks
  const parched = (s, k) => k ? each(s, (x, y) => { const c = s.px[y * s.w + x]; if (!c || !leafy(c)) return c; const d = step(LEAF.dry, clamp((light(c) - .1) * 1.75, 0, .99)), q = (n, m) => ((c >> n & 255) * (1 - k) + (d >> n & 255) * k) * m; return rgb(q(0, 1), q(8, 1), q(16, 1)); }) : s;
  const tree = (key, name, k, dry, { flip = false, thin = 0, high = 1 } = {}) => () => {
    const raw = sized(flip ? mirror(p[name]) : p[name], k, k * high), s = parched(raw, wet() ? 0 : dry), n = thin ? (x, y) => noise(x * .09 + 4, y * .12) > thin : () => true, top = Math.round(s.h * .74), mine = (x, y) => y < top && isLeaf(raw, x, y);
    const body = { ...s, px: s.px.map((c, i) => mine(i % s.w, i / s.w | 0) ? 0 : c) }, leaves = pieces(s, 0, .9, (x, y) => mine(x, y) && n(x, y)), wide = s.w / R.S / 1.414;
    return { leaves, trunk(x, y) { stand(body, x, y, { lift: .1 }); for (const l of leaves) R.castShadow(x + l.x, y + l.y, Math.max(2.4, l.z), wide * .2, 1, .1); for (let z = .1; z < s.ay / R.S - 1; z += .45) R.castShadow(x, y, z, clamp(wide * .09, .24, .5), 1, .1); } };
  };
  const bush = (name, k, dry, flip) => () => { const s = parched(sized(flip ? mirror(p[name]) : p[name], k), wet() ? 0 : dry), leaves = pieces(s, 0, .3); for (const l of leaves) l.z = .9 + l.z * .5; return { leaves, trunk(x, y) { R.castShadow(x, y, .2, s.w / R.S * .32, 1, .1); R.castShadow(x + .1, y, .7, s.w / R.S * .26, 1, .1); } }; };
  const rocks = k => once(`rock ${k} ${season()}`, () => { const s = sized(p.boulders, k); return wet() ? s : each(s, (x, y) => { const c = s.px[y * s.w + x], mossy = (c >> 8 & 255) > (c >> 16 & 255) + 8; return c && step(WARM, clamp((light(c) - .1) * (mossy ? 1.35 : 1.75), 0, .99)); }); });
  const night = !!p.forest1, shrub = () => wet() ? 'green' : 'dry', trees = night ? { tamarind: tree('t', 'forest3', 1, .3), tamarindDry: tree('d', 'forest2', .9, .3), bush: bush('broad', 1, .3), scrub: bush('fern', .9, .45, true), thorn: bush('fern', 1.1, .3), coconut: tree('c', 'forest1', 1, .2), coconutTall: tree('c2', 'forest1', 1.1, .2, { flip: true }) }
    : { tamarind: tree('t', 'tamarind', 1, .5), tamarindDry: tree('d', 'thorn', 1.05, .45), coconut: tree('c', 'palmyra', 1.12, .3, { flip: true }), coconutTall: tree('c2', 'palmyra', 1.06, .3, { high: 1.2 }), palmyra: tree('p', 'palmyra', 1, .3), palmyraShort: tree('p2', 'palmyra', .92, .35, { flip: true, high: .82 }), bush: bush('green', .9, .35), scrub: () => bush(shrub(), .74, 0, true)(), thorn: () => bush(shrub(), .96, 0)() };
  return {
    trees: { ...trees, ...(p.palmyra ? {} : { palmyra: () => palmyra(701, 6.6), palmyraShort: () => palmyra(801, 5) }) },
    neem(x, y, k) { const raw = p.neem ? sized(p.neem, k * .92) : null; if (!raw) return []; const s = parched(raw, wet() ? 0 : .22), o = R.project(x, y, 0), high = .5, all = pieces({ ...s, ay: s.ay }, high, .85, (a, b) => isLeaf(raw, a, b) && b < s.h * .74), dx = Math.round(o.sx - R.OX), dy = Math.round(o.sy - R.OY - high * R.S * .866); stand({ ...s, px: s.px.map((c, i) => c && !(leafy(c) && i / s.w < s.h * .74) ? c : 0) }, x, y, { z: high }); R.castShadow(x, y, 1, .7, 1, .1); return all.map(l => { for (let n = 0; n < l.px.length; n += 5) { l.px[n] += dx; l.px[n + 1] += dy; l.px[n + 2] += o.d + high * .5; } return { ...l, x: l.x + x, y: l.y + y }; }); },
    boulders(x, y, k, seed) { const s = rocks(Math.round(k * 12.5) / 10), w = s.w / R.S; stand(seed % 2 ? s : mirror(s), x + .3 * k, y + .3 * k, { deep: .3 }); for (let q = 0; q < 2.2 * k; q += .4) { R.castShadow(x, y, q, 1.5 * k * (1 - q * .12 / k), 1, .1); R.castShadow(x - 1.6 * k, y + .9 * k, q * .4, .9 * k, 1, .1); R.castShadow(x + 1.6 * k, y - .6 * k, q * .4, 1 * k, 1, .1); } },
    cliff, tile, rubble, block, edge, blade, grassy: (x, y) => patch(x, y, 1.5, .34, 9), mix, paved, yard, field, water, channel, stream, flooded, tufts: tuftsAt, ghost: rgb(48, 44, 68), moss,
    pictures: p, stood: (name, x, y, { flip = false, ...more } = {}) => p[name] && stand(flip ? mirror(p[name]) : p[name], x, y, { deep: .1, ...more }), // a picture one place has painted for itself
    things: { ...makeThings(p, { once, parched, wet, rampOf, step, light }), person: makeCast(p) }, ...(place.SCENERY ? { dress(stage) { for (const [name, x, y, k = 1, flip = false, z = 0] of place.SCENERY) { if (!p[name]) continue; const s = once(`stood ${name} ${k} ${flip} ${season()}`, () => parched(sized(flip ? mirror(p[name]) : p[name], k), wet() ? 0 : .3)); stage.near(x, y, s.w / R.S * .8, s.h / R.S + z, () => { stand(s, x, y, { z, deep: .1 }); const wide = s.w / R.S / 1.414; if (!z) for (let q = .1; q < s.ay / R.S * 1.1; q += .5) R.castShadow(x, y, q, clamp(wide * .3, .2, 1.4), 1, .1); }); } } } : {}),
    ...(night && p.far ? { vista: beyondWith(p.far, { bright: 1.15, down: 40, soft: 50, across: 420 }) } : {}), ...(hall ? { beyond: beyondWith(p.far), ridge: 2.4, round: roundHall(p) } : {}),
  };
}
// rock in the dark round a hall. Always the same for the same room, dimmer than anything near him, and never where anybody can walk
const DIM = [.62, .66, .78], FAINT = [.4, .46, .62], roundHall = p => (stage, [x0, y0, x1, y1]) => {
  const seed = Math.abs(x0 * 7 + y1 * 13), at = (name, x, y, k = 1, flip = false, tone = DIM) => { const s = toned(sized(flip ? mirror(p[name]) : p[name], k), tone); stage.near(x, y, s.w / R.S * .8, s.h / R.S, () => stand(s, x, y, { lift: 0 })); }, r = n => hash(seed, n);
  for (let n = 0, x = x0 - 1 + r(1) * 2; x < x1; x += 4.6 + r(n + 2) * 2.4, n++) at(n % 3 === 2 ? 'bank-a' : 'spires', x + 6.4, y1 + 11 + r(n + 30) * 1.8, .8 + r(n + 60) * .35, r(n + 80) > .5);
  // farther still, what others built: an arch, a stair, a doorway, almost gone into the dark
  for (let n = 0, x = x0 - 6; x < x1 + 2; x += 8.5 + r(n + 100) * 3, n++) at(['ruin', 'steps', 'mouth'][(n + Math.floor(seed)) % 3], x + 11, y1 + 17 + r(n + 110) * 2, .8, r(n + 120) > .5, FAINT);
  for (let n = 0, y = y0; y < y1 + 2; y += 4.8 + r(n + 12) * 2, n++) at(n % 3 === 1 ? 'bank-b' : 'spires', x1 + 11 + r(n + 40) * 1.6, y + 5.4, .8 + r(n + 70) * .35, r(n + 90) > .5);
};

// How play is painted: large quiet shapes with torn, leafy edges, and detail only where somebody should look. The films keep the
// older way. Nothing is moved by it. Every colour here is the scene's own, brought closer together.
import { PALETTE as C } from '../config.js';
import * as R from '../renderer.js';
const { noise, hash, shade, clamp, rgb } = R;
const ink = c => rgb(...c), inks = list => list.map(ink), mul = (c, m) => c.map((v, k) => v * m[k]);
// where one colour gives way to another the edge is torn like blades of grass, taller than wide. It is the only fine grain on the ground
const torn = (ix, iy) => (noise(ix * .55, iy * .24) - .5) * .62 + (noise(ix * .17 + 9, iy * .2) - .5) * .5;
const pick = (tones, v) => tones[clamp(Math.floor(v * tones.length), 0, tones.length - 1)];
// small things grow in company: true on a few chosen patches of ground, and nowhere else
const patch = (x, y, size, much, seed) => noise(x / size + seed, y / size - seed) > 1 - much;

/* ---------- things that stand in both places ---------- */
// a tree crown made of a few dozen big leafy clumps, lit as one round thing from above and from the left
function crown(clumps, { size = 1, tones, seed, each = 7, grow = .62, flat = .72 }) {
  const ramp = inks(tones), leaves = [], n = clumps.length * each, tall = Math.max(...clumps.map(c => c[2])), low = Math.min(...clumps.map(c => c[2])) - 1.2, lean = .07 * Math.min(1, 3 / Math.max(...clumps.map(c => Math.abs(c[0]))));
  for (let k = 0; k < n; k++) {
    const [cx, cy, cz, r] = clumps[k % clumps.length], first = k < clumps.length, a = hash(k, seed) * 6.283, t = first ? 0 : hash(k, seed + 1) * 2 - 1, d = first ? 0 : (.45 + hash(k, seed + 2) * .5) * r, f = Math.sqrt(1 - t * t);
    const x = (cx + Math.cos(a) * f * d) * size, y = (cy + Math.sin(a) * f * d) * size, z = (cz + t * d * flat) * size, s = r * grow * (first ? 1.25 : .7 + hash(k, seed + 3) * .4) * size;
    const p = R.project(x, y, z), rp = s * 10, high = (z / size - low) / (tall - low), left = (y - x) / size * lean;
    leaves.push({ x, y, z, k: k * 3, r: s * .8, px: R.captured(() => {
      for (let iy = Math.floor(p.sy - rp); iy <= p.sy + rp; iy++) for (let ix = Math.floor(p.sx - rp); ix <= p.sx + rp; ix++) {
        const dx = (ix + .5 - p.sx) / rp, dy = (iy + .5 - p.sy) / rp / .86, nn = dx * dx + dy * dy; if (nn > 1 - noise(ix * .5 + k, iy * .42) * .42) continue;
        const nz = Math.sqrt(Math.max(0, 1 - nn)), v = high * .62 + left - dx * .16 - dy * .4 + nz * .1 + torn(ix + k * 7, iy) * .16;
        const w = R.unproject(ix + .5, iy + .5 + z * 8.66), c = v > .78 ? 3 : v > .56 ? 2 : v > .3 ? 1 : 0; R.plot(w.x + nz * s * .5, w.y + nz * s * .5, z + nz * s * .41, ramp[c]);
      }
    }) });
  }
  return leaves;
}
const DRY_LEAF = [[80, 78, 56], [102, 102, 64], [126, 122, 74], [150, 142, 86]], WET_LEAF = [[30, 54, 50], [44, 76, 56], [64, 102, 64], [92, 132, 76]];
const green = () => C.leafMid[0] < 80, leafy = () => green() ? WET_LEAF : DRY_LEAF; // whichever season is being painted
const TAMARIND = [[0, 0, 5.2, 2], [-2.3, -.5, 4.4, 1.7], [2.3, .7, 4.3, 1.7], [.2, -2.3, 4.6, 1.6], [-.4, 2.3, 4.1, 1.6], [1.4, -1.4, 5.3, 1.4], [-1.5, 1.1, 5, 1.4]];
function tamarind(seed, k) {
  const leaves = crown(TAMARIND, { size: k, seed, tones: leafy() });
  return { leaves, trunk(x, y) {
    const fork = [x + .1, y + .1, 2 * k]; R.capsule([x, y, 0], fork, .5 * k, .36 * k, C.bark);
    for (const [a, b, c] of [[-2, -.3, 3.9], [2, .6, 3.8], [.2, -2, 4], [-.3, 2, 3.7], [.1, 0, 4.6]]) R.capsule(fork, [x + a * k * .85, y + b * k * .85, c * k], .24 * k, .1 * k, C.bark);
    for (const l of leaves) R.castShadow(x + l.x, y + l.y, l.z, l.r, 1, .1);
  } };
}
function bush(seed, r, tones) {
  const leaves = crown([[0, 0, .55, .8], [-.55, .2, .4, .6], [.5, -.1, .42, .62], [.05, .5, .34, .55]].map(q => q.map(v => v * r * 1.25)), { seed, tones, each: 3, grow: .8 }).map(l => ({ ...l, z: 1.1 + l.z * .4 }));
  return { leaves, trunk(x, y) { for (const l of leaves) R.castShadow(x + l.x, y + l.y, .2, l.r, 1, .1); } };
}
const trees = {
  tamarind: () => tamarind(301, 1.12), tamarindDry: () => tamarind(401, .92),
  bush: () => bush(31, .9, leafy()), scrub: () => bush(41, .7, C.leafMid[0] < 80 ? WET_LEAF : [[112, 96, 62], [132, 112, 68], [152, 130, 78], [170, 148, 90]]), thorn: () => bush(51, 1, C.leafMid[0] < 80 ? WET_LEAF : [[84, 78, 58], [102, 94, 64], [122, 110, 72], [140, 126, 80]]),
};
function neem(x, y, k, clumps, tones) { return crown(clumps, { size: k, seed: 7, grow: .56, tones: tones ? tones : green() ? [[44, 82, 48], [62, 106, 54], [86, 134, 62], [116, 160, 76]] : [[58, 70, 50], [80, 94, 56], [106, 118, 64], [134, 140, 78]] }).map((l, n) => ({ ...l, px: l.px, k: n * 2, moved: true })).map(l => at(l, x, y)); }
function at(l, x, y) { const o = R.project(x, y, 0), z = R.project(0, 0, 0), dx = Math.round(o.sx - z.sx), dy = Math.round(o.sy - z.sy), px = l.px.slice(); for (let n = 0; n < px.length; n += 5) { px[n] += dx; px[n + 1] += dy; px[n + 2] += o.d; } return { ...l, x: l.x + x, y: l.y + y, px }; }

// rounded rocks in three planes: a top that takes the light, a side, and a side turned away. Moss lies on top in one piece
function boulder(x, y, z, r, h, seed) {
  const da = .07 / Math.max(r, .5), wet = C.leafMid[0] < 80, c = wet ? [128, 134, 142] : [176, 152, 134];
  for (let e = -.5; e <= 1.5708; e += da) for (let a = -1.3; a < 2.9; a += da / Math.max(.25, Math.cos(e))) {
    const ca = Math.cos(a), sa = Math.sin(a), ce = Math.cos(e), se = Math.sin(e), bump = .86 + noise(ca * 1.2 + seed, sa * 1.2 + se * 1.4 + 5) * .28, round = 1 / Math.pow(Math.pow(Math.abs(ce), 2.8) + Math.pow(Math.abs(se), 2.8), .357), q = bump * round;
    const wob = (noise(a * 2.2 + seed, e * 2.4) - .5) * .5, side = sa - ca + wob, lv = se + wob * .5 > .62 ? 3 : side > .25 ? 2 : side > -.75 ? 1 : 0, px = x + ca * ce * r * q, py = y + sa * ce * r * q, pz = z + se * h * q, green = wet && se + wob * .8 > .74 && noise(px * 1.3 + 4, py * 1.3) > .42;
    R.plot(px, py, pz, green ? ink(se > .93 ? WET_LEAF[2] : WET_LEAF[1]) : shade(c, lv));
  }
  for (let q = 0; q < h; q += .3) R.castShadow(x, y, z + q, r, 1, .1);
}
function boulders(x, y, k, seed) {
  const one = (a, b, z, r, h, n) => boulder(x + a * k, y + b * k, z * k, r * k, h * k, seed * 7 + n);
  one(0, .1, .3, 1.6, 1.35, 1); one(-1.9, .9, .1, 1, .8, 2); one(1.8, -.1, .15, 1.15, .85, 3); if (k > .6) one(.15, 0, 1.7, 1.05, .8, 5);
}
// a hillside: broad leaning planes with a few long cracks, creeper hanging over the top in sheets
function cliff(side, a, z, h, slope, under, seed, c, moss) {
  if (moss < .5) return bare(side, a, z, h, slope, under, seed, c, moss);
  if (side === 'top') { const n = noise(a * .5, z * .5) + torn(Math.floor(a * 8), Math.floor(z * 8)) * .2; return ink(n > .62 ? WET_LEAF[1] : WET_LEAF[0]); }
  const big = noise(a * .42 + seed, z * .3 + 3), hang = h - z < .5 + noise(a * .8, seed) * 2.6 + (noise(a * 4.5, 2) - .5) * .8, foot = z < .7 * noise(a * 1.1 + 5, 1);
  if (hang) return ink(WET_LEAF[big > .55 ? 1 : 0]); if (foot) return ink(WET_LEAF[1]);
  const v = (side === 'y' ? 1.7 : .9) + slope * 1.1 - under * .8 + (big - .5) * 1.3, crack = Math.abs(noise(a * .5 + seed * 3, z * .28) - .5) < .012;
  return shade([104, 112, 122], crack ? 0 : clamp(Math.floor(v + .4), 0, 2));
}
// a face with nothing growing on it but a little moss: the hill in the dry season, and rock that never sees the sun
function bare(side, a, z, h, slope, under, seed, c, moss) {
  if (side === 'top') { const n = noise(a * .5, z * .5) + torn(Math.floor(a * 8), Math.floor(z * 8)) * .2; return moss && n > .92 - moss ? shade(C.leafDeep, 2) : shade(c, h < .15 ? 3 : n > .55 ? 2 : 1); }
  const big = noise(a * .42 + seed, z * .3 + 3), soft = noise(a * .8 + 4, z * .9) + (noise(a * 4.5, z * 3) - .5) * .22 + (h - z < .5 ? .2 : 0); if (moss && soft > 1.02 - moss * .9) return shade(C.leafDeep, side === 'y' ? 2 : 1);
  const v = (side === 'y' ? 2.1 : 1.1) + slope * 1.2 - under * .9 + (big - .5) * 1.4 - (z < .35 ? .5 : 0), crack = Math.abs(noise(a * .5 + seed * 3, z * .28) - .5) < .022 && noise(a * .3 + 7, z * .2 + seed) > .5; return shade(c, crack ? 0 : clamp(Math.floor(v + .4), 0, 3));
}
// roof tiles: one warm colour, a course line here and there, a few patches of newer and older tile
function tile(u, q, len, base, c) {
  const row = Math.floor(q * len / .3), f = q * len / .3 - row, old = noise(u * .55 + base * 9, row * .5), c2 = [c[0] * .9 + 6, c[1] * .9 + 8, c[2] * .9 + 12];
  const course = f > .74 && noise(u * 1.4 + row * 5, row) > .46, gap = f > .3 && (u / .48 + (row % 2) * .5 + 40) % 1 < .16 && noise(u * .8, row * .7 + 4) > .6;
  return shade(c2, clamp(base - (course || gap ? 1 : 0) + (old > .74 ? 1 : 0) - (q > .95 ? 1 : 0), 0, 4));
}
function rubble(a, z, base) { // dry walls: large stones with soft joints
  const row = Math.floor(z / .36), f = a / .95 + (row % 2) * .5, b = Math.floor(f), joint = z / .36 - row < .14 || f - b < .07;
  return shade([158, 134, 116], clamp(base - (joint ? 1 : 0) - (hash(b, row * 5 + 1) > .8 ? 1 : 0), 0, 4));
}
// scenery is outlined only where it stands against open ground, or where one big thing stands well in front of another
function edge(i) {
  const { zb, groundZ: g, W } = R, d = zb[i], a = i - W, b = i + W, c = i - 1, e = i + 1;
  if (zb[b] === g[b] || zb[c] === g[c] || zb[e] === g[e]) R.tint(i, .74, .7, .8); else if (zb[e] - d > 1.6 || zb[b] - .173 - d > 1.6) R.tint(i, .8, .77, .87);
}
// blades of grass keep to the colour of the ground they grow from, and to the light it lies in
const WET_BLADES = [[40, 74, 58], [52, 90, 62], [66, 108, 68], [86, 128, 76], [104, 146, 84]], DRY_BLADES = [[142, 108, 70], [152, 118, 74], [164, 130, 80], [178, 144, 88], [190, 156, 98]];
const cut = new Map(); function blade(lit, x, y, ix, iy, deep) {
  const lay = lit ? lit.at(x, y, 0, ix, iy) : null, m = deep ? lay ? mul(deep, lay) : deep : lay, tones = lit && lit.blades || (C.leafMid[0] < 80 ? WET_BLADES : DRY_BLADES), key = tones.join() + (m ? '*' + m.join() : ''); if (!cut.has(key)) cut.set(key, inks(tones.map(c => m ? mul(c, m) : c))); return cut.get(key);
}
const grassy = (x, y) => patch(x, y, 1.5, .34, 9);
// any ground in one colour: its shades are laid in a few broad steps instead of from pixel to pixel
const STEP = .075; function mix(c, v, ix, iy) { const k = Math.round((v + torn(ix, iy) * .05) / STEP) * STEP; return rgb(c[0] * k, c[1] * k, c[2] * k); }

/* ---------- the hidden valley ---------- */
const TURF = inks([[42, 74, 62], [54, 92, 64], [72, 114, 68], [98, 140, 74]]), STONE = [140, 146, 150], SEAM = ink([124, 131, 138]), PATH = inks([[100, 90, 74], [120, 106, 84], [140, 124, 96]]);
const valley = {
  slab: STONE, joints(b) { // one clean floor over the slabs, with a few soft seams: a dotted line at every edge was the busiest thing on the bridge
    const lit = shade(STONE, 3); for (let y = b.y0; y < b.y1 - .04; y += .035) for (let x = b.x0; x < b.x1; x += .035) { const n = (y - b.y0) / 1.1 % 1; R.plot(x, y, b.z + .03, n < .16 && noise(x * 1.1, Math.floor((y - b.y0) / 1.1) * 3) > .4 ? SEAM : lit); } },
  falls: [[40, 84, 104], [48, 100, 116], [64, 124, 136], [92, 152, 160], [140, 190, 190]],
  top(stage, x, y, ix, iy, fine, wet) {
    const way = y > 0 ? Math.abs(x - Math.sin(y * .5) * .6) : Math.abs(x - Math.sin(y * .6) * .25), t = torn(ix, iy), flags = Math.hypot(x, y - 3.9) < 1.7 || y < -5 && Math.abs(x) < 1.7 || y < -4.4 && Math.abs(x - 2.3) < .46 || y < -6.2 && y > -7.7 && Math.abs(x - 1.4) < .8;
    if (flags) { const row = Math.floor(y / 1.15), u = x / 1.5 + (row % 2) * .5, joint = y / 1.15 - row < .18 || u - Math.floor(u) < .13; return Math.hypot(x, y - 3.9) > 1.5 + t * .4 && y > 0 || joint && noise(x * 1.2, y * 1.2) > .62 ? TURF[1] : joint ? SEAM : shade(STONE, 3); }
    if (way < .85 + t * .45) return pick(PATH, .52 + (.5 - way) * .3 + t * .3);
    const v = .44 + (noise(x * .3 + 2, y * .3 + 6) - .5) * 1.1 + t * .26, near = way < 2.2 && way > 1, flower = patch(x, y, 1.1, .24, 31) && way > 1.2 && way < 5;
    if (flower && hash(Math.floor(ix / 2), Math.floor(iy / 2)) > .88) return ink([164, 152, 204]);
    if (!wet(x, y) && (patch(x, y, 1.3, .24, 7) || near && patch(x, y, .8, .28, 3))) stage.tuft(ix, iy); return pick(TURF, v);
  },
  cut(x, y, h, steep, onX, ix, iy) { const v = noise(x * 1.1, y * 1.1) + torn(ix, iy) * .3; return h < .5 ? v > .5 && h < .2 ? TURF[0] : shade([112, 116, 120], steep ? onX ? 0 : 1 : 2) : pick(BED, v); },
};
const BED = inks([[36, 58, 64], [44, 68, 72], [54, 80, 80]]);
const QUICK = new Map(), DEEP_WATER = [[24, 66, 88], [32, 86, 104], [52, 118, 128], [112, 170, 168], [206, 232, 212]];
// water in broad bands that lie along its flow. It catches the light in long strokes, close to where he crosses, and is dark elsewhere
function water(list, t, { flow = [0, 0], tones, along = 'x', focus = null }) {
  if (focus && tones[0][2] > 90 && tones[0][0] < 30) tones = DEEP_WATER; // the river at night leans to green, so that it belongs with the banks
  let lit = QUICK.get(tones); if (!lit) QUICK.set(tones, lit = (focus ? [0, .5, 1, 1.45, 2.3, 3.3] : [.6, 1.2, 1.7, 2.2, 3, 3.8]).map(k => { const a = Math.floor(k), b = Math.min(4, a + 1); return ink(tones[a].map((v, j) => (v + (tones[b][j] - v) * (k - a)) * (k > 3 && focus ? .84 : 1))); }));
  const quick = .62;
  for (const p of list) {
    const i = R.at(p.ix, p.iy); if (i < 0 || R.zb[i] !== R.groundZ[i]) continue;
    const a = p.x - flow[0] * t * quick, b = p.y - flow[1] * t * quick, u = along === 'x' ? a : b, v = along === 'x' ? b : a, wave = noise(u * .3 + 4, v * .95) * .62 + noise(u * .8, v * 1.9 + 7) * .38, open = focus ? clamp(1.4 - Math.hypot((p.x - focus[0]) * .22, (p.y - focus[1]) * .16), 0, 1) : .6;
    const shore = p.low < .28 ? 1 : 0; let k = wave * 2.2 + open * 1.1 - .55 + shore * (focus ? .5 : .2) + (focus ? 0 : .7); if ((along === 'x' || !focus) && wave > .66 - open * .1 && noise(u * .9 + 20, v * 3.4) > .72 - open * .16) k = open > .4 ? 5 : 3.2; if (!focus && k < 5 && noise(u * 1.1 + 11, v * 4.2) > .8) k = 4;
    R.pix[i] = lit[clamp(Math.floor(k), 0, 5)];
  }
}

/* ---------- Velaneri ---------- */
const ROAD = inks([[190, 148, 112], [203, 162, 124], [213, 173, 134]]), EARTH = inks([[172, 116, 84], [183, 127, 91], [194, 139, 100]]), FIELD = { furrow: [[156, 104, 78], [168, 116, 86]], stubble: [[184, 144, 96], [194, 154, 104]], beds: [[158, 108, 80], [170, 120, 88]], regur: [[116, 94, 88], [126, 103, 94]], cotton: [[124, 101, 92], [134, 110, 98]] }, SOIL = {}; for (const k in FIELD) SOIL[k] = inks(FIELD[k]);
const LAWN = inks([[94, 136, 64], [108, 150, 70], [124, 164, 78]]), CROP = inks([[92, 78, 56], [84, 126, 60], [106, 150, 68], [132, 172, 80]]), VERGE = ink([190, 146, 94]), GREENS = inks([[92, 112, 62], [116, 136, 70]]);
function yard(x, y, ix, iy, w, stage) {
  const t = torn(ix, iy);
  if (w.road < t * .22) { const rut = w.main > 0 ? Math.min(Math.abs(x - w.lane - .5), Math.abs(x - w.lane + .5)) : Math.min(Math.abs(y - 1.35 - noise(x * .4, 1) * .25), Math.abs(y - 2.95 - noise(x * .4, 1) * .25)); return pick(ROAD, .62 + (noise(x * .22, y * .7) - .5) * .9 - (rut < .14 && noise(x * .5, y) > .42 ? .3 : 0)); }
  if (green() && w.swept > 2.6) { // after the rains there is grass wherever nobody walks
    const lawn = noise(x * .34 + 2, y * .34 + 8) - .4 + clamp(w.road, 0, 2) * .16 + t * .14;
    if (lawn > 0) { if (patch(x, y, 1.5, .4, 5)) stage.tuft(ix, iy); return hash(Math.floor(ix / 2), Math.floor(iy / 2)) > .985 && patch(x, y, 1.6, .3, 31) ? ink([236, 214, 120]) : pick(LAWN, .5 + (noise(x * .26 + 3, y * .26) - .5) * 1.2 + t * .2); }
  }
  const grassy = w.road > .35 && !(w.swept < 3.6) && (w.edge > .84 && w.edge < 1.08 ? patch(x, y, 1.5, .5, 5) : patch(x, y, 1.7, .26, 9)); // grass in clumps along the fences, not over the whole yard
  if (grassy) { stage.tuft(ix, iy); if (noise(x * 1.1, y * 1.1) + t * .4 > .5) return VERGE; }
  if (w.neem < 3.6 && patch(x, y, .8, .28, 13) && hash(ix, iy) > .8) return ink([196, 158, 82]); // the neem has dropped its leaves here, and only here
  return pick(EARTH, .5 + (noise(x * .26 + 3, y * .26) - .5) * 1.1 + t * .16 + Math.max(0, 1 - w.swept / 3.6) * .3);
}
function field(f, x, y, ix, iy, e, stage) {
  const [x0, , , , kind, alongX] = f, t = torn(ix, iy); if (e < .5) { if (patch(x, y, 1.4, .36, 17)) stage.tuft(ix, iy); return green() ? LAWN[e < .14 ? 0 : 1] : e < .14 ? SOIL.furrow[0] : ink([158, 116, 82]); }
  const a = alongX ? y : x, b = alongX ? x : y, soft = noise(x * .3 + x0, y * .3), r = ((a + (noise(b * .4, a * .6) - .5) * .2) / 1.05 % 1 + 1) % 1, tones = SOIL[kind];
  if (green()) return kind === 'stubble' || kind === 'cotton' || kind === 'regur' ? CROP[soft + t * .3 > .5 ? 3 : 2] : r < .3 ? CROP[0] : CROP[r < .5 ? 1 : soft + t * .3 > .5 ? 3 : 2]; // young crops, in rows
  if (kind === 'furrow') return tones[r < .34 && soft > .3 ? 0 : 1];
  if (kind === 'stubble') { if (r < .3 && patch(x, y, 1.2, .42, 19)) stage.tuft(ix, iy); return tones[soft + t * .3 > .5 ? 1 : 0]; }
  if (kind === 'beds') { const g = ((b / .8) % 1 + 1) % 1; return r > .28 && r < .74 && g < .66 + t * .3 && soft > .34 ? GREENS[r < .5 ? 1 : 0] : tones[r < .1 ? 0 : 1]; }
  return tones[soft + t * .3 > .52 ? 1 : 0];
}
const POOL = inks([[34, 88, 104], [44, 110, 120], [58, 130, 134], [98, 166, 160], [170, 214, 198]]);
const channel = (along, lane, edge, t, flow) => { const wave = noise(along * .8 - t * flow * .8, lane * .35); return POOL[flow && wave > .8 && edge < .7 ? 4 : edge > .86 ? 3 : wave > .55 ? 2 : 1]; };

export const ART = { trees, neem, boulders, cliff, tile, rubble, edge, blade, grassy, mix, water, valley, yard, field, channel };

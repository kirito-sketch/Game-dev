// How the Illustrated Edition paints what no picture covers: ground, banks, rock and water. It works at the size of the painted
// pictures, twice as fine as Classic, in a few flat tones with leafy edges. Every colour was taken from the approved study.
import * as R from '../../renderer.js';
const { noise, hash, clamp, rgb } = R;
export const ink = c => rgb(...c), inks = list => list.map(ink);
export const GRASS = inks([[30, 56, 58], [40, 74, 62], [56, 94, 66], [80, 116, 68], [116, 142, 72], [152, 168, 84]]);
export const PATH = inks([[96, 80, 78], [126, 104, 94], [156, 128, 112], [178, 148, 128], [194, 164, 140]]);
export const ROCK = inks([[20, 26, 40], [34, 38, 56], [46, 50, 70], [62, 64, 86], [92, 92, 112], [130, 126, 140]]);
export const FLAG = inks([[74, 72, 90], [104, 102, 116], [124, 121, 134], [146, 140, 148], [168, 158, 158]]);
export const MOSS = inks([[56, 74, 48], [80, 100, 50], [106, 124, 56], [136, 148, 68]]);
export const WATER = inks([[10, 36, 46], [16, 50, 60], [22, 68, 76], [30, 88, 92], [58, 128, 124], [102, 172, 157], [196, 228, 216]]);
export const FLOWER = inks([[176, 122, 214], [136, 88, 186], [246, 206, 96]]);

// hashing is slow and the ground asks for a lot of it, so it is dealt out once
const DECK = Float32Array.from({ length: 65536 }, (_, k) => hash(k & 255, (k >> 8) + 77));
const deal = (x, y, s) => DECK[((y * 7 + s * 37 & 255) << 8) + (x + s * 91 & 255)];
export const torn = (ix, iy) => (noise(ix * .3, iy * .34) - .5) * .6 + (noise(ix * .09 + 9, iy * .13) - .5) * .5;
export const step = (list, v) => list[clamp(Math.floor(v * list.length), 0, list.length - 1)];

// a clump of small leaves: which one covers this pixel, if any, and how the light falls on it there. `much` says how thickly they
// grow around a pixel. They lie over one another from back to front, as they would be painted
export function clump(ix, iy, w, h, much, seed = 0) {
  const cx = Math.floor(ix / w), cy = Math.floor(iy / h); let best = -1e9, tone = -1;
  for (let j = cy + 1; j >= cy - 1; j--) for (let i = cx - 1; i <= cx + 1; i++) {
    const x = (i + .15 + deal(i, j, seed + 1) * .7) * w, y = (j + .15 + deal(i, j, seed + 2) * .7) * h; if (y < best) continue;
    const size = .5 + deal(i, j, seed + 3) * .45, dx = (ix + .5 - x) / (w * size), dy = (iy + .5 - y) / (h * size), d = dx * dx + dy * dy; if (d > 1) continue;
    const a = Math.atan2(dy, dx), leaf = .5 + .5 * Math.abs(Math.sin(a * 2.5 + deal(i, j, seed + 4) * 6)); if (d > leaf || deal(i, j, seed + 5) > much(x, y)) continue;
    best = y; tone = clamp(.52 - dy * .42 - dx * .12 + (deal(i, j, seed + 6) - .5) * .5, 0, .999);
  }
  return tone;
}
// grass: quiet patches of colour, with clumps of lighter leaves over them. bright: how much light the place is given in the painting
export function grass(ix, iy, x, y, bright, thick) {
  const base = .36 + (noise(x * .34 + 2, y * .34 + 6) - .5) * .7 + torn(ix, iy) * .22, t = clump(ix, iy, 15, 9, thick, 0);
  const v = t < 0 ? base * .55 + bright * .28 : .2 + t * .42 + base * .2 + bright * .34; return step(GRASS, clamp(v, 0, .99));
}
// trodden earth: broad flat patches, lighter down the middle, and a pebble here and there
export function earth(ix, iy, x, y, middle) {
  const v = .3 + middle * .32 + (noise(ix * .05, iy * .11 + 4) - .5) * .7 + torn(ix, iy) * .22, t = clump(ix, iy, 34, 20, () => .07, 20);
  return t >= 0 ? FLAG[t > .62 ? 2 : t > .4 ? 1 : 0] : step(PATH, clamp(v, 0, .99));
}
// large worn stones let into the ground, each a shape of its own, with earth and grass between them. gone: how many are missing
export function flags(ix, iy, x, y, gone) {
  const a = x / 1.25, b = y / 1.05, i0 = Math.floor(a), j0 = Math.floor(b); let d1 = 9, d2 = 9, ci = 0, cj = 0;
  for (let j = j0 - 1; j <= j0 + 1; j++) for (let i = i0 - 1; i <= i0 + 1; i++) { const u = i + .5 + (deal(i, j, 5) - .5) * .5 + (j & 1) * .3, v = j + .5 + (deal(i, j, 6) - .5) * .4, d = Math.hypot(a - u, b - v); if (d < d1) { d2 = d1; d1 = d; ci = i; cj = j; } else if (d < d2) d2 = d; }
  const rim = d2 - d1 + torn(ix, iy) * .16; if (rim < .17 || deal(ci, cj, 8) < gone) return 0;
  const lit = .56 + (deal(ci, cj, 9) - .5) * .3 + (noise(x * 1.1, y * 1.1) - .5) * .3 - (rim < .24 ? .22 : 0); return noise(x * 1.5 + 7, y * 1.5) + torn(ix, iy) * .1 > .8 ? MOSS[rim < .3 ? 0 : 1] : step(FLAG, clamp(lit, 0, .99));
}

/* ---------- rock ---------- */
// broken rock seen square on: big blocks with a lit top edge, dark seams between them. a across, z up, in world units
export function blocks(a, z, seed, light, size = 1.25, list = ROCK) {
  const w = size, h = size * .8, i0 = Math.floor(a / w), j0 = Math.floor(z / h); let d1 = 9, d2 = 9, ci = 0, cj = 0, at = 0;
  for (let j = j0 - 1; j <= j0 + 1; j++) for (let i = i0 - 1; i <= i0 + 1; i++) { const x = (i + .2 + deal(i, j, seed) * .6) * w, y = (j + .2 + deal(i, j, seed + 1) * .6) * h, d = Math.max(Math.abs(a - x) * .92 + Math.abs(z - y) * .3, Math.abs(z - y) * 1.1 + Math.abs(a - x) * .24); if (d < d1) { d2 = d1; d1 = d; ci = i; cj = j; at = z - y; } else if (d < d2) d2 = d; }
  const seam = d2 - d1, k = deal(ci, cj, seed + 2); if (seam < .055) return list[0];
  const v = light + (k - .5) * .3 + clamp(at / h, -.5, .5) * .34 + (at > 0 && seam < .15 ? .2 : 0) - (at < 0 && seam < .16 ? .12 : 0) + (noise(a * 1.6 + seed, z * 1.6) - .5) * .18;
  return step(list, clamp(v, .08, .96));
}
// moss and creeper that hang over an edge. down: how far below it. Returns a colour, or 0 where there is none
export function trailing(ix, iy, a, down, seed, long) {
  const reach = long * (.12 + noise(a * .9 + seed, seed) ** 2 * 1.5) * (.55 + noise(a * 5.5, seed + 4) * .9); if (down > reach) return 0;
  const t = clump(ix, iy, 9, 8, () => .92, 40), end = down / reach; return t < 0 ? down < .25 ? MOSS[0] : 0 : step(end > .7 ? MOSS.slice(0, 2) : MOSS, clamp(t * .9 + .2 - end * .3, 0, .99));
}
// the face of a hill for T.rockFace, and what grows along its top
export const cliff = (side, a, z, h, slope, under, seed, c, moss) => {
  const ix = Math.floor(a * 14.2), iy = Math.floor(-z * 17.3 + (side === 'y' ? a : -a) * 7);
  if (side === 'top') { const t = clump(Math.floor(a * 14), Math.floor(z * 14), 15, 11, () => .8, 60); return t < 0 ? GRASS[0] : GRASS[t > .66 ? 2 : t > .3 ? 1 : 0]; }
  return trailing(ix, iy, a, h - z, seed, side === 'y' ? 3.4 : 2.4) || blocks(a, z, seed, (side === 'y' ? .42 : .26) + slope * .12 + Math.min(0, z - .6) * .2);
};
// a bank cut by the water: the same rock, seen below the edge of the grass
export function bank(ix, iy, x, y, h, steep, onX, low) {
  if (h > low) return ROCK[noise(x * 1.2, y * 1.2) + torn(ix, iy) > .55 ? 1 : 0];
  if (h < .14 + noise(x * 2.4, y * 2.4) * .22) return GRASS[torn(ix, iy) > .05 ? 2 : 1];
  return steep ? blocks((x - y) * .8, -h * 1.4 + 9, 5, onX ? .26 : .4, .8) : step(ROCK, .5 + torn(ix, iy) * .4);
}

/* ---------- water ----------
   A river lies in flat strokes, wide and thin, that travel with the stream. The strokes are worked out once, on a sheet that comes
   round again, and after that every pixel only has to be looked up: moving water costs little more than still water. */
const LW = 512, LH = 128; let strokes = null;
function sheet() {
  strokes = new Uint8Array(LW * LH); const lobe = (x, y, w, h, s) => { const i = Math.floor(x), j = Math.floor(y), a = R.ease(x - i), b = R.ease(y - j), q = (m, n) => deal((i + m) % w, (j + n) % h, s); return (q(0, 0) * (1 - a) + q(1, 0) * a) * (1 - b) + (q(0, 1) * (1 - a) + q(1, 1) * a) * b; };
  for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) strokes[y * LW + x] = clamp((lobe(x / 32, y / 8, 16, 16, 3) * .6 + lobe(x / 8, y / 4, 64, 32, 4) * .28 + lobe(x / 4, y / 2, 128, 64, 6) * .12) * 255, 0, 255);
}
// a list of wet pixels, made ready once the place is built: for each, where it is, and how light the water is there on the whole.
// calm(x, y) from 0, deep and dark, to 1, where the light falls
// how light a stroke lies at a spot, u along the stream and v across it, in pixels: 0 to 255
export const strokeAt = (u, v) => { if (!strokes) sheet(); return strokes[((v & LH - 1) << 9) + (u & LW - 1)]; };
export function pool(calm) {
  const ix = [], iy = [], base = []; return { ix, iy, base, push(p) { ix.push(p.ix); iy.push(p.iy); base.push(Math.round(clamp(calm(p.x, p.y, p.low), 0, 1) * 200)); } };
}
// flow: pixels a second, across and down the picture
export function water(p, t, flow) {
  if (!strokes) sheet(); const du = Math.round(-flow[0] * t), dv = Math.round(-flow[1] * t), { pix, zb, groundZ, X0, Y0, W, H } = R, n = p.ix.length;
  for (let k = 0; k < n; k++) {
    const x = p.ix[k] - X0, y = p.iy[k] - Y0; if (x < 0 || y < 0 || x >= W || y >= H) continue; const i = y * W + x; if (zb[i] !== groundZ[i]) continue;
    const s = strokes[((p.iy[k] + dv & LH - 1) << 9) + (p.ix[k] + du & LW - 1)], b = p.base[k], v = s + b * .34;
    pix[i] = WATER[s > 196 - b * .34 ? b > 96 ? 5 : 4 : v > 172 ? 3 : v > 136 ? 2 : v > 96 ? 1 : 0];
  }
}

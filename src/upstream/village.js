// Velaneri as the new opening has it: a green, well-kept village whose stepwell is emptying while the stream beside it runs full.
// Layout, ground, everyday life and colliders. What happens here is in village-story.js. North is up and to the right.
import { PALETTE as C, PEOPLE, inSeason } from '../config.js';
import { LOOK } from '../look.js';
import { lay } from '../look/light.js';
import * as R from '../renderer.js';
import * as P from '../props.js';
import * as L from '../countryside.js';
import * as FX from '../effects.js';
import { newPerson } from '../characters.js';
import { makeStage, visible, heroAt } from '../stage.js';
import { carved, drawWater, slab, mix } from '../terrain.js';
import { readyBus, drawCan as can } from '../scenes/velaneri.js';
export const ART = ['village', 'cast', 'spring'];
const { clamp, hash, noise, rgb, shade } = R, painted = () => LOOK.art && LOOK.art.pictures;

/* ---------- the stepwell ----------
   Eleven steps on every side, each as wide as a foot and low enough that the near ones can be seen past the one above. */
export const WELL = { x0: 15, y0: -31, x1: 37.6, y1: -8.4, rim: 1.6, tread: .6, rise: .32, steps: 11, full: 6 };
const POOL = WELL.rim + WELL.tread * WELL.steps, LOW = 3.67, BOTTOM = 4.3;
const inset = (x, y) => Math.min(x - WELL.x0, WELL.x1 - x, y - WELL.y0, WELL.y1 - y);
export const stepOf = (x, y) => { const d = inset(x, y) - WELL.rim; return d < 0 ? 0 : Math.min(WELL.steps, Math.floor(d / WELL.tread) + 1); }; // 0 on the rim, 11 beside the water
// how high the ground is under somebody's feet. They come down each riser in the first part of the next tread
export function level(x, y) {
  const d = (inset(x, y) - WELL.rim) / WELL.tread; if (d <= 0) return 0; const k = Math.min(WELL.steps - 1, Math.floor(d)), u = clamp((d - k) / .4, 0, 1); return -WELL.rise * (k + u * u * (3 - 2 * u));
}
/* ---------- water ---------- */
export const midstream = x => -38.4 + Math.sin(x * .15 + .5) * .9; const BANK = 1.75;
export const DAM = { x: 2.6, half: 2.3 };
// the inlet on the north-east rim: a small stone box in the covered line, the spout it feeds, and the gutter that takes the overflow to the grate
export const POCKET = { x0: 34.75, x1: 35.75, y0: -30.75, y1: -29.95, x: 35.25, y: -30.35 }, SPOUT = { x: 34.1, y: -28.75 }, GRATE = { x: 36.8, y: -25.6 };
export const GUTTER = [[35.6, -30.35], [36.8, -30.35], [36.8, -26]];
export const WORN = { x: 19.85, y: -21.5 }, MARKER = { x: 18.75, y: -24.4 }, LOOKOUT = [26, -30.3], SLATE = { x: 25.2, y: -7.5 }, TROUGH = { x: 32.4, y: -9.4 }, DITCH = 32.4;
export const FEED = [[36, -30.8], [38.4, -33.4], [44.5, -36], [52, -41], [60, -45]], LIDS = [[37.4, -29.4], [40.3, -28.6], [40.3, -6.6], [44.2, -6.6]];
export const CUTS = { stoneA: [40.3, -21.4], stoneB: [40.3, -10.4], stoneC: [43.4, -6.6] };
const HOUSE = { x0: 43, y0: -14.4, x1: 50.4, y1: -10.8, h: 3.15 }, DOOR = 46.1, MUGGU = { x: 46.1, y: -6.9, r: 1.35 };
const LANE = y => 2.6 + Math.sin(y * .16) * .7;
const along = (x, y, line) => { let best = 9, at = 0, run = 0; for (let k = 1; k < line.length; k++) { const [ax, ay] = line[k - 1], dx = line[k][0] - ax, dy = line[k][1] - ay, l = Math.hypot(dx, dy), t = clamp(((x - ax) * dx + (y - ay) * dy) / (l * l), 0, 1), d = Math.hypot(x - ax - dx * t, y - ay - dy * t); if (d < best) { best = d; at = run + t * l; } run += l; } return { d: best, s: at }; };
const gutter = (x, y) => x > 35.4 && y < -25.8 && y > -30.7 && along(x, y, GUTTER).d < .19;
const pocket = (x, y) => x > POCKET.x0 && x < POCKET.x1 && y > POCKET.y0 && y < POCKET.y1;
const ditch = (x, y) => Math.abs(x - DITCH) < .32 && (y > -8.3 && y < -.2 || y > 4.7 && y < 13);
function deep(x, y) {
  if (y < -34) { const e = Math.abs(y - midstream(x)); return e < BANK - .3 ? .6 : e < BANK ? .28 : 0; }
  const d = inset(x, y); if (d >= 0) { if (gutter(x, y)) return .16; if (pocket(x, y)) return .5; const q = d - WELL.rim; return q < 0 ? 0 : q >= WELL.tread * WELL.steps ? BOTTOM : WELL.rise * (Math.floor(q / WELL.tread) + 1); }
  return ditch(x, y) ? .3 : 0;
}
const region = (x, y) => y < -34.5 || x > WELL.x0 && x < WELL.x1 + 1 && y > WELL.y0 && y < WELL.y1 + 1 || Math.abs(x - DITCH - .2) < .8 && y > -8.5 && y < 14;
const inStream = (x, y) => y < -34 && Math.abs(y - midstream(x)) < BANK, inPool = (x, y) => inset(x, y) > POOL;

/* ---------- ground ---------- */
const FIELDS = [
  [-14, -31.5, -.4, -15, 'furrow', 1], [-30, -31.5, -15, -15, 'furrow'], [-30, -13.6, -15, -1.6, 'cotton', 1], // Suri's millet
  [6, 6.8, 31.6, 16, 'furrow', 1], [33.4, 6.8, 58, 16, 'beds'], [-22, 6.8, 5, 16, 'stubble', 1], [6, 17, 31.6, 30, 'beds'], [33.4, 17, 58, 30, 'furrow', 1], [-22, 17, 5, 30, 'cotton'],
];
const STONE = [[202, 188, 164], [194, 180, 158], [208, 196, 174]], GREENED = [[122, 126, 104], [114, 118, 100], [130, 132, 108]], WETTED = [82, 96, 90];
const SILT = [134, 104, 78];
const cutMark = (x, y, [a, b]) => { const u = x - a, v = y - b; return Math.abs(v) < .36 && [-1, 0, 1].some(n => Math.abs(u - n * .22 + v * .3) < .05); };
let now = null;
function roads(x, y) {
  const rough = (noise(x * .8, y * .8 + 5) - .5) * .7, main = Math.max(.35 - y, y - 3.95) + rough; let e = main;
  if (y < 1 && y > -47) e = Math.min(e, Math.abs(x - LANE(y)) - 1.05 + rough * .6);
  if (y < 1 && y > -8.6) e = Math.min(e, Math.abs(x - 22.4 + Math.sin(y * .4) * .3) - 1.1 + rough * .6); // up to the well
  if (y < 1 && y > -29) e = Math.min(e, Math.abs(x - 41.9 - Math.sin(y * .2) * .3) - .8 + rough * .6);   // the east path, past the doors
  if (x > 41 && x < 52) e = Math.min(e, Math.abs(y + 28.6) - .8 + rough * .6);
  if (x > 3 && x < 15.4) e = Math.min(e, Math.abs(y + 12.4 - Math.sin(x * .5) * .3) - .8 + rough * .6);  // from the lane across to the well
  return { e, main };
}
const muggu = (x, y) => { const u = (x - MUGGU.x + y - MUGGU.y) / R.R2, v = (y - MUGGU.y - x + MUGGU.x) / R.R2, r = Math.hypot(u, v), a = Math.atan2(v, u); if (r > MUGGU.r + .1) return false; const p = MUGGU.r * (.58 + .4 * Math.cos(a * 4)), q = MUGGU.r * (.58 - .4 * Math.cos(a * 4)), w = .085 + .05 * Math.abs(Math.sin(a)); return Math.abs(r - p) < w || Math.abs(r - q) < w * .8 && r > .55 || r < .16; };
const pave = (list, x, y, ix, iy, h, w, v = 1) => { const s = slab(x, y, h, w); return mix(list[Math.floor(hash(s.col, s.row + 3) * 3)], v * (.95 + hash(s.col, s.row) * .08) - s.dark * .7, ix, iy); };
function top(stage, x, y, ix, iy, fine) {
  const d = inset(x, y);
  if (d > 0) { // the rim: big worn slabs, a darker lip, and the lids over the box
    if (gutter(x + .12, y) || gutter(x - .12, y) || gutter(x, y + .12) || gutter(x, y - .12)) return mix(STONE[0], .84, ix, iy);
    const lip = WELL.rim - d; return pave(STONE, x, y, ix, iy, .8, 1.4, lip < .1 ? 1.12 : d < .16 ? .8 : 1);
  }
  const lid = along(x, y, LIDS), feed = along(x, y, FEED);
  if (lid.d < .46 && x > WELL.x1 || feed.d < .5 && y > -46) {
    for (const k in CUTS) if (cutMark(x, y, CUTS[k])) return rgb(64, 50, 64);
    const q = lid.d < .46 ? lid : feed, f = (q.s / 1.05) % 1, n = Math.floor(q.s / 1.05), broken = q === feed && noise(q.s * .5, 2) > .6; // the covered line: one lid after another, half grown over
    if (!broken) return mix(STONE[n % 3], (f < .08 || q.d > .4 ? .66 : .9 + hash(n, 4) * .1), ix, iy);
  }
  if (Math.abs(x - DITCH) < .46 && ditch(DITCH, y)) return mix(STONE[1], .86, ix, iy);
  const f = FIELDS.find(q => x > q[0] && x < q[2] && y > q[1] && y < q[3]), t = LOOK.art;
  if (f) { const e = Math.min(x - f[0], f[2] - x, y - f[1], f[3] - y) + (noise(x * 1.3, y * 1.3) - .5) * .3; if (t) return t.field(f, x, y, ix, iy, e, stage); return crop(f, x, y, ix, iy, e, fine, stage); }
  if (muggu(x, y)) return rgb(252, 246, 232);
  const { e, main } = roads(x, y), swept = Math.hypot(x - DOOR, (y + 7.6) * 1.2) * .82, shore = y < -34 ? Math.abs(y - midstream(x)) - BANK : 9;
  if (shore < .34) return mix(STONE[2], .8 + noise(x * 2, y * 2) * .16, ix, iy); // stones along the bank
  if (t) return t.yard(x, y, ix, iy, { road: Math.min(e, 3), main, edge: 1.2, lane: LANE(y), swept, neem: 9 }, stage);
  if (hash(ix * 3, iy * 7 + 2) > .9965) return rgb(...(fine > .5 ? [148, 122, 110] : [226, 206, 180]));
  if (e < 0) return mix(C.road[clamp(Math.floor(2.2 + (noise(x * .6, y * 1.6) - .5) * 2.4), 0, 3)], 1, ix, iy);
  if (swept > 2.7) { const v = noise(x * .34 + 2, y * .34 + 8) + noise(x * 1.3, y * 1.3) * .3 - .4 + clamp(e, 0, 2) * .16; if (v > (fine - .5) * .1) { if (fine > .7 && v > .3) stage.tuft(ix, iy); return mix(C.grass[clamp(Math.floor(1.9 + (noise(x * .9, y * .9) - .5) * 3), 0, 3)], 1, ix, iy); } }
  return mix(C.earth[clamp(Math.floor(2 + (noise(x * .5, y * .5) - .5) * 2.4), 0, 3)], 1 + Math.max(0, 1 - swept / 3.4) * .08, ix, iy);
}
function crop(f, x, y, ix, iy, e, fine, stage) {
  if (e < .5) { if (fine > .55) stage.tuft(ix, iy); return mix(C.bund[e < .12 ? 0 : 2], 1, ix, iy); }
  const a = f[5] ? y : x, r = ((a + (noise(x * .5, y * .5) - .5) * .2) / .8 % 1 + 1) % 1; if (r > .3 && fine > .62) stage.tuft(ix, iy); return mix(r < .3 ? C.regur[0] : r < .6 ? C.stubble[1] : C.stubble[2], 1 + (noise(x * .35, y * .35) - .5) * .16, ix, iy);
}
// whatever is below the ground: the steps, the banks, the box and the dry channels
function cut(x, y, h, steep, onX, ix, iy) {
  if (y < -34) return steep ? mix(STONE[1], (onX ? .6 : .72) + (noise((x - y) * 2.2, h * 6) - .5) * .2, ix, iy) : mix([150, 138, 112], .7 + noise(x * 2, y * 2) * .3, ix, iy);
  if (pocket(x, y) || gutter(x, y) || ditch(x, y)) return steep ? mix(STONE[1], onX ? .56 : .7, ix, iy) : mix(ditch(x, y) ? [142, 122, 90] : STONE[1], .66 + noise(x * 5, y * 5) * .12, ix, iy);
  // a step. The first six have been out of the water long enough to bleach; the five below still have the green on them
  const q = (inset(x, y) - WELL.rim) / WELL.tread, k = Math.min(WELL.steps, Math.floor(q) + 1), f = q - Math.floor(q), side = Math.min(x - WELL.x0, WELL.x1 - x) < Math.min(y - WELL.y0, WELL.y1 - y), a = side ? y : x, lower = k > WELL.full, list = lower ? GREENED : STONE;
  const deeper = 1 - k * .017, one = Math.floor(a / 1.5 + (k % 2) * .5), joint = Math.abs(a / 1.5 + (k % 2) * .5 - Math.round(a / 1.5 + (k % 2) * .5)) < .022, c = list[Math.floor(hash(one, k) * 3)];
  if (inset(x, y) >= POOL) return mix(WETTED, steep ? onX ? .72 : .86 : .6, ix, iy);
  if (steep) { const up = h / WELL.rise - (k - 1), line = k === WELL.full + 1 && up < .4; return mix(line ? [96, 104, 80] : c, (onX ? .58 : .74) * deeper + (hash(one, k + 9) - .5) * .05, ix, iy); } // the old waterline runs round at the sixth
  const hollow = k === WELL.full ? Math.max(0, 1 - Math.hypot((x - WORN.x) * 1.6, y - WORN.y) / .85) : 0;
  return mix(c, (joint ? .84 : 1) * deeper * (f > .86 ? 1.08 : f < .16 ? .86 : 1) + (hash(one, k) - .5) * .05 + hollow * .12 - (hollow > 0 && hollow < .3 ? .16 : 0), ix, iy);
}

/* ---------- what stands where ---------- */
const HOUSES = [
  { x0: 6.4, y0: -20.4, x1: 11.4, y1: -16, wall: C.limewash, trim: C.doorBlue, seed: 21, tile: C.tileNew, verandah: true },
  { x0: 43.6, y0: -34.6, x1: 48.4, y1: -30.6, wall: C.ochrewash, trim: C.doorGreen, seed: 24, tile: C.tileNew }, { x0: 50.4, y0: -26.4, x1: 55, y1: -21.8, ridge: 'y', wall: C.limewash, trim: C.doorBlue, seed: 25 },
  { x0: 44.8, y0: -25.8, x1: 49.2, y1: -21.4, ridge: 'y', wall: C.bluewash, trim: C.doorGreen, seed: 26, tile: C.tileOld }, { x0: -22.6, y0: -7.4, x1: -17.4, y1: -3.2, wall: C.limewash, trim: C.doorBlue, seed: 27, tile: C.tileNew },
  { x0: 15, y0: 18.6, x1: 20, y1: 23, wall: C.pinkwash, trim: C.doorGreen, seed: 28, tile: C.tileOld }, { x0: 56.4, y0: -11.4, x1: 61.4, y1: -7, wall: C.ochrewash, trim: C.doorBlue, seed: 29 },
];
const STALL = [6.2, -4.7, 8.8, -2.1];
const TREES = [ // [kind, x, y, how thick the trunk is to walk into]
  ['coconut', 13.2, -5, .3], ['coconutTall', 12, -23.2, .3], ['bush', 5.4, -14.4, .5], ['bush', 12.9, -15.6, .5], ['scrub', 11.8, -30, .4], ['tamarind', 9.4, -28.4, .6], ['bush', 9.4, -34.2, .5], ['palmyra', -1.6, -13, .3], ['coconut', -3.2, -3.4, .3], ['bush', -1.4, -1.6, .5],
  ['palmyra', 13, -34.4, .3], ['scrub', 36, -33.8, .4], ['coconutTall', 52.6, -16.4, .3], ['tamarind', 53.4, -34, .6], ['coconut', 42.6, -36.4, .3], ['bush', 52.6, -9, .5], ['bush', 51.4, -18.6, .5], ['bush', 38.8, -3.4, .5], ['scrub', 29, -3.6, .4], ['bush', 16.6, -4.2, .5], ['coconut', 57.6, -16.6], ['tamarind', 60, -26],
  // the forest over the water
  ['tamarind', -6, -46], ['tamarind', 9, -45.4], ['palmyra', 13.4, -43.4], ['tamarind', 17.4, -46.6], ['coconutTall', 22, -44.2], ['tamarind', 38.6, -46.4], ['palmyra', 41.4, -43.4], ['tamarind', 45.4, -47], ['tamarind', 53.4, -47.6], ['palmyra', 34, -44], ['bush', 25.4, -42.6], ['scrub', 14.4, -41.8], ['bush', 36.4, -42.4], ['scrub', 46.4, -42], ['tamarind', -14, -44], ['palmyra', -10, -40.8], ['tamarind', -20, -41], ['bush', -3, -42.6], ['tamarind', 26, -51], ['tamarind', 12, -53], ['tamarind', 1, -55], ['tamarind', 47, -55], ['tamarind', 36, -54], ['tamarind', 62, -40], ['tamarind', 58, -46], ['coconutTall', 64, -33],
  // past the fields
  ['palmyra', 5.6, 17], ['tamarind', -8, 32], ['coconut', 32.4, 17], ['palmyra', 32.6, 28], ['tamarind', 12, 32], ['coconut', 23, 19.6], ['palmyra', 58.8, 9], ['tamarind', 60, 19], ['tamarind', 40, 33], ['tamarind', -26, 8], ['coconutTall', -16, -9.4], ['tamarind', -26, -11], ['palmyra', -14.6, -24], ['palmyra', -14.8, -34], ['bush', -13.4, -13.4], ['scrub', 60, 3], ['bush', 60, -1.4], ['tamarind', 66, -12], ['coconut', 64, 2],
];
export const SCENERY = [ // pictures only the Illustrated Edition has. The first ones were painted for this place
  ['new-banyan', 30, -44.6], ['new-banyan', 4.6, -43.6, 1, true], ['new-banyan', 57, -39.4], ['new-banana', 12.4, -13.2], ['new-banana', 53, -12.6, 1, true], ['new-banana', 42.6, -18.4], ['wild-jasmine', 41, -14.4], ['wild-jasmine', 12.6, -7.6, 1, true], ['wild-jasmine', 50.8, -29.6], ['wild-jasmine', 4.8, -22.6],
  ['bank-reeds', 11.6, -36.2], ['bank-reeds', 18.8, -36], ['bank-reeds', 34.4, -36.6, 1, true], ['bank-reeds', 41, -36.4], ['bank-reeds', 21.8, -40.9, 1, true], ['wet-rocks', 14.8, -36.2], ['wet-rocks', 39.4, -40.4, 1, true], ['clay-pots', 39, -12], ['brass-pots', 20.6, -7.4], ['reed-basket', 7.6, -15.1], ['reed-basket', 49.6, -7.8], ['cart', 11, 5.2, .9], ['haystack', -16, -11, 1], ['platform', -7, -12.4, 1],
];
const rock = (x, y, r) => { R.sphere(x, y, r * .4, r, C.stone, 'rough'); R.castShadow(x, y, r * .5, r); };
function lowWall(x0, x1, y) { if (painted()) { for (let x = x0 + 1; x < x1; x += 3.1) LOOK.art.stood('low-parapet', x, y, { flip: true }); return; } R.box(x0, y - .16, 0, x1, y + .16, .5, C.stone, 5); for (let x = x0; x <= x1; x += 2.1) R.box(x - .16, y - .22, 0, x + .16, y + .22, .72, C.stone, x); R.shadowBox(x0, y - .16, x1, y + .16, .5); }
function pillar(x, y) { R.box(x - .24, y - .24, 0, x + .24, y + .24, .3, C.stone, 3); R.box(x - .15, y - .15, .3, x + .15, y + .15, 1.7, C.stone, 4); R.box(x - .24, y - .24, 1.7, x + .24, y + .24, 1.9, C.stone, 5); R.sphere(x, y, 2.02, .17, C.stone, 'solid'); for (let z = .2; z < 2; z += .3) R.castShadow(x, y, z, .22); }
function slate() { // the sharing stone. A stream, a row of doors, a field, and a pebble for each door
  const { x, y } = SLATE; if (painted()) LOOK.art.stood('turn-slate', x, y); else { R.box(x - .7, y - .14, 0, x + .7, y + .14, 1.5, C.granite, 8); R.shadowBox(x - .7, y - .14, x + .7, y + .14, 1.5); }
  if (painted()) R.face('x', x + .5, y - 1.25, y + 1.25, .9, 2.9, (a, z) => { const u = y - a, v = z - 1.9; if (v > .4) return Math.abs(v - .52 - Math.sin(u * 5) * .06) < .05 ? rgb(150, 196, 206) : null; if (v > -.08) { const k = Math.abs(((u + 3) / .5) % 1 - .5); return v < .24 && k < .34 && (v > .16 || k > .22) ? rgb(226, 220, 206) : null; } return v > -.5 && Math.abs(u) < 1.05 && (v + 3) % .16 < .06 ? rgb(150, 178, 118) : null; }); // chalked: the stream, the doors, the fields
  else R.face('y', y + .15, x - .6, x + .6, .3, 1.4, (a, z) => { const u = a - x; if (z > 1.12) return Math.abs(z - 1.24 - Math.sin(u * 9) * .05) < .04 ? rgb(66, 116, 128) : null; if (z > .74) return Math.abs(((u + .6) / .24) % 1 - .5) < .3 && z < 1 ? rgb(70, 58, 66) : null; return z < .62 && z % .12 < .05 ? rgb(84, 116, 62) : null; });
  for (let k = 0; k < 7; k++) { R.sphere(x - .6 + k * .2, y + .4, .06, .07, k < 4 ? C.limewash : C.stone, 'solid'); }
}
function spoutStone() { // it comes out through the third riser, over the steps
  const { x, y } = SPOUT; R.box(x - .26, y - .7, -.42, x + .26, y + .3, -.24, C.granite, 3); for (const s of [-1, 1]) R.box(x + s * .22 - .06, y - .7, -.24, x + s * .22 + .06, y + .3, -.08, C.granite, 5);
}
function grate() { const { x, y } = GRATE; if (painted()) return LOOK.art.stood('stone-grate', x, y, { lift: .02 }); R.top(x - .5, y - .5, x + .5, y + .5, .03, (a, b) => { const u = a - x, v = b - y, rim = Math.max(Math.abs(u), Math.abs(v)); return rim > .38 ? shade(C.granite, 3) : ((u + .38) / .19) % 1 < .42 ? shade(C.granite, 2) : rgb(24, 20, 32); }); }
function trough() { const { x, y } = TROUGH; R.box(x - .8, y - .5, 0, x + .8, y + .5, .5, C.granite, 4); R.top(x - .62, y - .32, x + .62, y + .32, .51, () => rgb(70, 62, 60)); R.box(x - .3, y + .5, 0, x + .3, y + .58, .62, C.wood, 3); R.shadowBox(x - .8, y - .5, x + .8, y + .5, .5); }
function dam() { // stones laid across the stream, with one gap that is never closed
  for (let k = 0; k < 9; k++) { const y = midstream(DAM.x) - 2.2 + k * .55; if (k === 5) continue; R.box(DAM.x - 1.5, y - .24, -.5, DAM.x + 1.5, y + .24, .1 + hash(k, 3) * .06, C.stone, k); }
}
export const TILES = [[8.2, .5], [8.5, .5], [8.35, .62]];
function ammaHouse() {
  const { x0, y0, x1, y1, h } = HOUSE, art = LOOK.art && LOOK.art.things;
  if (!(art && art.grand && (art.grand(x0, y0, x1, y1 + 1.15, false), true))) L.house({ x0, y0, x1, y1, h, rise: 1.75, wall: C.limewash, trim: C.doorBlue, seed: 3, verandah: true });
  for (const [x, y, r, c] of [[50.9, -9.2, .3, C.brass], [42.6, -9.4, .3, C.clay], [42.9, -8.8, .22, C.brass]]) P.pot(x, y, 0, r, c, c === C.brass ? 'gloss' : undefined);
}
function place(stage) {
  const { put, near } = stage;
  put(HOUSE.x0 - .8, HOUSE.y0 - .8, HOUSE.x1 + .8, HOUSE.y1 + 1.9, 5.2, ammaHouse); for (const o of HOUSES) put(o.x0 - .9, o.y0 - .9, o.x1 + .9, o.y1 + 1.2, 4.6, () => L.house(o));
  put(STALL[0] - .4, STALL[1] - .4, STALL[2] + .6, STALL[3] + .6, 3.7, () => P.teaStall(...STALL)); put(9.6, -4.6, 10.5, -2, .7, () => P.bench(10, -4.4, -2.4)); near(4.7, -5.4, 1.3, 1.5, () => P.bicycle(4.7, -5.4, .22));
  put(17, -31.6, 34, -31, 2.4, () => { lowWall(17.4, 23, -31.3); lowWall(29.4, 33.6, -31.3); }); // the parapet stands open where the steps face the stream
  if (!painted()) for (const [x, y] of [[15.5, -30.5], [15.5, -8.9]]) near(x, y, .5, 2.4, () => pillar(x, y)); else for (const [x, y] of [[15.5, -30.5], [15.5, -8.9]]) near(x, y, 1.6, 6, () => { LOOK.art.stood('lotus-pillar', x, y); for (let z = .2; z < 2.6; z += .3) R.castShadow(x, y, z, .28); });
  near(SLATE.x, SLATE.y, 1.6, 2.6, slate); put(SPOUT.x - .5, SPOUT.y - 1, SPOUT.x + .5, SPOUT.y + .5, .4, spoutStone); near(GRATE.x, GRATE.y, 1, .4, grate); near(TROUGH.x, TROUGH.y, 1.1, .8, trough); put(DAM.x - 2, midstream(DAM.x) - 3, DAM.x + 2, midstream(DAM.x) + 3, .4, dam);
  put(MARKER.x - 1.6, MARKER.y - 1.6, MARKER.x + 1.6, MARKER.y + 1.6, 2, () => { const { x, y } = MARKER, z = level(x, y); if (painted()) return LOOK.art.stood('high-water-marker', x, y, { z }); R.box(x - .17, y - .17, z, x + .17, y + .17, z + 1.8, C.granite, 6); R.face('y', y + .18, x - .16, x + .16, z + .1, z + 1.75, (a, b) => (b - z) % .3 < .07 ? rgb(72, 58, 66) : null); });
  if (painted()) put(29, -14, 36, -9, .4, () => { LOOK.art.stood('dry-debris', 34.6, -15.6, { z: level(34.6, -15.6) }); });
  // the queue for the well: a pot keeps your place
  put(18.6, -8, 21.6, -6.6, .8, () => [[19, -7.3, .28, C.clay], [19.7, -7.5, .24, C.brass], [21.4, -7.7, .3, C.clay]].forEach(([x, y, r, c]) => P.pot(x, y, 0, r, c, c === C.brass ? 'gloss' : undefined)));
  L.fence && put(-14.4, -14.8, .4, -14.4, 1.3, () => { L.fence(-14.2, -14.6, -7, -14.6, 3); L.fence(-7, -14.6, .2, -14.6, 4); }); put(.1, -31, .5, -15, 1.3, () => { L.fence(.3, -31, .3, -23, 5); L.fence(.3, -23, .3, -15, 6); });
  put(3.4, 5, 34, 5.4, 1.4, () => { for (let x = 5; x < 31; x += 6.5) L.fence(x, 5.3, x + 6.5, 5.3, x); }); put(33, 5, 58, 5.4, 1.4, () => { for (let x = 33.4; x < 57; x += 6) L.fence(x, 5.3, x + 6, 5.3, x); }); put(-22, 5, 4, 5.4, 1.4, () => { for (let x = -22; x < 3; x += 6.4) L.fence(x, 5.3, x + 6.4, 5.3, x + 40); });
  if (!painted()) { near(-7, -12.4, 1.6, 4.4, () => { for (const [a, b] of [[-.8, -.8], [.8, -.8], [-.8, .8], [.8, .8]]) R.box(-7 + a - .08, -12.4 + b - .08, 0, -7 + a + .08, -12.4 + b + .08, 2.4, C.wood, a + b); R.box(-8, -13.4, 2.4, -6, -11.4, 2.56, C.wood, 4); }); near(-16, -11, 1.4, 3, () => L.haystack(-16, -11, 1.2, 2.4)); }
  for (const [x, y, r] of [[9.8, -35.9, .4], [16.2, -36.4, .34], [23.4, -36.6, .3], [31.8, -36.9, .42], [36.8, -36.3, .3], [47.4, -36.4, .36], [5.8, -36.2, .32], [-1.4, -36, .36], [-2, -40.6, .4], [28, -40.8, .36], [44, -40.6, .4], [12.2, -40.8, .3], [4.9, -10.4, .2], [38.6, -14.6, .24], [14.2, -26, .26], [51, -4.2, .22]]) near(x, y, r, r, () => rock(x, y, r));
  near(4.2, -41.8, 2.4, .6, () => { L.branch(2.4, -42.4, .5, 1.8); L.branch(3.8, -42, 2.4, 1.5); }); // what Suri has across his path
  for (const f of FIELDS) if (f[4] === 'cotton') put(f[0], f[1], f[2], f[3], 1, () => L.cottonRow(f[0], f[1], f[2], f[3]));
  put(LINE - .3, -21.4, LINE + .3, -16.4, 3, () => { for (const y of [-21.2, -16.6]) { R.box(LINE - .07, y - .07, 0, LINE + .07, y + .07, 2.75, C.wood, y); for (let z = .2; z < 2.6; z += .3) R.castShadow(LINE, y, z, .12); } for (let y = -21.2; y <= -16.6; y += .05) R.plot(LINE, y, lineZ(y), shade(C.rope, 4)); });
  for (const [k, x, y] of TREES) if (!(painted() && (k === 'bush' || k === 'scrub') && y < -41)) stage.plant(k, x, y);
}
const LINE = 13.3, lineZ = y => 2.65 - Math.sin((y + 21.2) / 4.6 * Math.PI) * .25, WASHING = [[-20.7, 1.5, 1.75, [226, 92, 78], [246, 202, 92], 'sari'], [-19, 1, 1.05, [246, 240, 222], null, 'shirt'], [-17.8, .8, 1.35, [84, 118, 164], null, 'trousers']];

/* ---------- the place itself ---------- */
const RECT = { x: -170, y: -210, w: 1130, h: 660 };
const GREEN = [[84, 126, 60], [98, 142, 66], [114, 158, 72], [134, 174, 82], [154, 190, 92]];
const lit = lay({ pools: [[24, 2, 36, 3.2], [26.3, -19.7, 15, 13, 1.1], [LANE(-12), -14, 2.6, 26], [46, -7.5, 7, 6, 1.1], [41.8, -16, 3, 16], [26, -38.4, 34, 3, .9], [7.5, -2, 5, 4]], front: 7, back: -41.5, up: .06, trees: [[1.1, 1.12, .96], [1.02, 1.12, 1.02], [1.34, 1.38, 1.1]], blades: GREEN });
export function open() {
  const me = { stream: [], pool: [], gutter: [] }, water = { push(p) { (p.y < -34 ? me.stream : inPool(p.x, p.y) ? me.pool : me.gutter).push(p); } };
  const wet = (x, y) => y < -34 ? inStream(x, y) : inPool(x, y) || gutter(x, y);
  me.stage = makeStage({ lit, clumped: true, rect: RECT, season: 'green', place, clear: (x, y) => inset(x, y) > -.2,
    ground: carved({ deep, max: BOTTOM, near: region, surface: (x, y) => y < -34 ? .24 : inset(x, y) > POOL - .5 ? LOW : inset(x, y) > WELL.rim ? 9 : .1, wet, water, top, cut }) });
  readyBus(); // after the place, which clears what was being captured
  me.drawAmbient = (state, t, heroes) => inSeason('green', () => ambient(me, state, t, heroes));
  return me;
}
const ANIMALS = [[11.6, -6.4, (x, y, t) => L.goat(x, y, t, 1, C.goatBrown)], [13.4, -7.8, (x, y, t) => L.goat(x, y, t, 2, C.goatPale, -1)], [51, -3, (x, y, t) => L.hen(x, y, t, 1, C.goatPale)], [49.8, -2.4, (x, y, t) => L.hen(x, y, t, 2, C.goatBrown)], [40.4, -4, (x, y, t) => L.hen(x, y, t, 3, C.goatBrown)], [-10, -9.4, (x, y, t) => L.buffalo(x, y, t)]];
const CALM = [[26, 70, 86], [32, 84, 96], [42, 100, 108], [92, 150, 150], [176, 214, 204]];
function ambient(me, S, t, heroes) {
  R.beginAmbient();
  drawWater(me.stream, t, { flow: [2.3, .1], glint: .8 }); drawWater(me.pool, t, { flow: [.05, .03], tones: CALM, glint: 1.02 }); if (S.trickle) drawWater(me.gutter, t, { flow: [.9, .5], glint: .85 });
  me.stage.drawGrass(t); me.stage.drawTrees(t, S.hero ? [S.hero()] : heroes);
  for (const [x, y, draw] of ANIMALS) if (visible(x, y, 60)) draw(x, y, t);
  if (visible(LINE, -19, 60, 40)) WASHING.forEach(([y, w, h, c, a, kind], n) => P.cloth(LINE, y, lineZ(y), w, h, c, a, t * (.6 + .4 * Math.sin(t * .5)), n * 2, kind));
  if (visible(12, -3)) P.sleepingDog(11.6, -.9, t);
  for (let k = 0; k < 3; k++) { const u = (t * .45 + k / 3) % 1, p = R.project(8.5 + Math.sin(t + k * 2) * .1, -2.4, 1.7 + u * 1.3); if (u > .08 && u < .8) R.dot(p.sx, p.sy, rgb(250, 246, 240)); }
  R.endAmbient();
}

/* ---------- what the story moves ---------- */
export const drawCan = can;
const paperPath = u => { const a = GUTTER, l1 = 1.2, l2 = 4.35, s = u * (l1 + l2); return s < l1 ? [a[0][0] + s, a[0][1], 0] : [a[1][0], a[1][1] + s - l1, -Math.PI / 2 * -1]; };
export const boatAt = paperPath;
function pole(S, a, b) { // from her shoulder to his hand, or across her shoulder alone. The pots hang from it
  const mid = k => a.map((v, i) => v + (b[i] - v) * k); R.capsule(a, b, .05, .05, C.thatch, 'solid');
  for (const k of [.3, .7]) { const [x, y, z] = mid(k), sway = Math.sin(S.t * 5 + k * 4) * .05 * (S.poleMoves || 0); for (let q = 0; q < .62; q += .05) R.plot(x + sway * q, y, z - q, shade(C.rope, 3)); P.pot(x + sway, y, z - 1.08, .24, k < .5 ? C.brass : C.clay, k < .5 ? 'gloss' : undefined); }
}
export function drawActors(S, t) {
  // the box: silt up to the brim, then three cuts in its floor
  if (S.silt > .02) { const { x0, y0, x1, y1 } = POCKET, z = -.42 + S.silt * .4; R.top(x0 + .02, y0 + .02, x1, y1, z, (x, y) => noise(x * 5, y * 5) + (S.silt - 1) * .2 > .34 ? mix([134, 104, 78], .92 + noise(x * 9, y * 9) * .2, Math.floor(x * 20), Math.floor(y * 20)) : mix([112, 84, 66], 1, Math.floor(x * 20), Math.floor(y * 20))); }
  else R.top(POCKET.x0 + .05, POCKET.y0 + .1, POCKET.x1, POCKET.y1, -.46, (x, y) => cutMark(x, y, [POCKET.x + .1, POCKET.y]) ? rgb(48, 36, 52) : S.trickle && noise(x * 4 - t, y * 6) > .55 ? rgb(...C.water[2]) : null);
  if (S.heap) for (let k = 0; k < 12 * S.heap; k++) R.sphere(36.25 + (hash(k, 81) - .5) * .5, -31.2 + (hash(k, 82) - .5) * .4, .05 + hash(k, 83) * .14, .13, SILT, 'solid');
  if (S.flush > .02) { const { x, y } = SPOUT, r = S.flush; for (let q = 0; q < .9; q += .03) for (let a = -.14; a <= .14; a += .04) { const w = noise(a * 9, q * 3 - t * 9); R.plot(x + a, y - .6 + q, -.16, rgb(...C.water[w > .6 ? 4 : w > .4 ? 3 : 2])); } // out of the spout and down three steps
    for (let k = 0; k < 40; k++) { const yy = y + .3 + k * .12, wide = .2 + k * .016; if (k > 40 * r || inPool(x, yy)) break; for (let a = -wide; a <= wide; a += .045) { const w = noise(a * 7 + 3, k * .5 - t * 8); if (w > .3 + Math.abs(a) / wide * .34) R.plot(x + a + noise(k * .4, 7) * .3 - .15, yy, level(x, yy) + .04, rgb(...C.water[w > .66 ? 4 : w > .5 ? 3 : 2])); } } } // and down the steps
  if (S.pole) pole(S, ...S.pole);
  if (S.pots) for (const [x, y, r, c] of S.pots) { const z = level(x, y); R.onFloor(z); P.pot(x, y, z, r, C[c], c === 'brass' ? 'gloss' : undefined); R.onFloor(0); }
  if (S.can) can(...S.can);
  if (S.carried) { const [a, b] = S.carried.hands; R.onFloor(S.carried.low || 0); P.pot((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2] - .1, .24, C.brass, 'gloss'); R.onFloor(0); }
  if (S.boat) { const b = S.boat; P.paperBoat(b.x, b.y, b.z + Math.sin(t * 3) * .02, b.yaw, Math.sin(t * 2.4) * .1, true); }
}
export function over(S, t) {
  if (S.flush > .1) { FX.rings(SPOUT.x, SPOUT.y + 1.2, level(SPOUT.x, SPOUT.y + 1.2) + .03, t, .35, { reach: .6, life: .6 }); FX.splash(SPOUT.x, SPOUT.y + .7, level(SPOUT.x, SPOUT.y + .7), t * 1.4 % .8, .5, {}); }
  if (visible(DAM.x + 1.6, midstream(DAM.x) + .5)) { const y = midstream(DAM.x) + .3; for (const k of [0, 1, 2]) FX.rings(DAM.x + 2 + k * .4, y + (k - 1) * .3, -.22, t + k * .3, .9, { on: inStream, reach: .5, life: .9 }); }
  if (S.boat) FX.rings(S.boat.x, S.boat.y, -.08, t, .5, { on: gutter, reach: .4 });
  if (visible(40, -14, 80, 60)) FX.leaves(10, -34, 16, -28, 4, 2, t);
}

/* ---------- people, walls and ways in ---------- */
export const people = () => {
  const p = { kavya: newPerson(PEOPLE.kavya, 4.1, 4.3, 2.9), lali: newPerson(PEOPLE.lali, 18.6, -18.6, .6), chinna: newPerson(PEOPLE.chinna, 27, -28.4, 0), potWoman: newPerson(PEOPLE.potWoman, 26.6, -23.1, 1.2), neighbour: newPerson(PEOPLE.neighbour, 30, -23.2, 1), farmer: newPerson(PEOPLE.farmer, 34.2, -7.2, 2.8), suri: newPerson(PEOPLE.suri, 5.1, -35.2, -2.2), teaSeller: newPerson(PEOPLE.teaSeller, 7.6, -3.2, 1.3), dev: newPerson(PEOPLE.dev, 48.6, -8.6, 2.2), sower: newPerson(PEOPLE.farmer, -6, -22, .4) };
  p.sower.stoop = .8; for (const q of Object.values(p)) q.low = q.z = level(q.x, q.y); return p;
};
const rect = (x0, y0, x1, y1, id) => ({ x0, y0, x1, y1, id }), circle = (x, y, r, id) => ({ x, y, r, id });
export const colliders = [
  ...HOUSES.map(o => rect(o.x0, o.y0, o.x1, o.y1 + (o.verandah ? 1.1 : 0), 'house')), rect(HOUSE.x0, HOUSE.y0, HOUSE.x1, HOUSE.y1 + 1.3, 'amma'), rect(...STALL, 'stall'), rect(9.7, -4.5, 10.3, -2.3, 'bench'), circle(4.7, -5.4, .5, 'cycle'),
  rect(17.4, -31.5, 23, -31.1, 'parapet'), rect(29.4, -31.5, 33.6, -31.1, 'parapet'), rect(23, -31.5, 29.4, -31.1, 'parapet'), circle(15.5, -30.5, .32, 'pillar'), circle(15.5, -8.9, .32, 'pillar'),
  rect(SLATE.x - .5, SLATE.y - .8, SLATE.x + .5, SLATE.y + .6, 'slate'), rect(TROUGH.x - .8, TROUGH.y - .5, TROUGH.x + .8, TROUGH.y + .6, 'trough'), circle(MARKER.x, MARKER.y, .24, 'marker'), rect(POCKET.x0, POCKET.y0, POCKET.x1, POCKET.y1, 'pocket'),
  rect(-14.4, -31.4, .5, -14.4, 'millet'), rect(-60, 5.1, 70, 5.5, 'fence'), rect(LINE - .15, -21.3, LINE + .15, -16.5, 'line'), circle(19.3, -7.4, .5, 'pots'), circle(21.4, -7.7, .3, 'pots'), circle(50.9, -9.2, .32, 'pots'), circle(42.7, -9.2, .4, 'pots'),
  rect(DITCH - .3, -8.2, DITCH + .3, -.3, 'ditch'), rect(31.9, -31.9, 60, -31.6, 'none'), circle(11.6, -.9, .5, 'dog'), circle(11.6, -6.4, .5, 'goat'), circle(13.4, -7.8, .5, 'goat'), circle(-10, -9.4, 1.2, 'buffalo'), circle(-7, -12.4, 1.2, 'platform'),
  ...TREES.filter(t => t[3]).map(([, x, y, r]) => circle(x, y, r, 'tree')),
].filter(c => c.id !== 'none');
// two flat stones lie over the field channel, so that the rim can be walked all the way round and the verge too
export const inBounds = (x, y) => x > -4 && x < 55.4 && y < 4.8 && y > midstream(x) + BANK + .5 && inset(x, y) < POOL - .28 && !(x > 2.6 - 6.4 && x < .4 && y < -14.4);
export const turnBack = (x, y) => x < -3.2 ? 'west' : x > 54.6 ? 'east' : y < midstream(x) + BANK + 1.3 && Math.abs(x - DAM.x) < 2.2 ? 'trail' : null;
export const underfoot = (x, y) => inset(x, y) > 0 ? stepOf(x, y) > 9 ? 'wet' : 'stone' : y > .4 && y < 4 ? 'road' : 'earth';
export const GRID = { x: -4, y: -38, nx: 240, ny: 172 };
export const ENTRIES = { bus: { x: .7, y: 3.95, yaw: Math.PI / 2 }, door: { x: DOOR, y: -8.6, yaw: Math.PI / 2 } };
export const drawing = { HOUSE, DOOR, POOL, inset, hero: heroAt };
// the evening after, once Amma has told her story: lamps in the doors, and the well as it was
export function light(S, t) {
  if (!S.dusk) return; const at = (x, y, z, r, m) => { const p = R.project(x, y, z); return { x: p.sx, y: p.sy, r, mul: m }; }, f = FX.flicker(t);
  R.grade([.66, .52, .68], [at(DOOR, -8.4, .8, 46 * f, [1.12, .9, .66]), at(8, -1.6, 1, 40 * f, [1.08, .84, .6]), at(9, -14.8, 1, 30, [1, .8, .62]), at(46, -30, 1, 30, [1, .8, .62])]);
}

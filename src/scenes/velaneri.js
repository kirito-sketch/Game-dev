// Scene 01, Velaneri. The village and the dry country round it: layout, terrain, ambient life and colliders.
// Story logic lives in velaneri-story.js. open('now') is the village of the game; open('then') is the same place
// years ago, when it was green, for the opening. open('after') is the green one again, to walk about in.
import { PALETTE as C, PEOPLE, VIEW } from '../config.js';
import { LOOK, own } from '../look.js';
import { LIGHT } from '../look/light.js';
import * as R from '../renderer.js';
import * as P from '../props.js';
import * as L from '../countryside.js';
import * as FX from '../effects.js';
import { newPerson, drawPerson } from '../characters.js';
import { makeStage, visible } from '../stage.js';
import { inSeason } from '../config.js';
export const ART = ['village', 'cast']; // what the Illustrated Edition fetches for it
const { clamp, lerp, hash, noise, rgb, shade, rampOf, bayerAt } = R;

export const HALF = { x: 13.7, y: 10.2 };
export const CH = { y: 6.2, half: .55, fork: 2.6, from: 10.1, basin: { x: -1.2, y: 6.7, r: 1.4 }, mouth: 4.25, depth: .4, water: .2 };
export const VALVE = { x: 9.2, y: 5.1 };
export const SLAB = { x0: 1.5, x1: 3.7, y0: -1.7, y1: .15, z: .1 };
export const BRIDGE = { x0: 6.5, x1: 8 };
export const EXIT = { x: -.7, y: -8.7 };
const WELL = { x: -3.6, y: -2.3, r: 1.2 }, NEEM = { x: -4.1, y: -7 }, MUGGU = { x: 6, y: -2.35, r: 1.55 };
const TRAIL = [[2.3, -1.7], [1.5, -3.4], [.2, -5.4], [-.6, -7.6], [-1.1, -10.4], [-1.7, -14], [-.5, -19], [-1.5, -25], [.5, -32], [1.6, -46]];
const AMMA_HOUSE = { x0: 2.9, x1: 10.3, y0: -9.2, y1: -5.6, h: 3.15 }, NEXT_HOUSE = { x0: -12.8, x1: -9, y0: -8.6, y1: -2.6, h: 2.7 };
const STALL = [-12.3, 4.7, -9.7, 7.2], TANK = { x: 11.5, y: 5.7 };
export const HOSE = { x: 12.75, y: 4.45 };

// dry farmland, one plot after another with raised earth bunds between: [x0, y0, x1, y1, kind, rows along x?]
const FIELDS = [
  [-13.5, 11.6, -1, 19.6, 'stubble', 1], [0, 11.6, 13.4, 19.6, 'furrow', 1], [-13.5, 22, -2, 33, 'regur'], [-1, 22, 13.4, 33, 'cotton'], [-13.5, 34, 13.4, 50, 'furrow', 1], [14.6, 34, 40, 50, 'stubble'],
  [14.2, 5.8, 27, 13.2, 'furrow'], [14.6, 22, 30, 33, 'stubble', 1], [28.4, 5.8, 42, 19.6, 'cotton'], [43, 5.8, 60, 19.6, 'furrow'], [31, 22, 50, 33, 'regur'],
  [-32, 13, -18.4, 24, 'regur'], [-32, 25, -18.4, 42, 'stubble'], [-13.4, -14.4, -4.2, -11.7, 'beds', 1],
  [2.4, -22, 14, -12, 'stubble'], [2.4, -36, 14, -23, 'furrow', 1], [15.4, -22, 28, -11.6, 'cotton'], [15.4, -38, 30, -23, 'regur'], [29.4, -24, 46, -11.6, 'furrow'], [-14, -38, -3.4, -26, 'stubble', 1], [-30, -36, -15.4, -23, 'furrow'], [-50, -42, -31, -23, 'cotton'], [2.4, -52, 20, -39, 'cotton'],
];
const DITCHES = [[-14, 20.35, 60, 21.2]]; // the field channel. It has not carried water for years
const LANE = { x: -16.25, half: 1.15 };   // the cart lane down to the lower fields
export const ROAD = { from: -24, to: 22 }; // how far along the road Vinay will go before he turns back
const edgeAt = (x, y) => x > 17 || x < -17 || y > 13 || y < -13 ? 1.3 : Math.pow(Math.pow(Math.abs(x) / HALF.x, 5) + Math.pow(Math.abs(y) / HALF.y, 5), .2);

/* ---------- the channel ---------- */
// which stretch of channel is at (x, y): s is distance along it from upstream, d distance from its middle
export function channelAt(x, y) {
  const h = CH.half;
  if (Math.abs(x - CH.fork) < h && y > CH.mouth && y <= CH.y - h) return { path: 'culvert', s: CH.y - h - y, d: x - CH.fork };
  if (Math.abs(y - CH.y) < h) {
    if (x >= CH.fork - h && x < CH.from) return { path: 'main', s: CH.from - x, d: y - CH.y };
    if (x > CH.basin.x && x < CH.fork - h) return { path: 'basin', s: CH.fork - h - x, d: y - CH.y };
  }
  if (y > 20) for (const [x0, y0, x1, y1] of DITCHES) if (x > x0 && x < x1 && y > y0 && y < y1) return { path: 'dry', s: x, d: y - (y0 + y1) / 2 };
  const bx = x - CH.basin.x, by = y - CH.basin.y, q = Math.hypot(bx, by);
  if (q < CH.basin.r) return { path: 'basin', s: 3 + q * .01, d: Math.max(0, q - CH.basin.r + .72), a: Math.atan2(by, bx), q };
  return null;
}
export const LEN = { main: CH.from - CH.fork + CH.half, culvert: CH.y - CH.half - CH.mouth, basin: 4.5 };
export const TRAIL_LENGTH = 50;

function trailDistance(x, y) {
  let best = 9, along = 0, run = 0;
  for (let k = 1; k < TRAIL.length; k++) {
    const [ax, ay] = TRAIL[k - 1], [bx, by] = TRAIL[k], dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy);
    const t = clamp(((x - ax) * dx + (y - ay) * dy) / (l * l), 0, 1), d = Math.hypot(x - ax - dx * t, y - ay - dy * t);
    if (d < best) { best = d; along = run + t * l; }
    run += l;
  }
  return { d: best, s: along };
}
function muggu(x, y) { // a drawn-in-flour threshold pattern: two crossed loops, a ring and dots
  const u = (x - MUGGU.x + y - MUGGU.y) / R.R2, v = (y - MUGGU.y - x + MUGGU.x) / R.R2, r = Math.hypot(u, v), a = Math.atan2(v, u);
  if (r > MUGGU.r + .1) return false;
  const petal = MUGGU.r * (.58 + .4 * Math.cos(a * 4)), inner = MUGGU.r * (.58 - .4 * Math.cos(a * 4));
  const w = .085 + .05 * Math.abs(Math.sin(a));
  return Math.abs(r - petal) < w || Math.abs(r - inner) < w * .8 && r > .55 || r < .16;
}
const toneOf = (tones, v, ix, iy) => rgb(...tones[clamp(Math.floor(v * tones.length + (bayerAt(ix, iy) - .5) * .6), 0, tones.length - 1)]);

const inside = (x, y) => y > CH.mouth - .6 && y < 8.6 && x > -3.2 && x < 10.6 || y > 19.8 && y < 21.8; // anywhere a channel could be
function bakeGround(stage, x0, y0, x1, y1) {
  for (let iy = y0; iy < y1; iy++) for (let ix = x0; ix < x1; ix++) {
    const u = (ix + .5 - R.OX) / R.S, v = (iy + .5 - R.OY) / R.S * 2, x = (u + v) / R.R2, y = (v - u) / R.R2, fine = hash(ix, iy), far = edgeAt(x, y), edge = far > 1.2 ? far : far + (noise(x * 1.2, y * 1.2) - .5) * .1;
    let sink = 0, c;
    const near = inside(x, y), ch = near && channelAt(x, y);
    if (ch) {
      // follow the view ray down: it either meets the far wall or reaches the bed
      let wall = 0;
      for (let h = .03; h <= CH.depth; h += .03) if (!channelAt(x - h * R.SINK, y - h * R.SINK)) { wall = h; break; }
      const wx = x - CH.water * R.SINK, wy = y - CH.water * R.SINK, wet = channelAt(wx, wy);
      if (wall) {
        const face = channelAt(x - (wall - .03) * R.SINK, y - (wall - .03) * R.SINK), mouth = face && face.path === 'culvert' && y - wall * R.SINK < CH.mouth + .05;
        const block = Math.floor((x - y) * 1.1 + 40);
        c = mouth ? rgb(26, 20, 34) : shade(C.stone, (wall < .1 ? 3 : 2) - (((x - y) * 1.1 + 40) % 1 < .12 ? 1 : 0) - (hash(block, 2) > .7 ? 1 : 0));
      } else {
        const bx = x - CH.depth * R.SINK, by = y - CH.depth * R.SINK;
        const crack = Math.abs(noise(bx * 2.4 + 7, by * 2.4) - .5) < .035;
        c = crack ? rgb(...C.bed[0]) : toneOf(C.bed, .3 + noise(bx * 2, by * 2) * .5, ix, iy);
      }
      if (wet && wet.path !== 'dry' && (!wall || wall > CH.water)) {
        now.water.push({ ix, iy, x: wx, y: wy, ...wet });
        sink = CH.water;
      } else sink = wall || CH.depth;
    } else if (near && (channelAt(x + .16, y) || channelAt(x - .16, y) || channelAt(x, y + .16) || channelAt(x, y - .16))) {
      const j = ((x - y) * .9 + 40) % 1 < .1;
      c = shade(C.stone, j ? 1 : hash(Math.floor((x - y) * .9 + 40), 1) > .6 ? 4 : 3); // coping stones
    } else c = openGround(x, y, ix, iy, fine, edge);
    R.putGround(ix, iy, (x + y - 2 * sink * R.SINK) / R.R2 * (Math.sqrt(3) / 2) - sink * .5, c);
    if (sink || y > -1.2 || x < -4 || x > 5) continue;
    const tr = trailDistance(x, y), w = .26 + noise(x * 3, y * 3) * .34;
    if (tr.d < w) now.trail.push({ ix, iy, s: tr.s, core: tr.d < w * .5, k: fine });
  }
}
/* ---------- farmland ---------- */
const row = (v, size) => v / size - Math.floor(v / size);
function fieldTone(f, x, y, ix, iy, fine) {
  const [x0, y0, x1, y1, kind, alongX] = f, e = Math.min(x - x0, x1 - x, y - y0, y1 - y) + (noise(x * 1.3, y * 1.3) - .5) * .3;
  if (LOOK.art) return LOOK.art.field(f, x, y, ix, iy, e, now.stage);
  if (e < .5) { // the bund: sunlit on top, a dark foot, grass wherever it can hold on
    if (noise(x * .8 + 3, y * .8) > .5 && fine > .45) now.stage.tuft(ix, iy);
    return toneOf(C.bund, (e < .12 ? .5 : e < .34 ? .72 : .16) + (fine - .5) * .2, ix, iy);
  }
  const a = alongX ? y : x, b = alongX ? x : y, wob = (noise(b * .5, a * .7) - .5) * .22, patch = noise(x * .35 + x0, y * .35);
  if (kind === 'furrow') { const r = row(a + wob, .62); return toneOf(C.chalka, (r < .3 ? .12 : r < .62 ? .5 : .78) + (patch - .5) * .4 + (fine - .5) * .16, ix, iy); }
  if (kind === 'stubble') {
    const r = row(a + wob, .7);
    if (r < .34 && fine > .5 && patch > .22) { if (fine > .9) now.stage.tuft(ix, iy); return rgb(...C.dryGrass[2 + (fine > .7) + (fine > .9)]); }
    return toneOf(C.stubble, .5 + (patch - .5) * .7 - (r < .4 ? .16 : 0) + (fine - .5) * .16, ix, iy);
  }
  if (kind === 'beds') { // the kitchen garden: a few pots of water a day keep it just alive
    const r = row(a + wob * .4, .95), g = row(b, .5);
    if (r > .3 && r < .72 && g < .55 && fine > .3 && patch > .3) return rgb(...(fine > .75 ? C.leafLight : fine > .5 ? C.leafMid : C.tamarind[1]));
    return toneOf(C.chalka, (r < .12 || r > .88 ? .05 : .55) + (fine - .5) * .2, ix, iy);
  }
  // black cotton soil, which opens in deep cracks when it dries
  const u = x * 1.15 + noise(x * 2, y * 2) * .7, v = y * 1.15 + noise(x * 2 + 9, y * 2) * .7, crack = Math.min(row(u + Math.floor(v) * .43, 1), row(v, 1));
  if (crack < (kind === 'regur' ? .1 : .05)) return rgb(52, 42, 52);
  return toneOf(C.regur, .5 + (patch - .5) * .8 + (fine - .5) * .2 + (crack < .2 ? .15 : 0), ix, iy);
}
function openGround(x, y, ix, iy, fine, edge) {
  const green = now.era !== 'now';
  if (edge > .98) for (const f of FIELDS) if (x > f[0] && x < f[2] && y > f[1] && y < f[3]) return fieldTone(f, x, y, ix, iy, fine);
  // capstones over the culvert, crossing the road from the channel to the inspection slab
  if (Math.abs(x - CH.fork) < .48 && y > SLAB.y1 && y < CH.mouth) {
    const n = (y - SLAB.y1) / .69, f = n - Math.floor(n), rim = f < .1 || Math.abs(x - CH.fork) > .42;
    now.cap.push({ ix, iy, y }); if (LOOK.art) return shade(C.capstone, f < .28 ? 2 : 3);
    return shade(C.capstone, rim ? 1 : hash(Math.floor(n), 3) > .5 && fine > .2 ? 4 : 3);
  }
  if (muggu(x, y)) return fine > .1 ? rgb(252, 246, 232) : rgb(236, 220, 198);
  const rough = (noise(x * .8, y * .8 + 5) - .5) * .7, main = Math.max(.35 - y, y - 3.95) + rough;
  let roadEdge = main;
  if (y > 3) roadEdge = Math.min(roadEdge, Math.abs(x - LANE.x - (noise(y * .15, 4) - .5) * (y > 8 ? 1.6 : 0)) - LANE.half + rough);
  else if (y < -10.2 && x > -4 && x < 4) roadEdge = Math.min(roadEdge, trailDistance(x, y).d - .75 + rough);
  if (LOOK.art) return LOOK.art.yard(x, y, ix, iy, { road: roadEdge, main, edge, lane: LANE.x, swept: Math.hypot(x - MUGGU.x, (y - MUGGU.y) * 1.3), neem: Math.hypot(x - NEEM.x - 1, y - NEEM.y - 1) }, now.stage);
  if (edge > .86 + noise(x * .7, y * .7 + 3) * .1 && edge < 1.06 && roadEdge > -.1) now.stage.tuft(ix, iy);
  else if (roadEdge > .3 && noise(x * .55 + 20, y * .55 + 4) > (edge > 1 ? .6 : .72) && !(edge < 1 && y > -5.5 && y < -.2 && x > 2)) now.stage.tuft(ix, iy);
  if (hash(ix * 5 + 1, iy * 3) > (Math.hypot(x - NEEM.x - 1, y - NEEM.y - 1) < 5 ? .975 : .996)) return rgb(...(fine > .5 ? [204, 164, 74] : [140, 132, 62])); // fallen neem leaves
  if (hash(ix * 3, iy * 7 + 2) > .9955) return rgb(...(fine > .5 ? [148, 122, 110] : [226, 206, 180])); // pebbles
  if (roadEdge < 0) {
    const rut = main > 0 ? Math.min(Math.abs(x - LANE.x - .5), Math.abs(x - LANE.x + .5)) : Math.min(Math.abs(y - 1.35 - noise(x * .4, 1) * .25), Math.abs(y - 2.95 - noise(x * .4, 1) * .25));
    return toneOf(C.road, .5 + (noise(x * .6, y * 1.6) - .5) * .5 + (fine - .5) * .1 - (rut < .16 ? .22 : 0), ix, iy);
  }
  if (green && Math.hypot(x - MUGGU.x, y - MUGGU.y) > 2.6) { // grass wherever nobody walks
    const lawn = noise(x * .34 + 2, y * .34 + 8) + noise(x * 1.3, y * 1.3) * .3 - .52 + clamp(roadEdge, 0, 2) * .16;
    if (lawn > (bayerAt(ix, iy) - .5) * .12) { if (fine > .62) now.stage.tuft(ix, iy); return toneOf(C.grass, .45 + (noise(x * .9, y * .9) - .5) * .8 + (fine - .5) * .25, ix, iy); }
  }
  const crack = green ? 1 : Math.abs(noise(x * .9 + 11, y * .9 + 3) - .5);
  if (crack < .016 && noise(x * .3 + 5, y * .3) > .5) return rgb(...C.earth[0]);
  const swept = Math.max(0, 1 - Math.hypot(x - MUGGU.x, (y - MUGGU.y) * 1.3) / 3.4) * .3; // the yard is swept clean every morning
  return toneOf(C.earth, .5 + (noise(x * .5, y * .5) - .5) * .7 + (fine - .5) * .16 + swept, ix, iy);
}

/* ---------- buildings and props ---------- */
function ammaHouse() {
  const { x0, x1, y0, y1, h } = AMMA_HOUSE; if (own('grand', x0, y0, x1, y1 + 1.15, now.era === 'now')) { P.pot(9.75, -4.75, .3, .27, C.brass); P.pot(3.4, -4.8, .3, .3, C.clay); return; } const front = P.plaster(C.limewash, 3, 3, .95), side = P.plaster(C.limewash, 8, 2, .5);
  R.face('y', y1, x0, x1, 0, h - .08, front);
  R.face('x', x1, y0, y1, 0, h, side);
  // the thinnai, a raised verandah where visitors sit, with a step up to the door
  R.box(x0, y1, 0, x1, y1 + 1.15, .45, C.ochre, 4);
  R.box(5.35, y1 + 1.15, 0, 6.65, y1 + 1.55, .22, C.stone, 5);
  P.door('y', y1, 6, C.doorBlue, .45);
  P.windowBars('y', y1, 4.2, 1.25, C.doorBlue); P.windowBars('y', y1, 8.6, 1.25, C.doorBlue);
  P.windowBars('x', x1, -7.4, 1.2, C.doorBlue);
  P.roof(x0, y0, x1, y1, h, 1.75, 'x', side, .5);
  // the lean-to over the verandah, a shade lower, on turned posts
  const fine = LOOK.dot, dab = fine > 1 ? R.fleck : R.plot; for (let x = x0 - .5; x <= x1 + .5; x += .04 / fine) for (let q = 0; q <= 1; q += .025 / fine) {
    const row = Math.floor(q * 4.4), f = q * 4.4 - row, col = Math.floor(x / .24 + (row % 2) * .5), gap = x / .24 + (row % 2) * .5 - col < .35, n = hash(col * 3 + 1, row);
    dab(x, y1 + .1 + q * 1.2, h + .02 - q * .5, LOOK.art ? LOOK.art.tile(x, q, 1.3, 3, C.tile) : shade(C.tile, 3 - (gap ? 1 : 0) - (f > .78 ? 1 : 0) + (n > .88 ? 1 : 0)));
  }
  for (const x of [x0 + .15, 4.75, 7.3, x1 - .15]) {
    R.box(x - .09, y1 + .95, .45, x + .09, y1 + 1.13, h - .4, C.wood, x);
    R.box(x - .15, y1 + .9, .45, x + .15, y1 + 1.18, .65, C.stone, x);
  }
  // three tiles are missing from the roof he came to mend
  if (now.era === 'now') for (const [u, q] of [[8.2, .5], [8.5, .5], [8.35, .62]]) for (let a = 0; a < .26; a += .04) for (let b = 0; b < .3; b += .04) R.plot(u + a, -7.4 + q * 2.55 + b, h + 1.75 - (q * 2.55 + b) * .972 + .06, shade(C.dark, 1));
  R.shadowBox(x0, y0, x1, y1 + 1, h + .6);
  P.pot(9.75, -4.75, .45, .27, C.brass, 'gloss'); P.pot(9.15, -4.7, .45, .2, C.brass, 'gloss');
  P.pot(3.4, -4.8, .45, .3, C.clay);
}
function nextHouse() {
  const { x0, x1, y0, y1, h } = NEXT_HOUSE; if (own('house', { x0, y0, x1, y1, h, rise: 1.6, ridge: 'y', wall: C.bluewash, trim: C.doorGreen })) return; const gable = P.plaster(C.bluewash, 5, 3, .5), front = P.plaster(C.bluewash, 9, 2, .5);
  R.face('x', x1, y0, y1, 0, h - .08, front);
  R.face('y', y1, x0, x1, 0, h, gable);
  P.roof(x0, y0, x1, y1, h, 1.6, 'y', gable, .5);
  P.door('x', x1, -4.3, C.doorGreen); P.windowBars('x', x1, -6.6, 1.2, C.doorGreen);
  P.windowBars('y', y1, -10.9, 1.2, C.doorGreen);
  R.box(x1, -4.95, 0, x1 + .5, -3.65, .18, C.stone, 2);
  R.shadowBox(x0, y0, x1, y1, h + .5);
}
const LINE = { x: 12.1, y0: -7.9, y1: -1.3, z: 2.75 };
const WASHING = [
  [-6.9, 1.5, 1.75, [226, 92, 78], [246, 202, 92], 'sari'], [-5.3, 1, 1.05, [246, 240, 222], null, 'shirt'],
  [-4.1, .8, 1.35, [84, 118, 164], null, 'trousers'], [-2.7, 1.3, 1.45, [244, 188, 78], [214, 104, 88], 'towel'],
];
const lineZ = y => LINE.z - Math.sin((y - LINE.y0) / (LINE.y1 - LINE.y0) * Math.PI) * .25;

/* ---------- what stands where ----------
   Each object says which part of the world it touches, so a section only draws what it needs, and only once. */
let now = null; // the village being drawn: today's, or the green one Vinay remembers
const put = (...a) => now.stage.put(...a), near = (...a) => now.stage.near(...a), plant = (...a) => now.stage.plant(...a);
const houseAt = o => put(o.x0 - .9, o.y0 - .9, o.x1 + .9, o.y1 + 1.2, (o.h || 2.7) + (o.rise || 1.6) + .3, () => L.house(o));
const shedAt = o => put(o.x0 - .6, o.y0 - .8, o.x1 + .6, o.y1 + .8, 3.7, () => L.shed(o));
const wallAt = (x0, y0, x1, y1, h = .85) => { // long walls go down in short lengths
  const n = Math.ceil(Math.max(x1 - x0, y1 - y0) / 5), wide = x1 - x0 > y1 - y0;
  for (let k = 0; k < n; k++) { const a = wide ? [x0 + (x1 - x0) * k / n, y0, x0 + (x1 - x0) * (k + 1) / n, y1] : [x0, y0 + (y1 - y0) * k / n, x1, y0 + (y1 - y0) * (k + 1) / n]; put(...a, h, () => L.wall(...a, h)); }
};
const fenceAt = (x0, y0, x1, y1, seed) => put(x0, y0, x1, y1, 1.3, () => L.fence(x0, y0, x1, y1, seed)), slabsAt = (x0, y0, x1, y1) => put(x0, y0, x1, y1, 1.4, () => L.slabFence(x0, y0, x1, y1));
const LINE_Y = -11.35, POLES = [-52, -38.5, -25.5, -13.2, -.35, 13.4, 26, 38.5, 51];

function placeVillage() {
  const h = AMMA_HOUSE, n = NEXT_HOUSE, today = now.era === 'now';
  put(h.x0 - .8, h.y0 - .8, h.x1 + .8, h.y1 + 1.8, 5.2, ammaHouse); put(n.x0 - .8, n.y0 - .8, n.x1 + .9, n.y1 + .8, 4.6, nextHouse);
  near(NEEM.x, NEEM.y, 4, 8, () => { const trees = now.stage.trees, leaves = P.neem(NEEM.x, NEEM.y, 1.02), p = R.project(NEEM.x, NEEM.y, 0); trees.push({ flat: L.pack(leaves), x: 0, y: 0, dx: 0, dy: 0, dd: 0, shade: leaves.filter(l => l.k % 2 === 0), box: [p.sx - 46 * R.FINE, p.sy - 76 * R.FINE, p.sx + 46 * R.FINE, p.sy + 12 * R.FINE] }); });
  near(WELL.x, WELL.y, 2.2, 3, () => P.well(WELL.x, WELL.y, WELL.r, .85));
  put(STALL[0] - .4, STALL[1] - .4, STALL[2] + .6, STALL[3] + .6, 3.7, () => P.teaStall(...STALL));
  put(-8.5, 4.8, -7.7, 7.1, .7, () => P.bench(-8.1, 4.9, 7)); near(-8.35, -6.7, 1.3, 1.5, () => P.bicycle(-8.35, -6.7, .22));
  if (today) put(VALVE.x - .3, 4.7, 12.6, 6.8, 2.8, () => {
    P.tank(TANK.x, TANK.y); P.vardhanaMark(TANK.x + .62, TANK.y + .62, LOOK.art && LOOK.art.things ? 2.35 : 1.5);
    // the feed pipe runs out to a wheel on the near bank, clear of the tank
    R.capsule([TANK.x - .8, VALVE.y, .55], [VALVE.x, VALVE.y, .55], .08, .08, C.band, 'solid'); R.capsule([VALVE.x, VALVE.y, 0], [VALVE.x, VALVE.y, 1], .08, .08, C.band, 'solid');
    for (let x = VALVE.x; x < TANK.x - .8; x += .25) R.castShadow(x, VALVE.y, .55, .12);
  });
  if (today) near(HOSE.x, HOSE.y, .5, .5, () => { // the delivery hose, coiled and strapped, with its blue band
    for (let k = 0; k < 3; k++) for (let a = 0; a < 6.283; a += .12) R.sphere(HOSE.x + Math.cos(a) * (.36 - k * .02), HOSE.y + Math.sin(a) * (.36 - k * .02), .08 + k * .12, .075, a > .6 && a < 1 ? C.band : C.dark, 'solid');
    R.castShadow(HOSE.x, HOSE.y, .1, .42);
  });
  if (!today) put(9.9, 5.5, 11.6, 6.9, .6, () => { R.box(10.1, 5.6, 0, 11.4, 6.85, .5, C.stone, 6); R.face('x', 11.4, 5.9, 6.5, .1, .4, () => rgb(26, 20, 34)); });
  // the queue of pots: people leave them to hold their place
  if (today) put(4.5, 7.3, 10.7, 8.2, .8, () => [[9.5, 7.75, .3, C.clay], [8.75, 7.8, .27, C.clay], [8.05, 7.75, .26, C.brass], [10.3, 7.7, .32, C.clay], [5.6, 7.75, .27, C.clay], [4.9, 7.85, .3, C.clay]].forEach(([x, y, r, c]) => P.pot(x, y, 0, r, c, c === C.brass ? 'gloss' : undefined)));
  put(-2.4, -2, -1.2, -.6, .8, () => { P.pot(-2, -1, 0, .28, C.clay); P.pot(-1.55, -1.7, 0, .22, C.brass, 'gloss'); });
  put(LINE.x - .1, LINE.y0 - .1, LINE.x + .1, LINE.y1 + .1, 3, () => {
    for (const y of [LINE.y0, LINE.y1]) {
      R.box(LINE.x - .07, y - .07, 0, LINE.x + .07, y + .07, LINE.z + .15, C.wood, y);
      for (let z = .2; z < 2.8; z += .3) R.castShadow(LINE.x, y, z, .12);
    }
    for (let y = LINE.y0; y <= LINE.y1; y += .05) R.plot(LINE.x, y, lineZ(y), shade(C.rope, 4));
  });
  put(1.8, 3.9, 8.1, 7.1, .5, () => { // culvert headwall, the slab bridge, and the iron grate in the far wall
    R.box(1.85, 3.98, 0, 3.35, 4.24, .42, C.stone, 9);
    R.face('y', 4.26, 2.2, 3.0, 0, .28, (a, z) => z < .28 - Math.abs(a - 2.6) * .35 ? rgb(26, 20, 34) : null);
    R.box(BRIDGE.x0, CH.y - .85, .02, BRIDGE.x1, CH.y + .85, .12, C.granite, 14);
    R.face('y', CH.y - CH.half + .04, 5.35, 6.05, -.2, .02, a => (a * 7) % 1 < .4 ? shade(C.granite, 2) : rgb(26, 20, 34));
  });
  put(SLAB.x0, SLAB.y0, SLAB.x1, SLAB.y1, .2, () => {
    R.box(SLAB.x0, SLAB.y0, 0, SLAB.x1, SLAB.y1, SLAB.z, C.granite, 21);
    for (let x = SLAB.x0; x < SLAB.x1; x += .05) for (let y = SLAB.y0; y < SLAB.y1; y += .05) {
      const p = R.project(x, y, SLAB.z);
      now.slab.push({ ix: Math.floor(p.sx), iy: Math.floor(p.sy), u: (x - SLAB.x0) / (SLAB.x1 - SLAB.x0), v: (y - SLAB.y0) / (SLAB.y1 - SLAB.y0), x, y });
    }
  });
  for (const [x, y, r] of [[-6.6, 8.7, .32], [-5.9, 8.9, .2], [12.4, 1, .3], [.3, 5.1, .14], [-13, 1, .24], [4.4, 8.9, .22], [-7.4, -8.6, .3], [12.9, -.1, .18], [-3.2, 5.2, .13], [17, 4.6, .3], [-19.6, -.4, .22], [.9, -13, .3], [-3.4, -16.5, .4], [19.4, 5, .16]])
    near(x, y, r, r, () => { R.sphere(x, y, r * .4, r, C.stone, 'rough'); R.castShadow(x, y, r * .5, r); });
  for (const [k, x, y] of [['bush', -7, -9.3], ['scrub', 12.3, 8.3], ['scrub', -12.4, 8.6], ['scrub', -3.6, 9], ['bush', 1.6, -9.5]]) plant(k, x, y);
}
function placeCountry() {
  /* the edges of the yard and road, in the things people really use to mark them */
  wallAt(-14.3, -10.9, -2.4, -10.55); wallAt(.5, -10.9, 14.5, -10.55); wallAt(14.2, -10.5, 14.5, -1);
  fenceAt(-14.4, -10.4, -14.4, -1, 3); fenceAt(-24.6, -.9, -14.4, -.9, 5); fenceAt(14.6, -.9, 23, -.9, 7);
  wallAt(-24.6, 4.75, -17.8, 5.05, .75); near(LANE.x, 5.2, 1.6, 1.6, () => L.bambooGate(LANE.x - 1.35, LANE.x + 1.35, 5.2)); fenceAt(-14.2, 5, -14.2, 10.6, 9);
  slabsAt(-14.2, 10.7, 13.5, 10.7); slabsAt(13.5, 5, 13.5, 10.7); slabsAt(13.5, 5, 23, 5);
  for (const x of POLES) near(x, LINE_Y, .8, 7.6, () => L.pole(x, LINE_Y));
  for (let k = 1; k < POLES.length; k++) put(POLES[k - 1], LINE_Y - .8, POLES[k], LINE_Y + .8, 7.6, () => L.wires(POLES[k - 1], POLES[k], LINE_Y));
  /* the rest of the street */
  houseAt({ x0: -23.4, y0: -8, x1: -17.6, y1: -3.4, wall: C.ochrewash, trim: C.doorGreen, seed: 21, tile: C.tileOld, verandah: true });
  houseAt({ x0: -32.6, y0: -8.4, x1: -28, y1: -3, ridge: 'y', wall: C.limewash, seed: 22 }); houseAt({ x0: -44, y0: -8, x1: -37.5, y1: -3.6, wall: C.bluewash, seed: 23, tile: C.tileOld, verandah: true });
  houseAt({ x0: -26, y0: -19.6, x1: -20.2, y1: -15, wall: C.limewash, trim: C.doorGreen, seed: 24, tile: C.tileNew }); houseAt({ x0: -12.6, y0: -21.6, x1: -8, y1: -16.4, ridge: 'y', wall: C.pinkwash, seed: 25, tile: C.tileOld });
  houseAt({ x0: -39, y0: -20, x1: -33.4, y1: -15.4, ridge: 'x', wall: C.ochrewash, seed: 26 });
  houseAt({ x0: -24.6, y0: 6.6, x1: -20, y1: 11.6, ridge: 'y', wall: C.limewash, trim: C.doorBlue, seed: 27 }); houseAt({ x0: -36, y0: 6.4, x1: -30.4, y1: 11, wall: C.pinkwash, trim: C.doorGreen, seed: 28, tile: C.tileNew });
  houseAt({ x0: 16.4, y0: -8.6, x1: 22, y1: -4.2, wall: C.limewash, trim: C.doorGreen, seed: 29, tile: C.tileNew, verandah: true }); houseAt({ x0: 31, y0: -8.4, x1: 36, y1: -3, ridge: 'y', wall: C.bluewash, seed: 30, tile: C.tileOld });
  houseAt({ x0: 22.4, y0: 14.8, x1: 27.4, y1: 19.4, wall: C.ochrewash, seed: 31 }); houseAt({ x0: 41, y0: -8.4, x1: 47, y1: -4, wall: C.limewash, seed: 32 });
  shedAt({ x0: 25.4, y0: -7.4, x1: 28.6, y1: -4.6, seed: 2 }); shedAt({ x0: 15, y0: 15.6, x1: 18.6, y1: 18.6, seed: 3 }); shedAt({ x0: -29, y0: 6.8, x1: -26, y1: 9.6, seed: 4 }); shedAt({ x0: -19, y0: -15.2, x1: -16, y1: -12.8, seed: 5 });
  for (const [x, y, r, h] of [[20.4, 16.4, 1.35, 2.7], [21, 19, 1, 1.9], [-27, 11.6, 1.2, 2.3], [-12.4, -24.2, 1.2, 2.4], [24.2, -8.6, 1.1, 2.1], [-33.6, -13.2, 1.2, 2.2]]) near(x, y, r, h + .5, () => L.haystack(x, y, r, h));
  near(29.6, 5.2, 3.2, 2, () => L.cart(29.6, 5.2)); near(-19.6, 6.9, 3.2, 2, () => L.cart(-18.6, 8.2));
  near(21.4, 4.45, .4, 1, () => L.milestone(21.4, 4.45));
  for (const [x, y, k, n] of [[7.6, -41, 1.5, 1], [-6.6, -42.5, 1.3, 2], [-4.6, -20.4, .8, 3], [23, -42, 1.7, 4], [38, -28, 1.4, 5], [-33, -46, 1.6, 6]]) near(x, y, 3 * k, 4 * k, () => L.boulders(x, y, k, n));
  for (const f of FIELDS) if (f[4] === 'cotton') put(f[0], f[1], f[2], f[3], 1, () => L.cottonRow(f[0], f[1], f[2], f[3]));
  for (const [x, y, a, l] of [[-5.2, 9.5, .3, 1.5], [15.4, -9.8, 1.2, 1.4], [-8, 14, 2, 1.8], [18.6, 4.4, -.2, 1.2], [3.2, -13.4, .6, 1.6], [-20.6, 4.35, .2, 1.1]]) near(x, y, l + .4, .4, () => L.branch(x, y, a, l));
  /* trees, thin on leaf in the dry months */
  for (const [k, x, y] of [
    ['tamarind', -11.4, 16.4], ['tamarind', -29.2, -12.2], ['tamarind', 29.4, -9.2], ['tamarindDry', -40, 13.4], ['tamarind', 30, 20.8], ['tamarindDry', -6.4, -24.4], ['tamarindDry', 40, 21.1], ['tamarind', -16.6, -20.4], ['tamarindDry', 14.4, -37.6], ['tamarind', 3.4, 33.6], ['tamarindDry', 48.5, -11],
    ['coconut', -15.8, -8.6], ['coconutTall', -26.2, -9.8], ['coconut', 24.2, -3.2], ['coconutTall', -18.8, 12.6], ['coconut', 21.2, 21.2], ['coconutTall', 38.6, -5], ['coconut', -28.6, 12.2], ['coconut', 28.2, 14.8], ['coconutTall', 13.6, -12.5], ['coconutTall', -35.4, -9.6],
    ['palmyra', 9.2, -22.5], ['palmyraShort', 11.6, -22.4], ['palmyra', 14.8, -20.2], ['palmyra', 14.7, -28], ['palmyra', -1.6, 21.8], ['palmyraShort', -14.4, 27], ['palmyra', 14, 26.4], ['palmyra', 30.6, 27.8], ['palmyra', 42.6, 12], ['palmyraShort', 28.8, -23], ['palmyra', -14.8, -31], ['palmyraShort', 14, 41], ['palmyra', -17.6, 26], ['palmyra', 29, -16],
    ['bush', -10.6, -11.2], ['scrub', 3.4, -11.4], ['thorn', 1.9, -15.6], ['bush', 18.8, -10], ['thorn', -15.2, 13], ['scrub', 13.9, 14.8], ['bush', 27.8, -2.4], ['thorn', -3, 20.1], ['scrub', 6.2, 21.7], ['bush', -26, -2.2], ['scrub', -34.8, -1.6], ['thorn', 24.6, 21.6], ['scrub', 22.6, -1.6], ['bush', -19.2, 5.9], ['thorn', -15.2, -12.2], ['scrub', -4.2, 11.3], ['thorn', 9.4, 20], ['scrub', 14.9, -23], ['thorn', 24, 5.4], ['scrub', 1.8, -24], ['thorn', 35.4, 5.4], ['bush', -36.6, 4.9],
  ]) plant(k, x, y);
}

/* ---------- the place itself ---------- */
const busses = {}; // [doors open, doors shut], in each look
export const readyBus = () => { busses[LOOK.id] = busses[LOOK.id] || [P.busSprite(true), P.busSprite(false)]; };
export function open(era = 'now') {
  const me = { era, water: [], cap: [], slab: [], trail: [] }, withMe = fn => (...a) => { const was = now; now = me; fn(...a); now = was; };
  me.stage = makeStage({
    lit: era === 'now' ? LIGHT.velaneri : LIGHT.green, clumped: true,
    rect: era === 'then' ? GREEN_RECT : VIEW.world, season: era === 'now' ? 'dry' : 'green',
    ground: withMe((stage, ...box) => { me.stage = stage; bakeGround(stage, ...box); }),
    place: withMe(stage => { me.stage = stage; placeVillage(); placeCountry(); }),
    around: withMe(fn => fn()),
    clear: (x, y) => Math.abs(x) < 5 && y < -1 && trailDistance(x, y).d < .7, // keep the lane readable
  });
  me.drawAmbient = withMe((state, t, heroes) => inSeason(me.stage.season, () => drawAmbient(state, t, heroes)));
  if (era === 'now') readyBus();
  return me;
}
const GREEN_RECT = { x: -130, y: -90, w: 640, h: 480 };

/* ---------- ambient layer, redrawn at 8 fps ---------- */
// water: { main: [from, to], culvert, basin } wet stretches; flow: signed speed per stretch
function drawWater(water, t) {
  for (const p of now.water) {
    const i = R.at(p.ix, p.iy); if (i < 0) continue;
    const w = water[p.path], half = p.path === 'basin' && p.q != null ? .62 : .4;
    if (Math.abs(p.d) > half + (noise(p.x * 2.2, p.y * 2.2) - .5) * .16) continue;
    if (p.s < w.from || p.s > w.to) {
      if (w.damp) R.tint(i, .7, .66, .72);
      continue;
    }
    const along = p.q != null ? p.a * 1.6 : p.s, lane = p.q != null ? p.q * 5 : p.d * 7;
    const streak = noise(along * 1.7 - t * w.flow * 1.5, lane), edge = Math.abs(p.d) / half;
    if (LOOK.art) { R.pix[i] = LOOK.art.channel(along, lane, edge, t, w.flow); continue; }
    let v = 1.3 + (1 - edge) * -.6 + (streak - .5) * 1.8 + (bayerAt(p.ix, p.iy) - .5) * .5;
    if (w.flow && streak > .8) v = 4; else if (w.flow && streak > .7) v = 3;
    if (edge > .92) v = Math.max(v, 2.4);
    R.pix[i] = rgb(...C.water[clamp(Math.round(v), 0, 4)]);
  }
}
const ANIMALS = [ // [x, y, draw]
  [16.4, 9.2, (x, y, t) => L.buffalo(x, y, t)], [-27.2, 10.4, (x, y, t) => L.buffalo(x, y, t + 3)],
  [-16.8, 7.6, (x, y, t) => L.goat(x, y, t, 1, C.goatBrown)], [-15.6, 8.9, (x, y, t) => L.goat(x, y, t, 2, C.goatPale, -1)], [-17.1, 10.3, (x, y, t) => L.goat(x, y, t, 3, C.goatDark)], [6.6, -13.6, (x, y, t) => L.goat(x, y, t, 4, C.goatPale)], [8.2, -15, (x, y, t) => L.goat(x, y, t, 5, C.goatBrown, -1)],
  [17.6, -2.4, (x, y, t) => L.hen(x, y, t, 1, C.goatPale)], [18.8, -1.9, (x, y, t) => L.hen(x, y, t, 2, C.goatBrown)], [20.4, -2.2, (x, y, t) => L.hen(x, y, t, 3, C.goatBrown)], [-21.6, 13, (x, y, t) => L.hen(x, y, t, 4, C.goatPale)],
  [5.2, 13.2, (x, y, t) => L.hen(x, y, t, 5, C.egret)], [7.4, 14.6, (x, y, t) => L.hen(x, y, t, 6, C.egret)],
  [-6.4, LINE_Y, (x, y, t) => L.crow(x, y, L.wireZ((x + 13.2) / 12.85, 0), t, 1)], [-5.7, LINE_Y, (x, y, t) => L.crow(x, y, L.wireZ((x + 13.2) / 12.85, 0), t, 2)], [18.9, LINE_Y - .65, (x, y, t) => L.crow(x, y, L.wireZ((x - 13.4) / 12.6, 1), t, 3)],
];
function drawAmbient(state, t, heroes = []) {
  R.beginAmbient();
  drawWater(state.water, t);
  for (const p of now.cap) { // the culvert's lid darkens where water is passing beneath
    const wet = clamp((state.capSouth - (CH.mouth - p.y)) * 2, 0, 1) || clamp((state.capNorth - (p.y - SLAB.y1)) * 2, 0, 1), i = R.at(p.ix, p.iy);
    if (i >= 0 && wet > bayerAt(p.ix, p.iy)) R.tint(i, .6, .64, .78);
  }
  if (state.trail) for (const p of now.trail) if (p.s < state.trail) {
    const i = R.at(p.ix, p.iy); if (i < 0 || R.zb[i] !== R.groundZ[i]) continue;
    R.tint(i, p.core ? .44 : .66, p.core ? .52 : .66, p.core ? .72 : .78);
    if (p.core && Math.sin(p.s * 3 - t * 2.4 + p.k * 2) > .8) R.pix[i] = rgb(...C.water[3]);
  }
  for (const p of now.slab) {
    const i = R.at(p.ix, p.iy); if (i < 0 || R.zb[i] === R.groundZ[i]) continue;
    const mud = noise(p.x * 2.6, p.y * 2.6) * .5 + .5 - Math.max(Math.abs(p.u - .5), Math.abs(p.v - .5)) * .55, cleared = state.brushed, grain = hash(p.ix, p.iy);
    if (mud > .42 + cleared * .9) R.pix[i] = shade(C.mud, 2 + (grain > .75 ? 1 : 0));
    else if (cleared > .5) {
      const n = (p.u - .2) / .27 - (p.v - .5) * .35, f = n - Math.floor(n);
      if (n > 0 && n < 2.5 && f < .32 && p.v > .16 && p.v < .84) R.pix[i] = rgb(48, 36, 58);
      else R.pix[i] = shade(C.stone, grain > .8 ? 4 : 3);
    }
  }
  now.stage.drawGrass(t); now.stage.drawTrees(t, heroes);
  if (visible(NEEM.x + 1, NEEM.y + 2, 90, 60)) FX.leaves(NEEM.x - 2, NEEM.y - 1, NEEM.x + 4, NEEM.y + 5, 4.2, LOOK.art ? 3 : 9, t); // the neem lets go of a few
  for (const [x, y, draw] of ANIMALS) if (visible(x, y, 80)) draw(x, y, t);
  if (now.era === 'now') for (const p of farAway) if (visible(p.x, p.y)) { p.reach = p.stoop ? .7 + Math.sin(t * 1.4 + p.x) * .3 : 0; p.crouch = p.stoop * (.7 + Math.sin(t * 1.4 + p.x) * .3); drawPerson(p, t); }
  const wind = .6 + .4 * Math.sin(t * .5);
  if (visible(LINE.x, -4.6, 60, 40)) WASHING.forEach(([y, w, h, c, a, kind], n) => P.cloth(LINE.x, y, lineZ(y), w, h, c, a, t * wind, n * 2, kind));
  if (now.era === 'now' && visible(-6.9, -3.6)) P.sleepingDog(-6.9, -3.6, t);
  for (let k = 0; k < 3; k++) { // steam from the kettle
    const u = (t * .45 + k / 3) % 1, p = R.project(-9.9 + Math.sin(t + k * 2) * .1, 7, 1.7 + u * 1.3);
    if (u > .08 && u < .8) R.dot(p.sx, p.sy, rgb(250, 246, 240));
  }
  R.endAmbient();
}

/* ---------- actors drawn every frame ---------- */
export function drawBoard(angle) { // hinged on the corner between the two branches
  const px = CH.fork - CH.half, py = CH.y - CH.half, dx = Math.cos(angle), dy = Math.sin(angle), len = CH.half * 2;
  for (let a = 0; a <= len; a += .035) for (let z = -.3; z <= .3; z += .04) R.plot(px + dx * a, py + dy * a, z, shade(C.wood, (z > .22 ? 4 : dx > .7 ? 3 : 2) - (Math.abs(z) < .03 ? 1 : 0)));
  for (let a = 0; a <= len; a += .035) for (let w = 0; w < .1; w += .035) R.plot(px + dx * a - dy * w, py + dy * a + dx * w, .3, shade(C.wood, 4));
  R.box(px - .1, py - .1, -.1, px + .1, py + .1, .75, C.darkWood, 1);
  R.capsule([px, py, .82], [px - dx * .5, py - dy * .5, .92], .085, .085, C.red, 'solid');
  R.castShadow(px, py, .5, .14); R.castShadow(px - dx * .4, py - dy * .4, .85, .13);
}
export function drawChoke(amount) { // leaves and sticks packed into the culvert's mouth
  if (amount <= 0) return;
  for (let k = 0; k < 24 * amount; k++) {
    const x = CH.fork + (hash(k, 71) - .5) * .95, y = 4.42 + hash(k, 72) * .5;
    R.sphere(x, y, -.16 + hash(k, 73) * .42, .11 + hash(k, 74) * .06, [C.dryGrass[2], C.leafMid, C.wood, C.dryGrass[1]][k % 4], 'solid');
  }
}
export function drawClearedLeaves() {
  for (let k = 0; k < 11; k++) R.sphere(3.75 + (hash(k, 81) - .5) * .7, 4.5 + (hash(k, 82) - .5) * .5, .07 + hash(k, 83) * .14, .11, [C.dryGrass[2], C.leafMid, C.wood][k % 3], 'solid');
  R.castShadow(3.75, 4.5, .1, .35);
}
export function drawReed(t) {
  const lean = Math.sin(t * 1.3) * .08;
  for (let k = 0; k < 6; k++) {
    const x = 3.42 + k * .06, y = 6.5 + (k % 3) * .06, h = .5 + hash(k, 5) * .5;
    for (let z = -.2; z < h; z += .05) R.plot(x + (lean + (k - 3) * .06) * z, y, z, shade(k % 2 ? C.leafMid : C.dryGrass[2], z > h * .6 ? 4 : 2));
  }
}
export function drawValve(angle) {
  const cx = VALVE.x, cy = VALVE.y + .12, z = 1.12;
  for (let a = 0; a < 6.283; a += .1) R.plot(cx + Math.cos(a) * .24, cy, z + Math.sin(a) * .24, shade(C.red, 3));
  for (let q = -.24; q <= .24; q += .04) R.plot(cx + Math.cos(angle) * q, cy, z + Math.sin(angle) * q, shade(C.red, 4));
}
export function drawSpout(t) { // the leak: a broken thread of water into the channel
  for (let z = -.2; z < .6; z += .05) if (Math.sin(z * 18 + t * 16) > -.4) R.plot(10.15 - .02, 6.2, z, rgb(...C.water[z < 0 ? 4 : 3]));
}
// The bus, drawn on whole pixels and shown at its exact place, so it rolls instead of hopping. aboard: draws whoever is inside
export function rideBus(bus, aboard) {
  const { length: L, half, height } = P.BUS, on = R.snapped(bus.x, bus.y, bus.bounce), x = bus.x + on.x, y = bus.y + on.y, a = R.project(x, y + half, 0), b = R.project(x + L, y - half, 0), c = R.project(x + L, y + half, 0), d = R.project(x, y - half, height + .7);
  const f = R.FINE; R.ride(0, [a.sx - 8 * f, d.sy - 6 * f, b.sx + 8 * f, c.sy + 14 * f], on, () => R.asActor(1, () => { R.drawSprite(busses[LOOK.id][bus.open ? 0 : 1], x + .01, y + .01, bus.bounce); if (aboard) aboard(); }));
}
export const busShadow = bus => R.boxShadow(bus.x, bus.y - P.BUS.half, bus.x + P.BUS.length, bus.y + P.BUS.half, P.BUS.height);
// is the bus anywhere in the picture? also used to know when it may be put away
export const busSeen = bus => { const a = R.project(bus.x, bus.y, 1.3), b = R.project(bus.x + P.BUS.length, bus.y, 1.3), v = R.view, f = R.FINE; return b.sx + 34 * f > v.x && a.sx - 44 * f < v.x + v.w && b.sy + 60 * f > v.y && a.sy - 60 * f < v.y + v.h; };
// everything in the channel that the puzzle moves
export function drawActors(S, t, calm) {
  drawBoard(S.angle * Math.PI / 2); drawChoke(S.chokeLeft); drawReed(t); drawValve(S.valve * 4);
  if (S.chokeLeft < .5) drawClearedLeaves();
  if (S.tapOn) drawSpout(t);
  if (S.can) drawCan(S.can[0], S.can[1], S.can[2]);
  if (S.boat.seen) { const b = S.boat, still = calm ? 0 : Math.sin(t * 3); P.paperBoat(b.x, b.y, -.17 + still * .025 - (b.mode === 'sink' ? b.t * .25 : 0), b.yaw + (b.mode === 'reed' ? still * .12 : 0), still * .1, true); }
}
// rings where the leak lands, round the boat, and drips when the tap is shut. Then the evening, once it has come
export const wet = (x, y) => { const c = channelAt(x, y); return !!c && c.path !== 'dry' && Math.abs(c.d) < .5; };
export function over(S, t) {
  const b = S.boat, on = wet;
  if (S.tapOn) FX.rings(10.02, 6.2, -.18, t, .5, { on: (x, y) => x < 10.1 && Math.abs(y - CH.y) < .5, reach: .5, life: 1.1 }); else FX.drip(10.13, 6.2, .55, -.36, t, 2.8, { on: () => false });
  if (b.seen && b.mode !== 'choke') FX.rings(b.x, b.y, -.18, t, b.trip ? .4 : .8, { on, reach: b.mode === 'sink' ? .35 : .6 });
  FX.splash(CH.fork, 5.3, -.16, S.t - (S.burst ?? 99), .8, { on });
  if (S.dusk > .5) FX.bats(-3, -4, t, 6);
}
export function light(S, t) {
  const d = S.dusk; if (!d) return;
  const mul = [1 - .3 * d, 1 - .46 * d, 1 - .28 * d], at = (x, y, z, r, m) => { const p = R.project(x, y, z); return { x: p.sx, y: p.sy, r: r * d, mul: m }; };
  R.grade(mul, [at(6, -4.6, .8, 44 * FX.flicker(t), [1.12, .9, .66]), at(-10.2, 6.4, 1, 40 * FX.flicker(t, 4), [1.08, .84, .6]), at(-9, -4.2, 1, 26, [.98, .78, .6])]);
}
export function drawCan(x, y, z) { // a steel water can with a lid and a wire handle
  R.drum(x, y, .21, z, z + .5, C.steel); R.drum(x, y, .13, z + .5, z + .6, C.steel);
  for (let a = 0; a <= 3.15; a += .12) R.plot(x + Math.cos(a) * .2, y - Math.cos(a) * .2, z + .55 + Math.sin(a) * .2, shade(C.dark, 2));
  if (z < .1) R.castShadow(x, y, .2, .24);
}
export function drawBird(b, t) {
  const c = [92, 72, 66];
  if (b.fly) {
    const f = Math.floor(t * 14) % 2;
    R.sphere(b.x, b.y, b.z, .1, c, 'solid');
    for (const s of [-1, 1]) for (let q = .05; q < .3; q += .06) R.plot(b.x + s * q, b.y - s * q, b.z + (f ? q * .7 : -q * .3), shade(c, 3));
  } else {
    const peck = Math.sin(t * 2.2 + b.k * 2.4) > .55 && Math.sin(t * 9) > 0;
    R.sphere(b.x, b.y, b.z + .12, .11, c, 'solid');
    R.sphere(b.x + .1, b.y + .06, b.z + (peck ? .07 : .24), .075, [120, 92, 74], 'solid');
    R.plot(b.x - .2, b.y - .05, b.z + .14, shade(c, 1));
  }
  R.castShadow(b.x, b.y, b.z, .1, 1, 0);
}

/* ---------- people, colliders, spots ---------- */
export const people = () => ({
  kavya: newPerson(PEOPLE.kavya, 6.5, 4.35, 2.4),
  amma: newPerson(PEOPLE.amma, 8.4, -3.6, 1.2),
  dev: Object.assign(newPerson(PEOPLE.dev, 24, 1.8, Math.PI), { away: true }),
  teaSeller: newPerson(PEOPLE.teaSeller, -10.6, 6.1, .5),
  potWoman: newPerson(PEOPLE.potWoman, 10.2, 8.55, -1.9),
});
// neighbours who are only ever seen across a fence
const someone = (look, x, y, yaw, stoop) => Object.assign(newPerson({ ...PEOPLE[look] }, x, y, yaw), { stoop });
const farAway = [someone('farmer', 14.4, 10.8, .9, .8), someone('neighbour', -20.4, -1.75, 1.5, 0), someone('farmer', -8.6, 15.2, .6, .7), someone('neighbour', 5, -18.4, 2.2, .75)];
const rect = (x0, y0, x1, y1, id) => ({ x0, y0, x1, y1, id }), circle = (x, y, r, id) => ({ x, y, r, id });
export const colliders = [
  rect(AMMA_HOUSE.x0, AMMA_HOUSE.y0, AMMA_HOUSE.x1, AMMA_HOUSE.y1 + 1.15, 'amma-house'), rect(5.35, -4.45, 6.65, -4.05, 'step'),
  rect(NEXT_HOUSE.x0, NEXT_HOUSE.y0, NEXT_HOUSE.x1, NEXT_HOUSE.y1, 'next-house'), rect(-9, -4.95, -8.5, -3.65, 'next-step'),
  circle(NEEM.x, NEEM.y, 1.75, 'neem'), circle(WELL.x, WELL.y, WELL.r + .1, 'well'), circle(-5.35, -1.8, .2, 'bucket'),
  rect(STALL[0], STALL[1], STALL[2] + .1, STALL[3] + .1, 'stall'), rect(-8.4, 4.9, -7.8, 7, 'bench'),
  rect(-8.75, -7.7, -8.1, -5.7, 'bicycle'), rect(10.5, 4.7, 12.5, 6.7, 'tank'), rect(VALVE.x - .1, VALVE.y - .12, 10.6, VALVE.y + .12, 'feed-pipe'), circle(10.15, 6.2, .25, 'spout'),
  rect(7.75, 7.4, 10.7, 8.1, 'pots-right'), rect(4.6, 7.5, 5.9, 8.2, 'pots-left'), circle(-2, -1, .28, 'well-pot'), circle(-1.55, -1.7, .22, 'well-brass'),
  circle(LINE.x, LINE.y0, .12, 'pole-a'), circle(LINE.x, LINE.y1, .12, 'pole-b'), rect(LINE.x - .12, -7.7, LINE.x + .12, -2, 'washing'),
  rect(1.85, 3.95, 3.35, 4.3, 'headwall'), rect(CH.fork - .6, 4.3, CH.fork + .6, CH.y, 'channel-culvert'),
  rect(CH.basin.x, CH.y - .6, BRIDGE.x0 - .02, CH.y + .6, 'channel-a'), rect(BRIDGE.x1 + .02, CH.y - .6, 10.4, CH.y + .6, 'channel-b'), circle(CH.basin.x, CH.basin.y, CH.basin.r + .05, 'basin'),
  circle(-6.8, -3.55, .55, 'dog'), circle(-7, -9.3, .5, 'shrub'), circle(1.6, -9.5, .4, 'shrub-b'), circle(-6.6, 8.7, .3, 'rock'),
  rect(-14.3, -10.9, -2.4, -10.55, 'north-wall-a'), rect(.5, -10.9, 14.5, -10.55, 'north-wall-b'), rect(14.2, -10.5, 14.5, -1, 'east-wall'),
  rect(-14.5, -10.4, -14.3, -1, 'west-fence'), rect(-24.6, -1, -14.4, -.8, 'road-fence-a'), rect(14.5, -1, 23, -.8, 'road-fence-b'),
  rect(-24.6, 4.75, -17.6, 5.05, 'lane-wall'), rect(-17.6, 5.1, -14.9, 5.3, 'gate'), rect(-14.3, 5, -14.1, 10.6, 'stall-fence'),
  rect(-14.2, 10.6, 13.5, 10.8, 'field-slabs'), rect(13.4, 5, 13.6, 10.7, 'east-slabs'), rect(13.5, 4.9, 23, 5.1, 'road-slabs'),
  circle(21.4, 4.45, .3, 'milestone'), circle(HOSE.x, HOSE.y, .42, 'hose'),
];
// fences and walls do the real work. Only the road and the hill lane are open, and there Vinay turns back himself
export const inBounds = (x, y) => x > -14.6 && x < 14.6 && y > -10.7 && y < 10.8 || x > ROAD.from && x < ROAD.to && y > -.9 && y < 5.2;
export const turnBack = (x, y) => x < ROAD.from + .5 ? 'west' : x > ROAD.to - .5 ? 'east' : y < -10.1 && x > -2.4 && x < .5 ? 'hill' : null;
export const GRID = { x: -24.5, y: -11, nx: 189, ny: 89 }; // the ground a walking route may use, in quarter units
export const ENTRIES = { bus: { x: .7, y: 3.95, yaw: Math.PI / 2 }, door: { x: 6, y: -3.55, yaw: Math.PI / 2 } };

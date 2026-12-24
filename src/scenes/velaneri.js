// Scene 01, Velaneri. Layout, terrain, ambient life and colliders. Story logic lives in ../story.js.
import { PALETTE as C, PEOPLE } from '../config.js';
import * as R from '../renderer.js';
import * as P from '../props.js';
import { newPerson } from '../characters.js';
const { W, H, clamp, lerp, hash, noise, rgb, shade, rampOf, bayerAt } = R;

export const HALF = { x: 13.7, y: 10.2 };
export const CH = { y: 6.2, half: .55, fork: 2.6, from: 10.1, basin: { x: -1.2, y: 6.7, r: 1.4 }, mouth: 4.25, depth: .4, water: .2 };
export const SLAB = { x0: 1.5, x1: 3.7, y0: -1.7, y1: .15, z: .1 };
export const BRIDGE = { x0: 6.5, x1: 8 };
export const EXIT = { x: -.7, y: -8.7 };
const WELL = { x: -3.6, y: -2.3, r: 1.2 }, NEEM = { x: -4.1, y: -7 }, MUGGU = { x: 6, y: -2.35, r: 1.55 };
const TRAIL = [[2.3, -1.7], [1.5, -3.4], [.2, -5.4], [-.6, -7.6], [-1.1, -10.4]];
const AMMA_HOUSE = { x0: 2.9, x1: 10.3, y0: -9.2, y1: -5.6, h: 3.15 }, NEXT_HOUSE = { x0: -12.8, x1: -9, y0: -8.6, y1: -2.6, h: 2.7 };
const STALL = [-12.3, 4.7, -9.7, 7.2], TANK = { x: 11.5, y: 5.7 };

const edgeAt = (x, y) => Math.pow(Math.pow(Math.abs(x) / HALF.x, 5) + Math.pow(Math.abs(y) / HALF.y, 5), .2);

/* ---------- the channel ---------- */
// which stretch of channel is at (x, y): s is distance along it from upstream, d distance from its middle
export function channelAt(x, y) {
  const h = CH.half;
  if (Math.abs(x - CH.fork) < h && y > CH.mouth && y <= CH.y - h) return { path: 'culvert', s: CH.y - h - y, d: x - CH.fork };
  if (Math.abs(y - CH.y) < h) {
    if (x >= CH.fork - h && x < CH.from) return { path: 'main', s: CH.from - x, d: y - CH.y };
    if (x > CH.basin.x && x < CH.fork - h) return { path: 'basin', s: CH.fork - h - x, d: y - CH.y };
  }
  const bx = x - CH.basin.x, by = y - CH.basin.y, q = Math.hypot(bx, by);
  if (q < CH.basin.r) return { path: 'basin', s: 3 + q * .01, d: Math.max(0, q - CH.basin.r + .72), a: Math.atan2(by, bx), q };
  return null;
}
export const LEN = { main: CH.from - CH.fork + CH.half, culvert: CH.y - CH.half - CH.mouth, basin: 4.5 };
const waterPixels = [], capPixels = [], slabPixels = [], trailPixels = [], tufts = [];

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

function bakeGround() {
  for (let iy = 0; iy < H; iy++) for (let ix = 0; ix < W; ix++) {
    const g = R.unproject(ix + .5, iy + .5), { x, y } = g, i = iy * W + ix, fine = hash(ix, iy);
    const edge = edgeAt(x, y) + (noise(x * 1.2, y * 1.2) - .5) * .1;
    if (edge > 1.03 || edge > .94 && fine < (edge - .94) / .09) continue;
    let sink = 0, c;
    const ch = channelAt(x, y);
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
      if (wet && (!wall || wall > CH.water)) {
        waterPixels.push({ i, ix, iy, x: wx, y: wy, ...wet });
        sink = CH.water;
      } else sink = wall || CH.depth;
    } else if (channelAt(x + .16, y) || channelAt(x - .16, y) || channelAt(x, y + .16) || channelAt(x, y - .16)) {
      const j = ((x - y) * .9 + 40) % 1 < .1;
      c = shade(C.stone, j ? 1 : hash(Math.floor((x - y) * .9 + 40), 1) > .6 ? 4 : 3); // coping stones
    } else c = openGround(x, y, ix, iy, i, fine, edge);
    R.pix[i] = c; R.ground[i] = 1;
    R.zb[i] = (x + y - 2 * sink * R.SINK) / R.R2 * (Math.sqrt(3) / 2) - sink * .5;
    if (sink) continue;
    const tr = trailDistance(x, y);
    const w = .26 + noise(x * 3, y * 3) * .34;
    if (tr.d < w) trailPixels.push({ i, s: tr.s, core: tr.d < w * .5, k: fine });
  }
  R.groundZ.set(R.zb);
}
function openGround(x, y, ix, iy, i, fine, edge) {
  // capstones over the culvert, crossing the road from the channel to the inspection slab
  if (Math.abs(x - CH.fork) < .48 && y > SLAB.y1 && y < CH.mouth) {
    const n = (y - SLAB.y1) / .69, f = n - Math.floor(n), rim = f < .1 || Math.abs(x - CH.fork) > .42;
    capPixels.push({ i, y });
    return shade(C.capstone, rim ? 1 : hash(Math.floor(n), 3) > .5 && fine > .2 ? 4 : 3);
  }
  if (muggu(x, y)) return fine > .1 ? rgb(252, 246, 232) : rgb(236, 220, 198);
  const roadEdge = Math.max(.35 - y, y - 3.95) + (noise(x * .8, y * .8 + 5) - .5) * .7;
  if (edge > .86 + noise(x * .7, y * .7 + 3) * .1 && roadEdge > -.1) { tufts.push([ix, iy, i]); }
  else if (roadEdge > .3 && noise(x * .55 + 20, y * .55 + 4) > .72 && !(y > -5.5 && y < -.2 && x > 2)) tufts.push([ix, iy, i]);
  if (hash(ix * 5 + 1, iy * 3) > (Math.hypot(x - NEEM.x - 1, y - NEEM.y - 1) < 5 ? .975 : .996)) return rgb(...(fine > .5 ? [204, 164, 74] : [140, 132, 62])); // fallen neem leaves
  if (hash(ix * 3, iy * 7 + 2) > .9955) return rgb(...(fine > .5 ? [148, 122, 110] : [226, 206, 180])); // pebbles
  if (roadEdge < 0) {
    const rut = Math.min(Math.abs(y - 1.35 - noise(x * .4, 1) * .25), Math.abs(y - 2.95 - noise(x * .4, 1) * .25));
    return toneOf(C.road, .5 + (noise(x * .6, y * 1.6) - .5) * .5 + (fine - .5) * .1 - (rut < .16 ? .22 : 0), ix, iy);
  }
  const crack = Math.abs(noise(x * .9 + 11, y * .9 + 3) - .5);
  if (crack < .016 && noise(x * .3 + 5, y * .3) > .5) return rgb(...C.earth[0]);
  const swept = Math.max(0, 1 - Math.hypot(x - MUGGU.x, (y - MUGGU.y) * 1.3) / 3.4) * .3; // the yard is swept clean every morning
  return toneOf(C.earth, .5 + (noise(x * .5, y * .5) - .5) * .7 + (fine - .5) * .16 + swept, ix, iy);
}

/* ---------- buildings and props ---------- */
let leaves = [], busOpen, busShut;
function ammaHouse() {
  const { x0, x1, y0, y1, h } = AMMA_HOUSE, front = P.plaster(C.limewash, 3, 3, .95), side = P.plaster(C.limewash, 8, 2, .5);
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
  for (let x = x0 - .5; x <= x1 + .5; x += .04) for (let q = 0; q <= 1; q += .025) {
    const row = Math.floor(q * 4.4), f = q * 4.4 - row, col = Math.floor(x / .24 + (row % 2) * .5), gap = x / .24 + (row % 2) * .5 - col < .35, n = hash(col * 3 + 1, row);
    R.plot(x, y1 + .1 + q * 1.2, h + .02 - q * .5, shade(C.tile, 3 - (gap ? 1 : 0) - (f > .78 ? 1 : 0) + (n > .88 ? 1 : 0)));
  }
  for (const x of [x0 + .15, 4.75, 7.3, x1 - .15]) {
    R.box(x - .09, y1 + .95, .45, x + .09, y1 + 1.13, h - .4, C.wood, x);
    R.box(x - .15, y1 + .9, .45, x + .15, y1 + 1.18, .65, C.stone, x);
  }
  // three tiles are missing from the roof he came to mend
  for (const [u, q] of [[8.2, .5], [8.5, .5], [8.35, .62]]) for (let a = 0; a < .26; a += .04) for (let b = 0; b < .3; b += .04) R.plot(u + a, -7.4 + q * 2.55 + b, h + 1.75 - (q * 2.55 + b) * .972 + .06, shade(C.dark, 1));
  R.shadowBox(x0, y0, x1, y1 + 1, h + .6);
  P.pot(9.75, -4.75, .45, .27, C.brass, 'gloss'); P.pot(9.15, -4.7, .45, .2, C.brass, 'gloss');
  P.pot(3.4, -4.8, .45, .3, C.clay);
}
function nextHouse() {
  const { x0, x1, y0, y1, h } = NEXT_HOUSE, gable = P.plaster(C.bluewash, 5, 3, .5), front = P.plaster(C.bluewash, 9, 2, .5);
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

export function bake() {
  R.clearAll();
  waterPixels.length = capPixels.length = slabPixels.length = trailPixels.length = tufts.length = 0;
  bakeGround();
  ammaHouse(); nextHouse();
  leaves = P.neem(NEEM.x, NEEM.y, 1.02);
  P.well(WELL.x, WELL.y, WELL.r, .85);
  P.teaStall(...STALL); P.bench(-8.1, 4.9, 7);
  P.bicycle(-8.35, -6.7, .22);
  P.tank(TANK.x, TANK.y);
  // the queue of pots: people leave them to hold their place
  [[9.5, 7.75, .3, C.clay], [8.75, 7.8, .27, C.clay], [8.05, 7.75, .26, C.brass], [10.3, 7.7, .32, C.clay], [5.6, 7.75, .27, C.clay], [4.9, 7.85, .3, C.clay]].forEach(([x, y, r, c]) => P.pot(x, y, 0, r, c, c === C.brass ? 'gloss' : undefined));
  P.pot(-2, -1, 0, .28, C.clay); P.pot(-1.55, -1.7, 0, .22, C.brass, 'gloss');
  for (const y of [LINE.y0, LINE.y1]) {
    R.box(LINE.x - .07, y - .07, 0, LINE.x + .07, y + .07, LINE.z + .15, C.wood, y);
    for (let z = .2; z < 2.8; z += .3) R.castShadow(LINE.x, y, z, .12);
  }
  for (let y = LINE.y0; y <= LINE.y1; y += .05) R.plot(LINE.x, y, lineZ(y), shade(C.rope, 4));
  // culvert headwall and the little slab bridge over the channel
  R.box(1.85, 3.98, 0, 3.35, 4.24, .42, C.stone, 9);
  R.face('y', 4.26, 2.2, 3.0, 0, .28, (a, z) => z < .28 - Math.abs(a - 2.6) * .35 ? rgb(26, 20, 34) : null);
  R.box(BRIDGE.x0, CH.y - .85, .02, BRIDGE.x1, CH.y + .85, .12, C.granite, 14);
  // the iron grate in the channel's far wall
  R.face('y', CH.y - CH.half + .04, 5.35, 6.05, -.2, .02, a => (a * 7) % 1 < .4 ? shade(C.granite, 2) : rgb(26, 20, 34));
  R.box(SLAB.x0, SLAB.y0, 0, SLAB.x1, SLAB.y1, SLAB.z, C.granite, 21);
  for (let x = SLAB.x0; x < SLAB.x1; x += .05) for (let y = SLAB.y0; y < SLAB.y1; y += .05) {
    const p = R.project(x, y, SLAB.z), i = (p.sy | 0) * W + (p.sx | 0);
    slabPixels.push({ i, u: (x - SLAB.x0) / (SLAB.x1 - SLAB.x0), v: (y - SLAB.y0) / (SLAB.y1 - SLAB.y0), x, y });
  }
  for (const [x, y, r] of [[-6.6, 8.7, .32], [-5.9, 8.9, .2], [12.4, 1, .3], [.3, 5.1, .14], [-13, 1, .24], [4.4, 8.9, .22], [-7.4, -8.6, .3], [12.9, -.1, .18], [-3.2, 5.2, .13]]) {
    R.sphere(x, y, r * .4, r, C.stone, 'rough'); R.castShadow(x, y, r * .5, r);
  }
  leaves.push(...P.shrub(-7, -9.3, .6, 31), ...P.shrub(12.3, 8.3, .6, 41, true), ...P.shrub(-12.4, 8.6, .6, 51, true), ...P.shrub(-3.6, 9, .45, 61, true), ...P.shrub(12.9, 2.9 - 1.5, .3, 71, true), ...P.shrub(1.6, -9.5, .55, 81));
  R.bakeOcclusion();
  R.saveStatic();
  growGrass();
  busOpen = P.busSprite(true); busShut = P.busSprite(false);
}

/* ---------- ambient layer, redrawn at 8 fps ---------- */
let blades = [];
function growGrass() {
  blades = [];
  for (const [ix, iy, i] of tufts) {
    if (R.zb[i] !== R.groundZ[i] || hash(ix * 3, iy * 5) > .2) continue;
    const g = R.unproject(ix, iy);
    if (trailDistance(g.x, g.y).d < .7) continue; // keep the wet trail readable
    blades.push({ ix, iy, h: 1 + (hash(ix, iy * 2) * 3.4 | 0), base: hash(ix, iy * 9) * 2 | 0, phase: ix * .11 + iy * .19, green: hash(ix * 7, iy) > .8 });
  }
}
const grassTone = C.dryGrass.map(c => rgb(...c)), greenTone = [C.leafDeep, C.leafDeep, C.leafMid, C.leafMid, C.leafLight].map(c => rgb(...c));
// water: { main: [from, to], culvert, basin } wet stretches; flow: signed speed per stretch
function drawWater(water, t) {
  for (const p of waterPixels) {
    const w = water[p.path], half = p.path === 'basin' && p.q != null ? .62 : .4;
    if (Math.abs(p.d) > half + (noise(p.x * 2.2, p.y * 2.2) - .5) * .16) continue;
    if (p.s < w.from || p.s > w.to) {
      if (w.damp) R.tint(p.i, .7, .66, .72);
      continue;
    }
    const along = p.q != null ? p.a * 1.6 : p.s, lane = p.q != null ? p.q * 5 : p.d * 7;
    const streak = noise(along * 1.7 - t * w.flow * 1.5, lane), edge = Math.abs(p.d) / half;
    let v = 1.3 + (1 - edge) * -.6 + (streak - .5) * 1.8 + (bayerAt(p.ix, p.iy) - .5) * .5;
    if (w.flow && streak > .8) v = 4; else if (w.flow && streak > .7) v = 3;
    if (edge > .92) v = Math.max(v, 2.4);
    R.pix[p.i] = rgb(...C.water[clamp(Math.round(v), 0, 4)]);
  }
}
export function drawAmbient(state, t) {
  R.beginAmbient();
  drawWater(state.water, t);
  for (const p of capPixels) { // the culvert's lid darkens where water is passing beneath
    const wet = clamp((state.capSouth - (CH.mouth - p.y)) * 2, 0, 1) || clamp((state.capNorth - (p.y - SLAB.y1)) * 2, 0, 1);
    if (wet > bayerAt(p.i % W, p.i / W | 0)) R.tint(p.i, .6, .64, .78);
  }
  for (const p of trailPixels) if (p.s < state.trail && R.zb[p.i] === R.groundZ[p.i]) {
    R.tint(p.i, p.core ? .44 : .66, p.core ? .52 : .66, p.core ? .72 : .78);
    if (p.core && Math.sin(p.s * 3 - t * 2.4 + p.k * 2) > .8) R.pix[p.i] = rgb(...C.water[3]);
  }
  for (const p of slabPixels) {
    if (R.zb[p.i] === R.groundZ[p.i]) continue;
    const mud = noise(p.x * 2.6, p.y * 2.6) * .5 + .5 - Math.max(Math.abs(p.u - .5), Math.abs(p.v - .5)) * .55, cleared = state.brushed;
    if (mud > .42 + cleared * .9) R.pix[p.i] = shade(C.mud, 2 + (hash(p.i, 1) > .75 ? 1 : 0));
    else if (cleared > .5) {
      const n = (p.u - .2) / .27 - (p.v - .5) * .35, f = n - Math.floor(n);
      if (n > 0 && n < 2.5 && f < .32 && p.v > .16 && p.v < .84) R.pix[p.i] = rgb(48, 36, 58);
      else R.pix[p.i] = shade(C.stone, hash(p.i, 2) > .8 ? 4 : 3);
    }
  }
  for (const b of blades) {
    const gust = Math.sin(t * .8 + b.phase) + .5 * Math.sin(t * 2.1 + b.phase * 2.3), tones = b.green ? greenTone : grassTone;
    for (let k = 0; k <= b.h; k++) {
      const ix = b.ix + Math.round(gust * .3 * k), j = (b.iy - k) * W + ix;
      if (b.iy - k < 0 || R.zb[j] !== R.groundZ[j]) continue;
      R.pix[j] = tones[clamp(b.base + k, 0, 4)];
    }
  }
  for (const l of leaves) {
    const reach = clamp((l.z - .9) / 5, .1, 1), sway = (Math.sin(t * .8 + l.x * .5 + l.z * .6) + .5 * Math.sin(t * 2.1 + l.k * 1.7)) * reach;
    const dx = Math.round(sway * .8), dy = Math.round(Math.sin(t * 1.2 + l.y + l.k) * reach * .42), px = l.px;
    for (let n = 0; n < px.length; n += 5) {
      const ix = px[n] + dx, iy = px[n + 1] + dy;
      if (ix < 1 || iy < 1 || ix >= W - 1 || iy >= H - 1) continue;
      const i = iy * W + ix;
      if (px[n + 2] > R.zb[i]) { R.zb[i] = px[n + 2]; R.pix[i] = px[n + 3]; }
    }
    if (l.k % 2 === 0) R.castShadow(l.x + sway * .1, l.y, l.z, l.r);
  }
  const wind = .6 + .4 * Math.sin(t * .5);
  WASHING.forEach(([y, w, h, c, a, kind], n) => P.cloth(LINE.x, y, lineZ(y), w, h, c, a, t * wind, n * 2, kind));
  P.sleepingDog(-6.9, -3.6, t);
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
export function drawValve(angle, x = 10.15, y = 6.2 - 0) {
  const cx = x, cy = y + .12, z = 1.12;
  for (let a = 0; a < 6.283; a += .1) R.plot(cx + Math.cos(a) * .24, cy, z + Math.sin(a) * .24, shade(C.red, 3));
  for (let q = -.24; q <= .24; q += .04) R.plot(cx + Math.cos(angle) * q, cy, z + Math.sin(angle) * q, shade(C.red, 4));
}
export function drawSpout(t) { // the leak: a broken thread of water into the channel
  for (let z = -.2; z < .6; z += .05) if (Math.sin(z * 18 + t * 16) > -.4) R.plot(10.15 - .02, 6.2, z, rgb(...C.water[z < 0 ? 4 : 3]));
}
export function drawBus(bus) {
  const keep = (wx, ix, iy) => { const e = Math.abs(wx) - 12.6; return e < 0 || hash(ix, iy) > e / 1.3; };
  R.drawSprite(bus.open ? busOpen : busShut, bus.x, bus.y, bus.bounce, keep);
  for (let a = .2; a < P.BUS.length; a += .4) if (Math.abs(bus.x + a) < 13) for (const b of [-.8, -.2, .4, .9]) for (const z of [.3, 1.1, 1.9, 2.6]) R.castShadow(bus.x + a, bus.y + b, z, .36);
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
  kavya: newPerson(PEOPLE.kavya, 5.5, 5.05, 1.1),
  amma: newPerson(PEOPLE.amma, 8.4, -3.6, 1.2),
  teaSeller: newPerson(PEOPLE.teaSeller, -10.6, 6.1, .5),
  potWoman: newPerson(PEOPLE.potWoman, 10.2, 8.55, -1.9),
});
const rect = (x0, y0, x1, y1, id) => ({ x0, y0, x1, y1, id }), circle = (x, y, r, id) => ({ x, y, r, id });
export const colliders = [
  rect(AMMA_HOUSE.x0, AMMA_HOUSE.y0, AMMA_HOUSE.x1, AMMA_HOUSE.y1 + 1.15, 'amma-house'), rect(5.35, -4.45, 6.65, -4.05, 'step'),
  rect(NEXT_HOUSE.x0, NEXT_HOUSE.y0, NEXT_HOUSE.x1, NEXT_HOUSE.y1, 'next-house'), rect(-9, -4.95, -8.5, -3.65, 'next-step'),
  circle(NEEM.x, NEEM.y, 1.75, 'neem'), circle(WELL.x, WELL.y, WELL.r + .1, 'well'), circle(-5.35, -1.8, .2, 'bucket'),
  rect(STALL[0], STALL[1], STALL[2] + .1, STALL[3] + .1, 'stall'), rect(-8.4, 4.9, -7.8, 7, 'bench'),
  rect(-8.75, -7.7, -8.1, -5.7, 'bicycle'), rect(10.5, 4.7, 12.5, 6.7, 'tank'), circle(10.15, 6.2, .25, 'spout'),
  rect(7.75, 7.4, 10.7, 8.1, 'pots-right'), rect(4.6, 7.5, 5.9, 8.2, 'pots-left'), circle(-2, -1, .28, 'well-pot'), circle(-1.55, -1.7, .22, 'well-brass'),
  circle(LINE.x, LINE.y0, .12, 'pole-a'), circle(LINE.x, LINE.y1, .12, 'pole-b'), rect(LINE.x - .12, -7.7, LINE.x + .12, -2, 'washing'),
  rect(1.85, 3.95, 3.35, 4.3, 'headwall'), rect(CH.fork - .6, 4.3, CH.fork + .6, CH.y, 'channel-culvert'),
  rect(CH.basin.x, CH.y - .6, BRIDGE.x0 - .02, CH.y + .6, 'channel-a'), rect(BRIDGE.x1 + .02, CH.y - .6, 10.4, CH.y + .6, 'channel-b'), circle(CH.basin.x, CH.basin.y, CH.basin.r + .05, 'basin'),
  circle(-6.8, -3.55, .55, 'dog'), circle(-7, -9.3, .5, 'shrub'), circle(1.6, -9.5, .4, 'shrub-b'), circle(-6.6, 8.7, .3, 'rock'),
];
export const inBounds = (x, y) => edgeAt(x, y) < .93;

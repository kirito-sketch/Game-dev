// The title: an old stepped tank at sunset, with the last of the light on what water is left.
import { PALETTE as C } from './config.js';
import * as R from './renderer.js';
import * as L from './countryside.js';
import { paperBoat } from './props.js';
import { makeStage } from './stage.js';
import { lay } from './look/light.js';
import { LOOK } from './look.js';
import * as FX from './effects.js';
const { hash, noise, rgb, shade, clamp, bayerAt } = R;

const RIM = 6.8, TREAD = .8, RISE = .3, LEVELS = 5, DEPTH = LEVELS * RISE, WATER = DEPTH - .16, POOL = RIM - LEVELS * TREAD;
const BANYAN = { x: -7.4, y: -10.6 }, RECT = { x: -170, y: -120, w: 700, h: 560 };
// how far below the ground the steps are at (x, y). Broad steps, with a narrower stair cut down each side
function sunk(x, y) {
  const ax = Math.abs(x), ay = Math.abs(y), q = Math.max(ax, ay);
  if (q > RIM) return 0;
  if (Math.min(ax, ay) < 1.05) { const n = Math.floor((RIM - q) / (TREAD / 2)) + 1; return Math.min(DEPTH, n * RISE / 2); }
  return Math.min(DEPTH, (Math.floor((RIM - q) / TREAD) + 1) * RISE);
}
const mix = (c, v, ix, iy) => { if (LOOK.art) return LOOK.art.mix(c, v, ix, iy); const k = v + (bayerAt(ix, iy) - .5) * .1; return rgb(c[0] * k, c[1] * k, c[2] * k); };
function ground(stage, me, x0, y0, x1, y1) {
  for (let iy = y0; iy < y1; iy++) for (let ix = x0; ix < x1; ix++) {
    const g = R.unproject(ix + .5, iy + .5), { x, y } = g, fine = LOOK.art ? .51 : hash(ix, iy), q = Math.max(Math.abs(x), Math.abs(y));
    let h = 0, c, wall = false;
    if (q < RIM + 3) for (h = 0; h < DEPTH; h += .03) { const d = sunk(x - h * R.SINK, y - h * R.SINK); if (d <= h) { wall = h - d > .031 && d < h - .02; break; } }
    if (h > .02 || q < RIM) {
      const px = x - h * R.SINK, py = y - h * R.SINK, onX = Math.abs(px) > Math.abs(py), along = onX ? py : px, course = Math.floor(along / .9 + Math.floor(h / RISE) * .5), joint = (along / .9 + Math.floor(h / RISE) * .5) - course < (LOOK.art ? .16 : .05);
      const wet = h > WATER - .55 ? .82 : 1, moss = noise(px * 1.1, py * 1.1) > .7 && h > .8;
      const face = Math.abs(sunk(px, py) - h) > .035;
      const v = (face ? onX ? .5 : .74 : .94) * wet * (joint ? LOOK.art ? .92 : .8 : 1) + (hash(course, Math.floor(h / RISE) + (onX ? 9 : 0)) - .5) * .12 + (fine - .5) * .06;
      c = mix(moss ? [142, 138, 96] : [212, 176, 150], v, ix, iy);
      if (h > WATER || Math.max(Math.abs(x - WATER * R.SINK), Math.abs(y - WATER * R.SINK)) < POOL - .02) { const wx = x - WATER * R.SINK, wy = y - WATER * R.SINK; if (h >= WATER - .02) { me.water.push({ ix, iy, x: wx, y: wy }); h = WATER; } }
    } else {
      const coping = q < RIM + .75, path = Math.abs(x - y * .12 - 1) < 1.1 && y > RIM;
      if (coping) c = mix([216, 184, 158], ((Math.abs(x) > Math.abs(y) ? y : x) / 1.1 + 40) % 1 < (LOOK.art ? .16 : .05) ? LOOK.art ? .86 : .72 : .94 + (hash(Math.floor((Math.abs(x) > Math.abs(y) ? y : x) / 1.1), 4) - .5) * .12, ix, iy);
      else {
        const grass = noise(x * .4, y * .4) * .7 + noise(x * 1.4, y * 1.4) * .3;
        c = !path && grass > .46 ? mix([148, 140, 74], .74 + (grass - .46) * .9 + (fine - .5) * .16, ix, iy) : mix([190, 130, 92], .86 + (noise(x * .8, y * .8) - .5) * .24 + (fine - .5) * .05, ix, iy);
        if (!path && grass > .42 && fine > .5) stage.tuft(ix, iy);
      }
    }
    R.putGround(ix, iy, (x + y - 2 * h * R.SINK) / R.R2 * (Math.sqrt(3) / 2) - h * .5, c);
  }
}
export function banyan(stage, { x, y } = BANYAN) { // a wide crown on many legs
  const clumps = [[0, 0, 7.6, 2.6], [-4, 1.2, 6.4, 2.3], [3.8, -.4, 6.5, 2.4], [-1.6, -2.8, 7.2, 2.2], [1.8, 2.6, 6.2, 2.1], [6.6, .8, 5.6, 1.8], [-6.6, .4, 5.5, 1.8], [-2.4, 3.6, 5.6, 1.7]], leaves = [];
  if (LOOK.art) leaves.push(...LOOK.art.neem(x, y, 1, clumps, [[58, 70, 44], [92, 100, 52], [128, 126, 60], [168, 152, 76]]));
  else for (let n = 0; n < 1500; n++) {
    const [cx, cy, cz, r] = clumps[n % clumps.length], a = hash(n, 21) * 6.283, t = hash(n, 22) * 2 - 1, d = Math.cbrt(hash(n, 23)) * r, f = Math.sqrt(1 - t * t);
    const lx = x + cx + Math.cos(a) * f * d, ly = y + cy + Math.sin(a) * f * d, lz = cz + t * d * .6, tone = hash(n, 24) * .7 + t * d / r * .5 + (-Math.cos(a) * .2);
    const c = tone > .72 ? C.leafLight : tone > .2 ? C.leafMid : C.leafDeep;
    leaves.push({ x: lx, y: ly, z: lz, k: n, r: .4, px: R.captured(() => R.sphere(lx, ly, lz, .17 + hash(n, 25) * .16, c, 'rough')) });
  }
  const arms = [[-5, .8, 5.4], [4.6, -.2, 5.4], [-1.4, -2.2, 6], [1.6, 2, 5.2], [6.2, .7, 4.9], [-6.2, .4, 4.9], [0, 0, 6.4]];
  stage.near(x, y, 8, 9, () => {
    R.drum(x, y, 2.6, 0, .4, C.stone);
    for (const [dx, dy, r] of [[0, 0, .62], [-.6, .3, .4], [.55, .35, .42], [.1, .7, .36], [.2, -.5, .4]]) R.capsule([x + dx, y + dy, .3], [x + dx * .5, y + dy * .5, 3.2], r, r * .7, C.bark, 'rough');
    for (const [a, b, c] of arms) R.capsule([x, y, 2.9], [x + a, y + b, c], .34, .13, C.bark, 'rough');
    for (const [a, b] of [[-3.6, 1.6], [3.4, 1.1], [-2, 2.8], [5, 1.4], [2.2, 3.2], [-5.2, 1.2]]) { R.capsule([x + a, y + b, 0], [x + a * .96, y + b * .8, 4.6], .13, .09, C.bark, 'rough'); R.castShadow(x + a, y + b, .1, .2); } // roots that reached the ground
    for (let n = 0; n < leaves.length; n += 5) R.castShadow(leaves[n].x, leaves[n].y, leaves[n].z, .6);
  });
  const p = R.project(x, y, 0);
  stage.trees.push({ get flat() { return this.f || (this.f = L.pack(leaves)); }, x: 0, y: 0, dx: 0, dy: 0, dd: 0, box: [p.sx - 100, p.sy - 110, p.sx + 100, p.sy + 20] });
}
export function open() {
  const me = { water: [] };
  me.stage = makeStage({
    lit: lay({ front: 9, back: -9, pools: [[0, 0, 8, 8, 1.2]] }), rect: RECT, ground: (stage, ...b) => ground(stage, me, ...b),
    place(stage) {
      banyan(stage);
      for (const [k, x, y] of [['palmyra', -15, -2], ['palmyraShort', -17, 1], ['coconutTall', 13.5, -9], ['coconut', 17, -5], ['bush', -11.4, 6], ['scrub', 11.6, 4], ['bush', 12.4, -3], ['scrub', -10.6, -6], ['scrub', 5, 11.6], ['bush', -6, 12.4], ['scrub', 14, 9], ['tamarind', -20, 12], ['tamarind', 22, 3], ['scrub', -2, 14.4], ['bush', 9.6, 13], ['thorn', -14, 9.6]]) stage.plant(k, x, y);
      for (const [x, y, r] of [[10.2, 9.8, .4], [-9.9, 9.6, .3], [10.6, -8.8, .5], [-12, 2, .3]]) stage.near(x, y, r, r, () => { R.sphere(x, y, r * .4, r, C.stone, 'rough'); R.castShadow(x, y, r * .5, r); });
      for (const [x, y] of [[RIM + .4, RIM + .4], [-RIM - .4, RIM + .4], [RIM + .4, -RIM - .4], [-RIM - .4, -RIM - .4]]) stage.near(x, y, .5, 1.6, () => { R.box(x - .3, y - .3, 0, x + .3, y + .3, 1, C.stone, x); R.box(x - .38, y - .38, 1, x + .38, y + .38, 1.14, C.stone, y); R.sphere(x, y, 1.3, .22, C.stone, 'rough'); });
    },
  });
  // where the sun sits in the water, and how the evening colours lie on it
  const SKY = [[255, 214, 130], [250, 168, 104], [226, 122, 104], [164, 92, 118], [92, 68, 112]];
  me.drawAmbient = t => {
    R.beginAmbient();
    for (const p of me.water) {
      const i = R.at(p.ix, p.iy); if (i < 0) continue;
      const wave = noise(p.x * 1.6 + t * .16, p.y * 3 - t * .22) - .5, far = (p.x + p.y) / (POOL * 2), glint = Math.exp(-(((p.x - p.y) * .5 + 1.2) ** 2) * .5);
      const v = 2 + far * 2 + wave * 1.7 - glint * 1.5 + (bayerAt(p.ix, p.iy) - .5) * .8;
      R.pix[i] = glint > .5 && wave > .19 ? rgb(255, 244, 196) : rgb(...SKY[clamp(Math.round(v), 0, 4)]);
    }
    me.stage.drawGrass(t); me.stage.drawTrees(t);
    R.endAmbient();
  };
  return me;
}
// centre: a little off the tank on wide windows, leaving room for the words
export const centre = v => v.w > v.h * 1.15 ? [180 - Math.min(64, v.w * .17), 116] : [184, 108 + v.h * .1];
const EVENING = [[92, 68, 112], [164, 92, 118], [226, 122, 104], [250, 190, 130], [255, 236, 186]], inPool = (x, y) => Math.max(Math.abs(x), Math.abs(y)) < POOL;
export function drawActors(t, still) {
  const a = still ? 1 : t * .11, x = Math.cos(a) * 1.5 + .2, y = Math.sin(a * 1.4) * 1.3, bob = still ? 0 : Math.sin(t * 1.7);
  paperBoat(x, y, -WATER + bob * .03, a * .8 + 2.2, bob * .06);
  // a small oil lamp somebody has left on the steps
  R.sphere(-4, -.2, -1.2 + .08, .16, C.clay, 'solid');
}
export function light(t, still) {
  const p = R.project(-4, -.2, -1), s = still ? 3 : t, a = still ? 1 : t * .11;
  FX.rings(Math.cos(a) * 1.5 + .2, Math.sin(a * 1.4) * 1.3, -WATER, s, 1.3, { on: inPool, reach: .8, light: EVENING }); FX.bats(-5, -5, s);
  R.grade([.98, .74, .7], [{ x: p.sx, y: p.sy - 1, r: 25 * FX.flicker(s), mul: [1.24, .98, .66] }]);
  FX.flame(-4, -.2, -1.04, s, 2, .7); FX.fireflies([-12, -13, 13, 10], 22, s, 4);
}

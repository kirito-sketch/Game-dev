// Things that belong to the night walk: boars and their wet prints, millet, the watch platform, and lantern light.
import { own } from './look.js';
import { PALETTE as C } from './config.js';
import * as R from './renderer.js';
import * as FX from './effects.js';
import { line } from './props.js';
const { hash, shade, capsule, sphere, castShadow, box, plot } = R;

export const NIGHT = [.34, .39, .62];
const LAMP = [1.14, .96, .68];
// a pool of lamplight for R.grade, round a flame somewhere in the world
export const pool = (at, r, t, k = 0, mul = LAMP) => { const p = R.project(at[0], at[1], Math.max(0, at[2] - .8)); return { x: p.sx, y: p.sy, r: r * FX.flicker(t, k), mul }; };
// what Vinay's lantern shows. S.flame is where it was drawn this frame
export const carried = (S, t, r = 66) => S.lantern && S.flame ? [pool(S.flame, r, t)] : [];
export function lanternFlame(S, t) { if (S.lantern && S.flame) { FX.flame(S.flame[0], S.flame[1], S.flame[2] - .1, t, 1, .55); FX.moths(...S.flame, t); } }

const HIDE = [132, 108, 106], BRISTLE = [74, 58, 66], STRIPE = [196, 146, 104];
export function boar(b, t) { if (own('boar', b, t)) return; // b: { x, y, yaw, size, phase, go }
  const k = b.size, fx = Math.cos(b.yaw), fy = Math.sin(b.yaw), P = (f, s, u) => [b.x + (fx * f - fy * s) * k, b.y + (fy * f + fx * s) * k, u * k], c = k < .7 ? STRIPE : HIDE;
  const root = b.go > .2 ? 0 : Math.max(0, Math.sin(t * .9 + b.seed)) * .22, nod = b.go > .2 ? Math.sin(b.phase * 6.3) * .04 : Math.sin(t * 5 + b.seed) * .03 * (root > 0);
  for (const [f, s, q] of [[.42, .2, 0], [.42, -.2, .5], [-.46, .2, .5], [-.46, -.2, 0]]) { const w = Math.sin((b.phase + q) * 6.283) * .22 * Math.min(1, b.go); capsule(P(f, s, .5), P(f + w, s, .06), .1 * k, .07 * k, BRISTLE, 'solid'); }
  capsule(P(-.5, 0, .72), P(.38, 0, .82), .34 * k, .42 * k, c, 'solid');
  const head = P(.86, 0, .72 - root + nod), nose = P(1.26, 0, .5 - root * 1.4 + nod);
  capsule(P(.5, 0, .84), head, .34 * k, .25 * k, c, 'solid'); capsule(head, nose, .2 * k, .11 * k, c, 'solid'); sphere(...nose, .1 * k, [150, 104, 100], 'solid');
  for (const s of [-1, 1]) { capsule(P(.72, s * .16, .92 - root), P(.66, s * .24, 1.14 - root), .08 * k, .03 * k, BRISTLE, 'solid'); if (k > .7) for (let q = 0; q < .16; q += .04) plot(...P(1.1 - q * .2, s * .15, .56 - root * 1.2 + q + nod), shade(C.cream, 4)); }
  for (let f = -.55; f < .6; f += .1) { const q = P(f, 0, 1.13 + Math.sin(f * 9) * .03); plot(...q, shade(BRISTLE, 1)); plot(q[0], q[1], q[2] + .06 * k, shade(BRISTLE, 2)); if (k < .7) for (const s of [-.16, .16]) plot(...P(f, s, 1.08), shade(BRISTLE, 1)); }
  line(P(-.82, 0, .82), P(-1, .1 * Math.sin(t * 7 + b.seed), .56), shade(BRISTLE, 1), .05);
  for (let f = -.6; f <= .9; f += .3) { const q = P(f, 0, .5); castShadow(q[0], q[1], .5 * k, .34 * k); }
}
// cloven prints in pairs, each holding a little water. points: [[x, y, yaw], ...]
export function prints(points, t, dry = 0) {
  points.forEach(([x, y, yaw], n) => { for (const s of [-1, 1]) {
    const px = x - Math.sin(yaw) * .1 * s + Math.cos(yaw) * .12 * s, py = y + Math.cos(yaw) * .1 * s + Math.sin(yaw) * .12 * s;
    for (const [a, b] of [[0, 0], [.1, -.1], [.07, .07], [.17, -.03]]) FX.mote(px + a, py + b, .02, [62, 42, 50]);
    if (hash(n, s + 3) > dry) { FX.mote(px + .05, py, .03, C.water[Math.sin(t * 1.4 + n * 1.7 + s) > .2 ? 4 : 3]); FX.mote(px + .13, py - .06, .03, C.water[2]); }
  } });
}
// a line of prints along a path of points, evenly spaced and never quite straight
export function trail(path, gap = .62) {
  const out = []; let left = 0;
  for (let k = 1; k < path.length; k++) { const [x0, y0] = path[k - 1], [x1, y1] = path[k], L = Math.hypot(x1 - x0, y1 - y0), yaw = Math.atan2(y1 - y0, x1 - x0); for (let d = left; d < L; d += gap) { const n = out.length, j = (hash(n, 9) - .5) * .5; out.push([x0 + (x1 - x0) * d / L - Math.sin(yaw) * j, y0 + (y1 - y0) * d / L + Math.cos(yaw) * j, yaw + (hash(n, 4) - .5) * .4]); } left = 0; }
  return out;
}
export function millet(x0, x1, y, seed, trodden) { if (own('millet', x0, x1, y, seed, trodden)) return; // one row, waist high, some of it flattened
  for (let x = x0; x < x1; x += .3) {
    const a = x + (hash(x * 10, seed) - .5) * .2, b = y + (hash(x * 10, seed + 1) - .5) * .24, h = .75 + hash(x * 10, seed + 2) * .5, lean = (hash(x * 10, seed + 3) - .5) * .3;
    if (trodden(a, b)) { if (hash(x * 10, seed + 5) > .45) line([a, b, .05], [a + .5 * Math.cos(x * 7), b + .4 * Math.sin(x * 7), .1], shade(C.straw, 2), .06); continue; }
    line([a, b, 0], [a + lean, b, h], shade(C.dryGrass[2], hash(x * 10, seed + 4) > .5 ? 2 : 1), .06);
    line([a + lean * .4, b, h * .4], [a + lean * .4 + .26, b + .08, h * .62], shade(C.leafLight, 2), .06); line([a + lean * .6, b, h * .6], [a + lean * .6 - .24, b + .1, h * .74], shade(C.leafMid, 3), .06);
    for (let z = h; z < h + .3; z += .05) { plot(a + lean, b, z, shade(C.straw, z > h + .2 ? 4 : 3)); plot(a + lean + .06, b, z, shade(C.straw, 2)); }
    castShadow(a, b, h * .6, .12);
  }
}
export function platform(x0, y0, x1, y1, z) { // where children sit to shout at birds, and are put when there are boars
  for (const x of [x0 + .15, x1 - .15]) for (const y of [y0 + .15, y1 - .15]) { box(x - .09, y - .09, 0, x + .09, y + .09, z, C.wood, x + y); for (let q = 0; q < z; q += .3) castShadow(x, y, q, .1); }
  line([x0, y1, .2], [x1, y1, z - .1], shade(C.wood, 2), .05); line([x1, y1, .2], [x1, y0, z - .1], shade(C.wood, 1), .05);
  for (let y = y0; y < y1 - .1; y += .24) box(x0 - .1, y, z, x1 + .1, y + .2, z + .1, C.thatchOld, y * 7);
  for (let q = 0; q <= 1; q += .02) for (const s of [0, .5]) plot(x0 + .3 + s, y1 + .7 - q * .6, q * z, shade(C.wood, 3));
  for (let q = .12; q < 1; q += .17) line([x0 + .3, y1 + .7 - q * .6, q * z], [x0 + .8, y1 + .7 - q * .6, q * z], shade(C.wood, 4), .05);
  R.shadowBox(x0, y0, x1, y1, z);
}

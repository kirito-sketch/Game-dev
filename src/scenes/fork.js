// Scene 04, the fork in the hill. A cliff across the way: left to where the boars drink, right along bare rock.
// Story logic is in fork-story.js.
import { PALETTE as C } from '../config.js';
import * as R from '../renderer.js';
import { LOOK } from '../look.js';
import * as L from '../countryside.js';
import * as N from '../night.js';
import * as T from '../terrain.js';
import * as FX from '../effects.js';
import { line } from '../props.js';
import { makeStage } from '../stage.js';
import { lay, STEPS } from '../look/light.js';
export const ART = ['hill', 'cast']; // what the Illustrated Edition fetches for it
export const SCENERY = [['forest1', -11, -6.2, 1.05, false, 4.6], ['forest2', -3.4, -6.6, 1, false, 4.6], ['forest3', 2.6, -5.6, 0.95, false, 4.6], ['forest1', 8.4, -6.4, 1.1, true, 4.6], ['forest2', 14.6, -6, 1, true, 4.6], ['fern', -2.9, 5.9, 0.9], ['fern', 3.5, 8.6, 1, true], ['broad', 3.3, 12.4, 1], ['moss1', -3.4, 12.6, 0.9], ['ledge', 6.6, 6.6, 0.9], ['split', -11.4, 1.9, 0.8], ['fern', 7.4, 6.2, 0.8], ['round', 8.4, 10.4, 0.8]]; // painted things that only it stands about, out of reach: what, where, how large, mirrored, how high up
const { noise, hash } = R;

export const CLIFF = -4;
export const CRACKS = [4.7, 7.6, 10.5]; // where a palm fits. Something can be heard at each of them
export const ROOTS = { a0: 12.3, a1: 14.1, high: 2.7 };
const SEEP = { x: 5.4, y: -3.1 }, POOL = { x: -9.6, y: -.9, r: 1.5 };
// the trickle: out of the foot of the rock, across the way and into the ground
export const RUN = [[5.4, -3.2], [5.1, -2], [4, -1], [2.6, -.4], [1.4, .5], [.9, 1.8]];
const alongRun = (x, y) => { let best = 9; for (let k = 1; k < RUN.length; k++) { const [a, b] = RUN[k - 1], [c, d] = RUN[k], l = (c - a) ** 2 + (d - b) ** 2, u = R.clamp(((x - a) * (c - a) + (y - b) * (d - b)) / l, 0, 1); best = Math.min(best, Math.hypot(x - a - (c - a) * u, y - b - (d - b) * u) + u * 0); } return best; };
export const onRun = u => { const f = R.clamp(u, 0, .9999) * (RUN.length - 1), k = Math.floor(f); return [R.lerp(RUN[k][0], RUN[k + 1][0], f - k), R.lerp(RUN[k][1], RUN[k + 1][1], f - k)]; };
const wallow = (x, y) => Math.hypot(x - POOL.x, (y - POOL.y) * 1.2) - POOL.r + (noise(x * 1.3, y * 1.3) - .5) * .9;
export const wet = (x, y) => alongRun(x, y) < .2 || wallow(x, y) < 0;
const land = (x, y) => y < 5.6 + (noise(x * .7, 3) - .5) * 1.6 || x > -5.2 + (noise(y * .6, 8) - .5) * 1.4; // past it, in the painted one, the hill drops away into the forest
export const TRAIL = N.trail([[-.4, 12], [.2, 8], [-.2, 4], [-1.4, 1.4], [-4.4, .2], [-7.4, -.6]]);
const STONY = [152, 118, 104];

export function open() {
  const water = [], stage = makeStage({ lit: lay({ steps: STEPS.HALL, front: 11, back: -7, up: .12, trees: [[.62, .68, .82], [.72, .78, .92], [.9, .94, 1]], pools: [[0, 6, 2.6, 9], [2, -.9, 14, 2.6], [13.2, -2.6, 3, 3, 1.1], [-9.6, -.9, 3.4, 3]] }), rect: { x: -170, y: -130, w: 640, h: 560 },
    ground: T.carved({ deep: (x, y) => { const p = wallow(x, y); return p < .25 ? R.clamp((.25 - p) * .5, 0, .3) : alongRun(x, y) < .25 ? .1 : 0; }, max: .3, near: (x, y) => Math.hypot(x - POOL.x, y - POOL.y) < 3.6 || x > 0 && x < 6.4 && y > -4 && y < 3, surface: .06, wet, water,
      top: (stage, x, y, ix, iy, fine) => {
        if (LOOK.art && LOOK.art.vista && !land(x, y)) return LOOK.art.vista(x, y, ix, iy, land);
        const way = Math.min(Math.abs(x - .1 - Math.sin(y * .5) * .5) + (y < 0 ? 4 : 0), Math.abs(y + .7 - Math.sin(x * .4) * .4) + (x < -9 || x > 13.6 ? 2 : 0)) + (noise(x, y) - .5) * .9, damp = alongRun(x, y) < .55 || wallow(x, y) < .8;
        if (way > 1.4 && fine > .5 && noise(x * .5, y * .5) > .5) stage.tuft(ix, iy);
        const pebble = hash(Math.floor(x * 4), Math.floor(y * 4)) > .93 ? .1 : 0; return T.mix(damp ? C.bed[1] : way < 1.2 ? C.bund[1] : STONY, .92 + (noise(x * .7, y * .7) - .5) * .24 + pebble + (fine - .5) * .06, ix, iy);
      }, cut: (x, y, h, steep, onX, ix, iy) => T.mix(C.bed[0], steep ? .8 : .95, ix, iy) }),
    place(stage) {
      const hole = (a, z) => a > ROOTS.a0 && a < ROOTS.a1 && z < ROOTS.high - Math.abs(a - (ROOTS.a0 + ROOTS.a1) / 2) * .5;
      for (let a = -18; a < 25; a += 2) stage.put(a, CLIFF - 9, a + 2, CLIFF + 1.2, 6, () => T.rockFace('y', CLIFF, a, a + 1.95, 4.6, 5, { back: 9, hole, moss: a > 3 && a < 16 ? .3 : .06 }));
      stage.put(ROOTS.a0 - .6, CLIFF - 1, ROOTS.a1 + .6, CLIFF + .9, 3, () => { for (let a = ROOTS.a0 - .1; a < ROOTS.a1 + .1; a += .05) for (let z = 0; z < ROOTS.high; z += .05) R.plot(a, CLIFF - .5, z, R.rgb(28, 22, 36)); });
      for (const [k, x] of CRACKS.entries()) stage.near(x, CLIFF + .6, .7, 2.4, () => crack(x, k));
      const rocks = [[-5, 5, 1.1, 2], [5.4, 4.6, 1.2, 3], [-4.4, 10, 1.3, 4], [4.8, 10, 1, 5], [-13.6, 2.4, 1.2, 6], [11, 4.4, 1, 7], [17.4, .6, 1.4, 8], [-14, -1.8, 1.1, 9], [10.4, 12, 1.4, 1], [-11, 9, 1, 12]];
      for (const [x, y, k, n] of rocks) if (!LOOK.art || !LOOK.art.vista || land(x - 1, y - 1)) stage.near(x, y, 2.9 * k, 3.6 * k, () => L.boulders(x, y, k, n));
      for (const [k, x, y] of [['thorn', -7.4, 4], ['scrub', 3, 6.6], ['scrub', -2.6, 7.4], ['tamarindDry', 11, 8.8], ['thorn', -8, 12], ['scrub', 7.6, 2.6], ['scrub', -10.6, 2.4], ['bush', 9, 1.6], ['bush', 12.6, 1.8], ['tamarind', 3, -8.4], ['scrub', -6, -8.6], ['thorn', -12, -9], ['bush', 9, -8], ['tamarind', 17, -8.6], ['bush', 13.6, 7.6], ['thorn', 3.4, 15], ['scrub', -4.6, 15.4]]) if (!LOOK.art || !LOOK.art.vista || land(x - .5, y)) stage.plant(k, x, y);
    }, clear: (x, y) => Math.abs(x) < 1.3 && y > 0 || Math.abs(y + .7) < 1.2 && x > -9 && x < 14 });
  return { stage, drawAmbient(view, t, heroes) {
    R.beginAmbient(); T.drawWater(water, t, { flow: [-.8, .5], glint: .9 }); stage.drawGrass(t); stage.drawTrees(t, heroes); R.endAmbient();
    FX.mist(t, { colour: [150, 158, 190], amount: .46, top: 1.3 });
  } };
}
// a split in the rock a hand could go into
const faceAt = a => CLIFF + 1.05;
function crack(x, k) { for (let z = .5; z < 2.1; z += .04) { const w = .05 + .13 * Math.sin((z - .5) / 1.6 * Math.PI), a = x + (noise(z * 2.4, k * 9) - .5) * .5; for (let q = -w; q <= w; q += .045) R.plot(a + q, faceAt(x), z, R.rgb(34, 26, 40)); R.plot(a + w + .05, faceAt(x), z, R.shade(C.boulder, 4)); } }
export const people = () => ({});
export function drawActors(S, t) {
  T.hanging(ROOTS.a0 - .15, ROOTS.a1 + .15, CLIFF + 1.02, 0, ROOTS.high + .35, t, S.part);
  if (S.leaf) { const [x, y] = onRun(S.leaf.u), a = S.leaf.u * 9 + Math.sin(t * 2) * .3; for (let q = -.2; q <= .2; q += .05) for (const w of [-.05, 0, .05]) if (Math.abs(w) < .1 - Math.abs(q) * .35) R.plot(x + Math.cos(a) * q - Math.sin(a) * w, y + Math.sin(a) * q + Math.cos(a) * w, .02, R.shade(C.leafLight, w ? 3 : 4)); }
}
export function over(S, t) {
  N.prints(TRAIL, t, .15); FX.rings(SEEP.x, SEEP.y, -.04, t, 1.1, { on: wet, reach: .5 }); FX.rings(POOL.x + .3, POOL.y + .2, -.04, t, 2.2, { on: wet, reach: 1 });
}
export function light(S, t) {
  R.grade(N.NIGHT, N.carried(S, t)); N.lanternFlame(S, t); FX.fireflies([-12, -3, 15, 12], 18, t, 7);
  for (const k of S.rings) FX.knock('y', faceAt(k.x) + .06, k.x, 1.3, S.t - k.at, k.reach, k.mine ? [255, 214, 140] : [206, 232, 240]); // what he hears, drawn on the rock
}
export const NIGHT = true; // dark enough for his lighter shirt
export const DUST = [150, 116, 100];
export const underfoot = (x, y) => y < -1.6 ? 'stone' : 'earth';
const circle = (x, y, r, id) => ({ x, y, r, id });
export const colliders = [circle(-5, 5, 1.9, 'rock'), circle(5.4, 4.6, 2, 'rock'), circle(-4.4, 10, 2.2, 'rock'), circle(4.8, 10, 1.7, 'rock'), circle(-13.6, 2.4, 2, 'rock'), circle(11, 4.4, 1.8, 'rock'), circle(17.4, .6, 2.4, 'rock'), circle(3, 6.6, .5, 'scrub'), circle(-2.6, 7.4, .5, 'scrub'), circle(POOL.x, POOL.y, POOL.r + .1, 'wallow')];
export const inBounds = (x, y) => y > -2.55 && y < 2.4 && x > -11.4 && x < 14.6 || y >= 2.3 && y < 14 && x > -2.8 && x < 3;
export const turnBack = (x, y) => y > 13.2 ? 'down' : x < -10.6 ? 'left' : null;
export const GRID = { x: -11.5, y: -2.75, nx: 106, ny: 69 };
export const ENTRIES = { below: { x: .2, y: 11.6, yaw: -Math.PI / 2 }, roots: { x: 13.2, y: -2, yaw: Math.PI / 2 } };

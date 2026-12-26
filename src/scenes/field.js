// Scene 03, Suri's field, after dark. Millet inside a fence, a watch platform, and the bare hill behind.
// Story logic is in field-story.js.
import { PALETTE as C, PEOPLE } from '../config.js';
import * as R from '../renderer.js';
import * as P from '../props.js';
import * as L from '../countryside.js';
import * as N from '../night.js';
import * as FX from '../effects.js';
import { newPerson } from '../characters.js';
import { makeStage, visible } from '../stage.js';
import { lay, STEPS } from '../look/light.js';
import { plain, mix } from '../terrain.js';
export const ART = ['village', 'cast']; // what the Illustrated Edition fetches for it
export const SCENERY = [['cart', -3.6, 12.4, 1, true], ['green', 3.4, 11.4, 0.9], ['dry', -1, 10.4, 0.8], ['stones', 8.6, 10.2, 0.8], ['dry', 9.8, 11.6, 0.9], ['green', -10.4, 11.4, 1, true], ['stones', -6, 12, 0.7, true], ['green', 14.4, -1.6, 0.9], ['stones', 15.2, 0.6, 0.8], ['drums', 14.4, -3.2, 0.8], ['pots', 8.6, -1.7, 0.8]]; // painted things that only it stands about, out of reach: what, where, how large, mirrored, how high up
const { noise } = R;

export const FIELD = { x0: -10, x1: 5, y0: -7, y1: 4 };
export const underfoot = (x, y) => x > FIELD.x0 && x < FIELD.x1 && y > FIELD.y0 && y < FIELD.y1 ? 'crop' : 'earth';
export const GAP = { x0: -4.4, x1: -1.8, x: -3.1 };
const GATE = { x0: .8, x1: 3.4 }, STAND = [6.1, .9, 8.5, 2.9], UP = 1.9;
export const TRAIL = N.trail([[-3, -6.4], [-3, -8.4], [-2.4, -10.6], [-2.6, -13], [-2, -16]]);
// where the boars have already been through
const PATCHES = [[-6.4, .4, 1.9], [-1.4, -3.4, 1.7], [2.1, 2.6, 1.6], [-3.1, -6, 1.5], [1.4, -1, 1.2], [-3.6, -1.2, 1.3], [-8, -4.4, 1]];
const trodden = (x, y) => PATCHES.some(([a, b, r]) => Math.hypot(x - a, y - b) < r + (noise(x * 1.4, y * 1.4) - .5) * 1.4);
const inside = (x, y, m = 0) => x > FIELD.x0 + m && x < FIELD.x1 - m && y > FIELD.y0 + m && y < FIELD.y1 - m;

function ground(stage, x, y, ix, iy, fine) {
  if (inside(x, y)) { const furrow = ((y + noise(x * .6, y) * .16) % 1.1 + 1.1) % 1.1; return mix(C.chalka[furrow < .3 ? 0 : furrow < .75 ? 2 : 3], .95 + (noise(x * .9, y * .9) - .5) * .16 + (fine - .5) * .08, ix, iy); }
  const lane = Math.abs(y - 5.7 - Math.sin(x * .3) * .3), way = y < -6.6 && Math.abs(x + 3 - Math.sin(y * .4) * .6) < 1.1 + (noise(x, y) - .5) * .7;
  if (lane < 1.2 + (noise(x, y) - .5) * .5) return mix(C.road[2], .95 + (noise(x * .6, y * 1.6) - .5) * .18 + (fine - .5) * .05, ix, iy);
  const rocky = noise(x * .24 + 3, y * .24) + Math.max(0, -y - 9) * .05;
  if (!way && fine > .42 && noise(x * .45, y * .45) > .44) stage.tuft(ix, iy);
  return mix(rocky > .72 ? C.laterite : way ? C.bund[2] : C.earth[2], .92 + (noise(x * .7, y * .7) - .5) * .22 + (fine - .5) * .06, ix, iy);
}
export function open() {
  const stage = makeStage({ lit: lay({ steps: STEPS.HALL, front: 9, back: -13, trees: [[.62, .68, .82], [.8, .84, .95], [.9, .94, 1]], pools: [[3, 5.7, 13, 2.6], [-3, -9.6, 2.4, 6.6], [-2, -2, 9, 7, .7], [7.4, 2.6, 3, 3]] }), rect: { x: -170, y: -140, w: 710, h: 576 }, ground: plain(ground), place(stage) {
    for (let y = -6.5, n = 0; y < 3.9; y += 1.1, n++) for (let x = FIELD.x0 + .4; x < FIELD.x1 - .3; x += 3) stage.put(x, y - .3, Math.min(x + 3, FIELD.x1 - .3), y + .3, 1.6, () => N.millet(x, Math.min(x + 3, FIELD.x1 - .3), y, n * 13, trodden));
    const f = (x0, y0, x1, y1, s) => stage.put(Math.min(x0, x1), Math.min(y0, y1), Math.max(x0, x1), Math.max(y0, y1), 1.4, () => L.fence(x0, y0, x1, y1, s));
    f(FIELD.x0, FIELD.y0, GAP.x0, FIELD.y0, 2); f(GAP.x1, FIELD.y0, FIELD.x1, FIELD.y0, 3); f(FIELD.x0, FIELD.y0, FIELD.x0, FIELD.y1, 4); f(FIELD.x1, FIELD.y0, FIELD.x1, FIELD.y1, 5); f(FIELD.x0, FIELD.y1, GATE.x0, FIELD.y1, 6); f(GATE.x1, FIELD.y1, FIELD.x1, FIELD.y1, 7);
    stage.put(STAND[0], STAND[1], STAND[2], STAND[3] + .8, 2.4, () => N.platform(...STAND, UP));
    stage.put(9, -7.4, 14.2, -2.4, 4.4, () => L.house({ x0: 9.4, y0: -7, x1: 13.6, y1: -3, wall: C.ochrewash, tile: C.thatch, seed: 31 }));
    stage.near(9.4, -1.4, .7, .8, () => { P.pot(9.2, -1.4, 0, .3, C.clay); P.pot(9.9, -1.2, 0, .24, C.clay); });
    stage.near(12, 1.2, 1.7, 2, () => L.haystack(12, 1.2, 1.4, 1.9));
    stage.near(-7.6, -10.4, 3, 4, () => L.boulders(-7.6, -10.4, 1, 3)); stage.near(2.6, -10.6, 3, 4, () => L.boulders(2.6, -10.6, 1.1, 5)); stage.near(-7.4, -15.4, 3, 4, () => L.boulders(-7.4, -15.4, 1.3, 8)); stage.near(2.4, -15.4, 3, 4, () => L.boulders(2.4, -15.4, 1.2, 9)); stage.near(9, -14, 3, 4, () => L.boulders(9, -14, .9, 6)); stage.near(-14, -10, 3, 4, () => L.boulders(-14, -10, 1, 4)); stage.near(-2.6, -20.4, 4, 5, () => L.boulders(-2.6, -20.4, 1.6, 2));
    stage.put(-13, 8.6, 26, 9, 1, () => L.wall(-13, 8.6, 26, 9));
    for (const [k, x, y] of [['tamarindDry', -12.6, -4], ['thorn', 7.4, -9.6], ['scrub', -5.8, -12.6], ['scrub', .8, -13], ['thorn', -10.6, -13.6], ['palmyra', 15.4, 3], ['palmyraShort', 17.4, -8], ['tamarindDry', 5, 12.4], ['bush', -7, 10.6], ['palmyra', -16.6, 1], ['scrub', 1.6, 10.6], ['thorn', 12.6, 10.8], ['scrub', -11.6, 6.4], ['thorn', -4, -17.4], ['tamarindDry', 13.4, -13.6], ['scrub', 6.4, -12.8], ['tamarind', -14.4, 12.8]]) stage.plant(k, x, y);
  }, clear: (x, y) => Math.abs(y - 5.7) < 1.4 });
  return { stage, drawAmbient(view, t, heroes) { R.beginAmbient(); stage.drawGrass(t); stage.drawTrees(t, heroes); R.endAmbient(); } };
}
export const people = () => {
  const at = (look, x, y, yaw, more) => Object.assign(newPerson(PEOPLE[look], x, y, yaw), more);
  return { suri: at('suri', 3.9, 5.1, 2.6, { hold: 1 }), kavya: at('kavya', -4.9, -7.7, .9, { hold: 1 }), lali: at('lali', 6.9, 2.3, 2, { z: UP - .42, sit: 1 }), chinna: at('chinna', 7.7, 2.3, 2.1, { z: UP - .42, sit: 1 }) };
};
export function drawActors(S, t) {
  for (const b of S.boars) if (!b.gone && visible(b.x, b.y)) N.boar(b, t);
  // the bamboo hurdle Kavya holds back out of the gap
  const a = S.shut || 0, hx = GAP.x0 + .1, ex = hx + Math.cos(-2.2 + a * 2.2) * 2.4, ey = FIELD.y0 + Math.sin(-2.2 + a * 2.2) * 2.4;
  for (const z of [.3, .65, 1]) P.line([hx, FIELD.y0, z], [ex, ey, z], R.shade(C.straw, 3), .05); for (let q = 0; q <= 1; q += .2) P.line([hx + (ex - hx) * q, FIELD.y0 + (ey - FIELD.y0) * q, .1], [hx + (ex - hx) * q, FIELD.y0 + (ey - FIELD.y0) * q, 1.15], R.shade(C.straw, 2), .05);
  const s = S.suri.hands[0], beat = S.boars.some(b => !b.gone) ? Math.abs(Math.sin(t * 6)) : 0; // a steel plate and a spoon
  R.drum(s[0], s[1], .24, s[2], s[2] + .05, C.steel); P.line([s[0] + .1, s[1] + .1, s[2] + .1 + beat * .3], [s[0] + .3, s[1] + .3, s[2] + .5 + beat * .3], R.shade(C.steel, 4), .05);
  S.lamps = [P.lantern(8.5, 3.05, 1.75, true), P.lantern(-1.72, -7, 1.5, true)]; if (!S.lantern) S.lamps.push(P.lantern(3.4, 6.1, .42, true));
}
export function over(S, t) { if (S.wetPrints) N.prints(TRAIL, t); }
export function light(S, t) {
  R.grade(N.NIGHT, [...N.carried(S, t), ...S.lamps.map((l, k) => N.pool(l, k ? 38 : 54, t, k + 3)), N.pool([10.6, -2.6, 1.6], 34, t, 9, [1, .8, .56]), ...S.boars.filter(b => !b.gone && visible(b.x, b.y)).map(b => ({ ...N.pool([b.x, b.y, 1.2], 24, 0, 0, [.68, .7, .92]) }))]);
  for (const b of S.boars) if (!b.gone) { const k = b.size, a = Math.cos(b.yaw), c = Math.sin(b.yaw); if (Math.sin(t * .7 + b.seed) > -.9) for (const s of [-.1, .1]) FX.mote(b.x + (a * 1 - c * s) * k, b.y + (c * 1 + a * s) * k, .82 * k, [255, 226, 140]); } // eyes, catching the light
  S.lamps.forEach((l, k) => FX.flame(l[0], l[1], l[2] - .1, t, k + 3, .55)); N.lanternFlame(S, t); FX.fireflies([-14, -15, 10, 9], 16, t, 2);
}
export const NIGHT = true; // dark enough for his lighter shirt
export const DUST = [150, 112, 92];
const rect = (x0, y0, x1, y1, id) => ({ x0, y0, x1, y1, id }), circle = (x, y, r, id) => ({ x, y, r, id }), F = FIELD;
export const colliders = [
  rect(F.x0, F.y0 - .08, GAP.x0, F.y0 + .08, 'fence'), rect(GAP.x1, F.y0 - .08, F.x1, F.y0 + .08, 'fence'), rect(F.x0, F.y1 - .08, GATE.x0, F.y1 + .08, 'fence'), rect(GATE.x1, F.y1 - .08, F.x1, F.y1 + .08, 'fence'),
  rect(F.x0 - .1, F.y0, F.x0 + .08, F.y1, 'fence'), rect(F.x1 - .08, F.y0, F.x1 + .08, F.y1, 'fence'), rect(STAND[0], STAND[1], STAND[2], STAND[3] + .8, 'platform'),
  circle(2.6, -10.6, 1.7, 'rock'), circle(-7.6, -10.4, 1.7, 'rock'), circle(-7.4, -15.4, 2, 'rock'), circle(2.4, -15.4, 1.9, 'rock'), circle(-5.8, -12.6, .5, 'scrub'), circle(.8, -13, .5, 'scrub'),
];
export const inBounds = (x, y) => inside(x, y) || y >= 3.9 && y < 8.1 && x > -7 && x < 13.5 || y > -15.4 && y <= F.y0 + .1 && x > -6.2 && x < 1;
export const turnBack = (x, y) => y > 4 && x > 12.8 ? 'home' : y > 4 && x < -6.3 ? 'lane' : y < -14.6 ? 'hill' : null;
export const GRID = { x: -10.5, y: -15.5, nx: 98, ny: 96 };
export const ENTRIES = { gate: { x: 9.4, y: 5.9, yaw: Math.PI } };

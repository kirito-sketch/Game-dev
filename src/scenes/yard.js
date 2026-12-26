// The locked yard above Suri's field, at night: a tanker filling, two gates over buried pipes, a hut, and a door that goes down.
// Story logic is in yard-story.js.
import { PALETTE as C, PEOPLE } from '../config.js';
import * as R from '../renderer.js';
import * as P from '../props.js';
import * as L from '../countryside.js';
import * as N from '../night.js';
import * as D from '../depot.js';
import * as FX from '../effects.js';
import { newPerson } from '../characters.js';
import { makeStage } from '../stage.js';
import { LOOK } from '../look.js';
import { lay, STEPS } from '../look/light.js';
import { plain, mix } from '../terrain.js';
export const ART = ['village', 'cast', 'cast-2']; // what the Illustrated Edition fetches for it
export const SCENERY = [['drums', -14.4, -3.4, 0.9], ['stones', -15, -0.6, 0.8], ['dry', -14.8, 3.4, 0.9], ['green', -12.4, 12.6, 1], ['stones', -6.4, 10.6, 0.8, true], ['dry', 0.6, 10.8, 0.9], ['stones', 4.4, 11.4, 0.9], ['green', 9, 11, 0.9, true], ['haystack', -16.6, 8.6, 0.9], ['stones', 15.6, 10, 0.8]]; // painted things that only it stands about, out of reach: what, where, how large, mirrored, how high up
const { noise } = R;

export const YARD = { x0: -13, x1: 13, y0: -9, y1: 8.6 }, GAP = [-11, 8.6], HUT = [-12.4, -8.4, -8.4, -5.4], PUMP = [4.6, -8.8, 9, -5.4], DOOR = [6.2, -5.4], STORE = [9.4, -8.6, 12.6, -5.4], TRUCK = [-4.4, -1];
export const HATCH = { works: [2.2, -5.2], village: [-3.4, -5.2] }, GAUGE = { works: [3.6, -5.5], village: [-4.9, -5.5] }, RADIO = [7.35, -5.35, 1.6];
export const WATCHMAN = { as: 'watchman', scale: 1.06, shirt: [128, 118, 92], legs: [82, 78, 70], hair: [96, 100, 112], moustache: [120, 120, 124], skin: [126, 80, 58], shoe: [48, 42, 46], strap: [70, 54, 44] };
export const inArena = (x, y) => x > 3.1 && x < 12.2 && y > -4.6 && y < 2.9; // where there is room for two staffs
export const underfoot = () => 'stone';
const inYard = (x, y) => x > YARD.x0 && x < YARD.x1 && y > YARD.y0 && y < YARD.y1;
function ground(stage, x, y, ix, iy, fine) {
  if (inYard(x, y)) {
    const tyre = Math.min(Math.abs(y - 1.1), Math.abs(y - 2.4)) < .3 && noise(x * 1.6, y) > .3, line = Math.abs(y + 4.35) < .5 && x > -7.5 && x < 6.6, wet = Math.hypot(x + 8, (y + .8) * 1.3) < 1.4 + noise(x, y) * .7;
    if (line) return mix(C.concrete, .82 + (noise(x, y * 2) - .5) * .1 + ((x + 40) % 1.6 < (LOOK.art ? .2 : .08) ? LOOK.art ? -.1 : -.16 : 0), ix, iy); // slabs over the pipes
    return mix(C.laterite, .86 + (noise(x * .8, y * .8) - .5) * .2 + (fine - .5) * .08 - (tyre ? .14 : 0) - (wet ? .24 : 0), ix, iy);
  }
  const way = x > 12 && Math.abs(y - 1.7) < 1.7; if (!way && fine > .4 && noise(x * .45, y * .45) > .45) stage.tuft(ix, iy);
  return mix(way ? C.laterite : C.earth[2], .92 + (noise(x * .7, y * .7) - .5) * .2 + (fine - .5) * .06, ix, iy);
}
function pumpHouse() {
  const [x0, y0, x1, y1] = PUMP; R.face('y', y1, x0, x1, 0, 3.4, (a, z) => a > DOOR[0] - .75 && a < DOOR[0] + .75 && z < 2.2 ? (z < 2.1 && Math.abs(a - DOOR[0]) < .66 ? R.shade(D.BLUE, Math.floor(1 + (Math.abs(a - DOOR[0]) < .04 ? -1 : 0) + (z > 1.4 && z < 1.5 ? 1 : 0))) : R.shade(C.steel, 1)) : z > 2.55 && z < 2.95 ? R.shade(D.BLUE, 2) : R.shade(C.concrete, 2 + (noise(a * 2, z * 2) > .68 ? -1 : 0) + ((z + .02) % 1.1 < .05 ? -1 : 0)));
  R.face('x', x1, y0, y1, 0, 3.4, (a, z) => z > 1.4 && z < 2.3 && a > y0 + .8 && a < y1 - .8 ? R.shade(C.dark, (z * 8) % 1 < .4 ? 2 : 0) : z > 2.55 && z < 2.95 ? R.shade(D.BLUE, 1) : R.shade(C.concrete, 1 + (noise(a * 2, z * 2) > .7 ? -1 : 0)));
  R.box(x0 - .2, y0 - .2, 3.4, x1 + .2, y1 + .2, 3.6, C.concrete, 4); D.stencil(DOOR[0] + 1.75, y1 + .06, 2.92, 'PUMPS', R.rgb(246, 240, 222), .08); for (const x of [5.6, 8]) R.drum(x, -7.4, .3, 3.6, 4.7, C.steel); P.vardhanaMark(8.2, y1 + .06, 1.6); R.shadowBox(x0, y0, x1, y1, 3.6);
}
const board = (x, y, text) => { const w = text.length * .15 + .1; R.box(x - w, y - .2, 2.3, x + w, y - .12, 2.8, D.BLUE, 2); D.stencil(x, y - .1, 2.72, text, R.rgb(246, 240, 222), .07); };
const WIRES = [[YARD.x0, YARD.y0, YARD.x1, YARD.y0], [YARD.x0, YARD.y0, YARD.x0, YARD.y1], [YARD.x0, YARD.y1, GAP[0] - .9, YARD.y1], [GAP[0] + .9, YARD.y1, YARD.x1, YARD.y1], [YARD.x1, YARD.y0, YARD.x1, -.2], [YARD.x1, 3.6, YARD.x1, YARD.y1]];
export const COVER = [[-9.8, 3.4, -5.8, 5.4], [-2.9, 3.6, -1.6, 5], [1.4, 3.7, 2.7, 4.8], [5.6, 3.4, 9.6, 5.4], [1.6, -1.8, 2.9, -.7], [STORE[0], STORE[1], STORE[2], STORE[3]], [TRUCK[0] - 2.8, TRUCK[1] - 1, TRUCK[0] + 2.9, TRUCK[1] + 1], HUT, PUMP]; // what a torch does not go through
export function open() {
  const stage = makeStage({ lit: lay({ steps: STEPS.HALL, front: 10, back: -10, trees: [[.7, .76, .86], [.8, .84, .95], [.9, .92, .98]], pools: [[-1, -3.8, 11, 3.2], [7.6, -.6, 5, 4], [-11, 7, 2.6, 5], [-6, 2, 8, 2.4, .7], [2, 2, 9, 2, .7]] }), rect: { x: -210, y: -170, w: 780, h: 620 }, ground: plain(ground), place(stage) {
    for (const w of WIRES) stage.put(Math.min(w[0], w[2]) - .1, Math.min(w[1], w[3]) - .1, Math.max(w[0], w[2]) + .1, Math.max(w[1], w[3]) + .1, 2, () => D.wire(...w));
    stage.put(...PUMP, 4.8, pumpHouse); stage.put(...HUT, 3.2, () => { D.tinShed(HUT[0], HUT[1], HUT[2], HUT[3], 2.5, { door: [-12, -11.1, 1.95], mark: false, colour: [150, 150, 140] }); R.box(-10.4, HUT[3], 1, -8.9, HUT[3] + .4, 1.1, C.wood, 2); R.face('y', HUT[3] + .03, -10.3, -9, 1.1, 1.95, () => R.rgb(255, 214, 130)); D.stencil(-9.7, HUT[3] + .06, 2.42, 'DISPATCH', R.rgb(60, 60, 76), .055); });
    stage.put(...STORE, 3.2, () => { D.tinShed(...STORE, 2.5, { open: true, mark: false }); D.crates(11.2, -8.3, 2); });
    stage.put(TRUCK[0] - 2.8, TRUCK[1] - 1, TRUCK[0] + 2.9, TRUCK[1] + 1.1, 2.8, () => D.tanker(...TRUCK, '3071', { full: .7, mud: .3, seed: 8 })); stage.put(-8.4, -1.6, -7, -.4, 4.2, () => { R.box(-8.3, -1.3, 0, -8, -1, 3.6, C.steel, 2); R.capsule([-8.15, -1.15, 3.6], [-6.5, -1.05, 3.6], .13, .13, D.BLUE, 'solid'); R.capsule([-6.5, -1.05, 3.6], [-6.3, -1.02, 2.5], .1, .12, D.BLUE, 'solid'); });
    stage.put(-9.8, 3.3, -5.8, 5.4, 1.8, () => D.pipes(-9.7, -5.9, 3.7)); stage.put(5.6, 3.3, 9.6, 5.4, 1.8, () => D.pipes(5.7, 9.5, 3.7)); stage.near(-2.2, 4.3, 1, 1, () => D.drums(-2.6, 3.9, 4)); stage.near(2, 4.2, 1, 1.8, () => D.crates(1.5, 3.8, 2)); stage.near(2.2, -1.2, 1, 1.8, () => D.crates(1.7, -1.7, 2));
    for (const id of ['works', 'village']) { stage.near(...GAUGE[id], .8, 3, () => { R.box(GAUGE[id][0] - .05, GAUGE[id][1] - .2, 1.1, GAUGE[id][0] + .05, GAUGE[id][1] - .1, 2.4, C.steel, 1); board(GAUGE[id][0], GAUGE[id][1], id === 'works' ? 'WORKS' : 'VELANERI'); }); }
    for (const [x, y] of [[-6.2, -4.2], [4.4, -4.2]]) stage.near(x, y, .8, 4.6, () => D.lampPost(x, y)); stage.near(11.8, 6.6, .8, 4.6, () => D.lampPost(11.8, 6.6));
    stage.near(-16, -7, 3, 4, () => L.boulders(-16, -7, 1.2, 5)); stage.near(3, -12.6, 3, 4, () => L.boulders(3, -12.6, 1.4, 8)); stage.near(-6.4, -12.4, 3, 4, () => L.boulders(-6.4, -12.4, 1.3, 3)); stage.near(16.4, -5, 3, 4, () => L.boulders(16.4, -5, 1.2, 9));
    for (const [k, x, y] of [['thorn', -15.4, 1], ['scrub', -8, 11], ['tamarindDry', 5, 14.4], ['thorn', 16, 8], ['scrub', -14.6, 11], ['palmyra', -19, 6], ['thorn', 10, -13], ['scrub', 12, 11.6], ['palmyra', 21, -1], ['bush', -3, 12.6]]) stage.plant(k, x, y);
  }, clear: (x, y) => inYard(x, y) || y > 0 && Math.abs(x - GAP[0]) < 1.4 });
  return { stage, drawAmbient(view, t, heroes) { R.beginAmbient(); stage.drawGrass(t); stage.drawTrees(t, heroes); R.endAmbient(); } };
}
export const people = () => ({ guard: Object.assign(newPerson(WATCHMAN, 6, 1.8, Math.PI)) });
export function drawActors(S, t) {
  for (const id of ['works', 'village']) { D.hatch(...HATCH[id], S.turn[id]); D.gauge(...GAUGE[id], S.needle[id] + Math.sin(t * 9) * .008, ''); }
  if (S.needle.works > .4) for (let k = 0; k < 5; k++) { const u = (t * 1.6 + k / 5) % 1; R.sphere(-6.3 + Math.sin(k * 5) * .05, -1.02, 2.5 - u * .5, .05, C.water[3], 'solid'); }
  const [sx0, , sx1, sy] = STORE; if (S.shutter < 1) R.face('y', sy + .02, sx0, sx1, 0 + S.shutter * 2.3, 2.45, (a, z) => R.shade(D.TIN, (z * 5) % 1 < .3 ? 1 : 3)); else R.box(sx0, sy - .05, 2.2, sx1, sy + .06, 2.5, D.TIN, 3);
  P.line([sx0 - .16, sy + .1, 2.4], [sx0 - .16, sy + .1, 1.1 + (S.shutter < 1 ? -.4 : 0)], R.shade(C.rope, 3), .04); R.box(RADIO[0] - .14, RADIO[1], RADIO[2] - .2, RADIO[0] + .14, RADIO[1] + .12, RADIO[2] + .2, C.dark, 2); R.capsule([RADIO[0] + .1, RADIO[1] + .06, RADIO[2] + .2], [RADIO[0] + .1, RADIO[1] + .06, RADIO[2] + .55], .02, .02, C.steel, 'solid');
  if (!S.staff) R.capsule([5.1, -5.2, .02], [5.2, -5.3, 2.2], .05, .05, [200, 158, 92], 'solid');
  if (S.spar) S.spar.staffs(); if (S.doorOpen) R.face('y', PUMP[3] + .03, DOOR[0] - .66, DOOR[0] - .66 + 1.32 * S.doorOpen, 0, 2.1, () => R.rgb(12, 10, 24));
}
export function light(S, t) {
  const g = S.guard, lamps = [...N.carried(S, t, 44), N.pool([-5.5, -3.8, 4], 74, t, 1, [1, .92, .7]), N.pool([5.1, -3.8, 4], 74, t, 2, [1, .92, .7]), N.pool([12.4, 7, 4], 60, t, 3, [1, .92, .7]), N.pool([-9.7, -5, 1.4], 42, t, 4, [1, .84, .54])];
  if (g && g.torch) { const c = Math.cos(g.yaw), s = Math.sin(g.yaw); for (const [d, r] of [[1, 16], [2.2, 24], [3.6, 32], [4.6, 34]]) if (d < g.reach) lamps.push(N.pool([g.p.x + c * d, g.p.y + s * d, .8], r, 0, 0, [1.5, 1.4, 1.02])); }
  R.grade([.36, .42, .66], lamps); for (const [x, y] of [[-5.5, -3.75], [5.1, -3.75], [12.5, 7.05]]) R.sphere(x, y, 4.2, .15, [255, 246, 212], 'solid'); FX.fireflies([-15, 9, 12, 12], 8, t, 4); N.lanternFlame(S, t); if (S.radio > 0 && Math.sin(t * 14) > 0) FX.mote(RADIO[0], RADIO[1] + .14, RADIO[2] + .1, [255, 90, 70]);
  if (g && g.torch) { const lit = R.rgb(255, 238, 170), edge = (a, r) => { const x = g.p.x + Math.cos(a) * r, y = g.p.y + Math.sin(a) * r; if (g.clear(x, y)) R.plot(x, y, .04, lit); }; for (let a = -g.half; a <= g.half; a += .02) if (Math.floor((a + 2) * 14) % 2) edge(g.yaw + a, g.reach); for (let r = .8; r < g.reach; r += .08) if (Math.floor(r * 3) % 2) for (const s of [-1, 1]) edge(g.yaw + s * g.half, r); } // how far his torch reaches
  if (S.spar) S.spar.marks(t); if (g && g.torch && g.seen > .15) R.stamp(g.p.x, g.p.y, 2.75, g.seen > .6 ? ['.r.', '.r.', '.r.', '...', '.r.'] : ['yy.', '..y', '.y.', '...', '.y.'], { r: R.rgb(255, 96, 72), y: R.rgb(255, 226, 140) }, 3);
}
export const NIGHT = true; // dark enough for his lighter shirt
export const DUST = [150, 104, 88];
const rect = ([x0, y0, x1, y1], id) => ({ x0, y0, x1, y1, id }), circle = (x, y, r, id) => ({ x, y, r, id });
export const colliders = [...WIRES.map(w => rect([Math.min(w[0], w[2]) - .08, Math.min(w[1], w[3]) - .08, Math.max(w[0], w[2]) + .08, Math.max(w[1], w[3]) + .08], 'wire')), ...COVER.map(c => rect(c, 'cover')), rect([-8.4, -1.4, -7.9, -.9], 'pipe'), ...Object.values(HATCH).map(([x, y]) => rect([x - .55, y - .4, x + .55, y + .4], 'hatch')), ...Object.values(GAUGE).map(([x, y]) => circle(x, y, .3, 'gauge')), circle(-6.2, -4.2, .15, 'lamp'), circle(4.4, -4.2, .15, 'lamp'), circle(11.8, 6.6, .15, 'lamp'), rect([-10.4, -5.4, -8.9, -5], 'counter')];
export const inBounds = (x, y) => inYard(x, y) || Math.abs(x - GAP[0]) < .9 && y < 9.6 && y > 8;
export const turnBack = (x, y) => x > 12 && y > -1 && y < 4 ? 'gate' : y > 8.8 ? 'field' : null;
export const GRID = { x: -13, y: -9, nx: 105, ny: 76 };
export const ENTRIES = { gap: { x: -11, y: 7.9, yaw: -1.2 }, back: { x: 7, y: -3.4, yaw: .4 }, up: { x: 6.2, y: -4.7, yaw: 1.57 } };

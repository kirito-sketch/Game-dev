// The tanker stand at the end of the village, early in the morning: three tankers, a filling pipe, and a table under a sheet of blue plastic.
// Story logic is in stand-story.js.
import { PALETTE as C, PEOPLE } from '../config.js';
import * as R from '../renderer.js';
import * as P from '../props.js';
import * as L from '../countryside.js';
import * as D from '../depot.js';
import { newPerson } from '../characters.js';
import { makeStage } from '../stage.js';
import { LOOK } from '../look.js';
import { lay } from '../look/light.js';
import { plain, mix } from '../terrain.js';
export const ART = ['village', 'cast', 'cast-2']; // what the Illustrated Edition fetches for it
export const SCENERY = [['cart', -6.4, 12, 1, true], ['haystack', 5.4, 13, 1], ['green', -1.6, 11.2, 0.8], ['dry', 2.4, 10.6, 0.8], ['stones', -9.6, 10.6, 0.8], ['stones', 12.4, 10.8, 0.8, true], ['green', 9.8, 11.2, 0.9, true], ['neem', -4.6, -17, 0.9], ['thorn', 2, -14.6, 1], ['tamarind', 11.8, -17, 0.9, true], ['dry', -3.4, -9.6, 0.9], ['green', 1.2, -10.6, 0.8], ['stones', -6, -10.2, 0.7], ['cycle', -7.2, -8.2, 1], ['pots', -12.4, -6.8, 0.9]]; // painted things that only it stands about, out of reach: what, where, how large, mirrored, how high up
const { noise } = R;

export const TRUCKS = { t2214: [-6.2, -4, '2214'], t4490: [1.2, -4, '4490'], t3071: [8.6, -4, '3071'] }, TABLE = [-3.4, 1.6];
export const DRIVER = { as: 'driver', scale: 1.03, shirt: [196, 120, 70], legs: [84, 86, 108], hair: [40, 34, 40], moustache: [40, 34, 40], skin: [132, 84, 60], shoe: [70, 56, 52], scarf: [214, 206, 180] };
const lane = (x, y) => Math.abs(y - 5.7 - Math.sin(x * .25) * .25), hill = (x, y) => Math.abs(x - 12.4 - Math.sin(y * .5) * .4);
export const underfoot = (x, y) => y < 2.6 && x < 11.6 && y > -6.6 ? 'stone' : 'earth';
function ground(stage, x, y, ix, iy, fine) {
  const way = hill(x, y), path = Math.abs(y + 1.4 - Math.sin(x * .5) * .3);
  if (way < 1.4 + (noise(x, y) - .5) * .5 && y < 5.4) return mix(C.laterite, .95 + (noise(x * 1.8, y * .6) - .5) * .2 + (Math.abs(way - .7) < .2 ? -.12 : 0), ix, iy); // the hill road is red
  if (y > -6.6 && y < 2.6 && x > -10.6 && x < 11) { const soft = LOOK.art ? .2 : .06, joint = ((x + 40) % 3 < soft || (y + 40) % 3 < soft) && (!LOOK.art || noise(x * .6, y * .6 + 9) > .4), oil = noise(x * .7 + 4, y * .7) > .74, wet = Math.hypot(x + 9.2, (y + 1.6) * 1.1) < 1.3 + noise(x, y) * .6; return wet ? mix(C.concrete, .62, ix, iy) : mix(C.concrete, .92 + (noise(x * .6, y * .6) - .5) * .16 + (fine - .5) * .05 - (joint ? LOOK.art ? .09 : .16 : 0) - (oil ? .1 : 0), ix, iy); }
  if (lane(x, y) < 1.3 + (noise(x, y) - .5) * .5) return mix(C.road[2], .95 + (noise(x * .6, y * 1.6) - .5) * .18 + (fine - .5) * .05, ix, iy);
  if (path < .8 + (noise(x, y) - .5) * .4 && x < -10) return mix(C.bund[2], .97 + (fine - .5) * .06, ix, iy);
  if (fine > .4 && noise(x * .45, y * .45) > .46) stage.tuft(ix, iy);
  return mix(C.earth[2], .95 + (noise(x * .7, y * .7) - .5) * .2 + (fine - .5) * .06, ix, iy);
}
export function open() {
  const stage = makeStage({ lit: lay({ front: 9, back: -8, pools: [[0, 5.7, 30, 2.6], [-3.4, 1.8, 5, 4], [1, -2.2, 12, 2.6, .9], [12.4, -3, 2.2, 9], [8.8, -2.6, 4, 3]] }), rect: { x: -190, y: -150, w: 760, h: 576 }, ground: plain(ground), place(stage) {
    for (const id in TRUCKS) { const [x, y, n] = TRUCKS[id], red = n === '3071'; stage.put(x - 2.8, y - 1, x + 2.9, y + 1.1, 2.8, () => D.tanker(x, y, n, { full: red ? 0 : .6, mud: red ? .42 : 0, seed: x })); }
    stage.put(-10.4, -1.2, -9.4, -.6, 4.4, () => { R.box(-10.2, -1.1, 0, -9.9, -.8, 4, C.steel, 2); R.capsule([-10.05, -.95, 4], [-8.9, -1.5, 4], .14, .14, D.BLUE, 'solid'); R.capsule([-8.9, -1.5, 4], [-8.9, -1.5, 2.9], .11, .13, D.BLUE, 'solid'); R.box(-10.35, -1.25, 0, -9.75, -.65, .3, C.concrete, 1); }); // the filling pipe
    stage.put(4.6, .2, 8.8, 2.6, 3.2, () => D.tinShed(4.8, .3, 8.6, 2.3, 2.5, { door: [5.2, 6.1, 1.95], sign: 'WATER' }));
    stage.put(-5.4, .4, -1.4, 3, 3, () => { for (const [x, y] of [[-5.2, .6], [-1.6, .6], [-5.2, 2.8], [-1.6, 2.8]]) R.box(x - .06, y - .06, 0, x + .06, y + .06, 2.5, C.wood, x); for (let a = -5.5; a <= -1.3; a += .045) for (let b = .3; b <= 3.05; b += .045) { const sag = Math.sin((a + 5.5) / 4.2 * Math.PI) * .28; if (b > 2 && a > -4.9 && a < -2) continue; R.plot(a, b, 2.62 - sag - (b - .3) * .05, R.shade(C.tarp, 2 + (noise(a * 2, b * 2) > .6 ? 1 : 0))); } R.shadowBox(-5.4, .4, -1.4, 3, 2.4); });
    stage.near(TABLE[0], TABLE[1], .9, 1.2, () => { const [x, y] = TABLE; R.box(x - .9, y - .4, .78, x + .9, y + .4, .86, C.wood, 3); for (const [a, b] of [[-.8, -.3], [.8, -.3], [-.8, .3], [.8, .3]]) R.box(x + a - .05, y + b - .05, 0, x + a + .05, y + b + .05, .78, C.darkWood, 1); R.box(x - .6, y - .25, .86, x - .02, y + .25, .92, C.cream, 1); R.box(x + .1, y - .22, .86, x + .6, y + .2, .9, [214, 226, 236], 2); R.shadowBox(x - .9, y - .4, x + .9, y + .4, .8); });
    stage.near(-8.2, 1.2, .8, 1, () => D.drums(-8.4, .9, 3)); stage.near(10, 1.2, .7, .8, () => { P.pot(9.8, 1.2, 0, .3, C.clay); P.pot(10.3, 1.5, 0, .26, C.brass); P.pot(9.6, 1.8, 0, .24, C.clay); });
    stage.put(-14, 8.4, 30, 8.8, 1, () => L.wall(-14, 8.4, 30, 8.8)); stage.put(-13, -11.6, -7.6, -7.4, 4.4, () => L.house({ x0: -12.6, y0: -11.2, x1: -8, y1: -7.8, wall: C.bluewash, seed: 12 })); stage.put(16, -3.4, 21, 1, 4.4, () => L.house({ x0: 16.4, y0: -3, x1: 20.6, y1: .6, wall: C.ochrewash, seed: 21 }));
    stage.near(-1.4, -9.6, 1, 8, () => L.pole(-1.4, -9.6)); stage.near(16.4, -9.4, 3, 4, () => L.boulders(16.4, -9.4, 1.2, 7)); stage.near(8, -11.6, 3, 4, () => L.boulders(8, -11.6, 1.1, 4)); stage.near(14.6, 3, .8, 1, () => L.milestone(14.6, 3));
    for (const [k, x, y] of [['neem', -14.4, 2.4], ['tamarindDry', 4.4, -9.6], ['thorn', 15.4, -13.4], ['scrub', 9.8, -8.4], ['palmyra', 22, -7], ['palmyraShort', -17, -4.6], ['bush', -13.4, 4], ['scrub', 1, 11], ['tamarindDry', 9, 12.6], ['thorn', -8, 11.6], ['palmyra', 19, 11], ['scrub', 18.4, 4], ['thorn', -4.6, -12.4]]) stage.plant(k === 'neem' ? 'tamarind' : k, x, y);
  }, clear: (x, y) => lane(x, y) < 1.5 || hill(x, y) < 1.6 || y > -6.8 && y < 2.8 && x > -11 && x < 11.4 });
  return { stage, drawAmbient(view, t, heroes) { R.beginAmbient(); stage.drawGrass(t); stage.drawTrees(t, heroes); P.sleepingDog && 0; L.hen(-6.6, 4.1, t, 1, [214, 190, 160]); L.hen(-6, 4.4, t, 2, [150, 90, 60]); L.crow(-9, -11, 4.6, t, 3); R.endAmbient(); } };
}
export const people = () => { const at = (look, x, y, yaw, more) => Object.assign(newPerson(look, x, y, yaw), more); return { kavya: at(PEOPLE.kavya, -3.4, .7, Math.PI / 2, { away: false }), suri: at(PEOPLE.suri, 6.4, -1.6, 2.4), basha: at(DRIVER, -4.6, -1.7, 1.2), potWoman: at(PEOPLE.potWoman, 10.6, 2.4, 3.4) }; };
export function drawActors(S, t) { if (S.wiped && S.wiped < 1) { const [x, y] = TRUCKS.t3071; R.sphere(x - 1 + S.wiped * 2.2 + Math.sin(t * 14) * .12, y + 1.06, 1.82, .13, C.cream, 'solid'); } if (S.wiped >= .5) { const [x, y] = TRUCKS.t3071; D.stencil(x + .1, y + .98, 1.84, '3071', R.rgb(246, 240, 222), .125); } }
export function light(S) { R.grade([1.02, .95, .86], []); }
export const DUST = [206, 170, 136];
const rect = (x0, y0, x1, y1, id) => ({ x0, y0, x1, y1, id }), circle = (x, y, r, id) => ({ x, y, r, id });
export const colliders = [...Object.keys(TRUCKS).map(id => rect(TRUCKS[id][0] - 2.7, TRUCKS[id][1] - 1, TRUCKS[id][0] + 2.9, TRUCKS[id][1] + 1, id)), rect(4.8, .3, 8.6, 2.4, 'shed'), rect(TABLE[0] - .95, TABLE[1] - .45, TABLE[0] + .95, TABLE[1] + .45, 'table'), rect(-10.4, -1.3, -9.7, -.6, 'pipe'), circle(-5.2, .6, .12, 'post'), circle(-1.6, .6, .12, 'post'), circle(-5.2, 2.8, .12, 'post'), circle(-1.6, 2.8, .12, 'post'), rect(-8.8, .6, -7.3, 1.9, 'drums'), circle(10, 1.5, .6, 'pots'), circle(14.6, 3, .4, 'stone')];
export const inBounds = (x, y) => y > -6.4 && y < 7.6 && x > -12.4 && x < 14 && !(x > 11 && y < -5.8);
export const turnBack = (x, y) => y < -4 && x > 11 ? 'hill' : y > 3 && x < -11.4 ? 'village' : x > 13 ? 'road' : null;
export const GRID = { x: -12.5, y: -6.5, nx: 108, ny: 58 };
export const ENTRIES = { path: { x: -11, y: -1.4, yaw: .3 } };

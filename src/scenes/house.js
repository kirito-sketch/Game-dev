// Scene 02, Grandfather's House. One long room and Vinay's old bedroom, seen with the roof lifted off.
// open('now') is today; open('then') is the same room years ago, for the opening. Story logic is in house-story.js.
import { PALETTE as C, PEOPLE } from '../config.js';
import * as R from '../renderer.js';
import { LOOK } from '../look.js';
import * as P from '../props.js';
import * as I from '../interior.js';
import * as L from '../countryside.js';
import * as FX from '../effects.js';
import { newPerson } from '../characters.js';
import { makeStage, visible } from '../stage.js';
export const ART = ['rooms', 'cast']; // what the Illustrated Edition fetches for it
const { hash, noise, rgb, shade, bayerAt, clamp } = R;

const ROOM = { x: 14.2, y: 8, h: 3 }, PART = 9.5, GAP = [4.5, 6.3], DOOR = [4, 5.4];
export const DESK = [.25, 1.9, 1.5, 4.7];
export const TABLE = [4.5, 3.3, 5.7, 4.3];
export const LAMP = { x: 5.1, y: .75 };
export const HOLE = { x: 2, y: 6.5 };
export const PIPE = { y: .1, z: 1 };
export const SPOUT = { x: .52, y: 5.9 };
export const COT = [10.7, .45, 13.1, 1.75];
export const TRUNK = [8.35, 2.6, 9.2, 4.1];
const SHELF = [6.1, 8.3, .1], WINDOW = { y0: 2.4, y1: 4.2, z0: 1.35, z1: 2.55 };
const RECT = { x: -96, y: -52, w: 580, h: 476 };

const tone = (c, v, ix, iy) => LOOK.art ? LOOK.art.mix(c, v, ix, iy) : rgb(...[0, 1, 2].map(k => c[k] * (v + (bayerAt(ix, iy) - .5) * .05)));
const SLABS = [[150, 146, 142], [142, 140, 140], [158, 150, 142]], SHADE = [.5, .45, .55]; // the yard is kept low so that the eye stays in the room
// sunlight that has come through the window or the hole in the roof, lying on the floor
const sunny = (x, y, hole) => {
  const z = x / 1.75;
  if (z > WINDOW.z0 && z < WINDOW.z1) { const a = y + z * .4; if (a > WINDOW.y0 && a < WINDOW.y1 && ((a - WINDOW.y0) % .45 > .1)) return true; }
  return hole && Math.hypot((x - HOLE.x - .5) * .8, y - HOLE.y + .15) < .42;
};
function groundTone(stage, x, y, ix, iy, era) {
  const fine = LOOK.art ? .51 : hash(ix, iy);
  if (x > 0 && y > 0 && x < ROOM.x && y < ROOM.y) { // grey stone slabs, worn along the way in
    const row = Math.floor(y / 1.15), u = x / 1.35 + (row % 2) * .5, col = Math.floor(u), joint = !LOOK.art && ((y / 1.15) % 1 < .045 || u - col < .04), soft = LOOK.art && ((y / 1.15) % 1 < .17 || u - col < .14) && noise(x * .7, y * .7) > .4 ? .07 : 0;
    const worn = Math.abs(x - 4.7 - noise(y, 3)) < .7 && y > 3 ? .05 : 0, corner = Math.min(x, y, 1) * .12;
    const v = -soft + (joint ? .66 : .82 + hash(col, row) * .07 + worn) + corner + (fine - .5) * .05, lit = sunny(x, y, era === 'now');
    return tone(SLABS[Math.floor(hash(col, row + 7) * 3)].map((c, k) => lit ? c * [1.38, 1.24, .98][k] : c * [1.02, .96, .9][k]), v, ix, iy);
  }
  const under = (c, v) => tone(c.map((q, k) => q * SHADE[k]), v, ix, iy);
  if (y > 0 && y < 9.75 && x > -.4 && x < 14.6) return under(C.ochre, .95 + (fine - .5) * .06 - (y < 8.6 ? .12 : 0)); // the verandah
  if (Math.abs(x - 4.7) < .8 && y > 0 && y < 10.4) return under(C.stone, .95 + (fine - .5) * .08);
  const lane = Math.abs(y - 16.4 - Math.sin(x * .2) * .5), path = y > 0 && y < 16 && Math.abs(x - 4.7 - Math.sin(y * .5) * .3) < .75;
  if (lane < 1.9 + (noise(x, y) - .5) * .5) return under(C.road[2], .98 + (noise(x * .6, y * 1.6) - .5) * .18 - (Math.abs(lane - .8) < .16 ? .09 : 0) + (fine - .5) * .05);
  const dx = x - 9, dy = y - 12.3, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx); // Amma's rice-flour pattern
  if (r < 1.9 && (Math.abs(r - 1.2 - Math.cos(a * 8) * .35) < .09 || Math.abs(r - .5 - Math.cos(a * 4) * .16) < .08)) return under([246, 240, 226], 1.05);
  if (y > 21 && x < 13) return under(((x + noise(x, y) * .3) / .8 % 1 + 1) % 1 < .34 ? C.chalka[1] : C.chalka[2], .95 + (fine - .5) * .08); // the ploughed field across the lane
  const grass = noise(x * .4, y * .4) * .7 + noise(x * 1.5, y * 1.5) * .3, bare = path || r < 2.6 || (y > 9.5 && y < 13 && x > 0 && x < 14);
  if (!bare && grass > .42 && fine > .42) return void stage.tuft(ix, iy) || under(C.earth[2], .9 + (grass - .5) * .3);
  return under(!bare && grass > .55 ? C.bund[2] : C.earth[2], .95 + (noise(x * .7, y * .7) - .5) * .22 + (fine - .5) * .06);
}
// what stands round the house: the same neem and well Vinay passed on the way in
function yard(stage) {
  const out = (x0, y0, x1, y1, h, fn) => stage.put(x0, y0, x1, y1, h, () => R.dim(SHADE, fn)), round = (x, y, r, h, fn) => out(x - r, y - r, x + r, y + r, h, fn);
  out(-13, -8.2, 19, -7.8, 1, () => L.wall(-13, -8.2, 19, -7.8)); out(-13.2, -8, -12.8, 3, 1, () => L.wall(-13.2, -8, -12.8, 3));
  out(20.5, -4, 29, 5, 6, () => L.house({ x0: 21, y0: -3.4, x1: 28.4, y1: 3.4, wall: C.limewash, seed: 6 }));
  round(-8.6, 8.6, 1.3, 3, () => P.well(-8.6, 8.6, 1.2, .9));
  out(-13, 18.9, 27, 19.3, 1.4, () => { for (let x = -13; x < 27; x += 8) L.fence(x, 19.1, x + 8, 19.1, x + 20); });
  for (const x of [.3, 9.3, 14.1]) round(x, 9.5, .2, .8, () => R.box(x - .14, 9.36, 0, x + .14, 9.64, .5, C.wood, x)); // the feet of the verandah posts
  round(12.6, 9.2, .4, .6, () => { P.pot(12.4, 9.1, .05, .26, C.clay); P.pot(13, 9.2, .05, .2, C.clay); });
  round(18, 9.4, .5, 1, () => P.pot(18, 9.4, 0, .32, C.clay)); round(-18, 24, 2, 3, () => L.haystack(-18, 24, 1.3, 2.6));
  round(16.8, 13.4, .7, .6, () => L.boulders(16.8, 13.4, .5, 4));
  for (const [k, x, y] of [['tamarind', -7, 1.4], ['coconutTall', 17.6, -5.4], ['coconut', 5, -6.4], ['palmyra', -16, -4], ['tamarind', -3, -14], ['tamarind', 12, -15], ['palmyra', 21, -13], ['palmyraShort', -20, 4], ['bush', -3.4, -4], ['bush', 10.5, -5.6], ['bush', 16.9, 3], ['scrub', 17.6, 6], ['scrub', -4.4, 12], ['bush', -12, 13], ['scrub', 14, 13.4], ['tamarind', -20, 14], ['scrub', 1.4, 20.6], ['palmyra', -7, 24], ['tamarind', 27, 12], ['bush', 20, 21], ['coconut', 18, 25], ['tamarind', 30, 24], ['tamarind', 3, 30], ['scrub', -14, 20.6], ['palmyra', 12, 33], ['tamarind', -28, -4], ['tamarind', 34, -8]]) stage.plant(k, x, y);
}
function furnish(stage, era) {
  const { put, near } = stage, H = ROOM.h, now = era === 'now', wall = P.plaster([232, 218, 190], 4, 3, .55), side = P.plaster([232, 218, 190], 11, 2, .55);
  const cut = (x0, y0, x1, y1, h) => put(x0, y0, x1, y1, h, () => R.box(x0, y0, 0, x1, y1, h, [214, 178, 142], 3)); // walls cut low so the room can be seen
  // the two far walls stand to their full height
  put(-.3, -.3, ROOM.x + .3, 0, H, () => {
    R.face('y', 0, 0, ROOM.x, 0, H, (a, z) => z > H - .5 && z < H - .42 ? shade(C.ochre, 3) : wall(a, z)); R.top(-.3, -.3, ROOM.x + .3, 0, H, () => shade([214, 178, 142], 4));
    for (let k = 1; k < 9; k++) R.box(k * 1.6, 0, H - .28, k * 1.6 + .16, .3, H - .1, C.darkWood, k); // beam ends
    I.pipeRun(0, ROOM.x, PIPE.y, PIPE.z);
  });
  put(-.3, 0, 0, ROOM.y, H, () => {
    R.top(-.3, 0, 0, ROOM.y, H, () => shade([214, 178, 142], 4));
    R.face('x', 0, 0, ROOM.y, 0, H, (a, z) => z > H - .5 && z < H - .42 ? shade(C.ochre, 2) : a > WINDOW.y0 && a < WINDOW.y1 && z > WINDOW.z0 && z < WINDOW.z1 ? outside(a, z, era) : side(a, z));
    const w = WINDOW; // frame, shutters folded back, iron bars
    for (const [a0, a1, z0, z1] of [[w.y0 - .12, w.y1 + .12, w.z1, w.z1 + .12], [w.y0 - .2, w.y1 + .2, w.z0 - .14, w.z0], [w.y0 - .12, w.y0, w.z0, w.z1], [w.y1, w.y1 + .12, w.z0, w.z1]]) R.face('x', .05, a0, a1, z0, z1, () => shade(C.doorBlue, 3));
    for (const a of [w.y0 - .78, w.y1 + .14]) R.face('x', .07, a, a + .62, w.z0, w.z1, (q, z) => shade(C.doorBlue, (z - w.z0) % .24 < .06 ? 1 : 2));
    for (let a = w.y0 + .36; a < w.y1 - .1; a += .36) R.face('x', .08, a, a + .05, w.z0, w.z1, () => shade(C.dark, 1));
  });
  cut(PART, 0, PART + .3, GAP[0], .5); cut(PART, GAP[1], PART + .3, ROOM.y, .5);
  cut(-.3, ROOM.y, DOOR[0], ROOM.y + .3, .5); cut(DOOR[1], ROOM.y, ROOM.x + .3, ROOM.y + .3, .5); cut(ROOM.x, 0, ROOM.x + .3, ROOM.y, .5);
  put(DOOR[0], ROOM.y, DOOR[1], ROOM.y + .3, .2, () => R.box(DOOR[0], ROOM.y + .02, 0, DOOR[1], ROOM.y + .28, .07, C.wood, 2));
  for (const x of [DOOR[0] - .16, DOOR[1]]) put(x, ROOM.y, x + .16, ROOM.y + .3, .9, () => R.box(x, ROOM.y, 0, x + .16, ROOM.y + .3, .85, C.doorBlue, x));
  put(4.05, 5.4, 5.35, 7.3, .1, () => I.mat(4.05, 5.6, 5.35, 7.3, C.thatch, C.straw));
  put(3.6, 2.6, 6.7, 5, .1, () => I.mat(3.6, 2.6, 6.7, 5));
  put(...DESK, 1.7, () => I.desk(...DESK)); near(2.35, 3.2, .4, 1.3, () => I.chair(2.35, 3.2));
  put(1.6, 0, 4.4, .2, 2.4, () => I.photographs(1.75, 0));
  near(LAMP.x, LAMP.y, .35, 1.6, () => I.oilLamp(LAMP.x, LAMP.y));
  put(SHELF[0], .1, SHELF[1], .7, 2.6, () => I.bookshelf(...SHELF));
  put(...TABLE, .5, () => I.lowTable(...TABLE, .45));
  put(TRUNK[0], TRUNK[1], TRUNK[2], TRUNK[3], 1.2, () => I.trunk(...TRUNK)); near(8.95, .4, .6, 2.6, () => I.staffs(8.75, .15));
  put(...COT, .9, () => I.cot(...COT));
  put(.3, 7, 1.5, 7.8, .9, () => { if (era !== 'home') P.pot(.65, 7.35, 0, .34, C.brass, 'gloss'); P.pot(1.3, 7.5, 0, .24, C.clay); });
  near(13.4, 3.4, .5, .8, () => { R.box(13.1, 2.9, 0, 13.9, 3.8, .6, C.wood, 5); I.calendar(12.9, .03); R.sphere(13.4, 3.4, .75, .15, [186, 66, 52], 'solid'); });
  near(11.6, 7.2, .5, 1.6, () => { R.capsule([11.2, 7.5, .1], [11.75, 7.5, .2], .09, .12, C.thatch, 'solid'); R.capsule([11.75, 7.5, .2], [12.05, 7.5, .24], .05, .05, C.dark, 'solid'); }); // a cricket bat
  if (era === 'home') put(0, SPOUT.y - .6, .9, SPOUT.y + .6, 1.6, () => { // the old stone spout, and the basin under it. It had been plastered over
    const y = SPOUT.y; R.face('x', .04, y - .55, y + .55, .5, 1.5, (a, z) => Math.hypot((a - y) / .55, (z - 1) / .5) < 1 - (hash(Math.floor(a * 9), Math.floor(z * 9)) - .5) * .2 ? shade(C.granite, noise(a * 5, z * 5) > .5 ? 2 : 3) : null);
    R.box(0, y - .17, .92, .52, y + .17, 1.04, C.granite, 3); for (const s of [-1, 1]) R.box(0, y + s * .17 - .05, 1.04, .52, y + s * .17 + .05, 1.16, C.granite, 4); R.box(.05, y - .5, 0, 1, y + .5, .07, C.granite, 5);
  });
  if (now) { near(HOLE.x, HOLE.y, .9, .6, () => I.rubble(HOLE.x, HOLE.y)); near(7.6, 7.3, .5, .6, () => I.tileStack(7.4, 7)); } // new tiles, bought and waiting for him
}
// what the window looks out on: the neem, the lane and the well
function outside(a, z, era) {
  const u = (a - WINDOW.y0) / (WINDOW.y1 - WINDOW.y0), v = (z - WINDOW.z0) / (WINDOW.z1 - WINDOW.z0), green = era === 'then';
  if (Math.abs(u - .3) < .045 && v < .62) return shade(C.bark, 2);
  if (Math.hypot(u - .3, (v - .78) * .8) < .24 + (hash(Math.floor(a * 14), Math.floor(z * 14)) - .5) * .12) return shade(hash(Math.floor(a * 20), Math.floor(z * 20)) > .5 ? C.leafMid : C.leafDeep, 3);
  if (v < .26 && Math.abs(u - .74) < .13) return shade(C.stone, v > .2 ? 4 : 3);
  if (v < .62 && Math.abs(Math.abs(u - .74) - .11) < .02 || Math.abs(v - .62) < .03 && Math.abs(u - .74) < .14) return shade(C.wood, 2);
  if (v > .44) return rgb(...(v > .72 ? [178, 216, 224] : [236, 226, 196]));
  return shade(green ? C.leafLight : [232, 176, 120], v > .38 ? 4 : 3);
}
export function open(era = 'now', season = era === 'then' ? 'green' : 'dry') {
  const me = { era };
  me.stage = makeStage({
    rect: RECT,
    ground(stage, x0, y0, x1, y1) {
      for (let iy = y0; iy < y1; iy++) for (let ix = x0; ix < x1; ix++) {
        const g = R.unproject(ix + .5, iy + .5);
        R.putGround(ix, iy, (g.x + g.y) / R.R2 * (Math.sqrt(3) / 2), groundTone(stage, g.x, g.y, ix, iy, era));
      }
    },
    shade: SHADE, season, place(stage) { yard(stage); furnish(stage, era); },
  });
  me.drawAmbient = (state, t) => {
    R.beginAmbient(); me.stage.drawGrass(t); me.stage.drawTrees(t);
    if (visible(0, 3.3)) for (let k = 0; k < 7; k++) { // leaves move outside the window
      const a = WINDOW.y0 + .2 + hash(k, 2) * .8, z = WINDOW.z0 + .75 + hash(k, 3) * .4; if (Math.sin(t * 1.3 + k * 2) > 0) R.plot(.03, a, z, shade(C.leafLight, 4));
    }
    if (state.sun) for (let k = 0; k < 16; k++) { // dust turning in the light
      const u = (t * .05 + hash(k, 5)) % 1, z = 2.4 - u * 2.2, a = WINDOW.y0 + .2 + hash(k, 6) * 1.5, x = z < WINDOW.z0 ? (2 - z) * 1.75 : .4 + (2.55 - z) * 1.3, p = R.project(x + Math.sin(t * .4 + k) * .3, a, Math.max(.1, z));
      if (Math.sin(t * .9 + k * 3) > -.2) R.dot(p.sx, p.sy, rgb(255, 238, 190));
    }
    R.endAmbient();
  };
  return me;
}
export function drawActors(S, t, calm) {
  if (S.parcel !== 'gone') I.parcel(1.05, 2.75, 1.08, S.parcel === 'open');
  I.puzzleBox((TABLE[0] + TABLE[2]) / 2, (TABLE[1] + TABLE[3]) / 2, .46, S.boxOpen);
}
export const flames = t => { for (let k = 0; k < 3; k++) FX.flame(LAMP.x + Math.cos(k * 2.1 + .5) * .2, LAMP.y + Math.sin(k * 2.1 + .5) * .2, 1.22, t, k, .8); };
// the sun through the hole in the roof, or lamplight, over the finished picture
export function light(S, t) {
  const p = R.project(LAMP.x, LAMP.y, 1), lamp = r => S.lamp ? [{ x: p.sx, y: p.sy, r: r * FX.flicker(t), mul: S.evening ? [1.16, .98, .74] : [1.16, 1.08, .94] }] : [];
  if (S.evening) { const w = R.project(1.2, 3.3, .8); R.grade(S.lamp ? [.44, .4, .58] : [.6, .5, .64], [...lamp(112), { x: w.sx, y: w.sy, r: 40, mul: [.74, .6, .72] }]); }
  else { FX.shaft([HOLE.x + .5, HOLE.y - .2, 3.3], [HOLE.x + .5, HOLE.y - .15, 0], 5, t); if (S.lamp) R.grade([.9, .87, .92], lamp(74)); }
  if (S.lamp) flames(t);
}

export const people = () => ({ amma: newPerson(PEOPLE.amma, 6.9, 5.4, 2.6) });
const rect = (x0, y0, x1, y1, id) => ({ x0, y0, x1, y1, id }), circle = (x, y, r, id) => ({ x, y, r, id });
export const colliders = [
  rect(-1, -1, ROOM.x + 1, .15, 'far-wall'), rect(-1, 0, .1, ROOM.y, 'window-wall'), rect(PART, 0, PART + .3, GAP[0], 'partition-a'), rect(PART, GAP[1], PART + .3, ROOM.y, 'partition-b'),
  rect(-.3, ROOM.y, DOOR[0], ROOM.y + .4, 'front-a'), rect(DOOR[1], ROOM.y, ROOM.x + .3, ROOM.y + .4, 'front-b'), rect(ROOM.x, 0, ROOM.x + .3, ROOM.y, 'end-wall'),
  rect(...DESK, 'desk'), circle(2.35, 3.2, .3, 'chair'), circle(LAMP.x, LAMP.y, .28, 'lamp'), rect(SHELF[0], 0, SHELF[1], .65, 'shelf'), rect(...TABLE, 'table'), rect(...TRUNK, 'trunk'),
  rect(...COT, 'cot'), rect(.3, 7, 1.55, 7.8, 'pots'), rect(13.1, 2.9, 13.9, 3.8, 'stool'), circle(HOLE.x, HOLE.y - .2, .6, 'rubble'), rect(7.4, 7, 7.9, 7.6, 'tiles'), rect(11, 7.35, 12.1, 7.7, 'bat'),
];
export const inBounds = (x, y) => x > 0 && y > 0 && x < ROOM.x && y < 7.95;
export const turnBack = () => null;
export const underfoot = () => 'floor';
export const GRID = { x: 0, y: 0, nx: 58, ny: 33 };
export const ENTRIES = { door: { x: 4.7, y: 7.2, yaw: -Math.PI / 2 } };

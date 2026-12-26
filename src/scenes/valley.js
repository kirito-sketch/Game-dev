// Scene 05, the hidden valley by moonlight. A river across the picture, a granite bridge, and a carved door beyond it.
// Everything here is green: it is the only place that has water. Story logic is in valley-story.js.
import { PALETTE as C, inSeason } from '../config.js';
import { LOOK } from '../look.js';
import { LIGHT } from '../look/light.js';
import * as R from '../renderer.js';
import * as L from '../countryside.js';
import * as N from '../night.js';
import * as T from '../terrain.js';
import * as FX from '../effects.js';
import { makeStage } from '../stage.js';
const { noise, hash, shade } = R;

export const BANK = { near: 3.2, far: -4.2 };
export const BRIDGE = { x0: -1.25, x1: 1.25, y0: -4.9, y1: 3.9, z: .16 };
export const DOOR = { x: 0, y: -10.8 }; // the slab hangs in its frame at FRONT, over a threshold two steps up
export const SILL = .24;
export const GAP = 1.32;
export const FRONT = DOOR.y + 1.1;
export const COMPASS = { x: .16 };
export const WEDGE = { x: .66 };
export const REST = { x0: -.02, x1: .98, top: .98 }; // a stump of stone under the door, and what lies on it
const FALLS = { x: -14.6, y0: -3.4, y1: 2, high: 5.2 }, DEEP = .95, LOW = .5;
const WALL = -7, RUBBLE = [[-6.3, -7.9, .7, .5, .34], [-6.1, -6.7, .5, .6, .3], [-5.5, -7.3, .44, .4, .24]];
export const HOME = { round: [-4.6, -5.9], thick: [-3.7, -7.9], flat: [-5.85, -7.3] }; // where the loose stones lie at first
const near = x => BANK.near + Math.sin(x * .33 + 1) * .55 + (noise(x * .8, 3) - .5) * .7, far = x => BANK.far + Math.sin(x * .29) * .5 + (noise(x * .8, 8) - .5) * .7;
export const river = (x, y) => y < near(x) && y > far(x);
// on the far side: a stream down the eastern edge, and a channel somebody cut from the door to the river
const brookAt = y => 6.9 + Math.sin(y * .9) * .22, CUT = 2.3;
const brook = (x, y) => y <= far(x) + .1 && y > DOOR.y && Math.abs(x - brookAt(y)) < .56, runnel = (x, y) => y <= far(x) + .1 && y > FRONT - .1 && Math.abs(x - CUT) < .32;
const wetAt = (x, y) => river(x, y) || brook(x, y) || runnel(x, y);
const trench = (x, y) => brook(x, y) ? Math.min(.72, .34 + (.56 - Math.abs(x - brookAt(y))) * 1.6) : runnel(x, y) ? .66 : 0;
const courses = y => y < -8.7 ? 4 : y < -7.9 ? 3 : y < -7 ? 1 : y < -6.1 ? 2 : 4; // how many are left standing of the wall in the west
export const SHAPE = { near, far, brook, runnel, brookAt, trench, wetAt, courses, CUT, DEEP, LOW, FALLS, WALL, RUBBLE }; // the lie of the land, for the other edition: there is one valley, however it is drawn
const BED = [70, 96, 92], TURF = [[62, 104, 66], [76, 122, 70], [92, 140, 76]], FERN = [58, 118, 72];
const MOONLIT = [[26, 62, 92], [34, 84, 112], [54, 116, 138], [138, 190, 200], [232, 246, 240]];

function pier(y) { for (const x of [-.95, .95]) R.box(x - .2, y - .22, -DEEP, x + .2, y + .22, .02, C.granite, x + y); R.box(-1.35, y - .26, -.12, 1.35, y + .26, .04, C.granite, y); }
// carved over the door: a lotus, and a line of water under it.
const LOTUS = ['..........a..........', '.........aba.........', '....aa..aabaa..aa....', '....aba.abbba.aba....', '.aa.abbaabbbaabba.aa.', '.abaabbaabbbaabbaaba.', '.abbaabbabbbabbaabba.', '..abbabbabbbabbabba..', '...aabbaabbbaabbaa...', '.....aaabbbbbaaa.....', '........aaaaa........', '.....................', '..aa...aaa...aaa..aa.', 'aa..aaa...aaa...aa..a'];
export function open() {
  const water = [], small = [], art = LOOK.art && LOOK.art.valley, stage = makeStage({ lit: LIGHT.valley, clumped: true, season: 'green', rect: { x: -170, y: -150, w: 700, h: 566 },
    ground: T.carved({ deep: (x, y) => { const e = Math.min(near(x) - y, y - far(x)); return e < 0 ? trench(x, y) : Math.min(DEEP, .3 + e * .9); }, max: DEEP, near: (x, y) => y < 5.8 && y > -6 || y > -11 && y < 0 && (x > 5.6 && x < 9 || x > 1.9 && x < 4), surface: LOW, wet: wetAt, water: { push: p => (river(p.x, p.y) ? water : small).push(p) },
      top: (stage, x, y, ix, iy, fine) => {
        if (art) return art.top(stage, x, y, ix, iy, fine, wetAt);
        const path = y > 0 ? Math.abs(x - Math.sin(y * .5) * .6) : Math.abs(x - Math.sin(y * .6) * .25), stone = Math.hypot(x, y - 3.9) < 1.7 || y < -5 && y > DOOR.y && Math.abs(x) < 1.7 || y < -4.4 && Math.abs(x - CUT) < .46 || y < -6.2 && y > -7.7 && Math.abs(x - 1.4) < .8;
        if (stone) { const row = Math.floor(y / .8), u = x / .95 + (row % 2) * .5; return T.mix(C.granite, (y / .8 - row < .08 || u - Math.floor(u) < .07 ? .62 : .84 + hash(Math.floor(u), row) * .12) + (fine - .5) * .06, ix, iy); }
        const lush = noise(x * .4, y * .4) * .7 + noise(x * 1.6, y * 1.6) * .3; if (path > .9 && fine > .35 && !wetAt(x, y)) stage.tuft(ix, iy);
        if (y < -5 && noise(x * .9 + 3, y * .9) > .66) return T.mix(C.granite, .74 + (fine - .5) * .12, ix, iy); // rock near the surface, dark with wet
        if (path < .8 + (noise(x, y) - .5) * .5) return T.mix(C.bed[2], .9 + (fine - .5) * .1, ix, iy);
        if (hash(Math.floor(x * 5), Math.floor(y * 5)) > .985) return T.mix([232, 226, 246], 1, ix, iy); // small night flowers
        return T.mix(lush > .6 ? TURF[2] : lush > .45 ? TURF[1] : TURF[0], .96 + (fine - .5) * .14, ix, iy);
      }, cut: (x, y, h, steep, onX, ix, iy, fine) => art ? art.cut(x, y, h, steep, onX, ix, iy) : T.mix(h < LOW ? C.boulder : BED, (steep ? onX ? .5 : .68 : .86) + (noise(x * 2.4, y * 2.4) - .5) * .3 + (fine - .5) * .08, ix, iy) }),
    place(stage) {
      const hole = (a, z) => Math.abs(a - DOOR.x) < 1.1 && z < 2.94;
      for (let a = -20; a < 27; a += 2) stage.put(a, DOOR.y - 10, a + 2, DOOR.y + 1.4, 7, () => T.rockFace('y', DOOR.y, a, a + 1.95, 5.4, 9, { back: 9, hole, moss: .52 }));
      for (let b = -9; b < 7; b += 2) stage.put(FALLS.x - 7, b, FALLS.x + 1.4, b + 2, 7, () => T.rockFace('x', FALLS.x, b, b + 1.95, FALLS.high + .4, 14, { back: 6, moss: .5 }));
      stage.put(DOOR.x - 2.3, DOOR.y - .6, DOOR.x + 2, DOOR.y + 3, 5.4, () => { // a cut doorway: steps, jambs, a lintel, the lotus. The slab itself moves, so it is drawn with the actors
        const y = FRONT, moss = (x, yy, z) => { if (noise(x * 2.2, yy * 2.2 + 5) > .56) R.plot(x, yy, z, shade(noise(x * 5, yy * 5) > .5 ? C.leafMid : C.leafDeep, 2)); };
        R.box(-2, -9.5, 0, 1.7, -8.6, SILL, C.granite, 2); R.box(-2.2, -8.6, 0, 1.8, -8, SILL / 2, C.granite, 8);
        for (let x = -2.2; x < 1.8; x += .045) { for (let q = -9.5; q < -8.6; q += .045) if (x > -2 && x < 1.7 && Math.abs(x) > .5) moss(x, q, SILL + .01); for (let q = -8.6; q < -8; q += .045) if (Math.abs(x) > .4) moss(x, q, SILL / 2 + .01); }
        for (const s of [-1, 1]) R.box(s * 1.3 - .22, y - .5, SILL, s * 1.3 + .22, y + .2, 2.94, C.capstone, s);
        R.box(-1.75, y - .6, 2.94, 1.75, y + .28, 3.3, C.capstone, 4); R.box(-1.75, y - .6, 3.3, 1.75, y + .1, 5.2, C.granite, 6); const cut = { a: shade(C.capstone, 4), b: shade(C.granite, 0) };
        LOTUS.forEach((row, j) => [...row].forEach((c, i) => { if (c !== '.') for (const q of [.2, .7]) for (const w of [.2, .7]) R.plot((i + q - 10.5) * .1414, y + .16, 5.12 - (j + w) * .118, cut[c]); }));
        for (let a = -1.1; a <= 1.1; a += .045) { for (let z = SILL; z < 2.94; z += .045) R.plot(a, y - .75, z, z < SILL + .2 && noise(a * 3, z * 9) > .45 ? R.rgb(38, 86, 98) : R.rgb(22, 21, 34)); for (let q = y - .75; q < y + .2; q += .045) R.plot(a, q, SILL, shade(C.granite, q < y - .2 ? 0 : 1)); }
        R.box(REST.x0, y - .32, SILL, REST.x1, y + .02, REST.top, C.granite, 12); R.boxShadow(-1.75, y - .5, 1.75, y + .3, 3.3);
      });
      stage.put(-3.5, FRONT - .3, -2.4, FRONT + .9, 1.8, () => { // his mark, on a dressed stone beside the door
        R.box(-3.3, FRONT + .1, 0, -2.6, FRONT + .5, 1.6, C.stone, 3); for (let k = 0; k < 3; k++) for (let z = .7; z < 1.25; z += .04) for (const q of [0, .05]) R.plot(-3.13 + k * .17 + (z - .7) * .14 + q, FRONT + .51, z, shade(C.red, 1)); R.boxShadow(-3.3, FRONT + .1, -2.6, FRONT + .5, 1.6);
      });
      // a retaining wall down the western side. The middle of it has come away
      for (let y = -9.6, n = 0; y < -4.9; y += .82, n++) stage.put(WALL - .6, y, WALL, y + .82, 1.7, () => { for (let k = 0; k < courses(y); k++) { const off = k % 2 * .14; R.box(WALL - .55 - (hash(n, k) - .5) * .1, y + off, k * .38, WALL + (hash(k, n) - .5) * .12, y + .76 + off, k * .38 + .35, k % 3 ? C.granite : C.capstone, n * 5 + k); } for (let q = y; q < y + .8; q += .05) if (noise(q * 2, 4) > .5) for (let p = 0; p < .3; p += .05) R.plot(WALL - p, q, courses(y) * .38 - .02, shade(C.leafMid, 2)); R.boxShadow(WALL - .55, y, WALL, y + .8, courses(y) * .38); });
      for (const [x, y, w, d, h] of RUBBLE) stage.near(x, y, .8, .7, () => { R.box(x - w / 2, y - d / 2, 0, x + w / 2, y + d / 2, h, C.granite, x * 3 + y); R.boxShadow(x - w / 2, y - d / 2, x + w / 2, y + d / 2, h); });
      stage.put(1.7, -7.7, 2.9, -6.2, .2, () => R.box(1.85, -7.6, -.06, 2.75, -6.3, .08, C.capstone, 7)); // a slab over the channel
      stage.put(BRIDGE.x0 - .3, BRIDGE.y0, BRIDGE.x1 + .3, BRIDGE.y1, 1, () => {
        for (const y of [-3, -.6, 1.8]) pier(y);
        for (let y = BRIDGE.y0, n = 0; y < BRIDGE.y1 - .1; y += 1.1, n++) for (let k = 0; k < 2; k++) R.box(k ? art ? 0 : .03 : BRIDGE.x0, y, -.02, k ? BRIDGE.x1 : art ? 0 : -.03, y + (art ? 1.1 : 1.06), BRIDGE.z, art ? art.slab : C.granite, n * 3 + k);
        if (art) art.joints(BRIDGE);
        for (let y = -4.4; y < 3.7; y += 2.35) for (const x of [BRIDGE.x0 + .08, BRIDGE.x1 - .08]) R.box(x - .13, y - .13, BRIDGE.z, x + .13, y + .13, .62, C.capstone, y + x);
      });
      const rocks = [[-7.4, 2.6, .5, 2], [6.4, -3.4, .55, 3], [11.4, 3.4, .7, 4], [4.4, -.4, .34, 5], [-9.4, -2.2, .45, 6], [-13, 5.2, 1, 7], [16.4, -4.6, 1, 8], [-4.6, .4, .3, 9]];
      for (const [x, y, k, n] of rocks) stage.near(x, y, 2.9 * k, 3.6 * k, () => L.boulders(x, y, k, n));
      for (const [k, x, y] of [['tamarind', -12.8, 8.4], ['bush', -4, 5], ['bush', 4.4, 5.2], ['coconut', 11.6, 5.8], ['tamarind', 18.4, 8.6], ['bush', -9.4, 5.4], ['bush', 9.4, 5], ['bush', 5, -9.1], ['coconutTall', -9, -8.6], ['coconut', 8.9, -7.6], ['bush', 11.4, -6], ['tamarind', 15, -10], ['bush', -10.6, -6], ['bush', -8.6, -5.6], ['tamarind', -8, -14.4], ['tamarind', 7, -14.8], ['bush', 0, -15], ['bush', 15, 4.6], ['bush', -8.6, 9.8], ['tamarind', 11, 19], ['bush', -3.6, 13], ['bush', 17, 11]]) stage.plant(k, x, y);
      stage.near(1, 12.6, 3, 4, () => L.boulders(3.4, 11.6, 1, 11)); stage.near(-3.4, 11.4, 3, 4, () => L.boulders(-3.6, 11.2, 1.1, 13));
    }, clear: (x, y) => Math.abs(x) < 1.7 && y < 5.4 && y > -9.5 || wetAt(x, y) });
  return { stage, drawAmbient(view, t, heroes) {
    R.beginAmbient(); T.drawWater(water, t, { flow: [1.7, 0], tones: MOONLIT, glint: .8, focus: [0, -.4] }); T.drawWater(small, t, { flow: [0, 1.2], tones: MOONLIT, glint: .72, along: 'y', focus: [0, -.4] }); inSeason('green', () => stage.drawGrass(t)); stage.drawTrees(t, heroes); R.endAmbient();
    FX.fall(q => [FALLS.x + 1, FALLS.y0 + (FALLS.y1 - FALLS.y0) * q], FALLS.y1 - FALLS.y0, -LOW, FALLS.high, t, { tones: art ? art.falls : MOONLIT });
    FX.mist(t, { colour: [170, 196, 214], amount: art ? .3 : .5, top: .9, where: misty });
  } };
}
const misty = R.remember({ x: -170, y: -150, w: 700, h: 566 }, (ix, iy) => { const g = R.unproject(ix, iy); return R.clamp((-5 - g.x) / 7, 0, 1) * (g.y > -7 && g.y < 6 ? 1 : .3) + (g.y > far(g.x) - 1 && g.y < near(g.x) + 1 ? .35 : 0); }); // where it hangs
export const people = () => ({});
// the three loose stones. Each is itself wherever it is: on the ground, in his arms, on the rest
export function drawStone(id, x, y, z, turn = 0) {
  if (id === 'round') { R.sphere(x, y, z + .3, .31, C.boulder); const a = turn * 3; for (const q of [0, 2.1, 4.2]) R.plot(x + Math.cos(a + q) * .2 + .12, y + Math.sin(a + q) * .1 + .2, z + .36 + Math.sin(a + q) * .16, shade(C.boulder, 1)); }
  if (id === 'thick') { R.box(x - .42, y - .32, z, x + .36, y + .32, z + .68, C.granite, 9); R.sphere(x + .2, y + .1, z + .6, .28, C.granite, 'rough'); }
  if (id === 'flat') R.box(x - .46, y - .26, z, x + .4, y + .22, z + .29, C.capstone, 15);
  R.castShadow(x, y, z + .1, id === 'flat' ? .3 : .36);
}
function drawDoor(S, t) {
  const low = GAP - S.drop, y = FRONT - .2;
  for (let a = -1.08; a <= 1.08; a += .045) for (let z = low; z < 2.96; z += .045) { const u = z - low; R.plot(a, y, z, shade(C.granite, u < .05 ? 4 : u < .12 ? 0 : Math.abs(u - .72) < .04 || Math.abs(Math.abs(a) - .8) < .03 ? 0 : 1 + (noise(a * 3, u * 3) > .6 ? 1 : 0))); }
  for (let a = -1.08; a <= 1.08; a += .045) for (let q = -.6; q < -.2; q += .06) R.plot(a, FRONT + q, low, R.rgb(30, 28, 42)); // its underside
  if (S.has) { // the compass, standing on its edge between the slab and the rest
    const x = COMPASS.x + S.tug * .06, cy = FRONT - .02 + S.tug * .3, z = REST.top + .17; for (let q = -.18; q <= .18; q += .035) for (let w = -.18; w <= .18; w += .035) { const r = Math.hypot(q, w); if (r < .185) R.plot(x + q, cy, z + w, shade(C.brass, r > .13 ? 2 : w > q ? 4 : 3)); }
    for (const w of [-.05, 0, .05]) R.plot(x + .2, cy, z + w, R.rgb(236, 240, 248));
  }
  if (S.held) drawStone('flat', WEDGE.x, FRONT - .1 + (S.slide || 0), REST.top - .01);
}
export function drawActors(S, t) {
  T.hanging(-1.2, 1.2, 10.9, .5, 3.6, t, .75); T.hanging(-1.72, -1.1, FRONT + .32, 1.5, 3.4, t, .1); T.hanging(1.3, 1.9, FRONT + .32, .9, 3.5, t + 4, .1); T.hanging(4.2, 6, DOOR.y + 1.15, 1.4, 4.6, t + 2, 0);
  R.still('door', `${S.drop} ${S.has} ${S.tug} ${S.held} ${S.slide}`, () => drawDoor(S, t));
  for (const id of Object.keys(HOME)) { const m = S.moving && S.moving.id === id ? S.moving : null; if (m || S.hands !== id && !(id === 'flat' && S.held)) { const at = m ? [m.x, m.y, m.z, m.turn] : [...S.stones[id], 0]; R.still('stone ' + id, at.join(), () => drawStone(id, ...at)); } }
}
// what he has in his arms, drawn with him so that it travels as smoothly as he does
export const carry = (S, player) => { if (S.hands && !(S.moving && S.moving.id === S.hands)) { const [a, b] = player.hands; drawStone(S.hands, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2 - .12); } };
export function over(S, t) {
  const quiet = LOOK.art; if (!quiet) for (const y of [-3, -.6, 1.8]) FX.rings(1.25, y, -LOW, t + y, .9, { on: river, reach: .7, light: MOONLIT }); // the current round the piers
  if (!quiet) FX.rings(4.9, -.2, -LOW, t, .8, { on: river, reach: .9, light: MOONLIT }); FX.rings(CUT, far(CUT) + .5, -LOW, t, .7, { on: river, reach: .6, light: MOONLIT }); FX.rings(brookAt(-4.6), -4.1, -LOW, t, .6, { on: river, reach: .8, light: MOONLIT });
  FX.drip(-1.6, FRONT + .4, 2.9, SILL, t, 2.9, { on: () => false, light: MOONLIT }); FX.drip(4.9, DOOR.y + 1.3, 3.4, 0, t + 1, 3.7, { on: () => false, light: MOONLIT }); FX.drip(1.5, FRONT + .4, 2.6, .1, t + 2, 4.3, { on: () => false, light: MOONLIT });
  const low = GAP - S.drop;
  if (S.dust > 0) for (let k = 0; k < 34; k++) { const u = (t * 1.6 + hash(k, 1)) % 1, a = -1 + hash(k, 2) * 2, fall = k % 3 ? low + .1 : 2.9; FX.mote(a + Math.sin(k) * u * .1, FRONT - .05 + u * .16, SILL + (fall - SILL) * (1 - u * u), k % 4 ? [178, 168, 160] : [120, 112, 116], S.dust * (1 - u * .4)); }
  for (let a = -1; a <= 1; a += .07) if (noise(a * 4, t * .8) > .5) FX.mote(a, FRONT + .2 + hash(a * 50, 2) * .5, SILL + .02, [92, 156, 168], .35 * (low - SILL)); // light off the water inside, spilling out through the gap
  if (S.has) { const u = (t % 3.2) / .55, p = [COMPASS.x + S.tug * .1, FRONT + .02 + S.tug * .3, REST.top + .2]; for (let q = 0; q < 6; q++) FX.mote(p[0] - .1 + q * .05, FRONT + .24 + (q % 2) * .06, SILL + .02, [206, 158, 74], .5); if (u < 1) for (const [a, b] of [[0, 0], [.1, 0], [-.1, 0], [0, .1], [0, -.1], [.2, 0], [-.2, 0], [0, .2], [0, -.2]]) if (Math.hypot(a, b) < Math.sin(u * 3.14) * .26) FX.mote(p[0] + a * .7, p[1] + .1 - a * .7, p[2] + b, [255, 244, 196]); }
}
export function light(S, t) {
  const door = R.project(DOOR.x, DOOR.y + 1.4, 3.6);
  R.grade(LOOK.light ? LIGHT.valley.grade : [.72, .82, .98], [{ x: door.sx, y: door.sy, r: 52, mul: [1.06, 1.1, 1.16] }, ...N.carried(S, t, 48)]);
  N.lanternFlame(S, t); FX.fireflies([-12, 3.6, 15, 12], LOOK.art ? 7 : 20, t, 5); FX.fireflies([-9, -9, 12, -4.8], LOOK.art ? 4 : 14, t, 6);
}
export const NIGHT = true; // dark enough for his lighter shirt
export const DUST = [150, 140, 120];
export const underfoot = (x, y) => y < 5.4 && Math.abs(x) < 1.7 || y < -6.2 && y > -7.7 && Math.abs(x - 2) < 1 ? 'stone' : 'earth';
const circle = (x, y, r, id) => ({ x, y, r, id });
export const colliders = [circle(3.4, 11.6, 1.7, 'rock'), circle(-3.6, 11.2, 1.8, 'rock'), circle(-4, 5, .5, 'bush'), circle(4.4, 5.2, .5, 'bush'), circle(-9.4, 5.4, .5, 'bush'), circle(9.4, 5, .5, 'bush'), circle(5, -9.1, .5, 'bush'), { x0: CUT - .24, y0: -9.8, x1: CUT + .24, y1: -7.75, id: 'channel' }, { x0: CUT - .24, y0: -6.15, x1: CUT + .24, y1: -4, id: 'channel' }, { x0: -3.3, y0: FRONT + .1, x1: -2.6, y1: FRONT + .5, id: 'mark' }, ...RUBBLE.map(([x, y, w]) => circle(x, y, w * .45, 'rubble'))];
export const beyond = (x, y) => y < far(x) - .35 && y > DOOR.y + 1.95 && x > WALL + .4 && x < 6.1;
// may a stone be left here? Never where it could be lost, or be in the way
export const mayLie = (x, y) => beyond(x, y) && y < -5.5 && y > -7.95 && x > -6 && x < 1.6 && (Math.abs(x) > 1.3 || y < -6.3) && (x < -2.2 || y > -7.3) && !RUBBLE.some(q => Math.hypot(x - q[0], y - q[1]) < .7);
export const inBounds = (x, y) => y > near(x) + .35 && y < 10.2 - Math.max(0, Math.abs(x) - 5) * .3 && x > -10.6 && x < 10.8 || Math.abs(x) < BRIDGE.x1 - .42 && y > -6 && y < 5 || beyond(x, y);
export const turnBack = (x, y) => x > 5.4 && y < -4 ? 'brook' : x < -6 && y < -4 ? 'wall' : y > 9.4 && Math.abs(x) < 2 ? 'back' : Math.abs(x) > 10 ? 'bank' : null;
export const GRID = { x: -11, y: -9.25, nx: 89, ny: 80 };
export const ENTRIES = { roots: { x: 0, y: 9.3, yaw: -Math.PI / 2 }, door: { x: -.5, y: -8.3, yaw: Math.PI / 2 } };
// how high the ground is under his feet
export const level = (x, y) => Math.abs(x) < BRIDGE.x1 && y > -5.4 ? BRIDGE.z * R.ease(R.clamp((BRIDGE.y1 + .3 - y) / .4, 0, 1)) * R.ease(R.clamp((y - BRIDGE.y0 + .3) / .4, 0, 1)) : x > -2.2 && x < 1.8 ? SILL / 2 * (R.ease(R.clamp((-7.9 - y) / .2, 0, 1)) + R.ease(R.clamp((-8.5 - y) / .2, 0, 1))) : 0;

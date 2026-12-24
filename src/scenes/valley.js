// Scene 05, the hidden valley by moonlight. A river across the picture, a granite bridge, and a carved door beyond it.
// Everything here is green: it is the only place that has water. Story logic is in valley-story.js.
import { PALETTE as C, inSeason } from '../config.js';
import * as R from '../renderer.js';
import * as L from '../countryside.js';
import * as N from '../night.js';
import * as T from '../terrain.js';
import * as FX from '../effects.js';
import { makeStage } from '../stage.js';
const { noise, hash, shade } = R;

export const BANK = { near: 3.2, far: -4.2 };
export const BRIDGE = { x0: -1.25, x1: 1.25, y0: -4.9, y1: 3.9, z: .16 };
export const DOOR = { x: 0, y: -9.4 };
const FALLS = { x: -14.6, y0: -3.4, y1: 2, high: 5.2 }, DEEP = .95, LOW = .5;
const near = x => BANK.near + Math.sin(x * .33 + 1) * .55 + (noise(x * .8, 3) - .5) * .7, far = x => BANK.far + Math.sin(x * .29) * .5 + (noise(x * .8, 8) - .5) * .7;
export const river = (x, y) => y < near(x) && y > far(x);
const BED = [70, 96, 92], TURF = [[62, 104, 66], [76, 122, 70], [92, 140, 76]], FERN = [58, 118, 72];
const MOONLIT = [[26, 62, 92], [34, 84, 112], [54, 116, 138], [138, 190, 200], [232, 246, 240]];

function pier(y) { for (const x of [-.95, .95]) R.box(x - .2, y - .22, -DEEP, x + .2, y + .22, .02, C.granite, x + y); R.box(-1.35, y - .26, -.12, 1.35, y + .26, .04, C.granite, y); }
// carved over the door: a lotus, and a line of water under it.
const LOTUS = ['..........a..........', '.........aba.........', '....aa..aabaa..aa....', '....aba.abbba.aba....', '.aa.abbaabbbaabba.aa.', '.abaabbaabbbaabbaaba.', '.abbaabbabbbabbaabba.', '..abbabbabbbabbabba..', '...aabbaabbbaabbaa...', '.....aaabbbbbaaa.....', '........aaaaa........', '.....................', '..aa...aaa...aaa..aa.', 'aa..aaa...aaa...aa..a'];
export function open() {
  const water = [], stage = makeStage({ season: 'green', rect: { x: -170, y: -150, w: 700, h: 566 },
    ground: T.carved({ deep: (x, y) => { const e = Math.min(near(x) - y, y - far(x)); return e < 0 ? 0 : Math.min(DEEP, .3 + e * .9); }, max: DEEP, near: (x, y) => y < 5.8 && y > -6, surface: LOW, wet: river, water,
      top: (stage, x, y, ix, iy, fine) => {
        const path = y > 0 ? Math.abs(x - Math.sin(y * .5) * .6) : Math.abs(x - Math.sin(y * .6) * .25), stone = Math.hypot(x, y - 3.9) < 1.7 || y < -5 && y > -9.4 && Math.abs(x) < 1.7;
        if (stone) { const row = Math.floor(y / .8), u = x / .95 + (row % 2) * .5; return T.mix(C.granite, (y / .8 - row < .08 || u - Math.floor(u) < .07 ? .62 : .84 + hash(Math.floor(u), row) * .12) + (fine - .5) * .06, ix, iy); }
        const lush = noise(x * .4, y * .4) * .7 + noise(x * 1.6, y * 1.6) * .3; if (path > .9 && fine > .35) stage.tuft(ix, iy);
        if (path < .8 + (noise(x, y) - .5) * .5) return T.mix(C.bed[2], .9 + (fine - .5) * .1, ix, iy);
        if (hash(Math.floor(x * 5), Math.floor(y * 5)) > .985) return T.mix([232, 226, 246], 1, ix, iy); // small night flowers
        return T.mix(lush > .6 ? TURF[2] : lush > .45 ? TURF[1] : TURF[0], .96 + (fine - .5) * .14, ix, iy);
      }, cut: (x, y, h, steep, onX, ix, iy, fine) => T.mix(h < LOW ? C.boulder : BED, (steep ? onX ? .5 : .68 : .86) + (noise(x * 2.4, y * 2.4) - .5) * .3 + (fine - .5) * .08, ix, iy) }),
    place(stage) {
      const hole = (a, z) => Math.abs(a - DOOR.x) < 1.1 && z < 2.7;
      for (let a = -20; a < 27; a += 2) stage.put(a, DOOR.y - 10, a + 2, DOOR.y + 1.4, 7, () => T.rockFace('y', DOOR.y, a, a + 1.95, 5.4, 9, { back: 9, hole, moss: .52 }));
      for (let b = -9; b < 7; b += 2) stage.put(FALLS.x - 7, b, FALLS.x + 1.4, b + 2, 7, () => T.rockFace('x', FALLS.x, b, b + 1.95, FALLS.high + .4, 14, { back: 6, moss: .5 }));
      stage.put(DOOR.x - 2, DOOR.y - .6, DOOR.x + 2, DOOR.y + 2.2, 5, () => { // a cut doorway: jambs, a lintel, the lotus, and a shut slab
        const y = DOOR.y + 1.1; for (const s of [-1, 1]) { R.box(s * 1.3 - .22, y - .5, 0, s * 1.3 + .22, y + .2, 2.7, C.capstone, s); }
        R.box(-1.75, y - .6, 2.7, 1.75, y + .28, 3.1, C.capstone, 4); R.box(-1.75, y - .6, 3.1, 1.75, y + .1, 5, C.granite, 6); const cut = { a: shade(C.capstone, 4), b: shade(C.granite, 0) };
        LOTUS.forEach((row, j) => [...row].forEach((c, i) => { if (c !== '.') for (const q of [.2, .7]) for (const w of [.2, .7]) R.plot((i + q - 10.5) * .1414, y + .16, 4.92 - (j + w) * .118, cut[c]); }));
        for (let a = -1.1; a <= 1.1; a += .045) for (let z = 0; z < 2.7; z += .045) R.plot(a, y - .2, z, z < .32 ? R.rgb(26, 24, 36) : shade(C.granite, Math.abs(z - 1.5) < .04 || Math.abs(Math.abs(a) - .8) < .03 ? 0 : 1 + (noise(a * 3, z * 3) > .6 ? 1 : 0)));
        R.boxShadow(-1.75, y - .5, 1.75, y + .3, 3.1);
      });
      stage.put(BRIDGE.x0 - .3, BRIDGE.y0, BRIDGE.x1 + .3, BRIDGE.y1, 1, () => {
        for (const y of [-3, -.6, 1.8]) pier(y);
        for (let y = BRIDGE.y0, n = 0; y < BRIDGE.y1 - .1; y += 1.1, n++) for (let k = 0; k < 2; k++) R.box(k ? .03 : BRIDGE.x0, y, -.02, k ? BRIDGE.x1 : -.03, y + 1.06, BRIDGE.z, C.granite, n * 3 + k);
        for (let y = -4.4; y < 3.7; y += 2.35) for (const x of [BRIDGE.x0 + .08, BRIDGE.x1 - .08]) R.box(x - .13, y - .13, BRIDGE.z, x + .13, y + .13, .62, C.capstone, y + x);
      });
      const rocks = [[-7.4, 2.6, .5, 2], [6.4, -3.4, .55, 3], [11.4, 3.4, .7, 4], [4.4, -.4, .34, 5], [-9.4, -2.2, .45, 6], [-13, 5.2, 1, 7], [16.4, -4.6, 1, 8], [-4.6, .4, .3, 9]];
      for (const [x, y, k, n] of rocks) stage.near(x, y, 2.9 * k, 3.6 * k, () => L.boulders(x, y, k, n));
      for (const [k, x, y] of [['tamarind', -12.8, 8.4], ['bush', -4, 5], ['bush', 4.4, 5.2], ['coconut', 11.6, 5.8], ['tamarind', 18.4, 8.6], ['bush', -9.4, 5.4], ['bush', 9.4, 5], ['bush', 3.8, -6.6], ['bush', -3.8, -6.4], ['coconutTall', -7.4, -6.6], ['coconut', 7.6, -7], ['bush', 11.4, -6], ['tamarind', 15, -10], ['bush', -10.6, -6], ['tamarind', -8, -13], ['tamarind', 7, -13.4], ['bush', 0, -13.6], ['bush', 15, 4.6], ['bush', -8.6, 9.8], ['tamarind', 11, 19], ['bush', -3.6, 13], ['bush', 17, 11]]) stage.plant(k, x, y);
      stage.near(1, 12.6, 3, 4, () => L.boulders(3.4, 11.6, 1, 11)); stage.near(-3.4, 11.4, 3, 4, () => L.boulders(-3.6, 11.2, 1.1, 13));
    }, clear: (x, y) => Math.abs(x) < 1.7 && y < 5.4 && y > -9 });
  return { stage, drawAmbient(view, t, heroes) {
    R.beginAmbient(); T.drawWater(water, t, { flow: [1.7, 0], tones: MOONLIT, glint: .8 }); inSeason('green', () => stage.drawGrass(t)); stage.drawTrees(t, heroes); R.endAmbient();
    FX.fall(q => [FALLS.x + 1, FALLS.y0 + (FALLS.y1 - FALLS.y0) * q], FALLS.y1 - FALLS.y0, -LOW, FALLS.high, t, { tones: MOONLIT });
    FX.mist(t, { colour: [170, 196, 214], amount: .5, top: .9, where: (ix, iy) => { const g = R.unproject(ix, iy); return R.clamp((-5 - g.x) / 7, 0, 1) * (g.y > -7 && g.y < 6 ? 1 : .3) + (g.y > far(g.x) - 1 && g.y < near(g.x) + 1 ? .35 : 0); } });
  } };
}
export const people = () => ({});
export function drawActors(S, t) { T.hanging(-1.2, 1.2, 10.9, .5, 3.6, t, .75); }
export function over(S, t) {
  for (const y of [-3, -.6, 1.8]) FX.rings(1.25, y, -LOW, t + y, .9, { on: river, reach: .7, light: MOONLIT }); // the current round the piers
  FX.rings(4.9, -.2, -LOW, t, .8, { on: river, reach: .9, light: MOONLIT });
}
export function light(S, t) {
  const door = R.project(DOOR.x, DOOR.y + 1.4, 3.6);
  R.grade([.72, .82, .98], [{ x: door.sx, y: door.sy, r: 46, mul: [1.06, 1.1, 1.16] }, ...N.carried(S, t, 48)]);
  N.lanternFlame(S, t); FX.fireflies([-12, 3.6, 15, 12], 20, t, 5); FX.fireflies([-9, -8.4, 12, -4.6], 14, t, 6);
}
export const DUST = [150, 140, 120];
export const underfoot = (x, y) => y < 5.4 && Math.abs(x) < 1.7 ? 'stone' : 'earth';
const circle = (x, y, r, id) => ({ x, y, r, id });
export const colliders = [circle(3.4, 11.6, 1.7, 'rock'), circle(-3.6, 11.2, 1.8, 'rock'), circle(-4, 5, .5, 'bush'), circle(4.4, 5.2, .5, 'bush'), circle(-9.4, 5.4, .5, 'bush'), circle(9.4, 5, .5, 'bush')];
export const FAR = -1.6; // as far over the bridge as he goes for now
export const inBounds = (x, y) => y > near(x) + .35 && y < 10.2 - Math.max(0, Math.abs(x) - 5) * .3 && x > -10.6 && x < 10.8 || Math.abs(x) < BRIDGE.x1 - .42 && y > FAR && y < 5;
export const turnBack = (x, y) => y < FAR + .4 ? 'far' : y > 9.4 && Math.abs(x) < 2 ? 'back' : Math.abs(x) > 10 ? 'bank' : null;
export const GRID = { x: -11, y: -1.75, nx: 89, ny: 50 };
export const ENTRIES = { roots: { x: 0, y: 9.3, yaw: -Math.PI / 2 } };

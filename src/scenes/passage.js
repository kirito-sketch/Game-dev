// Scene 07, the dry passage. A granite hall cut to carry water under the hill: a channel down the middle, dry, going through a
// broken arch; on this side a little water by the wall; beyond the arch, in the moonlight, an old feeder gate and its wheel.
// The way in is through the west wall. Story logic is in passage-story.js; how water behaves is in water.js.
import { PALETTE as C, PEOPLE } from '../config.js';
import * as R from '../renderer.js';
import * as L from '../countryside.js';
import * as N from '../night.js';
import * as T from '../terrain.js';
import * as FX from '../effects.js';
import * as W from '../waterworks.js';
import { newPerson } from '../characters.js';
import { makeStage } from '../stage.js';
import { makeWater, BRIM, DEPTH } from '../water.js';
import { print } from './cave.js';
const { noise, hash, shade, clamp } = R;

const RECT = { x: -250, y: -190, w: 860, h: 640 }, X0 = -9.5, X1 = 12, Y0 = -4.6, Y1 = 4.5;
const GRANITE = [146, 138, 138], DARK = [50, 43, 60], MOSS = [48, 98, 66], LIME = [196, 190, 178], ROCK = [122, 114, 126], HILL = [84, 76, 94];
export const WHEEL = [5.1, -2.5], RELIEF = { x: -2.4, z: 1.65 }, ROAD = .9, ARCH = { x0: 2.6, x1: 3.3, y0: -.95, y1: 2.55 }, DOOR = [-2.7, -.75], WAY = [9.3, 11.1], MARKS = [8.1, Y0 + .05];
const HOLES = [[-7.2, 2.75], [-2.4, 3.05], [6.4, 2.95]]; // where the moon gets in

/* ---------- the water ---------- */
export const net = makeWater({
  channels: {
    rill: { path: [[-9.3, 1.1], [-6.2, 1.1]], width: .8 }, basin: { path: [[-6.2, 1.1], [-4.8, 1.1]], width: 2 }, over: { path: [[-5.5, 1.1], [-5.5, 4.9]], width: .7 },
    road: { path: [[-3.55, ROAD], [6.4, ROAD]], width: .8 }, feeder: { path: [[6.4, -4.3], [6.4, ROAD]], width: .8 }, on: { path: [[6.4, ROAD], [10.2, ROAD], [10.2, -5]], width: .8 },
  },
  springs: [{ id: 'west', on: ['rill', 0] }, { id: 'hill', on: ['feeder', 0] }], outlets: [['over', 3.8], ['on', 9.7]],
  falls: [{ id: 'sill', from: ['road', 0], to: ['basin', 1.4] }], // the old channel ends a hand above the basin, and never fills from it
  gates: [{ id: 'feeder', ways: [['feeder', 1.35]] }],
});
export const bed = W.makeBed(net, RECT);
const inside = (x, y) => x > X0 && x < X1 && y > Y0 && y < Y1, given = (x, y) => { let d = 9; for (const id of ['rill', 'basin', 'over']) { const r = net.reach[id]; for (let i = r.first; i <= r.last; i += 2) { const c = net.cells[i]; d = Math.min(d, Math.hypot(x - c.x, y - c.y) - c.half); } } return Math.min(d, Math.hypot(x - 6.4, (y + 3.7) * .8) - .5); }; // how far from anything that has had water lately: moss goes no further

/* ---------- what is cut into the stone ---------- */
const LOTUS = ['..........a..........', '.........aba.........', '....aa..aabaa..aa....', '....aba.abbba.aba....', '.aa.abbaabbbaabba.aa.', '.abaabbaabbbaabbaaba.', '.abbaabbabbbabbaabba.', '..abbabbabbbabbabba..', '...aabbaabbbaabbaa...', '.....aaabbbbbaaa.....', '........aaaaa........'];
const lotus = (x, y, z, k = .1, ramp = C.granite) => LOTUS.forEach((row, j) => [...row].forEach((c, i) => { if (c !== '.') for (const q of [.25, .75]) for (const w of [.25, .75]) R.plot(x + (i + q - 10.5) * k, y, z + (5.5 - j - w) * k, shade(ramp, c === 'a' ? 4 : 0)); }));
// the same passage, with water in it: the arch, the wheel with its gate, and the channel running from one to the other
const CARVED = [
  '..aaaaaaaaaaaaaaaaaaaaaaaaaaaaa..', '.a.............................a.', 'a...........................aa..a', 'a..........aaaaaaa.........a..a.a', 'a........aabbbbbbbaa.......a.aa.a', 'a.......abb.......bba.....aa.aa.a', 'a......ab...........ba....a.aa..a',
  'a......ab...........ba...aaaaa..a', 'a......ab...........ba...ab.ba..a', 'a......ab...........ba...ab.ba..a', 'a..w...ab..w.....w..ba.w.ab.ba..a', 'a.wwwwwwwwwwwwwwwwwwwwwwwwwwwa..a', 'aww..ww..ww..ww..ww..ww..ww.....a', 'a..ww..ww..ww..ww..ww..ww..ww...a', 'a.wwwwwwwwwwwwwwwwwwwwwwwwwwww..a', '.a.............................a.', '..aaaaaaaaaaaaaaaaaaaaaaaaaaaaa..'];
function relief() {
  const { x, z } = RELIEF, k = .1, y = Y0 + .42; R.box(x - 1.85, Y0, .45, x + 1.85, y, 2.85, C.granite, 9); R.box(x - 2, Y0, .28, x + 2, y + .1, .46, C.granite, 3);
  CARVED.forEach((row, j) => [...row].forEach((c, i) => { if (c !== '.') for (const q of [.25, .75]) for (const w of [.25, .75]) R.plot(x + (i + q - 16.5) * k, y + .02, z + .22 + (8.5 - j - w) * k * 1.12, c === 'w' ? R.rgb(...(j % 2 ? [92, 148, 146] : [66, 112, 120])) : shade(C.granite, c === 'a' ? 4 : 0)); })); // a little of the old blue is left in the water
}
// courses of dressed stone. hole(a, z): nothing there
function wall(side, at, a0, a1, high, { hole = () => false, seed = 0 } = {}) {
  R.face(side, at, a0, a1, 0, high, (a, z) => {
    if (hole(a, z)) return null; const row = Math.floor(z / .62), u = a / 1.35 + (row % 2) * .5 + seed, seam = z / .62 - row < .07 || u - Math.floor(u) < .035, edge = z > high - .12 - noise(a * 2, seed) * .4;
    if (edge && noise(a * 3, z * 3 + seed) > .62) return null; const block = hash(Math.floor(u) + row * 7, seed + 3), v = (side === 'y' ? 2.7 : 1.7) + (block - .5) * .8 + (noise(a * 3, z * 3) - .5) * 1.1 - (seam ? 1.5 : 0) - (z < .3 ? .5 : 0);
    if (z < .95 && z > .82 && noise(a * 1.4, seed) > .3) return R.rgb(...LIME.map(c => c * (side === 'y' ? .8 : .56))); // the height it used to stand at
    return shade(ROCK, clamp(Math.floor(v), 0, 4));
  });
}
const archway = (a0, a1, h) => (a, z) => { const m = (a0 + a1) / 2, r = (a1 - a0) / 2; return a > a0 && a < a1 && (z < h - r || Math.hypot(a - m, z - h + r) < r); };
const inDoor = archway(DOOR[0], DOOR[1], 2.35), inWay = archway(WAY[0], WAY[1], 2.4);
function surround(side, at, a0, a1, h) { // dressed stones round an opening, with the dark behind them
  const put = (a, q, z, c) => side === 'y' ? R.plot(a, at + q, z, c) : R.plot(at + q, a, z, c), hole = archway(a0, a1, h), m = (a0 + a1) / 2, r = (a1 - a0) / 2;
  for (let a = a0; a < a1; a += .045) for (let z = 0; z < h; z += .045) if (hole(a, z)) put(a, -.9, z, R.rgb(20, 17, 30));
  for (let a = a0 - .34; a <= a1 + .34; a += .045) for (let z = 0; z < h + .34; z += .045) { if (hole(a, z)) continue; const d = z < h - r ? Math.abs(a - m) - r : Math.hypot(a - m, z - h + r) - r; if (d > .32) continue; const t = z < h - r ? z / .5 : Math.atan2(z - h + r, a - m) * 3; put(a, .1, z, shade(C.granite, d < .06 ? 4 : t - Math.floor(t) < .1 ? 0 : side === 'y' ? 3 : 2)); }
  for (let q = -.9; q < .1; q += .045) for (let z = 0; z < h - r; z += .045) put(a0, q, z, shade(C.granite, side === 'y' ? 1 : 2)); // the reveal
}
// the arch over the channel. Its southern half has come down
function brokenArch() {
  const { x0, x1, y0, y1 } = ARCH, m = (y0 + y1) / 2, r = (y1 - y0) / 2, foot = 1.15, end = 1.95;
  for (let k = 0, y = Y0; y < y0; k++, y += 1.22) for (let j = 0; j < 5; j++) R.box(x0 + (j % 2) * .03, y, j * .62, x1 - (j % 2) * .03, Math.min(y0, y + 1.2), j * .62 + .6, C.granite, k * 5 + j);
  R.box(x0 - .08, Y0, 3.1, x1 + .08, y0 + .1, 3.32, C.capstone, 4); R.box(x0 - .1, y0 - .5, foot - .16, x1 + .1, y0 + .1, foot, C.capstone, 8);
  for (let a = 0; a < end; a += .012) { const c = -Math.cos(a), s = Math.sin(a), seam = (a * 4.2) % 1 < .07; for (let q = r; q < r + .52; q += .045) R.plot(x1, m + c * q, foot + s * q, shade(C.granite, seam ? 0 : q < r + .09 ? 4 : 2)); for (let x = x0; x <= x1; x += .045) R.plot(x, m + c * (r + .52), foot + s * (r + .52), shade(C.granite, seam ? 1 : 3)); if (a % .15 < .012) R.castShadow((x0 + x1) / 2, m + c * r, foot + s * r, .36); }
  for (let x = x0; x <= x1; x += .045) for (let q = r; q < r + .52 - noise(x * 4, 1) * .12; q += .045) R.plot(x, m - Math.cos(end) * q, foot + Math.sin(end) * q, shade(C.granite, noise(x * 5, q * 5) > .5 ? 4 : 2)); // where it broke
  R.box(x0, y1, 0, x1, Y1, .62, C.granite, 2); R.box(x0 + .04, y1 + .1, .62, x1 - .05, y1 + 1.05, 1.15, C.granite, 7);
  for (const [x, y, w, h, n] of [[1.5, 3.35, .7, .42, 1], [3.9, 3.5, .8, .4, 2], [4.75, 2.85, .5, .3, 3], [2, 2.75, .42, .26, 4]]) { R.box(x, y, 0, x + w, y + w * .7, h, C.granite, n * 4); R.boxShadow(x, y, x + w, y + w * .7, h); }
  for (let z = .1; z < .55; z += .045) for (let y = y0 - .02; y > y0 - 1.6; y -= .045) if (noise(y * 2, z * 3) > .35 + z * .6) R.plot(x1 + .02, y, z, shade([104, 122, 116], 2)); R.boxShadow(x0, Y0, x1, y0, 3.1); // the stain, up the side of it
  for (let k = 0; k < 4; k++) for (let y = y0 - 1.3 + (k % 2) * .2; y < y0 - .25; y += .045) R.plot(x1 + .03, y, .72 + k * .34, shade(LIME, 3)); // four lines, one above another
}
const PILLARS = [[1.35, -3.3, 2.5, .36], [-7.9, 3.4, 1.25, .36], [7.9, 3.3, .8, .36], [8.9, -2.9, 2.9, .34]];
function pillar(x, y, h, r) { // round, on a square foot, with a flower cut into the base. Broken off at h
  R.box(x - .5, y - .5, 0, x + .5, y + .5, .34, C.granite, x * 3); lotus(x, y + .52, .18, .03); R.drum(x, y, r, .34, h, C.granite, (a, z, lv) => { const band = Math.abs(z - .85) < .05 || Math.abs(z - 1.02) < .03 || Math.abs(z - 2.1) < .06; return shade(C.granite, clamp(lv + (band ? 1 : 0) - (Math.floor(a * 6) % 2 && z < .8 ? 1 : 0) - (z > h - .12 && noise(a * 3, h) > .5 ? 2 : 0), 0, 4)); }, false); for (let z = 0; z < h; z += .3) R.castShadow(x, y, z, r + .04);
}
const ROOTS = [[-6.6, .5, 7], [-5.9, .28, 3], [.9, .34, 5], [1.5, .22, 9], [7.6, .3, 2]]; // banyan roots: down the wall, and out over the floor
function roots() {
  for (const [x, r, n] of ROOTS) { let a = [x, Y0 + .2, 4.3]; for (let k = 1; k <= 9; k++) { const u = k / 9, b = [x + (noise(k * .7, n) - .5) * 1.1, Y0 + .24 + (k > 7 ? (k - 7) * .22 : 0), 4.3 * (1 - u) + .06]; R.capsule(a, b, r * (.55 - u * .2), r * (.55 - (u + .11) * .2), C.bark, 'solid'); a = b; }
    for (const s of [-1, 1]) { let p = [a[0], a[1], .06]; for (let k = 1; k < 7; k++) { const q = [p[0] + s * (.16 + noise(k, n) * .24), p[1] + .2 + noise(k * 2, n + 4) * .16, .05]; R.capsule(p, q, r * .26 * (1 - k * .1), r * .24 * (1 - k * .12), C.bark, 'solid'); p = q; } } }
}
/* ---------- the place ---------- */
export function open() {
  const hole = (a, z) => HOLES.some(([x, h]) => Math.abs(a - x) < .3 && Math.abs(z - h) < .24) || inWay(a, z) || Math.abs(a - 6.4) < .4 && z < .62, west = (a, z) => inDoor(a, z) || Math.abs(a - 1.1) < .36 && z < .5;
  const stage = makeStage({ rect: RECT,
    ground: T.carved({ deep: bed.deep, max: DEPTH, near: bed.near,
      top: (stage, x, y, ix, iy, fine) => {
        if (!inside(x, y)) return T.mix(DARK, .8 + noise(x * .5, y * .5) * .32 + (fine - .5) * .12, ix, iy);
        bed.note(ix, iy, x, y, 0); const e = bed.off(x, y), row = Math.floor(y / 1.3), u = x / 1.9 + row % 2 * .5, seam = Math.abs(y / 1.3 - Math.round(y / 1.3)) < .035 || Math.abs(u - Math.round(u)) < .024, d = given(x, y), n = noise(x * 1.1 + 4, y * 1.1);
        if (d < 1.15 && e > .16 && n + (1.15 - d) * .34 > .86) return T.mix(MOSS, .78 + fine * .32, ix, iy);
        const old = e > .2 && e < .62 && x > -3.4 && noise(x * .9, y * 2.4) > .42 + (e - .2) * .5; // lime left along the dry channel, thickest towards the arch
        if (Math.hypot(x - 6.4, (y + 2.6) * .75) < 1.15 + n * .5 && e > 0) return T.mix(GRANITE, (e < .22 ? .74 : .58) + (fine - .5) * .08, ix, iy); // damp, below the gate
        if (old) return T.mix(LIME, .74 + (fine - .5) * .1, ix, iy);
        return T.mix(GRANITE, (e < .2 ? 1 : seam ? .6 : .82) + (hash(Math.floor(u + .5), row) - .5) * .1 + (noise(x * .8, y * .8) - .5) * .2 + (e >= .2 && e < .27 ? -.2 : 0) + (fine - .5) * .08, ix, iy);
      },
      cut: (px, py, h, steep, onX, ix, iy, fine) => { bed.note(ix, iy, px + h * R.SINK, py + h * R.SINK, h); return T.mix(GRANITE, (steep ? onX ? .44 : .62 : .58) + (noise(px * 3, py * 3) - .5) * .14 + (fine - .5) * .1 + (!steep && hash(Math.floor(px * 7), Math.floor(py * 7)) > .93 ? .18 : 0), ix, iy); } }),
    place(stage) {
      for (let a = X0 - 7; a < X1 + 8; a += 2) stage.put(a, Y0 - 9, a + 2, Y0 + .3, 6, () => { T.rockFace('y', Y0 - 1.3, a, a + 1.95, 4.6, 21, { c: HILL, back: 9, hole: (q, z) => z < 2.9 && Math.abs(q - (WAY[0] + WAY[1]) / 2) < 1.3 || z < 1 && Math.abs(q - 6.4) < .6 || HOLES.some(([x, h]) => Math.abs(q - x) < .5 && Math.abs(z - h) < .45) }); if (a + 2 > X0) wall('y', Y0, Math.max(X0, a), Math.min(X1 + 2, a + 1.98), 3.5, { hole, seed: 1 }); });
      for (let b = Y0; b < Y1; b += 2) stage.put(X0 - 8, b, X0 + .3, b + 2, 6, () => { T.rockFace('x', X0 - 1.2, b, Math.min(Y1 + .3, b + 1.95), 4.4, 31, { c: HILL, back: 8, hole: (q, z) => z < 2.9 && Math.abs(q - (DOOR[0] + DOOR[1]) / 2) < 1.4 || z < .8 && Math.abs(q - 1.1) < .6 }); wall('x', X0, b, Math.min(Y1, b + 1.98), 3.3, { hole: west, seed: 5 }); });
      for (const [x, z] of HOLES) stage.put(x - .5, Y0 - .6, x + .5, Y0 + .3, z + .5, () => { for (let a = -.3; a <= .3; a += .045) for (let q = -.24; q <= .24; q += .045) R.plot(x + a, Y0 - .3, z + q, R.rgb(166, 196, 226)); R.box(x - .42, Y0 - .05, z - .36, x + .42, Y0 + .12, z - .25, C.granite, x); });
      stage.put(X0 - 1, DOOR[0] - .5, X0 + .3, DOOR[1] + .5, 3, () => surround('x', X0, ...DOOR, 2.35)); stage.put(WAY[0] - .5, Y0 - 1, WAY[1] + .5, Y0 + .3, 3, () => surround('y', Y0, ...WAY, 2.4));
      stage.put(X0 - .4, .5, X0 + .3, 1.7, 1, () => { for (let b = .72; b < 1.48; b += .045) for (let z = 0; z < .5; z += .045) R.plot(X0 - .3, b, z, R.rgb(18, 26, 38)); R.box(X0 - .1, .58, .48, X0 + .16, 1.62, .66, C.granite, 3); });
      stage.put(5.8, Y0 - .5, 7, Y0 + .4, 1.6, () => { for (let a = 6; a < 6.8; a += .045) for (let z = -.1; z < .64; z += .045) R.plot(a, Y0 - .3, z, R.rgb(18, 26, 38)); R.box(5.74, Y0 - .1, .6, 7.06, Y0 + .2, .86, C.granite, 3); lotus(6.4, Y0 + .04, 1.5, .075); });
      stage.put(-4.6, Y0, -.2, Y0 + .6, 3, relief); stage.put(ARCH.x0 - 1.2, Y0, 5.6, Y1, 3.7, brokenArch); stage.put(-7.8, Y0, -4.6, Y0 + 2.4, 4.4, () => {}); stage.put(-8, Y0, 9, Y0 + 2.2, 4.4, roots);
      for (const [x, y, h, r] of PILLARS) stage.near(x, y, .7, h, () => pillar(x, y, h, r));
      stage.put(-4, 3, -1.4, 4.4, 1, () => { R.capsule([-3.5, 3.75, .34], [-1.9, 3.55, .34], .34, .34, C.granite, 'solid'); for (const q of [-3.1, -2.4]) R.capsule([q, 3.7, .34], [q + .08, 3.69, .34], .39, .39, C.granite, 'solid'); R.shadowBox(-3.6, 3.4, -1.8, 4, .6); }); // the top of a pillar, fallen
      for (const w of net.gate('feeder').ways) stage.near(w.x, w.y, 1, 1.4, () => W.gateFrame(w)); stage.near(...WHEEL, .4, 1, () => W.wheelPost(...WHEEL));
      for (let a = X0; a < X1; a += 1.5) if (bed.off(a + .7, Y1 + .1) > .7) stage.put(a, Y1, a + 1.4, Y1 + .5, .5, () => R.box(a, Y1 + .02, 0, a + 1.42, Y1 + .4, .3, C.granite, a));
      for (let b = Y0; b < Y1; b += 1.5) stage.put(X1, b, X1 + .5, b + 1.4, .5, () => R.box(X1 + .02, b, 0, X1 + .4, b + 1.42, .3, C.granite, b));
      for (const [x, y, k, n] of [[11.2, 3.6, .7, 3], [-8.7, -3.9, .5, 8]]) stage.near(x, y, 2.9 * k, 3.4 * k, () => L.boulders(x, y, k * .8, n));
    } });
  return { stage, drawAmbient(view, t) { R.beginAmbient(); bed.draw(t); R.endAmbient(); } };
}
export const people = () => ({ stranger: Object.assign(newPerson(PEOPLE.stranger, -8.6, -.6, 0), { away: true }) });
export function drawActors(S, t, still) {
  const g = net.gate('feeder'); g.ways.forEach(w => W.gateBoard(w, g.at)); W.stoneWheel(...WHEEL, S.wheel || 0);
  for (const [a, b, z, n] of [[-9, -7.9, 3.4, 0], [-5.4, -4.5, 3.6, 0], [-.4, 2.2, 3.7, 0], [7.4, 8.6, 3.3, 0]]) T.hanging(a, b, Y0 + .16, z - 1.7 + n, z, still ? 1 : t, 0, C.bark);
}
const lightOn = { light: W.TONES };
export function over(S, t, v) {
  const on = { on: bed.wet, ...lightOn }, far = net.level[net.cellOn(['road', 3])]; W.pour(net, 'sill', far > .3 ? net.pours('sill') : 0, t, .7);
  W.shimmer(net, Y0 + .04, X0, X1, 1.4, t); FX.rings(-5.6, 1.1, -BRIM, t, 2.1, { ...on, reach: .8 }); FX.drip(-4.9, .7, 3.6, -BRIM, t + .8, 3.7, on);
  // the gate has never quite held: a drop gathers under it and falls, and what it lands on is wet
  if (net.gate('feeder').at < .3) { FX.drip(6.4, -2.88, .3, -DEPTH + .05, t, 2.3, { on: () => false, ...lightOn }); FX.drip(6.62, -2.88, .2, -DEPTH + .05, t + 1.4, 3.9, { on: () => false, ...lightOn }); }
  if (S.tell < 4) for (let k = 0; k < 60; k++) { const u = k / 60, x = 6 - u * 8.5, w = S.tell * 3.4 - u * 9; if (w > 0 && w < 2.2) FX.mote(x + Math.sin(k * 7) * .1, ROAD + (hash(k, 4) - .5) * .6, .02, W.TONES[3], 1 - w / 2.4); } // help, first step: the old stain catches the light, from the gate to the arch and on
  for (const q of S.marks) FX.splash(q.x, q.y, -BRIM, t - q.t, q.size, on); for (const q of S.rings) FX.ring(q.x, q.y, -BRIM, t - q.t, { life: 1.1, reach: .5, force: 1, seed: q.t, ...on }); for (const q of S.prints) print([q.x, q.y, q.yaw], q.n, t, clamp((9 - (t - q.t)) / 5, 0, .8));
  if (S.her && !S.her.p.away) bed.mirror(R.rider(0), S.her.p.x, S.her.p.y, S.her.bond, t); if (v) bed.mirror(R.rider(1), v.x, v.y, 1, t);
}
const MOON = [.74, .9, 1.16];
export function light(S, t) {
  const at = (x, y, z, r, mul) => { const p = R.project(x, y, z); return { x: p.sx, y: p.sy, r, mul }; }, wet = net.level[net.cellOn(['road', 5])], w = [.5, .84, .92];
  const lamps = [...N.carried(S, t, 82), at(-7, -2, 0, 56, [.6, .72, .98]), at(-2.3, -2.6, .6, 62, MOON), at(5.7, -2.2, .7, 72, MOON), at(-5.6, 1.1, 0, 52, w), at(10.2, -3.6, .6, 34, [.44, .54, .78])];
  if (S.her && !S.her.p.away) lamps.push(at(S.her.p.x, S.her.p.y, .9, 26, [.76, .94, 1.04])); if (wet > .2) lamps.push(at(1, ROAD, 0, 58 * wet, w), at(5.4, ROAD, 0, 58 * wet, w));
  R.grade([.31, .35, .58], lamps);
  for (const [x, z] of HOLES) FX.shaft([x, Y0 - .1, z], [x + .5, Y0 + 2.6, 0], 7, t, [.55, .95, 1.35], [206, 226, 255]);
  N.lanternFlame(S, t);
}

/* ---------- walking in it ---------- */
export const DUST = [128, 122, 132];
export const underfoot = (x, y) => bed.wet(x, y) ? 'wet' : 'stone';
const circle = (x, y, r, id) => ({ x, y, r, id }), box = (x0, y0, x1, y1, id) => ({ x0, y0, x1, y1, id }), G = net.gate('feeder').ways[0];
export const colliders = [box(ARCH.x0 - .05, Y0, ARCH.x1 + .05, ARCH.y0, 'arch'), box(ARCH.x0 - .05, ARCH.y1, ARCH.x1 + .05, Y1, 'arch'), circle(...WHEEL, .22, 'wheel'), box(G.x - .62, G.y - .06, G.x + .62, G.y + .06, 'gate'), circle(G.x - .6, G.y, .2, 'gate'), circle(G.x + .6, G.y, .2, 'gate'), ...PILLARS.map(([x, y]) => box(x - .5, y - .5, x + .5, y + .5, 'pillar')), box(-3.8, 3.3, -1.6, 4.1, 'fallen'), box(1.5, 3.35, 2.2, 3.84, 'stones'), box(3.9, 3.5, 4.7, 4.06, 'stones'), circle(5, 3.02, .3, 'stones'), circle(11.2, 3.6, .8, 'rock')];
export const inBounds = (x, y) => x > X0 + .5 && x < X1 - .15 && y > Y0 + .62 && y < Y1 - .12;
export const turnBack = (x, y) => y > Y1 - .8 || x > X1 - .8 ? 'end' : null;
export const GRID = { x: -10, y: -5, nx: 92, ny: 42 };
export const ENTRIES = { door: { x: -8.4, y: -1.7, yaw: .2 } }, HERS = { door: { x: -8.3, y: -.5, yaw: .3 } };
export const EDGE = { x: -2.55, y: -.25 }; // as near as her water lets her come to the dry channel
// what is worth looking at, for her: [x, y]
export const sights = [[RELIEF.x, Y0 + .3], [-6.4, Y0 + .4], [3.3, -1.6], [6.4, Y0 + .4], [8.9, -2.9]];

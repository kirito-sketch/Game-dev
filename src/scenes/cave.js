// Scene 06, the chamber under the lotus door. Granite, black water with a little turquoise in it, and whatever his lantern reaches.
// The way in is at the south-west; the stream comes down the eastern side out of a passage to the north-east. Story logic is in cave-story.js.
import { PALETTE as C, PEOPLE } from '../config.js';
import * as R from '../renderer.js';
import * as L from '../countryside.js';
import * as N from '../night.js';
import * as T from '../terrain.js';
import * as FX from '../effects.js';
import * as P from '../props.js';
import { newPerson } from '../characters.js';
import { makeStage } from '../stage.js';
import { LOOK } from '../look.js';
import { lay, STEPS } from '../look/light.js';
import { makeWater } from '../water.js';
export const ART = ['halls', 'cast-2']; // what the Illustrated Edition fetches for it
const { noise, hash, shade, clamp } = R;

const BACK = -5.6, SIDE = -6.8, CORNER = 1.3, END = -15.6, LOW = .22;
export const TABLE = { x0: -3.5, y0: -.5, x1: -1.5, y1: .7, z: .95 };
export const NICHE = { x: -5, y: -4.42 };
export const SEAT = { x: 4.3, y: -12.5 };
const mid = y => 5.45 + Math.sin(y * .5) * .3, stream = (x, y) => Math.abs(x - mid(y)) < .85 && y > END, RUN = -3.95;
let lip = 0; const runnel = (x, y) => Math.abs(y - RUN) < .2 && x > -5.6 && x < 5.2;
// an arch in the far wall of the passage, and the old channel that came through it: dry now, all the way to the stream
export const ARCH = { x0: 2.75, x1: 4.2, h: 2.3 };
const old = (x, y) => y > END - .6 && y < -10.9 - noise(x * 5, 2) * .3 && Math.abs(x - 2.98) < .24 || Math.abs(y + 13.45) < .2 && x > 2.8 && x < 4.9;
// where the water is, for whoever keeps to it
export const net = makeWater({ channels: { stream: { path: Array.from({ length: 24 }, (_, k) => [mid(-15.4 + k), -15.4 + k]), width: 1.7 }, runnel: { path: [[-5.5, RUN], [4.7, RUN]], width: .4 } }, springs: [{ id: 'on', on: ['stream', 0] }], outlets: [['stream', 30]] }).settle();
const wetAt = (x, y) => stream(x, y) || runnel(x, y), inside = (x, y) => { const e = (noise(x * .7, y * .7) - .5) * 1.4; return x > SIDE && x < 8.4 + e && y > BACK && y < 7.4 + e || x > CORNER && x < 8.4 + e && y > END && y <= BACK; };
const THREAD = [[40, 118, 126], [70, 154, 156], [112, 196, 190], [150, 216, 206], [214, 246, 234]]; // the thin line to the carving, which has to be seen
const TONES = [[14, 44, 62], [20, 70, 86], [40, 118, 126], [112, 196, 190], [214, 246, 234]], ROCK = [138, 130, 140], MOSS = [44, 92, 62], RUST = [150, 80, 54];
const LOTUS = ['..........a..........', '.........aba.........', '....aa..aabaa..aa....', '....aba.abbba.aba....', '.aa.abbaabbbaabba.aa.', '.abaabbaabbbaabbaaba.', '.abbaabbabbbabbaabba.', '..abbabbabbbabbabba..', '...aabbaabbbaabbaa...', '.....aaabbbbbaaa.....', '........aaaaa........'];
// the measuring cord: tied to the table, across the floor, into the slot in the wall
const CORD = [[-3.4, .75], [-4.3, 1.1], [-4.9, .2], [-4.4, -1.4], [-5.1, -2.9], [-5, -4.2]];
const along = (pts, u) => { const f = clamp(u, 0, .9999) * (pts.length - 1), k = Math.floor(f), v = R.ease(f - k); return [R.lerp(pts[k][0], pts[k + 1][0], f - k), R.lerp(pts[k][1], pts[k + 1][1], v)]; };
const ROCKS = [[-5.4, 5.7, .7, 2], [2.9, 6.6, .6, 3], [7.7, 3.2, .8, 4], [7.9, -2.6, .9, 5], [7.9, -7.4, .7, 6], [-4.6, 7.2, .8, 7], [8.6, -15, .9, 8], [1.7, -4.5, .5, 9]];

export function open() {
  const water = [], small = [], stage = makeStage({ lit: lay({ steps: STEPS.HALL, up: .1, pools: [[-1.6, -.6, 4.6, 3.4], [-2.4, -3.6, 3, 2.4], [3.6, -9, 2.4, 6.4], [3.4, -13.4, 3, 2.6, 1.1], [4.6, 0, 2.4, 5]] }), rect: { x: -180, y: -160, w: 700, h: 570 },
    ground: T.carved({ deep: (x, y) => stream(x, y) ? Math.min(.62, .24 + (.85 - Math.abs(x - mid(y))) * .9) : runnel(x, y) ? .32 : old(x, y) ? .24 : 0, max: .62, near: (x, y) => LOOK.art && LOOK.art.beyond && !inside(x, y) && !inside(x - .3, y - .3) ? false : x > 4.2 && x < 7.8 || y > -4.6 && y < -3.2 && x < 6 || y < -10.4 && x > 2.4 && x < 6, surface: LOW, wet: LOOK.art && LOOK.art.beyond ? (x, y) => wetAt(x, y) && inside(x, y) : wetAt, water: { push: p => (stream(p.x, p.y) ? water : small).push(p) },
      top: (stage, x, y, ix, iy, fine) => {
        if (!inside(x, y)) return LOOK.art && LOOK.art.beyond ? LOOK.art.beyond(x, y, ix, iy, inside) : T.mix([46, 40, 58], .8 + noise(x * .6, y * .6) * .35 + (fine - .5) * .14, ix, iy);
        const u = x / 1.5 + Math.floor(y / 1.1) % 2 * .5, seam = y > -3.4 && y < 6 && x < 4.2 && x > -6 && (Math.abs(y / 1.1 - Math.floor(y / 1.1)) < (LOOK.art ? .17 : .05) || Math.abs(u - Math.floor(u)) < (LOOK.art ? .13 : .035)) && noise(x, y) > .35, near = Math.min(Math.abs(x - mid(y)) - .85, Math.abs(y - RUN) - .2 + (x > 5.2 ? 9 : 0));
        if (noise(x * 1.1 + 4, y * 1.1) + Math.max(0, .5 - near) * .5 > .82) return LOOK.art && LOOK.art.moss ? LOOK.art.moss(x, y, T.mix(ROCK, .8 + (noise(x * .8, y * .8) - .5) * .3, ix, iy)) : T.mix(MOSS, .8 + fine * .3, ix, iy);
        return T.mix(ROCK, (seam ? LOOK.art ? .7 : .56 : .8) + (noise(x * .8, y * .8) - .5) * .3 - (near < .35 ? .16 : 0) + (fine - .5) * .09, ix, iy);
      }, cut: (x, y, h, steep, onX, ix, iy, fine) => T.mix(ROCK, (steep ? onX ? .42 : .6 : .55) + (fine - .5) * .1, ix, iy) }),
    place(stage) {
      const slot = (a, z) => Math.abs(a - NICHE.x) < .52 && z > .5 && z < 1.35;
      for (let a = -12.6; a < CORNER; a += 2) { const e = Math.min(CORNER + 1, a + 1.95 + (a + 2 >= CORNER ? 1 : 0)); stage.put(a, BACK - 9, e, BACK + 1.4, 6, () => T.rockFace('y', BACK, a, e, 4.8, 21, { c: ROCK, back: 9, hole: slot, moss: .3 })); }
      for (let b = -6.4; b < 8; b += 2) stage.put(SIDE - 8, b, SIDE + 1.4, b + 2, 6, () => T.rockFace('x', SIDE, b, b + 1.95, 4.4, 31, { c: ROCK, back: 7, moss: .2 }));
      for (let b = END; b < BACK; b += 2) { const e = Math.min(BACK, b + 1.95); stage.put(CORNER - 9, b, CORNER + 1.4, e, 6, () => T.rockFace('x', CORNER, b, e, 4.8, 41, { c: ROCK, back: 9, moss: .36 })); }
      for (let a = CORNER; a < 17; a += 2) stage.put(a, END - 8, a + 2, END + 1.4, 7, () => T.rockFace('y', END, a, a + 1.95, 5.2, 51, { c: ROCK, back: 8, moss: .4, hole: (q, z) => q > ARCH.x0 - .2 && q < ARCH.x1 + .2 && z < ARCH.h + .2 }));
      stage.put(ARCH.x0 - .5, END - 1.2, ARCH.x1 + .5, END + 1.3, 2.8, archway);
      stage.put(NICHE.x - .8, BACK, NICHE.x + .8, -4.2, 1.9, () => { for (let a = -.6; a <= .6; a += .045) for (let z = .44; z < 1.42; z += .045) R.plot(NICHE.x + a, NICHE.y - .5, z, R.rgb(20, 17, 30)); R.box(NICHE.x - .72, NICHE.y - .3, .36, NICHE.x + .72, NICHE.y + .02, .52, C.granite, 5); R.box(NICHE.x - .72, NICHE.y - .3, 1.34, NICHE.x + .72, NICHE.y, 1.56, C.granite, 6); });
      stage.put(-3.7, BACK, -.9, -4.1, 3, () => { // a dressed panel with the same flower as the door
        R.box(-3.6, -4.9, .3, -1, -4.42, 2.5, C.granite, 14); LOTUS.forEach((row, j) => [...row].forEach((c, i) => { if (c !== '.') for (const q of [.2, .7]) for (const w of [.2, .7]) R.plot(-2.3 + (i + q - 10.5) * .112, -4.4, 2.2 - (j + w) * .112, shade(C.granite, c === 'a' ? 4 : 0)); }));
        for (let a = -3.4; a < -1.2; a += .045) R.plot(a, -4.4, .74 + Math.sin(a * 7) * .06, shade(C.granite, 4));
      });
      stage.put(-3.8, -.8, .3, 1.4, 1.2, table);
      stage.put(-6.4, -3.4, -5.2, 6, 1.4, pipe);
      stage.put(1.5, -4.6, 2.9, -3.2, 1.6, () => { R.box(1.9, -3.5, 0, 2.6, -3, 1.3, C.stone, 9); for (let k = 0; k < 3; k++) for (let z = .5; z < 1; z += .04) for (const q of [0, .05]) R.plot(2.04 + k * .17 + (z - .5) * .14 + q, -2.98, z, shade(C.red, 1)); R.boxShadow(1.9, -3.5, 2.6, -3, 1.3); }); // three cuts
      for (const x of [-2.5, .5]) stage.put(x - .4, 6.8, x + .4, 7.5, 1.2, () => { R.box(x - .3, 6.9, 0, x + .3, 7.4, x < 0 ? 1 : .7, C.capstone, x); }); // what can be seen of the doorway from inside
      for (const [x, y, k, n] of ROCKS) stage.near(x, y, 2.9 * k, 3.4 * k, () => L.boulders(x, y, k * .8, n));
      stage.near(SEAT.x, SEAT.y, 1, .3, () => R.box(SEAT.x - .7, SEAT.y - .75, 0, SEAT.x + .3, SEAT.y + .6, .15, C.granite, 3));
    } });
  return { stage, drawAmbient(view, t) {
    R.beginAmbient(); T.drawWater(water, t, { flow: [0, 1.3], tones: TONES, glint: .74, along: 'y' }); T.drawWater(small, t, { flow: [.7, 0], tones: LOOK.art ? THREAD : TONES, glint: .8 }); R.endAmbient();
    FX.mist(t, { colour: [92, 128, 150], amount: .42, top: .8, where: (ix, iy) => { const g = R.unproject(ix, iy); return clamp(1.6 - Math.abs(g.x - 5.4) * .55, 0, 1); } });
  } };
}
function archway() { // dressed stone set into the rock, and the dark beyond it
  const { x0, x1, h } = ARCH, m = (x0 + x1) / 2, r = (x1 - x0) / 2, y = END + .95, hole = (a, z) => a > x0 && a < x1 && (z < h - r || Math.hypot(a - m, z - h + r) < r);
  for (let a = x0 - .4; a <= x1 + .4; a += .045) for (let z = 0; z < h + .4; z += .045) { if (hole(a, z)) { R.plot(a, y - 1, z, R.rgb(18, 16, 28)); continue; } const d = z < h - r ? Math.abs(a - m) - r : Math.hypot(a - m, z - h + r) - r; if (d > .38) continue; const t = z < h - r ? z / .5 : Math.atan2(z - h + r, a - m) * 3; R.plot(a, y, z, shade(C.granite, d < .07 ? 4 : t - Math.floor(t) < .1 ? 0 : 3)); }
  for (let q = -1; q < 0; q += .045) for (let z = 0; z < h - r; z += .045) R.plot(x0, y + q, z, shade(C.granite, 1));
}
function table() { // it was one slab. Its far end has broken off and lies against the stump
  const { x0, y0, x1, y1, z } = TABLE;
  for (const [a, b] of [[x0 + .15, y0 + .15], [x1 - .75, y0 + .15]]) R.box(a, b, 0, a + .55, y1 - .15, z - .16, C.granite, a * 3);
  R.box(x0, y0, z - .16, x1, y1, z, C.capstone, 6); for (let y = y0; y < y1; y += .05) { const j = noise(y * 5, 2) * .34; for (let x = x1; x < x1 + j; x += .045) for (let q = z - .16; q <= z; q += .045) R.plot(x, y, q, shade(C.capstone, q > z - .05 ? 3 : 1)); }
  for (let q = 0; q <= 1; q += .03) for (let y = y0 + .1; y < y1 - .05; y += .045) for (let h = 0; h < .15; h += .045) R.plot(x1 + .42 + q * .95, y, .62 * (1 - q) + h, shade(C.capstone, h > .1 ? 3 : y > y1 - .15 ? 2 : 1));
  const ink = shade(C.darkWood, 1); for (let a = 0; a < 6.283; a += .12) R.plot(-2.95 + Math.cos(a) * .24, .1 + Math.sin(a) * .24, z + .01, ink); for (let q = -.36; q <= .36; q += .045) { R.plot(-2.95 + q, .1, z + .01, ink); R.plot(-2.95, .1 + q, z + .01, ink); } // his marks, scratched in the stone
  for (let k = 0; k < 3; k++) for (let q = 0; q < .4; q += .045) R.plot(-2.2 + k * .14 + q * .2, -.2 + q, z + .01, shade(C.red, 2));
  R.boxShadow(x0, y0, x1, y1, z);
}
function pipe() { // an iron main, broken through; the near half goes off towards the village
  const x = -5.6, z = .7; for (const [a, b] of [[-3.2, -.6], [.2, 5.8]]) { R.capsule([x, a, z], [x, b, z], .2, .2, RUST); for (let y = a + .4; y < b; y += 1.7) { R.capsule([x, y, z], [x, y + .14, z], .27, .27, [116, 62, 50]); R.box(x - .12, y - .1, 0, x + .12, y + .2, z - .15, C.granite, y); } }
  for (const [y, s] of [[-.52, 1], [.12, -1]]) for (let a = 0; a < 6.3; a += .3) for (let q = 0; q < .19; q += .05) R.plot(x + Math.cos(a) * q, y + s * .14, z + Math.sin(a) * q, R.rgb(34, 24, 32));
  R.shadowBox(x - .2, -3.2, x + .2, 5.8, z);
}
export const people = () => { const p = newPerson(PEOPLE.stranger, SEAT.x, SEAT.y, .1); Object.assign(p, { z: -.3, sit: 1, carry: 1, bow: .55, away: true }); return { stranger: p }; };
export function drawActors(S, t) {
  for (let u = 0; u <= 1; u += .006) { const [x, y] = along(CORD, u); R.plot(x, y, .03, shade(C.rope, Math.floor(u * 40) % 5 ? 3 : 1)); if (u > .99) for (let z = 0; z < .8; z += .05) R.plot(x, y - .1 - z * .05, z, shade(C.rope, 3)); }
  for (const [a, b, z] of [[-3.42, .74, .3], [-3.36, .74, .36], [-3.42, .74, .42], [-3.36, .74, .48], [-3.46, .74, .38]]) R.plot(a, b, z, shade(C.rope, 4)); // the knot, at the leg
  if (S.bundle) { const { x, y } = NICHE; R.capsule([x - .22, y - .12, .66], [x + .2, y - .12, .66], .15, .14, [88, 96, 74], 'solid'); for (const q of [-.12, .08]) for (let z = .5; z < .84; z += .045) R.plot(x + q, y + .05, z, shade(C.rope, 4)); }
  if (S.paper) for (let q = 0; q < .5; q += .045) for (let w = 0; w < .42; w += .045) { R.plot(-2.6 + q, .16 + w, TABLE.z + .03, shade([232, 218, 184], 3)); R.plot(-2.02 + q * .9, .16 + w, TABLE.z + .04, shade([214, 196, 158], 3)); }
  if (S.boat) { const p = S.boat, [a, b] = p.hands; P.paperBoat((a[0] + b[0]) / 2 + .06, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2 - .02, p.yaw + 1.2 + (S.turnBoat || 0), 0, true, .62); }
}
export function over(S, t) {
  if (LOOK.art && LOOK.art.beyond) { if (!lip) for (lip = 6; lip < 9 && inside(mid(lip), lip); lip += .05); for (let n = 0; n < 24; n++) for (let h = LOW; h < 2.9; h += .07) { const x = mid(lip) - .8 + n * .07, v = noise((n >> 1) * .8, h * 2.4 - t * 3.2) + (n < 2 || n > 21 ? -.12 : 0); if (v > .24 + h * .07) FX.mote(x + h * R.SINK, lip + h * R.SINK + .02, .05, TONES[v > .74 ? 3 : v > .5 ? 2 : 1], .9); } } // where the painted floor ends, the stream goes over it
  FX.rings(mid(2) - .2, 2, -LOW, t, 1.3, { on: stream, reach: .8, light: TONES }); FX.rings(mid(-6), -6, -LOW, t + .6, 1.1, { on: stream, reach: .8, light: TONES });
  FX.drip(-5.6, -.34, .56, 0, t, 2.6, { on: () => false, light: TONES }); FX.drip(5.2, .2, 4.2, -LOW, t + 1, 3.4, { on: stream, light: TONES }); FX.drip(3, -2.2, 4, 0, t + .4, 4.8, { on: () => false, light: TONES });
  for (let k = 0; k < 130; k++) { const b = -14.6 + (k % 26) * .36, z = .5 + Math.floor(k / 26) * .42, w = noise(b * 1.7 + t * .35, z * 2.2 - t * .3); if (Math.abs(w - .5) < .045) FX.mote(2.35, b, z, TONES[3], .55); } // the water's light, on the wall of the passage
  for (let k = 0; k < 90; k++) { const a = -.8 + (k % 18) * .11, z = .6 + Math.floor(k / 18) * .4, w = noise(a * 2 + t * .3, z * 2.2 + t * .25); if (Math.abs(w - .5) < .05) FX.mote(a, -4.4, z, TONES[2], .5); }
  FX.splash(mid(-9) - .1, -9, -LOW, S.splash, 1.2, { on: stream, light: TONES }); if (S.ripple < 3) for (let k = 0; k < 7; k++) FX.ring(mid(-9 + k * 1.5), -9 + k * 1.5, -LOW, S.ripple - k * .3, { life: 1.5, reach: 1, force: 1.4, seed: k, on: stream, light: TONES });
  S.old && S.old.forEach((q, n) => print(q, n, t, .55)); for (let n = 0; n < S.shown; n++) print(S.trail[n], n, t, 1, Math.min(1, (S.shown - n) * 2));
  for (const q of S.prints || []) print([q.x, q.y, q.yaw], q.n, t, clamp((9 - (t - q.t)) / 5, 0, .8));
  if (S.boat) FX.rings(SEAT.x + .62, SEAT.y, -LOW, t, 1.6, { on: stream, reach: .6, light: TONES });
}
// the compass, open in his other hand, when he holds it out
export function carry(S, p) { if (!S.shows) return; const [x, y, z] = p.hands[1]; R.sphere(x, y, z + .06, .13, C.brass, 'solid'); R.plot(x + .04, y + .05, z + .2, shade(C.cream, 4)); }
// one bare foot, wet on dry stone: heel, sole and toes, with a little light in it
export function print([x, y, yaw], n, t, much, grow = 1) {
  const s = n % 2 ? 1 : -1, c = Math.cos(yaw), q = Math.sin(yaw), at = (a, b) => [x + c * a - q * (b + s * .13), y + q * a + c * (b + s * .13)];
  for (const [a, b] of [[-.16, 0], [-.1, -.03], [-.1, .04], [-.02, .02 * s], [.05, -.04], [.05, .04], [.12, -.05], [.12, .05], [.12, 0]]) if (a < -.16 + grow * .3) FX.mote(...at(a, b), .02, [38, 58, 84], much * 1.2);
  if (grow >= 1) for (const b of [-.08, -.03, .02, .07]) FX.mote(...at(.21, b), .02, [58, 104, 128], much); if (Math.sin(t * 1.7 + n) > 0) { FX.mote(...at(-.14, .02), .03, TONES[4], much); FX.mote(...at(.1, -.02), .03, TONES[3], much); }
}
// past the lamplight it is simply dark: up the passage, until she is seen, and wherever the rock goes on out of the picture
function dusk(k, flame) {
  const lamp = flame ? R.project(...flame) : { sx: 1e6, sy: 0 };
  const n = R.W, g = R.unproject(R.X0, R.Y0), h = R.unproject(R.X0 + 1, R.Y0), v = R.unproject(R.X0, R.Y0 + 1), ax = h.x - g.x, ay = h.y - g.y, bx = v.x - g.x, by = v.y - g.y;
  for (let iy = 0, i = 0; iy < R.H; iy++) for (let ix = 0, x = g.x + bx * iy, y = g.y + by * iy; ix < n; ix++, i++, x += ax, y += ay) {
    const out = Math.min(Math.max(-12.4 - x, -11.8 - y), Math.max(-5 - x, -22 - y)); let q = out > 0 ? 1 - out / 4.5 : 1; if (k < 1 && y < -8 && x > -4.7) q *= 1 - Math.min(1, (-8 - y) / 3.6) * Math.min(1, (x + 4.7) / 6) * (1 - k) * .92;
    if (q >= 1) continue; const near = 1 - Math.hypot(ix + R.X0 - lamp.sx, (iy + R.Y0 - lamp.sy) * 1.4) / 74; if (near > 0) q += (1 - q) * Math.min(1, near * 1.7); const m = Math.max(.08, Math.floor(q * 6 + R.bayerAt(ix + R.X0, iy + R.Y0)) / 6); if (m < 1) R.tint(i, m, m, m);
  }
}
export function light(S, t) {
  const at = (x, y, z, r, mul) => { const p = R.project(x, y, z); return { x: p.sx, y: p.sy, r, mul }; }, w = [.36, .66, .74], k = S.reveal || 0;
  const lamps = [...N.carried(S, t, 84), at(-1, 6.6, .2, 46, [.62, .74, .96]), at(mid(1), 1, 0, 54, w), at(mid(-5), -5, 0, 62, w), at(-3.4, -4.2, 1.4, 58, [.5, .56, .68])]; if (S.her && !S.her.p.away) lamps.push(at(S.her.p.x, S.her.p.y, .9, 30, [.62, .7, .78])); if (S.lead) lamps.push(at(3.5, END + 1.6, .7, 40, [.5, .62, .74])); if (k > 0) lamps.push(at(SEAT.x + .3, SEAT.y, .8, 30 + 34 * k, [.34 + .3 * k, .42 + .3 * k, .5 + .28 * k]));
  R.grade([.29, .34, .56], lamps);
  dusk(k, S.flame);
  N.lanternFlame(S, t);
}
export const NIGHT = true; // dark enough for his lighter shirt
export const DUST = [120, 116, 130];
export const underfoot = (x, y) => x > mid(y) - 1.5 || Math.abs(y - RUN) < .5 || y < -5 ? 'wet' : 'stone';
const circle = (x, y, r, id) => ({ x, y, r, id });
export const colliders = [{ x0: TABLE.x0, y0: TABLE.y0, x1: TABLE.x1 + .3, y1: TABLE.y1, id: 'table' }, { x0: TABLE.x1 + .3, y0: TABLE.y0 + .1, x1: TABLE.x1 + 1.4, y1: TABLE.y1 - .05, id: 'table' }, { x0: -5.9, y0: -3.3, x1: -5.35, y1: -.4, id: 'pipe' }, { x0: -5.9, y0: 0, x1: -5.35, y1: 5.9, id: 'pipe' }, { x0: 1.9, y0: -3.5, x1: 2.6, y1: -3, id: 'mark' }, circle(-5.4, 5.7, .9, 'rock'), circle(2.9, 6.6, .8, 'rock'), circle(1.7, -4.5, .7, 'rock')];
export const inBounds = (x, y) => x > -5.4 && x < mid(y) - 1.12 && y > -4.05 && y < 6.6 || x > 2.75 && x < mid(y) - 1.12 && y > -13.9 && y <= -4 || x > ARCH.x0 + .25 && x < ARCH.x1 - .2 && y > -14.4 && y <= -13.6;
export const turnBack = (x, y) => y < -5 ? 'deep' : x > 3.4 ? 'stream' : null;
export const GRID = { x: -6, y: -15, nx: 48, ny: 88 };
export const ENTRIES = { door: { x: -1, y: 5.6, yaw: -Math.PI / 2 }, arch: { x: 3.4, y: -13.3, yaw: Math.PI / 2 } }, HERS = { arch: { x: 3.9, y: -13.7, yaw: Math.PI / 2 } };
export const sights = [[-2.3, -4.4], [3.4, END + 1]];
export const FOOT = { old: N.trail([[3.7, 1.8], [2.4, 1.6], [1, 1.9], [-.6, 1.7], [-1.9, 1.4]], .7), trail: N.trail([[.6, -1.4], [2, -2.2], [3.2, -4.4], [3.4, -7], [3.3, -9], [3.6, -11.2]], .78) };

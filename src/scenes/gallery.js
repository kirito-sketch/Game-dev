// Scene 08, the turning gallery. One stream comes in, and there are two things for it to do. The basin has to stay full to keep a stone
// bar up off the great drum; the race has to run to turn the drum, and the drum winds up the door. Story logic is in gallery-story.js.
import { PALETTE as C } from '../config.js';
import * as R from '../renderer.js';
import * as FX from '../effects.js';
import * as W from '../waterworks.js';
import { makeHall, circle, box, lampAt } from '../hall.js';
import { BRIM, DEPTH } from '../water.js';
import { lotus } from '../granite.js';
export const ART = ['halls', 'cast-2']; // what the Illustrated Edition fetches for it
const { shade, clamp } = R, ROOM = [-8.6, -4.8, 8.6, 5.2], Y0 = ROOM[1];
export const DRUM = [2.1, -1.9, 1.3], WHEEL = [-1.5, 3.75], WAY = [5, 6.6], BASIN = [-1.4, -2.3], POST = [-3.25, -2.3], DOOR = [0, 1.6], STAND = [-3.6, -.9];
/* ---------- the machine ---------- */
export function drum(turn, shake = 0) {
  const [x0, y, r] = DRUM, x = x0 + shake; R.drum(x, y, r + .16, 0, .2, C.granite, null, false);
  R.drum(x, y, r, .2, .82, C.granite, (a, z, lv) => { const u = ((a + turn) / 6.283 * 14 % 1 + 1) % 1; return shade(C.granite, u < .22 ? 0 : clamp(lv + (z > .74 ? 1 : 0) - (z < .3 ? 1 : 0), 0, 4)); }, false); // paddles, all the way round
  for (let a = -r; a <= r; a += .045) for (let b = -r; b <= r; b += .045) { const d = Math.hypot(a, b) / r; if (d > 1) continue; const q = Math.atan2(b, a) - turn, petal = Math.abs(Math.sin(q * 4)) * .3 + .52; let v = 3; if (d > .93) v = 4; else if (d > .86) v = 1; else if (Math.abs(d - petal) < .035) v = 0; else if (d < .16) v = 1; else if (d < petal && Math.abs(Math.sin(q * 4)) < .06) v = 1; if (Math.abs(q % 6.283) < .11 && d > .3 && d < .84) { R.plot(x + a, y + b, .84, shade(C.brass, 3)); continue; } R.plot(x + a, y + b, .83, shade(C.granite, v)); }
  R.drum(x, y, .14, .82, 3.05, C.granite, null, false); R.box(x - .24, y - .24, 3, x + .24, y + .24, 3.2, C.capstone, 5);
}
// the bar: it lies across from a post, over the basin, and its end sits in the teeth of the drum until the pan under it floats
export function bar(up) {
  const [px, py] = POST, z = 1.02, lift = up * .5, tip = DRUM[0] - DRUM[2] + .3, at = x => z - .12 + lift * (x - px) / (tip - px);
  for (let x = px - .3; x < tip; x += .34) R.box(x, py - .13, at(x), Math.min(tip, x + .35), py + .13, at(x) + .24, C.wood, 3);
  R.box(tip - .2, py - .16, at(tip) - .3, tip + .02, py + .16, at(tip) + .28, C.brass, 6);
  const [bx, by] = BASIN, pan = -.5 + up * .42; R.capsule([bx, by, pan + .1], [bx, by, at(bx)], .05, .05, C.brass, 'solid'); R.drum(bx, by, .62, pan - .12, pan + .12, C.brass, (a, q, lv) => shade(C.brass, clamp(lv - (q < pan ? 1 : 0), 0, 4)), false);
}
// the door, and the chain that lifts it
export function slab(open, turn) {
  const z = open * 2.1, m = (WAY[0] + WAY[1]) / 2; if (open < .97) { R.box(WAY[0] + .02, Y0 - .16, z, WAY[1] - .02, Y0 + .02, Math.max(z + .1, 2.36), C.granite, 11); if (open < .5) lotus(m, Y0 + .04, z + 1.25, .06); }
  const a = [DRUM[0], DRUM[1], 3.1], b = [m, Y0 + .25, 3.15]; for (let u = 0; u < 1; u += .018) { const k = (u * 26 + turn * 2) % 1 < .5; R.plot(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, 3.12 - Math.sin(u * Math.PI) * .16, shade(C.brass, k ? 3 : 1)); }
  for (let q = 2.45 + z * .3; q < 3.1; q += .04) R.plot(m, Y0 + .25, q, shade(C.brass, (q * 9 + turn * 2) % 1 < .5 ? 3 : 1)); R.sphere(m, Y0 + .24, 3.15, .13, C.brass, 'solid');
}
/* ---------- the place ---------- */
const hall = makeHall({
  room: ROOM, high: 3.6,
  plan: {
    channels: { inlet: { path: [[-8.8, 2.6], [-2.6, 2.6]], width: .8 }, lead: { path: [[-2.6, 2.6], [-2.6, -2.3], [-1.9, -2.3]], width: .8 }, basin: { path: [[-1.9, -2.3], [-.5, -2.3]], width: 2.2, kind: 'deep' }, race: { path: [[-2.6, 2.6], [3.85, 2.6], [3.85, -5.2]], width: .8 } },
    springs: [{ id: 'hill', on: ['inlet', 0] }], outlets: [['race', 14.2], ['basin', 1.4]], gates: [{ id: 'turn', open: true, ways: [['lead', .75], ['race', .75]] }], speed: 4.5, ebb: 1.5,
  },
  doors: [{ side: 'x', a0: DOOR[0], a1: DOOR[1] }, { side: 'y', a0: WAY[0], a1: WAY[1], h: 2.4 }], holes: [[-5.6, 2.9], [.2, 3], [7.7, 2.8]],
  pillars: [[-5.7, -3.4, 3], [-5.4, 4.4, 1.1], [6.9, 3.4, 2.4], [.6, 4.4, .8]], hangs: [[-7.9, -6.6, 3.4], [2.9, 4.6, 3.7]], root: [[-7.3, .42, 3], [-6.7, .24, 8], [7.9, .3, 5]], rocks: [[7.7, -2.6, .6, 4]],
  wheels: { turn: WHEEL }, entries: { door: { x: -7.6, y: .9, yaw: .1 }, way: { x: 5.7, y: -3.7, yaw: 1.7 } }, hers: { door: { x: -7.5, y: 1.9, yaw: .1 }, way: { x: 4.9, y: -3.6, yaw: 1.7 } },
  more: {
    solid: [circle(DRUM[0], DRUM[1], DRUM[2] + .2, 'drum'), circle(...POST, .3, 'post'), box(-.4, -2.6, .9, -2, 'bar')],
    baked(stage) {
      stage.near(...POST, .5, 1.6, () => { const [x, y] = POST; for (const s of [-1, 1]) R.box(x - .2, y + s * .28 - .1, 0, x + .2, y + s * .28 + .1, 1.4, C.granite, 4 + s); R.box(x - .26, y - .42, 0, x + .26, y + .42, .24, C.granite, 2); R.boxShadow(x - .26, y - .42, x + .26, y + .42, 1.3); });
      stage.put(-3, Y0, 3, Y0 + .5, 3, () => { const y = Y0 + .3; R.box(-2.7, Y0, .5, 1.7, y, 2.6, C.granite, 9); picture(-.5, y + .02, 1.55); });
    },
    sights: [[2.1, -3.4], [-.5, Y0 + .3], [5.8, -4.2]],
    draw(S, t) { const shake = S.shake * Math.sin(t * 46) * .03; R.still('drum', `${S.turn} ${shake || 0}`, () => drum(S.turn, shake)); R.still('bar', S.bar, () => bar(S.bar)); R.still('slab', `${S.door} ${S.turn}`, () => slab(S.door, S.turn)); },
    over(S, t) { const k = hall.net.level[hall.net.cellOn(['race', 11])]; if (k > .5) for (let n = 0; n < 5; n++) { const u = (t * (S.spin > .1 ? 1.6 : .8) + n / 5) % 1; FX.mote(3.45 + n % 2 * .16, -1.9 + (n - 2) * .32, u * .35 * (1 - u) * 2, W.TONES[3], .9 - u); }
      if (S.tell < 3.6) for (let k = 0; k < 40; k++) { const u = k / 40, w = S.tell * 1.6 - u * 1.6; if (w > 0 && w < 1.1) FX.mote(-2.7 + u * 4.4, Y0 + .36, .92 + Math.sin(k) * .03, W.TONES[3], 1 - w); } },
    light: S => [lampAt(2.1, -1.9, .9, 64, [.8, .84, .96]), lampAt(-.5, Y0 + .6, 1.5, 50, [.74, .84, 1.02]), ...(S.door > .05 ? [lampAt(5.8, Y0 + .4, .5, 60 * S.door, [.7, .94, 1.06])] : [])],
  },
});
// cut into the wall: a full basin with the bar up, a running channel, and the drum going round, all three at once
const CUT = ['aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa', 'a......................................a', 'a..........................cccccc......a', 'a.....................aaaacc....cc.....a', 'a................aaaaa...cc..cc..cc....a', 'a...........aaaaa........c..cccc..c....a', 'a..aa..aaaaa..a..........c..cccc..c....a', 'a..aaaa.......a..........cc..cc..cc....a', 'a..aa.........a...........cc....cc.....a', 'a..aa...b.....a......b.....cccccc......a', 'a..aa..bwwwwwwwwwwwwwb.................a', 'a..aa..bwwwwwwwwwwwwwb..wwwwwwwwwwwww..a', 'a..aa..bwwwwwwwwwwwwwb.w.ww.ww.ww.ww.w.a', 'a..aa...bbbbbbbbbbbbb...wwwwwwwwwwwww..a', 'a......................................a', 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa'];
function picture(x, y, z) { const k = .1; CUT.forEach((row, j) => [...row].forEach((c, i) => { if (c !== '.') for (const q of [.25, .75]) for (const w of [.25, .75]) R.plot(x + (i + q - 20) * k, y, z + (8 - j - w) * k * 1.1, c === 'w' ? R.rgb(...(j % 2 ? [92, 148, 146] : [66, 112, 120])) : shade(C.granite, c === 'b' ? 1 : c === 'c' ? 4 : 0)); })); }
export const { net, bed, sights, open, people, drawActors, over, light, NIGHT, DUST, underfoot, colliders, inBounds, turnBack, GRID, ENTRIES, HERS, WHEELS } = hall;
export const middle = net.cellOn(['basin', .7]), beside = net.cellOn(['race', 11]);

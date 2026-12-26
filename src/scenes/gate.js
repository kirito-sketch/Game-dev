// The last gate: the old relief gate, the new pipe over it, two latches, and a hole in the floor where part of the gallery used to be.
// Story logic is in gate-story.js.
import { PALETTE as C, PEOPLE } from '../config.js';
import * as R from '../renderer.js';
import * as FX from '../effects.js';
import * as W from '../waterworks.js';
import * as P from '../props.js';
import * as D from '../depot.js';
import * as K from '../carving.js';
import * as N from '../night.js';
import { newPerson } from '../characters.js';
import { makeHall, circle, box, lampAt } from '../hall.js';
import { BRIM } from '../water.js';
import { kept } from '../tale.js';
export const ART = ['halls', 'cast', 'cast-2']; // what the Illustrated Edition fetches for it
const { shade, noise } = R, ROOM = [-9.6, -5.6, 10, 6.6], Y0 = ROOM[1];
export const ARCH = [-2.6, -1], LATCH = [[-5.4, -4.5], [4.6, -4.5]], RED = [-.4, -4.6], RELIEF = [6.6, .1], LIVE = 2.7, HOLE = [7.7, 4.9, 1.7], POCKET = [-3.4, 5.3], EDGE = [5.6, 4.6], HERSTAND = [-1.6, 1.5];
export const inArena = (x, y) => x > -7.8 && x < 5.4 && y > -3.7 && y < 1.7;
const plate = (x, y, z, text) => { const w = text.length * .15 + .1; R.box(x - w, y, z - .28, x + w, y + .05, z + .24, C.steel, 2); D.stencil(x, y + .07, z + .16, text, R.rgb(168, 58, 42), .07); };
const hall = makeHall({
  room: ROOM, high: 4, lime: .15, grade: [.33, .35, .54], rect: { x: -290, y: -220, w: 920, h: 700 },
  plan: {
    channels: { live: { path: [[-9.9, LIVE], [6.6, LIVE], [6.6, -6]], width: .9 }, pocket: { path: [[POCKET[0] - 1.6, POCKET[1]], [POCKET[0] + 1.8, POCKET[1]]], width: 1.1 }, spill: { path: [[POCKET[0] + .4, POCKET[1]], [POCKET[0] + .4, LIVE]], width: .7 } },
    springs: [{ id: 'hill', on: ['live', 0] }, { id: 'kept', on: ['pocket', 1] }], outlets: [['live', 25]], speed: 4,
    gates: [{ id: 'seal', ways: [['spill', 1.2]] }, { id: 'last', ways: [['live', 21.8]] }],
  },
  doors: [{ side: 'x', a0: ARCH[0], a1: ARCH[1] }], holes: [[-7.6, 3.3]], pillars: [[-8.2, 4.4, 3], [1.6, 5.6, 1.4], [9, -4.2, 3.2]], hangs: [[-3, -1.6, 4]], root: [[2.2, .4, 5], [2.8, .24, 2]], rocks: [[9, 2.6, .5, 4], [5, 6.2, .4, 8]],
  entries: { arch: { x: -8.6, y: -1.8, yaw: .1 } }, hers: { arch: { x: -7.6, y: 1.6, yaw: 0 } },
  more: {
    solid: [circle(HOLE[0], HOLE[1], HOLE[2], 'hole'), ...LATCH.map(([x, y]) => circle(x, y - .3, .4, 'latch')), circle(RED[0], RED[1] - .3, .5, 'red'), circle(RELIEF[0] + .9, RELIEF[1], .4, 'relief')],
    people: () => ({ dev: newPerson(PEOPLE.dev, .4, -3.4, 2.6), kavya: Object.assign(newPerson(PEOPLE.kavya, -9, -1.8, 0), { away: true }), basha: Object.assign(newPerson({ ...PEOPLE.farmer, as: 'driver', shirt: [196, 120, 70] }, -9, -1.8, 0), { away: true }), elder: gone(PEOPLE.raghavaOld || PEOPLE.raghava), devThen: gone(PEOPLE.dev) }),
    top(x, y, e, fine, ix, iy) { const d = Math.hypot(x - HOLE[0], (y - HOLE[1]) * 1.1) - HOLE[2] + (noise(x * 2, y * 2) - .5) * .7; return d < 0 ? (d > -.18 ? R.rgb(96, 84, 92) : d > -.5 ? R.rgb(38, 34, 52) : R.rgb(14, 13, 26)) : d < .5 && noise(x * 5, y * 5) > .6 ? R.rgb(70, 62, 76) : null; },
    baked(stage) {
      stage.put(ROOM[0], Y0, ROOM[2], Y0 + 1, 3.4, () => { const y = Y0 + .55; R.capsule([ROOM[0], y, 2.3], [ROOM[2], y, 2.3], .42, .42, C.steel, 'solid'); for (const x of [-7.4, -2.6, 2.4, 7]) { R.capsule([x, y, 2.3], [x + .12, y, 2.3], .5, .5, C.steel, 'solid'); R.box(x, Y0, 1.3, x + .14, y, 1.85, C.steel, 4); } for (const x of [-3.9, 1.1]) R.capsule([x, y, 2.3], [x + .9, y, 2.3], .435, .435, C.band, 'solid'); P.vardhanaMark(-3.45, y + .45, 2.1); P.vardhanaMark(1.55, y + .45, 2.1); });
      for (const [k, [x, y]] of LATCH.entries()) stage.near(x, y - .3, .6, 2.6, () => { K.pipe([[x, y - .3, 0], [x, y - .3, 1.95]], .22); plate(x + .72, y - .4, 1.1, String(k + 1)); }); stage.near(RED[0], RED[1] - .3, .7, 2.6, () => { K.pipe([[RED[0], RED[1] - .3, 0], [RED[0], RED[1] - .3, 1.95]], .3); });
      stage.near(RELIEF[0] + .9, RELIEF[1], .8, 2.2, () => { const [x, y] = [RELIEF[0] + .9, RELIEF[1]]; R.box(x - .3, y - .3, 0, x + .3, y + .3, 1.15, C.granite, 5); R.box(x - .4, y - .4, 1.15, x + .4, y + .4, 1.3, C.capstone, 2); });
      stage.put(-7.6, Y0, -5.9, Y0 + .3, 3, () => {}); for (const [x, y, s] of [[6.2, 5.9, .4], [9.2, 5.5, .5], [6.1, 3.9, .3]]) stage.near(x, y, .5, .6, () => R.box(x - s, y - s * .7, 0, x + s, y + s * .7, s, C.granite, x * 3));
    },
    sights: [[-3.4, 5], [6.6, -.6], [7, 4]],
    draw(S, t) {
      LATCH.forEach(([x, y], k) => W.ironWheel(x, y, S.latch[k] * 3)); W.ironWheel(RED[0], RED[1], S.red * 5, true); if (S.pin) R.capsule([LATCH[1][0] - .9, LATCH[1][1] + .12, .3], [LATCH[1][0] + .5, LATCH[1][1] + .1, 1.7], .055, .055, [200, 158, 92], 'solid');
      const shake = S.press * Math.sin(t * 38) * .03; for (let q = 0; q < 6.283; q += .06) for (const r of [.62, .7]) for (const w of [0, .06]) R.plot(RELIEF[0] + .9 + shake + Math.cos(q + S.relief) * r, RELIEF[1] + .42 + w, 1 + Math.sin(q + S.relief) * r, shade(C.granite, Math.floor((q * 2.55) % 2) ? 3 : 2)); for (let k = 0; k < 4; k++) R.capsule([RELIEF[0] + .9 + shake, RELIEF[1] + .44, 1], [RELIEF[0] + .9 + shake + Math.cos(S.relief + k * 1.571) * .66, RELIEF[1] + .44, 1 + Math.sin(S.relief + k * 1.571) * .66], .05, .05, C.granite, 'solid');
      if (S.spar) S.spar.staffs(true); if (S.press > .05) for (const x of [-7.3, 2.5, 7.1]) for (let n = 0; n < 5; n++) { const u = (t * 2 + n / 5 + x) % 1; FX.mote(x + Math.sin(n * 4) * .1, Y0 + 1 + u * .5, 2.2 - u * 1.4, W.TONES[4], S.press * (1 - u)); }
      if (S.hang) R.capsule([5.1, 4.3, .06], [6.1, 4.7, .02], .05, .05, C.steel, 'solid');
    },
    over(S, t) { if (S.mem > 0) for (let k = 0; k < 46; k++) { const u = (t * (S.still ? .03 : .2) + k * .137) % 1, a = k * 2.4; FX.mote(3 + Math.cos(a) * (1 + k % 7 * .7), .4 + Math.sin(a) * (.5 + k % 4 * .5), u * 3, [196, 234, 255], S.mem * Math.sin(u * Math.PI)); } },
    light(S, t) { const p = S.power, wob = S.press > .3 && noise(t * 6, 1) > .82 ? .5 : 1; return [lampAt(-3.4, -3.6, 1.6, 96, [.98 * p * wob, .94 * p * wob, .8 * p * wob]), lampAt(4, -3.6, 1.6, 96, [.98 * p, .94 * p, .8 * p]), lampAt(-1, 0, .4, 110, [.7 + .1 * p, .7 + .08 * p, .84]), lampAt(6.6, .4, .6, 58, [.72, .86, .98]), lampAt(...POCKET, 0, 60, [.5, .84, .96]), ...(S.mem ? [lampAt(4.4, .6, .8, 140 * S.mem, [.78, .98, 1.22])] : [])]; },
    after(S, t) { if (S.spar) S.spar.marks(t); for (const x of [-3.4, 4]) { R.box(x - .3, Y0 + .1, 3.4, x + .3, Y0 + .3, 3.55, C.steel, 2); if (S.power > .3) for (let a = -.24; a < .25; a += .045) R.plot(x + a, Y0 + .32, 3.46, R.rgb(255, 246, 210)); } },
  },
});
const gone = look => Object.assign(newPerson(kept(look), 0, 0, 0), { away: true, own: false });
export const { net, bed, ford, sights, open, people, drawActors, over, light, NIGHT, DUST, underfoot, colliders, inBounds, turnBack, GRID, ENTRIES, HERS, WHEELS } = hall;

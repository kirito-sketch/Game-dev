// Under the pump house: a stepped tank, a hall of pillars, three of them that turn, and the company's machines bolted over all of it.
// Story logic is in court-story.js.
import { PALETTE as C, PEOPLE } from '../config.js';
import * as R from '../renderer.js';
import * as FX from '../effects.js';
import * as W from '../waterworks.js';
import * as T from '../terrain.js';
import * as K from '../carving.js';
import { newPerson, drawPerson } from '../characters.js';
import { makeHall, circle, box, lampAt } from '../hall.js';
import { BRIM } from '../water.js';
import { LOOK, own } from '../look.js';
import { GRANITE } from '../granite.js';
import { kept } from '../tale.js';
export const ART = ['halls', 'court', 'cast', 'cast-2']; // what the Illustrated Edition fetches for it
const { shade, clamp, noise } = R, ROOM = [-11, -6.6, 11.4, 7.4], Y0 = ROOM[1];
export const TURN = [[-6.8, -3.3], [-3.2, -3.3], [.4, -3.3]], RUN = -1.3, DRAINS = [-5.6, -2, 1.6], LEVER = [3.8, -3.4], STAIR = [.7, 2.3], WAY = [4.6, 6.2], RELIEF = [8.9, Y0 + .34], SHRINE = [-9.7, -5.2], TANK = [6.6, 3.2], SIT = [9.3, -4.6], KEPT = [3.2, 5.4];
export const FACES = ['river', 'lotus', 'yali', 'sun'];
const granite = Object.fromEntries(Object.entries(PEOPLE.stranger).map(([k, v]) => [k, Array.isArray(v) ? k === 'hair' ? [112, 104, 108] : k === 'skin' ? [186, 178, 174] : k === 'border' ? [120, 112, 114] : [158, 150, 148] : v]));
export const HERS_POSE = { sit: 1, z: -.12, grip: 1, bow: .22 }, stone = Object.assign(newPerson(granite, RELIEF[0], RELIEF[1] + .1, 1.35), HERS_POSE, { z: .52 });
// the woman in the wall: cut deep, and until the water comes, under a year's thickness of silt
function woman(silt) {
  const [x, y] = RELIEF; if (silt < .95 && !own('seated', x, y)) { drawPerson(stone, 0); const h = stone.hands[0], g = stone.hands[1]; const m = [(h[0] + g[0]) / 2, (h[1] + g[1]) / 2 + .1, (h[2] + g[2]) / 2]; for (let a = -.24; a <= .24; a += .04) for (let q = 0; q < .16; q += .04) if (Math.abs(a) < .24 - q * .9) R.plot(m[0] + a, m[1] + .1, m[2] + q, shade(C.granite, 4)); }
  if (silt > .02) for (let a = -1.15; a <= 1.15; a += .045) for (let z = .5; z < 2.7; z += .045) { const edge = Math.hypot(a / 1.15, (z - 1.5) / 1.25), n = noise((x + a) * 2.2, z * 2.2); if (edge > 1 || n * .5 + (2.7 - z) / 2.2 * .6 < 1.02 - silt * 1.02) continue; R.plot(x + a, y + .3 + (1 - edge) * .3 + n * .1, z, shade([128, 96, 74], clamp(Math.floor(1 + n * 3), 0, 4))); }
}
export function relief(silt, t) {
  const [x, y] = RELIEF; R.still('relief', silt, () => woman(silt));
  if (silt < 1 && silt > 0 || S0.pour > .05) for (let n = 0; n < 60; n++) { const u = (t * 1.3 + n * .137) % 1, a = Math.sin(n * 7.3) * .8; R.plot(x + a, y + .62, 2.9 - u * 2.8, R.rgb(...W.TONES[n % 3 ? 3 : 4])); }
}
const S0 = { pour: 0 };
const hall = makeHall({
  room: ROOM, high: 4.2, rect: { x: -300, y: -230, w: 960, h: 740 }, lime: .3, grade: [.36, .38, .58],
  plan: {
    channels: {
      run: { path: [[-11.4, RUN], [8.4, RUN], [8.4, -5]], width: .8 }, d0: { path: [[DRAINS[0], RUN], [DRAINS[0], 6.1]], width: .7 }, d1: { path: [[DRAINS[1], RUN], [DRAINS[1], 6.1]], width: .7 }, d2: { path: [[DRAINS[2], RUN], [DRAINS[2], 6.1]], width: .7 },
      palace: { path: [[3.2, 6.1], [-11.4, 6.1]], width: .8 }, fill: { path: [[TANK[0], RUN], [TANK[0], TANK[1]]], width: .8 }, tank: { path: [[TANK[0] - .6, TANK[1]], [TANK[0] + .6, TANK[1]]], width: 4, kind: 'deep' },
    },
    springs: [{ id: 'lever', on: ['run', 0], shut: true }, { id: 'old', on: ['tank', .6] }], outlets: [['palace', 14.4], ['run', 23.3]], speed: 5, ebb: 2.4,
    gates: [...[0, 1, 2].map(k => ({ id: 'p' + k, ways: [['d' + k, .75], ['run', DRAINS[k] + 11.4 + .8]] })), { id: 'sluice', ways: [['fill', 1.3]] }],
  },
  doors: [{ side: 'x', a0: STAIR[0], a1: STAIR[1] }, { side: 'y', a0: WAY[0], a1: WAY[1], h: 2.4 }], holes: [[-7.9, 3.4], [2.6, 3.5]],
  pillars: [[-9.4, 4, 3.4], [-3.8, 4.1, 3.4], [-.2, 4.1, 1.2], [10.5, .2, 3]], hangs: [[-5.4, -3.9, 4.2], [-.8, .8, 4.2]], root: [[-1.9, .6, 3], [-1.2, .34, 6], [-2.6, .26, 9], [2.9, .3, 4]],
  entries: { stairs: { x: -10, y: 1.5, yaw: .1 }, way: { x: 5.4, y: -5.2, yaw: 1.7 } }, hers: { stairs: { x: 4.2, y: 1.6, yaw: 2.6 }, way: { x: 7.4, y: -2.6, yaw: 1.7 } },
  more: {
    solid: [...TURN.map(([x, y]) => circle(x, y, 1, 'pillar')), circle(...LEVER, .36, 'lever'), box(SHRINE[0] - .9, SHRINE[1] - .6, SHRINE[0] + .9, SHRINE[1] + .55, 'shrine'), box(7.7, Y0, 10.1, Y0 + .85, 'relief'), box(-8.4, 2.9, -6.5, 4, 'motor'), circle(7.3, -5.9, .5, 'yali'), circle(10.6, -5.9, .5, 'yali'), circle(3.9, -5.9, .5, 'yali')],
    people: () => ({ potter: gone({ ...PEOPLE.ammaYoung, as: 'potWoman', sari: [196, 176, 120], shirt: [150, 90, 70] }), gardener: gone(PEOPLE.builder || PEOPLE.farmer), dancer: gone({ ...PEOPLE.farmer, hair: [214, 150, 60], beard: [196, 120, 50] }) }),
    top(x, y, e, fine, ix, iy) { const d = Math.max(Math.abs(x - TANK[0]) - 2.6, Math.abs(y - TANK[1]) - 2); if (d > 0 && d < 1.2 && e > .1 && Math.abs(x - TANK[0]) > .6 | y > TANK[1]) { const q = d % .4; if (LOOK.art) return T.mix(GRANITE, (q < .2 ? .92 : .66) - (1.2 - d) * .16, ix, iy); return T.mix(GRANITE, (q < .06 ? 1.12 : q > .33 ? .5 : .74) + (fine - .5) * .08 - (1.2 - d) * .12, ix, iy); } return null; }, // the steps of the tank
    baked(stage) {
      stage.near(...SHRINE, 1.1, 3, () => K.shrine(...SHRINE)); for (const [x, f, a] of [[7.3, 1, -.55], [10.6, -1, .4], [3.9, 1]]) stage.near(x, -5.9, .8, 3.8, () => K.yali(x, -5.9, f, 3.3, a));
      stage.put(ROOM[0], Y0, 4, Y0 + .3, 3, () => { K.elephants(-8.6, 3.4, Y0 + .16, 2.95); for (let a = -8.6; a < 3.4; a += .045) for (const z of [1.86, 3.06]) R.plot(a, Y0 + .16, z, shade(C.granite, z > 2 ? 4 : 1)); });
      stage.put(7.6, Y0, 10.2, Y0 + 1.1, 3.4, () => { const [x] = RELIEF; R.box(x - 1.25, Y0, .1, x + 1.25, Y0 + .85, .5, C.granite, 7); if (LOOK.art && LOOK.art.things && LOOK.art.things.seated) return; R.face('y', Y0 + .14, x - 1.15, x + 1.15, .5, 2.9, (a, z) => Math.hypot((a - x) / 1.15, (z - 1.6) / 1.3) < 1 ? shade(C.granite, noise(a * 2, z * 2) > .6 ? 1 : 0) : null); for (let q = 0; q < Math.PI * 2; q += .02) for (const r of [1, 1.07]) R.plot(x + Math.cos(q) * 1.15 * r, Y0 + .2, 1.6 + Math.sin(q) * 1.3 * r, shade(C.granite, 4)); }); // the hollow she sits in
      stage.put(-8.5, 2.8, -6.4, 4.1, 1.4, () => K.motor(-7.4, 3.5)); stage.put(-11, 2.6, -7.8, 3.8, 4, () => K.pipe([[-8.3, 3.4, .7], [-10.4, 3.4, .7], [-10.4, 3.4, 4]], .2));
      stage.put(9.3, 1.4, 11.4, 5.4, 4.6, () => { K.pipe([[9.1, 4.2, -.3], [9.1, 4.2, 1.5], [10.9, 4.2, 1.5], [10.9, 4.2, 4.4]], .3, [[9.6, 4.2, 1.5], [10.2, 4.2, 1.5]]); }); // drinking from the tank
      for (const k of [0, 1, 2]) stage.near(DRAINS[k], 6.1, .2, .1, () => {}); stage.put(-11, 6.5, -8.6, 7.2, 1.2, () => { R.box(-10.6, 6.7, 0, -9, 7, 1.1, C.granite, 4); K.sign('sun', -9.8, 7.02, .62, .08, 0); });
    },
    sights: [[-3.2, -3.2], [8.9, -5.4], [-9.7, -4.8], [9.4, 4.2]],
    draw(S, t) {
      TURN.forEach(([x, y], k) => K.turning(x, y, FACES, S.at[k], { shine: S.lit[k], shake: S.spin === k ? Math.sin(t * 40) * .015 : 0 })); K.brassLever(...LEVER, S.lever); S0.pour = S.pour; relief(S.silt, t);
      if (S.way < 1) { R.box(WAY[0] + .02, Y0 - .16, S.way * 2.2, WAY[1] - .02, Y0 + .02, 2.38, C.granite, 11); K.sign('lotus', 5.4, Y0 + .04, 1.4 + S.way * 2, .09, 1); } if (S.boat) { const b = S.boat; R.box(b.x - .14, b.y - .06, b.z, b.x + .14, b.y + .06, b.z + .05, C.cream, 2); }
      if (S.petals) for (let k = 0; k < 9; k++) R.sphere(-3.1 + Math.cos(k * .7) * .24, RUN - .75 + Math.sin(k * .7) * .24, .1, .1, [214, 232, 246], 'solid');
    },
    over(S, t) { const on = { on: hall.bed.wet, light: W.TONES }; FX.rings(TANK[0] - .4, TANK[1] + .4, -BRIM, t, 3.4, { ...on, reach: 1.1 }); if (S.mem > 0) for (let k = 0; k < 40; k++) { const u = (t * .16 + k * .137) % 1, a = k * 2.4; FX.mote(-3.2 + Math.cos(a) * (1 + k % 7 * .75), -1.9 + Math.sin(a) * (.5 + k % 3 * .3), u * 2.8, [196, 234, 255], S.mem * Math.sin(u * Math.PI)); } },
    light: S => [lampAt(-3.2, -2.4, .9, 120, [.82, .82, .9]), lampAt(SHRINE[0], SHRINE[1] + .5, .5, 46, [1.1, .86, .56]), lampAt(TANK[0], TANK[1], 0, 96, [.56, .84, .94]), lampAt(-7.4, 4.2, .8, 34, [.8, .8, 1]), lampAt(8.9, Y0 + 1, 1.2, 44 + 50 * (1 - S.silt), [.72 + (1 - S.silt) * .34, .9 + (1 - S.silt) * .2, 1.02]), ...(S.mem ? [lampAt(-3.2, -2, .8, 130 * S.mem, [.8, 1, 1.22])] : [])],
    after(S, t) { FX.flame(SHRINE[0], SHRINE[1] + .1, .5, t, 4, .7); },
  },
});
const gone = look => Object.assign(newPerson(kept(look), 0, 0, 0), { away: true, own: false });
export const { net, bed, ford, sights, open, people, drawActors, over, light, NIGHT, DUST, underfoot, colliders, inBounds, turnBack, GRID, ENTRIES, HERS } = hall, WHEELS = Object.fromEntries(TURN.map(([x, y], k) => ['p' + k, [x, y + .8]]));

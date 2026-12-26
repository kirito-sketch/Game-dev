// Scene 10, the memory pool. One deep pool and three sluices that look the same. One of them sends the water down an old channel under
// the back wall, and the light it throws there shows what has been put in since. Story logic is in pool-story.js.
import { own } from '../look.js';
import { PALETTE as C, PEOPLE } from '../config.js';
import * as R from '../renderer.js';
import * as FX from '../effects.js';
import * as W from '../waterworks.js';
import * as P from '../props.js';
import { newPerson } from '../characters.js';
import { makeHall, box, lampAt } from '../hall.js';
import { BRIM } from '../water.js';
import { kept } from '../tale.js';
export const ART = ['halls', 'cast', 'cast-2']; // what the Illustrated Edition fetches for it
const { shade, clamp } = R, ROOM = [-9, -5.4, 10.2, 5.8], Y0 = ROOM[1];
export const DOOR = [-2.7, -1.1], GATES = { north: [.35, -2.3], east: [3.2, -.1], south: [-3.2, 4.45] }, PIPE = { x0: 5.4, z: 2.15 }, RUNGS = 9.1, SLIP = [-4.7, -1.75], RIM = [-4.9, .25], SCENE = [6.6, -2.4];
export const LOOKS = { devYoung: { ...PEOPLE.dev, as: 'devYoung', hair: [34, 28, 34], moustache: [34, 28, 34], shirt: [196, 170, 120], watch: undefined }, workman: { as: 'workman', scale: 1.02, shirt: [58, 104, 164], legs: [72, 74, 92], hair: [236, 196, 70], skin: [140, 92, 68], shoe: [56, 48, 50] } };
const hall = makeHall({
  room: ROOM, high: 3.6,
  plan: {
    channels: {
      feed: { path: [[-9.4, 1.2], [-2.2, 1.2]], width: .8 }, pool: { path: [[-2.2, 1.2], [.4, 1.2]], width: 4.4, kind: 'deep' }, north: { path: [[-1, 1.2], [-1, -4.5]], width: .8 }, east: { path: [[.4, 1.2], [5, 1.2], [5, -4.4], [10.5, -4.4]], width: .8 }, south: { path: [[-2, 1.2], [-2, 6.2]], width: .8 },
    },
    springs: [{ id: 'hill', on: ['feed', 0] }], outlets: [['east', 15.7], ['south', 4.9]],
    gates: [{ id: 'north', ways: [['north', 3.5]] }, { id: 'east', ways: [['east', 2.8]] }, { id: 'south', ways: [['south', 3.25]] }], speed: 3.4,
  },
  doors: [{ side: 'x', a0: DOOR[0], a1: DOOR[1] }], holes: [[-5.6, 3], [9.1, 3.1]], pillars: [[-6.9, 4.2, 2.2], [7.6, 3.6, 1.2]], hangs: [[-4.6, -3.2, 3.7], [-.2, 1.2, 3.7]], root: [[-1.9, .5, 3], [-.4, .42, 7], [.5, .24, 2], [-2.7, .2, 5]], rocks: [[-1, -4.75, .34, 3], [9.3, 1.6, .55, 6]],
  wheels: GATES, entries: { door: { x: -8.1, y: -1.9, yaw: .1 }, rungs: { x: 8.9, y: -3.6, yaw: 1.6 } }, hers: { door: { x: -7.7, y: .2, yaw: .1 } },
  more: {
    solid: [box(5.1, 2.6, 7.6, 3.3, 'fallen'), box(-6.2, 4.7, -3.9, 5.6, 'steps')],
    people: () => ({ thenRaghava: gone(kept(PEOPLE.raghava)), thenDev: gone(kept(LOOKS.devYoung)), manA: gone(kept(LOOKS.workman)), manB: gone(kept({ ...LOOKS.workman, shirt: [70, 118, 178] })) }),
    baked(stage) {
      stage.put(5, 2.5, 7.8, 3.5, 1, () => { if (own('fallen', 6.4, 2.95)) return R.shadowBox(5.2, 2.6, 7.5, 3.4, .6); R.capsule([5.4, 2.95, .34], [7.4, 2.95, .34], .34, .34, C.granite, 'solid'); for (const q of [5.8, 6.6]) R.capsule([q, 2.95, .34], [q + .08, 2.95, .34], .39, .39, C.granite, 'solid'); R.shadowBox(5.2, 2.6, 7.5, 3.4, .6); }); // the fallen pillar, by the east sluice
      stage.put(-6.3, 4.6, -3.8, 5.8, 1, () => { for (let k = 0; k < 4; k++) R.box(-6.1 + k * .55, 4.75 + (k === 2 ? .12 : 0), 0, -5.57 + k * .55, 5.6, .72 - k * .17, C.granite, 30 + k); }); // broken steps, by the south one
      stage.put(8.5, Y0 - .1, 9.7, Y0 + .4, 3.8, () => { for (let z = .3; z < 3.4; z += .36) { R.capsule([RUNGS - .28, Y0 + .22, z], [RUNGS + .28, Y0 + .22, z], .04, .04, C.steel, 'solid'); } for (const s of [-1, 1]) R.capsule([RUNGS + s * .28, Y0 + .16, .1], [RUNGS + s * .28, Y0 + .16, 3.5], .035, .035, C.steel, 'solid'); }); // iron, and not old
    },
    sights: [[-1.8, 1.2], [-1, -4.4], [6.4, 2.9], [9.1, -4.8]],
    draw(S, t) {
      const lit = .3 + .7 * S.lit; R.dim([lit, lit, lit + (1 - S.lit) * .06], () => pipeline());
      if (S.boat) { const { x, y, yaw } = S.boat; P.paperBoat(x, y, -BRIM + .02 + Math.sin(t * 2) * .012, yaw || .5, Math.sin(t * 1.3) * .05, false, .9); }
      if (S.book) { const b = S.book; R.box(b.x - .16, b.y - .12, b.z, b.x + .16, b.y + .12, b.z + .09, C.wood, 2); }
      if (S.tape) { const [a, b] = S.tape, n = 60; for (let k = 0; k <= n; k++) { const u = k / n; R.plot(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u - Math.sin(u * Math.PI) * .1, shade(C.brass, k % 6 ? 4 : 1)); } }
      if (S.length) { const p = S.length; R.capsule([p.x, p.y - .9, p.z], [p.x, p.y + .9, p.z], .2, .2, C.steel, 'solid'); R.capsule([p.x, p.y + .1, p.z], [p.x, p.y + .45, p.z], .215, .215, C.band, 'solid'); }
    },
    over(S, t) { const on = { on: hall.bed.wet, light: W.TONES }; FX.rings(-2.6 + Math.sin(t * .3) * .8, 1.6, -BRIM, t, 3.1, { ...on, reach: 1 }); if (S.flash > 0) for (let k = 0; k < 60; k++) FX.mote(4 + k * .1, Y0 + .7, .5 + (k * 7 % 20) * .12, [255, 255, 255], S.flash);
      if (S.mem > 0) for (let k = 0; k < 26; k++) { const u = (t * .16 + k * .137) % 1, a = k * 2.4; FX.mote(SCENE[0] + Math.cos(a) * (1.1 + k % 5 * .3), SCENE[1] + Math.sin(a) * (.9 + k % 4 * .22), u * 2.6, [196, 234, 255], S.mem * Math.sin(u * Math.PI)); } },
    light: S => { const m = S.mem; return [lampAt(-1.8, 1.2, 0, 74, [.5, .8, .94]), ...(S.lit ? [lampAt(7.4, Y0 + .6, 1.6, 78 * S.lit, [.66, .9, 1])] : []), ...(m > 0 ? [lampAt(SCENE[0], SCENE[1], .6, 82 * m, [.82, 1.02, 1.24])] : [])]; },
  },
});
const gone = look => Object.assign(newPerson(look, SCENE[0], SCENE[1], 0), { away: true, own: false });
// the new pipe: out of the wall, along it, and down into the floor. A blue band, and the company's mark on it
function pipeline() {
  const y = Y0 + .42, { x0, z } = PIPE; R.capsule([x0, y, z], [8.3, y, z], .3, .3, C.steel, 'solid'); R.capsule([x0, y, z], [x0, y, 0], .3, .3, C.steel, 'solid'); R.sphere(x0, y, z, .32, C.steel, 'solid'); R.capsule([8.3, y, z], [8.3, Y0, z], .3, .3, C.steel, 'solid'); R.sphere(8.3, y, z, .32, C.steel, 'solid');
  for (const x of [6.1, 7.9]) { R.capsule([x, y, z], [x + .1, y, z], .37, .37, C.steel, 'solid'); R.box(x - .06, Y0, z - .6, x + .16, y, z - .3, C.steel, 4); }
  R.capsule([6.7, y, z], [7.35, y, z], .315, .315, C.band, 'solid'); P.vardhanaMark(7.02, y + .33, z - .16); R.capsule([x0, y, .55], [x0, y, .72], .37, .37, C.steel, 'solid');
}
export const { net, bed, sights, open, people, drawActors, over, light, NIGHT, DUST, underfoot, colliders, inBounds, turnBack, GRID, ENTRIES, HERS, WHEELS } = hall;

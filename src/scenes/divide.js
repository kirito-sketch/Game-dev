// Scene 09, the divided channel. A current too strong to wade cuts the hall in two. Sent another way it lets him over, and leaves the arm
// she is standing in with nothing coming down it. There is a gate on each bank that brings hers back. Story logic is in divide-story.js.
import { PALETTE as C } from '../config.js';
import * as R from '../renderer.js';
import * as FX from '../effects.js';
import * as W from '../waterworks.js';
import { makeHall, lampAt } from '../hall.js';
import { BRIM } from '../water.js';
import { lotus } from '../granite.js';
export const ART = ['halls', 'cast-2']; // what the Illustrated Edition fetches for it
const { shade, noise } = R, ROOM = [-9, -5.2, 10.8, 5.2], Y0 = ROOM[1];
export const TURN = [-.7, -1.7], WEST = [-2.3, -2.9], EAST = [7.5, 2.3], WAY = [6.9, 8.4], POOL = [-4.2, 1.5], DOOR = [-1.7, -.1], CROSS = 1;
const hall = makeHall({
  room: ROOM, high: 3.5, lime: .5,
  plan: {
    channels: {
      head: { path: [[1, -5.6], [1, -3.1]], width: 1.3, kind: 'current' }, swift: { path: [[1, -3.1], [1, 5.6]], width: 1.3, kind: 'current' }, arm: { path: [[1, 1.5], [-9.4, 1.5]], width: .8 }, pool: { path: [[-5.2, 1.5], [-3.2, 1.5]], width: 2 },
      aside: { path: [[1, -3.1], [6, -3.1], [6, 5.6]], width: .8 }, link: { path: [[6, 1.8], [1, 1.8]], width: .8 }, old: { path: [[1, -4.1], [-6.6, -4.1], [-6.6, 1.5]], width: .7 },
    },
    springs: [{ id: 'hill', on: ['head', 0] }], outlets: [['swift', 8.7], ['arm', 10.4], ['aside', 13.7]],
    gates: [{ id: 'turn', ways: [['swift', .6], ['aside', 1.1]] }, { id: 'west', ways: [['old', 1.5]] }, { id: 'east', ways: [['link', .8]] }], speed: 4,
  },
  doors: [{ side: 'x', a0: DOOR[0], a1: DOOR[1] }, { side: 'y', a0: WAY[0], a1: WAY[1], h: 2.4 }], holes: [[-4.6, 2.9], [3.2, 3], [9.4, 2.8]],
  pillars: [[-7.9, 4, 2.6], [-1.6, 3.9, 1], [3.5, -1, 3], [3.6, 4, 1.4], [8.9, 4.1, 2.2]], hangs: [[-3.4, -2, 3.6], [4.2, 5.6, 3.7]], root: [[-8, .4, 4], [4.6, .34, 6], [5.1, .2, 2]], rocks: [[9.8, -1.2, .6, 5], [-8.1, -4.2, .4, 9]],
  wheels: { turn: TURN, west: WEST, east: EAST }, entries: { door: { x: -8.1, y: -.9, yaw: .1 }, way: { x: 7.6, y: -4.1, yaw: 1.7 } }, hers: { door: { x: -7.9, y: .4, yaw: .1 }, way: { x: 6.7, y: -3.9, yaw: 1.7 } },
  more: {
    baked(stage) { // over the arch, the flower; and on the wall between, the same channel drawn dividing round it
      stage.put(-1.2, Y0, 2.9, Y0 + .4, 3.2, () => { lotus(1, Y0 + .05, 2.2, .11); R.box(-.1, Y0 - .05, 1.42, 2.1, Y0 + .12, 1.54, C.granite, 3); });
      stage.put(-6, Y0, -2.6, Y0 + .4, 2.6, () => { const y = Y0 + .24, line = (pts, c) => { for (let k = 1; k < pts.length; k++) for (let u = 0; u < 1; u += .01) for (const w of [-.04, 0, .04]) R.plot(pts[k - 1][0] + (pts[k][0] - pts[k - 1][0]) * u + w, y + .02, pts[k - 1][1] + (pts[k][1] - pts[k - 1][1]) * u, c); }; R.box(-5.9, Y0, .7, -2.9, y, 2.4, C.granite, 5); const b = R.rgb(78, 132, 136); line([[-4.4, 2.3], [-4.4, 1.9], [-5.4, 1.5], [-5.4, .9]], b); line([[-4.4, 1.9], [-3.4, 1.5], [-3.4, .9]], b); line([[-5.4, 1.1], [-3.4, 1.1]], b); for (const x of [-5.4, -3.4]) R.drum(x, y, .12, 1.02, 1.18, C.granite, null, true); });
    },
    sights: [[1, -4.6], [-4.4, Y0 + .3], [-7.4, -4.4], [3.4, .2]],
    over(S, t) { const n = hall.net; for (const [id, s, x, y] of [['head', 1, 1, -4.4], ['swift', 3, 1, -.4], ['swift', 6, 1, 2.8]]) if (n.flow[n.cellOn([id, s])] > .3 && n.level[n.cellOn([id, s])] > .5) FX.rings(x + Math.sin(t) * .2, y, -BRIM, t, .7, { on: hall.bed.wet, light: W.TONES, reach: .5 }); },
    light: () => [lampAt(-4.2, 1.5, 0, 46, [.6, .86, .98]), lampAt(1, Y0 + .6, 2, 54, [.74, .9, 1.1])],
  },
});
export const { net, bed, sights, open, people, drawActors, over, light, NIGHT, DUST, underfoot, colliders, inBounds, turnBack, GRID, ENTRIES, HERS, WHEELS } = hall;

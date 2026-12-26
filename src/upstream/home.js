// Grandfather's House in the new opening. The rooms are the ones in ../scenes/house.js. What is new is under the floor.
import * as house from '../scenes/house.js';
import { PALETTE as C } from '../config.js';
import * as R from '../renderer.js';
import * as I from '../interior.js';
import * as FX from '../effects.js';
import { mix } from '../terrain.js';
export { ART, DESK, LAMP, HOLE, COT, PIPE, TRUNK, people, colliders, inBounds, turnBack, underfoot, GRID, ENTRIES } from '../scenes/house.js';
const { rgb, shade } = R;
export const TILES = { tileA: [10.7, 3.4], tileB: [12.1, 4.7], tileC: [10.9, 6.3] }, HOLLOW = 'tileB', HALF = .46; // each a floor slab a little newer than the ones beside it
export const open = () => house.open('now', 'green');
export function drawActors(S, t) {
  if (S.parcel !== 'gone') I.parcel(1.05, 2.75, 1.08, S.parcel === 'open');
  for (const id in TILES) {
    const [x, y] = TILES[id], up = id === HOLLOW ? S.lift : 0, ring = S.ring && S.ring.id === id ? Math.max(0, 1 - S.ring.t) : 0;
    if (up > 0) { // a square hole with the box in it, and the slab leaning on the floor beside it
      R.top(x - HALF, y - HALF, x + HALF, y + HALF, .015, (a, b) => a < x - HALF + .12 ? rgb(44, 34, 42) : b < y - HALF + .16 ? rgb(66, 52, 56) : rgb(30, 24, 34));
      if (S.box !== 'gone') { R.top(x - .27, y - .2, x + .33, y + .26, .03, (a, b) => Math.abs(a - x - .03) < .04 || b > y + .18 ? shade(C.brass, 3) : shade(C.wood, 3)); }
      R.box(x + HALF + .1, y - HALF, 0, x + HALF + .1 + .9 * up, y + HALF, .1, C.granite, 7); continue;
    }
    const lift = ring * Math.abs(Math.sin(S.ring ? S.ring.t * 30 : 0)) * .05;
    R.top(x - HALF, y - HALF, x + HALF, y + HALF, .02 + lift, (a, b) => { const e = HALF - Math.max(Math.abs(a - x), Math.abs(b - y)); return e < .035 ? rgb(70, 60, 66) : mix([176, 166, 150], (e < .09 ? .92 : .84) + ring * .16, Math.floor(a * 20), Math.floor(b * 20)); });
  }
}
export function over(S, t) { if (S.ring && S.ring.t < 1.2) { const [x, y] = TILES[S.ring.id]; FX.rings(x, y, .06, S.ring.t, 9, { reach: 1, life: 1.1 }); } }
export const light = house.light;

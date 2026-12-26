// Grandfather's House, that evening. Drawn by house.js; the wall by the window has been opened up again.
// Story logic is in home-story.js.
import { PALETTE as C, PEOPLE } from '../config.js';
import * as R from '../renderer.js';
import * as P from '../props.js';
import * as FX from '../effects.js';
import * as I from '../interior.js';
import * as H from './house.js';
import { TONES } from '../waterworks.js';
import { newPerson } from '../characters.js';
export const ART = ['rooms', 'cast']; // what the Illustrated Edition fetches for it
export const { TABLE, LAMP, PIPE, SPOUT, inBounds, turnBack, underfoot, GRID } = H;
export const POT = [1.9, 7.2], UNDER = [.66, SPOUT.y];
export const open = () => H.open('home');
export const ENTRIES = { door: { x: 4.7, y: 7.2, yaw: -Math.PI / 2 } };
export const people = () => ({ amma: newPerson(PEOPLE.amma, 6.9, 5.4, 2.6) });
export const colliders = [...H.colliders.filter(c => c.id !== 'rubble' && c.id !== 'tiles'), { x0: 0, y0: SPOUT.y - .5, x1: .95, y1: SPOUT.y + .5, id: 'spout' }];
const pot = (x, y, z, full) => { P.pot(x, y, z, .34, C.brass, 'gloss'); if (full) R.drum(x, y, .17, z + .5, z + .52, TONES[2]); };
export function drawActors(S, t) {
  I.puzzleBox((TABLE[0] + TABLE[2]) / 2, (TABLE[1] + TABLE[3]) / 2, .46, true); if (S.pot === 'floor') pot(...POT, 0); if (S.pot === 'under') pot(...UNDER, .07, S.full > .5);
  const low = S.pot === 'under' ? .5 : .08; for (let z = low; z < 1.02; z += .025) for (const [a, b] of [[0, 0], [.04, .03], [0, -.04]]) if (S.flow > .05 && Math.sin(z * 15 + t * 15 + b * 30) > -.75 + (1 - S.flow)) R.plot(SPOUT.x + .05 + a + (1.02 - z) * .08, SPOUT.y + b, z, R.rgb(...TONES[Math.sin(z * 22 + t * 19) > .5 ? 4 : 3]));
}
export function carry(S, p) { if (S.pot === 'hand') { const [x, y, z] = p.hands[0]; pot(x + Math.cos(p.yaw) * .1, y + Math.sin(p.yaw) * .1, z - .28); } }
export function over(S, t) { if (S.flow > .3) FX.rings(...UNDER, S.pot === 'under' ? .56 : .09, t, .6, { on: (x, y) => Math.hypot(x - UNDER[0], y - UNDER[1]) < (S.pot === 'under' ? .2 : .42), reach: .4, life: .9 }); }
export function light(S, t) { H.light({ evening: true, lamp: true }, t); }

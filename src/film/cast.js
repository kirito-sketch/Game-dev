// The people in the films, posed afresh for every frame, and the small sums every shot uses.
import * as R from '../renderer.js';
import { PEOPLE } from '../config.js';
import { newPerson, drawPerson, cycleOf } from '../characters.js';
import { visible } from '../stage.js';
const { clamp, ease } = R;

export const span = (u, a, b) => ease(clamp((u - a) / (b - a), 0, 1))
export const between = (u, a, b) => u >= a && u < b;
/* ---------- the cast, posed afresh for every frame ---------- */
export const cast = Object.fromEntries(Object.entries({ boy: 'vinayBoy', thatha: 'raghava', old: 'raghavaOld', amma: 'ammaYoung', vinay: 'vinay', driver: 'teaSeller', rider: 'neighbour', walker: 'potWoman', farmer: 'farmer', now: 'amma', king: 'king', sage: 'sage', water: 'water', builder: 'builder', prince: 'prince', man: 'farmer', conductor: 'dev', kid: 'lali' }).map(([k, look]) => [k, newPerson(PEOPLE[look], 0, 0, 0)]));
const ZERO = { z: 0, phase: 0, move: 0, run: 0, crouch: 0, reach: 0, talk: 0, bow: 0, wave: 0, sit: 0, hold: 0, grip: 0 };
export const pose = (who, x, y, yaw, more) => Object.assign(cast[who], ZERO, { x, y, yaw }, more);
// someone on the move: where(u) gives the place at that moment; steps follow the ground really covered
export function travel(who, where, u, run, more) {
  const dt = .04, [x, y] = where(u), [ax, ay] = where(Math.max(0, u - dt)), [bx, by] = where(u + dt), v = Math.hypot(bx - ax, by - ay) / (Math.min(u, dt) + dt);
  let dist = 0, [px, py] = where(0); for (let k = 1; k <= 60; k++) { const [qx, qy] = where(u * k / 60); dist += Math.hypot(qx - px, qy - py); px = qx; py = qy; }
  return pose(who, x, y, Math.atan2(by - ay, bx - ax), { phase: dist / cycleOf(run), move: clamp(v / (run ? 2.4 : 1.2), 0, 1), run, ...more });
}
export const draw = (t, ...who) => { for (const w of who) if (visible(cast[w].x, cast[w].y)) drawPerson(cast[w], t); };

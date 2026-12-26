// #steps: a painted walk on trial, beside the walk the game has now. It has a save of its own, and is fetched only when asked for.
// South-east is painted and approved, north-west is on trial, and the other two are those in a mirror. See docs/illustrated/WALK-REVIEW-NW.md
import { STEPS as T } from '../data/presentation.js';
import { pack } from './asset-loader.js';
export const START = [-1.5, 6.3, 0], STATE = { step: 'cross', met: { came: 1 } }, trial = { on: true, strips: null, hold: null };
export const fetchStrips = async () => { const p = await pack('assets/illustrated/trial'); trial.strips = { se: p['vinay-walk-se'], nw: p['vinay-walk-nw'] }; };
export function startSteps({ pace, moveTo, back, leave }) {
  const bar = document.createElement('div'), button = (text, act) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.addEventListener('click', () => { act(b); back(); }); bar.append(b); return b; }; bar.id = 'compare-bar'; let slow = false;
  button(T.painted, b => { trial.on = !trial.on; b.textContent = trial.on ? T.painted : T.now; }); button(T.full, b => { slow = !slow; pace(slow ? .25 : 1); b.textContent = slow ? T.slow : T.full; });
  button(T.again, () => moveTo(...START)); button(T.leave, leave); document.body.dataset.compare = '1'; document.body.append(bar); return { trial };
}

// #steps: a painted walk on trial, beside the walk the game has now. It has a save of its own, and is fetched only when asked for.
// Only south-east has been painted. Coming down the bridge he walks south-west, and there the same strip is shown in a mirror, so his
// bag is on the wrong side. That is for this trial alone: the game never mirrors him. See docs/illustrated/WALK-REVIEW.md
import { STEPS as T } from '../data/presentation.js';
import { pack } from './asset-loader.js';
export const START = [0, -6.6, Math.PI / 2], STATE = { step: 'cross', met: { came: 1 } }, trial = { on: true, strips: null, hold: null };
export const fetchStrips = async () => { const p = await pack('assets/illustrated/trial'); trial.strips = { se: p['vinay-walk-se'] }; };
export function startSteps({ pace, moveTo, back, leave }) {
  const bar = document.createElement('div'), button = (text, act) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.addEventListener('click', () => { act(b); back(); }); bar.append(b); return b; }; bar.id = 'compare-bar'; let slow = false;
  button(T.painted, b => { trial.on = !trial.on; b.textContent = trial.on ? T.painted : T.now; }); button(T.full, b => { slow = !slow; pace(slow ? .25 : 1); b.textContent = slow ? T.slow : T.full; });
  button(T.bridge, () => moveTo(...START)); button(T.meadow, () => moveTo(-1.5, 6.3, 0)); button(T.leave, leave); document.body.dataset.compare = '1'; document.body.append(bar); return { trial };
}

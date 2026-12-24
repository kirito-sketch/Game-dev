// What happens in the hidden valley: he sees the river, and walks out on the bridge. The words are in data/valley-dialogue.js.
import { BRIDGE, DOOR } from './valley.js';
import { LINES as T, OBJECTIVES, PROMPTS } from '../data/valley-dialogue.js';
import { say, setObjective, speaker } from '../ui.js';
import { cue } from '../audio.js';
import { ease } from '../renderer.js';

export function makeStory({ player, persist, learn, onEnd }) {
  const S = { step: 'bridge', met: {}, lantern: true, idle: 0, t: 0, looking: 0, view: {} };
  const objective = () => OBJECTIVES[S.step];
  const go = step => { S.step = step; S.idle = 0; setObjective(...objective()); persist(); };
  const things = [
    { id: 'water', kind: 'look', at: () => [5.6, 3.2, .3], stand: [5.6, 4.3], r: 1.7, label: () => PROMPTS.water, act: () => say(T.water) },
    { id: 'falls', kind: 'look', at: () => [-7, 3.4, .5], stand: [-6.6, 4.8], r: 1.9, label: () => PROMPTS.falls, act: () => { S.looking = 3.5; say(T.falls); } },
    { id: 'lotus', kind: 'look', at: () => [0, -1.6, 1.2], stand: [0, -.9], r: 1.5, when: () => S.step === 'seen', label: () => PROMPTS.lotus, act: () => { S.looking = 3; say(T.lotus); } },
  ];
  function update(dt) {
    S.t += dt; S.idle += dt; S.looking = Math.max(0, S.looking - dt); player.hold = 1;
    const deck = Math.abs(player.x) < BRIDGE.x1 ? ease(Math.min(1, Math.max(0, (BRIDGE.y1 + .3 - player.y) / .4))) : 0; player.z = BRIDGE.z * deck;
    if (S.step === 'bridge' && player.y < .4 && !speaker()) { learn('river'); go('seen'); say(T.bridge, () => { S.looking = 3; cue('end'); onEnd(); }); }
  }
  return { S, things, available: t => !t.when || t.when(), update, objective, turnBack: T.turnBack,
    restore(d) { S.step = OBJECTIVES[d.step] ? d.step : 'bridge'; S.met = d.met || {}; setObjective(...objective()); },
    snapshot: () => ({ step: S.step, met: S.met }), busy: () => false,
    focus: () => S.step === 'seen' && (S.looking || speaker()) && player.y < 2 ? [DOOR.x, DOOR.y + 2] : S.step === 'bridge' && S.idle < 5 && player.y > 6 ? [0, 0] : null,
    hint: () => S.step === 'seen' ? 'lotus' : 'water',
    begin() { if (!S.met.came) { S.met.came = 1; persist(); say(T.arrive, null, { auto: true }); } },
  };
}

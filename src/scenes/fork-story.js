// What happens at the fork: a leaf from bare rock, a knocking to find by ear and by eye, and a way behind the roots.
// The words are in data/fork-dialogue.js.
import { CLIFF, CRACKS, ROOTS } from './fork.js';
import { LINES as T, OBJECTIVES, PROMPTS } from '../data/fork-dialogue.js';
import { say, setObjective, speaker } from '../ui.js';
import { cue } from '../audio.js';
import { ease } from '../renderer.js';

const ORDER = ['up', 'leaf', 'listen', 'tap', 'roots'], HERE = 1; // the crack where it is clearest
export function makeStory({ player, persist, learn, go: travel, tried }) {
  const S = { step: 'up', met: {}, lantern: true, leaf: { u: 0 }, rings: [], part: 0, idle: 0, t: 0, view: {} };
  let knocks = 0;
  const jobs = [], job = (secs, tick, then) => jobs.push({ secs, tick, then, t: 0 });
  const objective = () => OBJECTIVES[S.step], after = s => ORDER.indexOf(S.step) >= ORDER.indexOf(s);
  const go = step => { S.step = step; S.idle = 0; setObjective(...objective()); persist(); };
  function restore(d) { S.step = OBJECTIVES[d.step] ? d.step : 'up'; S.met = d.met || {}; setObjective(...objective()); }
  const ring = (k, reach, mine, late = 0) => { S.rings.push({ x: CRACKS[k], at: S.t + late, reach, mine }); cue(mine ? 'rock-tap' : 'rock-knock', { at: [CRACKS[k], CLIFF + 1], loud: reach / 1.25, late }); };
  const three = (k, reach, mine) => { for (let n = 0; n < 3; n++) ring(k, reach, mine, n * .42); };
  function palm(k) {
    player.job = 'reach'; cue('palm');
    if (k !== HERE) return job(1.5, () => {}, () => { player.job = null; tried(8); say(k < HERE ? T.faintBefore : T.faintAfter); });
    S.rings = []; S.hush = true; job(1.1, () => {}, () => { player.job = null; say(T.found, () => { S.hush = false; go('tap'); }); });
  }
  function tap() { // three taps, a silence, and three back
    player.job = 'reach'; three(HERE, .7, true); let back = false;
    job(4.6, k => { if (k > .72 && !back) { back = true; three(HERE, 1.25, false); } }, () => { player.job = null; say(T.answer, () => { learn('knock'); go('roots'); }); });
  }
  const things = [
    { id: 'wallow', kind: 'look', at: () => [-9.2, -.2, .3], stand: [-7.6, .3], r: 2.1, label: () => PROMPTS.wallow, act: () => { S.met.wallow = 1; say(S.step === 'leaf' ? T.wallow.concat(T.wallowLeaf) : T.wallow); } },
    { id: 'leaf', kind: 'look', at: () => [5.4, -3.1, .5], stand: [5.9, -2.2], r: 1.3, when: () => S.step === 'up' || S.step === 'leaf', label: () => PROMPTS.leaf, act: () => S.step === 'up' ? say(T.leafEarly) : say(T.leaf, () => go('listen')) },
    ...CRACKS.map((x, k) => ({ id: 'crack' + k, kind: 'use', at: () => [x, CLIFF + 1.1, 1.6], stand: [x, -2.25], r: 1.25, when: () => S.step === 'listen' || k === HERE && after('tap'), label: () => S.step === 'tap' ? PROMPTS.tap : PROMPTS.palm, act: () => S.step === 'listen' ? palm(k) : S.step === 'tap' ? tap() : say(T.again) })),
    { id: 'roots', kind: 'use', at: () => [(ROOTS.a0 + ROOTS.a1) / 2, CLIFF + 1.1, 2], stand: [(ROOTS.a0 + ROOTS.a1) / 2, -2.2], r: 1.35, label: () => S.step === 'roots' ? PROMPTS.push : PROMPTS.roots, act: push },
  ];
  function push() {
    if (S.step !== 'roots') return say(T.rootsEarly);
    say(T.roots, () => { player.job = 'reach'; cue('roots'); job(1.1, k => { S.part = k; }, () => { player.job = null; travel('valley', 'roots'); }); });
  }
  function update(dt) {
    S.t += dt; S.idle += dt; player.hold = player.job ? 0 : 1;
    for (let k = jobs.length - 1; k >= 0; k--) { const j = jobs[k]; j.t = Math.min(1, j.t + dt / j.secs); j.tick(ease(j.t)); if (j.t === 1) { jobs.splice(k, 1); if (j.then) j.then(); } }
    S.leaf.u += dt * .085; if (S.leaf.u > 1.25) S.leaf.u = 0;
    if (S.step === 'up' && player.y < 1.8 && Math.abs(player.x) < 4 && !speaker()) { go('leaf'); S.leaf.u = .2; say(T.fork, null, { auto: true }); }
    if (S.louder > 0) S.louder -= dt; if (S.sway > 0) { S.sway = Math.max(0, S.sway - dt); if (!jobs.length) S.part = S.sway ? Math.abs(Math.sin(S.sway * 2.2)) * .16 : 0; }
    if (S.step === 'listen' && !S.hush) { // it knocks in threes. Near the right place the rings are wide, further off they are small
      knocks -= dt; if (knocks < 0) { knocks = 3.4; CRACKS.forEach((x, k) => three(k, (k === HERE ? 1.25 : k < HERE ? .5 : .32) * (S.louder > 0 ? 1.35 : 1), false)); }
    }
    S.rings = S.rings.filter(r => S.t - r.at < 1);
  }
  return { S, things, available: t => !t.when || t.when(), update, restore, objective, turnBack: T.turnBack,
    snapshot: () => ({ step: S.step, met: S.met }), busy: () => jobs.length > 0,
    focus: () => S.step === 'leaf' && S.idle < 4 ? [3.6, -1.6] : null,
    clue: () => S.hush ? null : S.step,
    // the place shows it first: the leaf comes round again, the knocking gets stronger everywhere, the roots stir
    evidence(key) { if (key === 'leaf') S.leaf.u = .05; if (key === 'roots') S.sway = 4.3; if (key === 'listen') { S.louder = 11; knocks = 0; return true; } return false; },
  };
}

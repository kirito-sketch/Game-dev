// What happens at home: the compass, a brass pot, and three taps on a water pipe.
import * as place from './home.js';
import { POT, UNDER, SPOUT, PIPE, TABLE } from './home.js';
import * as words from '../data/home-dialogue.js';
import { say } from '../ui.js';
import { cue } from '../audio.js';
import { calm } from '../calm.js';
import { makeTale } from '../tale.js';
const TAP = [8.4, 1.05];
export function makeStory(ctx) {
  const { player, people, finish, learn } = ctx, { amma } = people, tale = makeTale(ctx, { scene: 'home', place, words, order: ['in', 'pot', 'tap', 'end'], lantern: false, state: { view: { sun: false }, pot: 'floor', flow: 1, full: 0 } }), { S, jobs, T, look, use, after } = tale; let taps = 0;
  const begin = () => { if (S.step === 'in') tale.play([.6, () => { tale.face(amma, player); tale.face(player, amma); }, T.in, tale.walk(amma, [[5.6, 6.2]], 1.3), () => tale.face(amma, player), 1, T.compass, 1.4, T.told, calm.matches ? 2 : 3.6, T.knew, 1.2, () => { amma.reach = 1; player.reach = .7; }, 1.2, T.stay, () => { amma.reach = player.reach = 0; learn('stay'); }, .4, T.listen, () => { tale.go('pot'); out(); }]); };
  const out = () => tale.walk(amma, [[4.7, 6.9], [4.7, 8.4]], 1.6)(() => { amma.away = true; });
  const place_ = () => tale.play([() => { tale.face(player, [0, SPOUT.y]); player.crouch = .7; }, .7, () => { S.pot = 'under'; player.hold = 0; cue('stone-down'); cue('water', 1); }, .6, () => { player.crouch = 0; }, tale.over(calm.matches ? 1 : 3, u => { S.full = u; }), T.placed, 1, () => { tale.face(player, TAP); }, T.pipeWhy, () => tale.go('tap')]);
  function tap() { taps++; player.job = 'reach'; tale.face(player, [TAP[0], 0]); cue('pipe'); jobs.add(.45, u => { player.reach = u < .5 ? 1 : 0; }, () => { player.job = null; if (taps === 3) answer(); }); }
  // hold the silence. Then she answers
  const answer = () => tale.play([() => { S.quiet = 1; }, calm.matches ? 1 : 4.2, () => cue('pipe-far'), calm.matches ? .5 : .62, () => cue('pipe-far'), calm.matches ? .5 : .62, () => cue('pipe-far'), 2, T.home, calm.matches ? 1 : 2.4, () => { tale.go('end'); finish(); }]);
  const things = [
    { id: 'amma', person: 'amma', kind: 'talk', at: () => [amma.x, amma.y, 1.5], r: 1.7, label: () => words.PROMPTS.amma, when: () => S.step === 'in', act: begin }, use('pot', [...POT, .5], 1.4, [2.6, 6.9], () => { S.pot = 'hand'; cue('board'); }, { when: () => S.step === 'pot' && S.pot === 'floor' }),
    use('spout', [...UNDER, .8], 1.6, [1.4, SPOUT.y + .1], place_, { when: () => S.step === 'pot' && S.pot === 'hand' }), look('look', [...UNDER, .8], 1.4, [1.4, SPOUT.y + .1], { when: () => S.step === 'pot' && S.pot === 'floor' }), use('pipe', [TAP[0], .1, PIPE.z], 1.3, TAP, tap, { when: () => S.step === 'tap' && taps < 3 }),
    look('box', [(TABLE[0] + TABLE[2]) / 2, 3.8, .7], 1.3, [5.1, 4.9]), look('photos', [3, .1, 1.7], 1.2, [3, .9]),
  ];
  const update = dt => { const free = tale.update(dt); player.hold = S.pot === 'hand' ? 1 : 0; S.beds.stream = .25; if (free && S.step === 'end') finish(); };
  return tale.story({ things, update, begin, ahead: () => after('pot') ? 'ending' : [], spot: key => key === 'pot' && S.pot === 'hand' ? [...UNDER, .8] : null, restore(d) { tale.back(d); if (after('pot')) amma.away = true; if (after('tap')) { S.pot = 'under'; S.full = 1; } } });
}

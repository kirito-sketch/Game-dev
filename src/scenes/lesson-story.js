// A lesson he remembers just when he needs it: the wide swing, the straight one, and then either. It ends with his grandfather on the ground, laughing.
import * as place from './lesson.js';
import { LEN } from './velaneri.js';
import * as words from '../data/lesson-dialogue.js';
import { say, talking } from '../ui.js';
import { cue } from '../audio.js';
import { makeWorld } from '../movement.js';
import { makeSpar } from '../spar.js';
import { makeTale } from '../tale.js';
const ORDER = ['wide', 'long', 'both'], P = words.PROMPTS, MOVES = { wide: ['wide'], long: ['long'], both: ['wide', 'long', 'long', 'wide'] };
export function makeStory(ctx) {
  const { player, people, go: travel, learn, dark } = ctx, foe = people.thatha, tale = makeTale(ctx, { scene: 'lesson', place, words, order: ORDER, lantern: false, state: { people, player, poles: 1, spar: null, view: { water: { main: { from: 0, to: LEN.main, flow: 1 }, basin: { from: 0, to: LEN.basin, flow: 1 }, culvert: { from: 0, to: LEN.culvert, flow: 1 } }, capSouth: 0, capNorth: 0, trail: 0, brushed: 1 } } }), { S, T, look } = tale, world = makeWorld(place);
  const quiet = l => { if (!talking()) say(l, null, { auto: true }); };
  function round() {
    const step = S.step, need = step === 'both' ? 2 : 1; player.grip = 1; S.poles = 2;
    S.spar = makeSpar({ player, foe, moves: MOVES[step], need, inside: place.inArena, world, on: {
      guarded() { if (step === 'wide') quiet(T.guarded); }, stepped() { if (step === 'long') quiet(T.stepped); }, hit(kind) { quiet(kind === 'wide' ? T.missWide : T.missLong); },
      over() { const f = S.spar; tale.play([.35, () => { f.end(); player.grip = foe.grip = 1; S.spar = null; if (step === 'both') { foe.grip = 0; foe.sit = 1; foe.z = -.35; cue('grunt'); cue('leaves'); } }, .5, ...(step === 'both' ? [T.end, () => learn('feet'), tale.over(1.2, u => dark(u)), () => travel('yard', 'back')] : [() => tale.go(step === 'wide' ? 'long' : 'both'), step === 'wide' ? T.long : T.both, round])]); } } });
  }
  const things = [
    { id: 'thatha', person: 'thatha', kind: 'use', at: () => [foe.x, foe.y, 2.3], r: 6, when: () => !!S.spar && S.spar.can(), label: () => S.spar && S.spar.opening() ? P.push : P.thatha, act: () => S.spar.press() },
    look('amma', [8.4, -3.7, 1.5], 1.5, [7.6, -2.9], { when: () => !S.spar }),
  ];
  function update(dt) { const free = tale.update(dt); if (S.spar) return S.spar.update(dt); player.grip = foe.sit ? 0 : 1; if (free && !S.t0) { S.t0 = 1; tale.play([.5, ...(S.met.hello || S.step !== 'wide' ? [] : [T.hello, () => { S.met.hello = 1; }, T.wide]), round]); } }
  return tale.story({ things, update, ahead: () => ['yard'], focus: () => S.spar ? [(foe.x + player.x) / 2, (foe.y + player.y) / 2] : null });
}

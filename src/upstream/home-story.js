// What happens in Grandfather's House in the new opening. The floor can be knocked on from the first moment he knows to ask it, so
// that somebody who remembers the knock needs nobody to tell them. The words are in ../data/upstream.js.
import * as H from './home.js';
import { HOUSE as WORDS } from '../data/upstream.js';
import { say } from '../ui.js';
import { cue } from '../audio.js';
import { makeTale } from '../tale.js';
const ORDER = ['enter', 'tile', 'amma', 'end'];
export function makeStory(ctx) {
  const { player, people, learn, giveJournal, watch, tell, go: travel, tried } = ctx, tale = makeTale(ctx, { scene: 'up-home', place: H, words: WORDS, order: ORDER, lantern: false, beds: false, state: { parcel: 'tied', lift: 0, box: null, ring: null, lamp: false, evening: false, view: { sun: true } } });
  const { S, T, jobs } = tale, amma = people.amma; amma.home = amma.yaw;
  const welcome = () => { tale.face(amma, player); say(T.welcome, () => { S.parcel = 'open'; cue('unwrap'); say(T.diary, () => { giveJournal(); tale.go('tile'); }); }); };
  const rings = id => { S.ring = { id, t: 0 }; }, knock = (n, name, then, how = {}) => { S.scene = true; player.job = 'reach'; for (let q = 0; q < n; q++) cue(name, { ...how, late: q * .38 }); jobs.add(n * .38 + .3, null, () => { player.job = null; S.scene = false; then(); }); };
  function pipe() {
    knock(3, 'pipe', () => { S.hush = 1; jobs.add(1.1, null, () => { S.hush = 0; if (S.step !== 'tile') return say(T.pipe); const [x, y] = H.TILES[H.HOLLOW]; rings(H.HOLLOW); for (let q = 0; q < 3; q++) cue('stone-knock', { at: [x, y], late: q * .3 }); const first = !S.met.rang; tale.mark('rang'); jobs.add(1, null, () => say(first ? [...T.pipe, ...T.pipeRing] : T.pipeAgain)); }); });
  }
  function floor(id) {
    if (id === H.HOLLOW && S.met.hollow) return lift();
    knock(2, id === H.HOLLOW ? 'stone-knock' : 'stone-tap', () => { if (id !== H.HOLLOW) { const n = S.met.solid || 0; tale.mark('solid', n + 1); tried(6); return say(T.solid[Math.min(n, 1)]); } rings(id); tale.mark('hollow'); say(T.hollow); });
  }
  function lift() {
    S.scene = true; player.job = 'crouch'; cue('scrape'); S.box = 'in'; jobs.add(1.3, u => { S.lift = Math.max(.02, u); }, () => { S.lift = 1; player.job = null; S.scene = false; tale.mark('lifted'); say(T.lifted, () => { S.box = 'gone'; learn('up-half'); tale.go('amma'); }); });
  }
  const told = () => { tale.mark('story'); say(T.after, () => { learn('up-banyan'); tale.go('end'); tale.mark('done'); tell('up-village', { dusk: 1, step: 'after' }); say(T.theEnd); }); };
  const show = () => { if (S.met.story) return told(); tale.face(amma, player); say(T.show, () => { S.lamp = true; S.evening = true; S.view.sun = false; cue('lamp'); tale.mark('lamp'); jobs.add(1, null, () => watch(told)); }); };
  const tile = id => ({ id, kind: 'use', at: () => [...H.TILES[id], .4], r: .95, stand: [H.TILES[id][0] - .3, H.TILES[id][1] + .5], when: () => S.step === 'tile' && !S.met.lifted, label: () => id === H.HOLLOW && S.met.hollow ? WORDS.PROMPTS.lift : WORDS.PROMPTS[id], act: () => floor(id) });
  const mid = (a, b) => (a + b) / 2;
  const things = [
    { id: 'amma', person: 'amma', kind: 'talk', at: () => [amma.x, amma.y, 2.6], r: 1.7, label: () => WORDS.PROMPTS.amma, act() { if (S.step === 'enter') return welcome(); if (S.step === 'amma') return show(); if (S.step === 'end') return say(T.ammaEnd); const n = S.met.amma || 0; tale.mark('amma', n + 1); say(T.amma[Math.min(n, 1)]); } },
    { id: 'pipe', kind: 'use', at: () => [10.05, .4, 1.5], stand: [10.25, 2.2], r: 1.95, label: () => WORDS.PROMPTS.pipe, act: pipe }, tile('tileA'), tile('tileB'), tile('tileC'),
    tale.look('hole', [...H.TILES.tileB, .3], .95, [11.7, 5.3], { when: () => S.box === 'gone' }),
    tale.look('photos', [2.9, .4, 2.5], 1.2, [2.9, .75]), tale.look('desk', [1.1, 2.9, 1.6], 1.35, [1.95, 2.3]), tale.look('shelf', [7.2, .6, 2.6], 1.1, [7.2, 1.15]), tale.look('roof', [H.HOLE.x, H.HOLE.y, .9], 1.4, [3.05, 6.6]),
    tale.look('cot', [mid(H.COT[0], H.COT[2]), 1.4, 1.2], 1.2, [12.4, 2.25]), tale.look('lamp', [H.LAMP.x, H.LAMP.y, 1.7], 1.1, [H.LAMP.x - .1, H.LAMP.y + .75]),
    { id: 'door', kind: 'use', at: () => [4.7, 7.95, 1.1], stand: [4.7, 7.5], r: .95, label: () => WORDS.PROMPTS.door, act: () => travel('up-village', 'door') },
  ];
  return tale.story({
    things, clue: () => S.scene ? null : S.step === 'tile' ? 'tile' : S.step, ahead: () => S.step === 'amma' ? 'story' : ['up-village'],
    spot: key => key === 'tile' && S.met.rang ? [...H.TILES[H.HOLLOW], .2] : null,
    begin() { if (S.step === 'enter') welcome(); },
    snapshot: () => ({ step: S.step, met: S.met, ...(S.met.done ? { done: true } : {}) }),
    restore(d) {
      tale.back(d); if (S.met.lifted) { S.lift = 1; S.box = 'gone'; if (S.step === 'tile') { S.step = 'amma'; learn('up-half'); } } if (S.step !== 'enter') S.parcel = 'open'; if (S.met.lamp) { S.lamp = S.evening = true; S.view.sun = false; }
      if (S.met.story && S.step === 'amma') { S.step = 'end'; S.met.done = 1; learn('up-banyan'); tell('up-village', { dusk: 1, step: 'after' }); } tale.go(S.step);
    },
    update(dt) { if (S.ring && (S.ring.t += dt) > 1.6) S.ring = null; tale.update(dt); S.quiet = Math.max(0, Math.min(1, (S.quiet || 0) + (S.hush ? dt * 2 : -dt))); if (amma.face == null) amma.face = amma.home; },
  });
}

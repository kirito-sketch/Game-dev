// What happens at the tanker stand: three numbers, two books, and three loads that nobody got.
import * as place from './stand.js';
import { TRUCKS, TABLE } from './stand.js';
import * as words from '../data/stand-dialogue.js';
import { say } from '../ui.js';
import { cue } from '../audio.js';
import { openBooks } from '../books.js';
import { makeTale } from '../tale.js';
const ORDER = ['meet', 'numbers', 'books', 'tell', 'leave'], P = words.PROMPTS;
export function makeStory(ctx) {
  const { player, people, go: travel, learn, chapter } = ctx, tale = makeTale(ctx, { scene: 'stand', place, words, order: ORDER, lantern: false, state: { wiped: 0, found: [] } }), { S, jobs, T, look, use, after } = tale;
  const all = () => S.met.t2214 && S.met.t4490 && S.met.t3071, spot = id => [TRUCKS[id][0], TRUCKS[id][1] + 1, 1.8], stand = id => [TRUCKS[id][0], TRUCKS[id][1] + 1.45];
  const read = id => { tale.mark(id); say(T[id], () => { if (all()) say(T.read, () => { learn('trucks'); tale.go('books'); }); }); };
  const books = () => openBooks({ found: S.found, book: S.met.help, booked: h => { S.met.help = h; }, marked(l) { S.found = l; ctx.persist(); }, solved() { S.met.solved = 1; }, left() { if (S.met.solved && !after('tell')) { learn('loads'); tale.go('tell'); } } });
  const person = (id, lines, more = {}) => ({ id, person: id, kind: 'talk', at: () => [people[id].x, people[id].y, 1.5], r: 1.5, label: () => P[id], act() { tale.face(people[id], player); const l = lines(); if (typeof l === 'function') l(); else say(l); }, ...more });
  const things = [
    person('kavya', () => S.step === 'meet' ? () => tale.play([T.meet, () => tale.go('numbers')]) : S.step === 'tell' ? () => tale.play([T.tell, () => { learn('yard'); tale.go('leave'); }]) : T.kavya[S.step], { r: 2.2 }),
    person('suri', () => T.suri[S.step] || T.suri.again), person('basha', () => { tale.mark('basha'); return T.basha[S.step] || T.basha.numbers; }), person('potWoman', () => T.potWoman),
    ...['t2214', 't4490'].map(id => look(id, spot(id), 1.5, stand(id), { act: () => read(id), when: () => S.step === 'numbers' && !S.met[id] })),
    use('t3071', spot('t3071'), 1.5, stand('t3071'), () => { player.job = 'reach'; cue('brush'); jobs.add(1.4, u => { S.wiped = u; player.reach = 1; }, () => { player.job = null; read('t3071'); }); }, { when: () => S.step === 'numbers' && !S.met.t3071 }),
    look('t3071b', spot('t3071'), 1.5, stand('t3071'), { when: () => !!S.met.t3071 }),
    use('books', [TABLE[0], TABLE[1], .9], 1.6, [TABLE[0] + .3, TABLE[1] + .85], () => S.step === 'books' ? books() : say(S.step === 'numbers' ? T.notYet : T.books), { when: () => S.step === 'numbers' || S.step === 'books' }),
    look('pipe', [-9.4, -1.1, 2.4], 1.4, [-9, -.4]), look('shed', [5.6, 2.4, 1.3], 1.2, [5.6, 2.9]), look('stone', [14.6, 3, .5], 1.3, [13.8, 3.2]),
    use('dusk', [TABLE[0], TABLE[1], .9], 1.6, [TABLE[0] + .3, TABLE[1] + .85], () => tale.play([T.dusk, () => travel('yard', 'gap')]), { when: () => S.step === 'leave' }),
  ];
  function update(dt) { if (tale.update(dt) && S.step === 'meet' && !S.met.came) { tale.mark('came'); chapter(words.CHAPTER); } }
  return tale.story({ things, update, ahead: () => after('leave') ? ['yard'] : [], snapshot: () => ({ step: S.step, met: S.met, found: S.found }), restore(d) { tale.back(d); if (Array.isArray(d.found)) S.found = d.found.filter(k => k >= 5 && k <= 7); if (S.met.t3071) S.wiped = 1; } });
}

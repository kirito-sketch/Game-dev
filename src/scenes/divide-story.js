// What happens at the divided channel. He opens a way for himself and closes hers. Either bank has a way to put it right.
import * as place from './divide.js';
import { net, TURN, WEST, EAST, WAY, POOL, CROSS, HERS } from './divide.js';
import * as words from '../data/divide-dialogue.js';
import { say } from '../ui.js';
import { cue } from '../audio.js';
import { WET } from '../water.js';
import { makeTale } from '../tale.js';

const ORDER = ['cross', 'lost', 'back', 'done'], P = words.PROMPTS;
export function makeStory(ctx) {
  const { player, go: travel, tried, learn } = ctx, tale = makeTale(ctx, { scene: 'divide', place, words, order: ORDER, state: { wheels: { turn: 0, west: 0, east: 0 } } }), { S, jobs, c, her, party, T, look, use } = tale;
  net.restore({ gates: { turn: 0, west: 0, east: 0 }, springs: { hill: 1 } }); let kept = 0, sat = false;
  const over = () => player.x > CROSS + .5, fed = () => net.lives(net.cellOn(['pool', 1])) && net.level[net.cellOn(['pool', 1])] > WET, aside = () => net.gate('turn').to === 1, second = () => net.gate('west').to || net.gate('east').to;
  function wheel(id) {
    const to = net.gate(id).to ? 0 : 1; player.job = 'reach'; S.scene = true; cue('door-heave', { loud: .5 }); if (id === 'turn' && party.here && !fed()) c.done();
    jobs.add(1, u => { S.wheels[id] = to ? u : 1 - u; if (u > .4 && net.gate(id).to !== to) net.set(id, to); }, () => {
      player.job = null; S.scene = false; cue('water', 1); const w = net.gate(id).ways[id === 'turn' ? to : 0]; S.marks.push({ x: w.x, y: w.y, t: S.t, size: .9 }); if (id === 'turn' && to && !second()) { c.done(); c.wait && c.wait(); tried(0); } ctx.persist();
    });
  }
  const lost = () => tale.play([() => tale.face(player, her), .5, T.lost, () => tale.go('lost')]);
  const back = () => tale.play([() => { c.done(); tale.face(player, her); c.look([player.x, player.y], 4); }, .9, T.sorry, () => { learn('divide'); tale.go(over() ? 'done' : 'back'); c.follow(); }]);
  const things = [
    use('turn', [TURN[0], TURN[1] + .2, 1], 1.25, [TURN[0], TURN[1] + .85], () => wheel('turn')),
    { ...use('west', [WEST[0], WEST[1] + .2, 1], 1.2, [WEST[0], WEST[1] + .85], () => S.step === 'cross' && !S.met.lost ? say(T.west, () => tale.mark('west')) : wheel('west')), get kind() { return S.step === 'cross' ? 'look' : 'use'; }, label: () => S.step === 'cross' ? P.west : P.westTurn },
    use('east', [EAST[0], EAST[1] + .2, 1], 1.3, [EAST[0], EAST[1] + .85], () => wheel('east')),
    look('current', [CROSS, -.6, 0], 1.5, [-.3, -.4], { which: () => aside() ? 'wet' : 'dry', when: () => !over() }), look('drawing', [-4.4, -4.8, 1.4], 1.5, [-4.4, -3.4]), look('old', [-6.6, -1.4, 0], 1.1, [-5.7, -1.2], { which: () => net.gate('west').to ? 'wet' : 'dry' }),
    tale.talkTo(() => T.her[S.step] || T.her.cross), { ...look('shut', [7.6, -4.8, 1.2], 1.4, [7.6, -4.2]), when: () => S.step !== 'done' },
    use('way', [(WAY[0] + WAY[1]) / 2, -5, 1], 1.4, [7.6, -4.4], () => travel('pool', 'door'), { when: () => S.step === 'done' }), { ...use('door', [-8.8, -.9, 1], 1.1, [-8.3, -.9], () => travel('gallery', 'way')), label: () => P.out },
  ];
  // while there is nothing for her to do she sits in the warm end of it
  const sit = () => { sat = true; c.go([POOL[0] + .3, .95], { face: [POOL[0], 1.6], pose: { crouch: .8, reach: .5, bow: .2 } }); };
  function update(dt) {
    const free = tale.update(dt); S.beds.falls = aside() ? .1 : .4 / (1 + (Math.hypot(player.x - CROSS, 0) / 2.4) ** 2);
    if (!free) return;
    if (S.step === 'cross' && !S.met.came && party.here && player.x > -6.6) { S.met.came = 1; say(T.arrive, () => { ctx.persist(); sit(); }); return; }
    if (S.step === 'cross' && S.met.came && !sat && party.here) sit();
    if (S.step === 'cross' && party.here && !fed() && c.cutFor > 2.8) { S.met.lost = 1; return lost(); }
    if (S.step === 'lost' && fed() && c.bond > .7) return back();
    if (S.step === 'back' && over() && fed()) { tale.go('done'); c.follow(); }
    if (S.step === 'back' && !fed() && c.cutFor > 2.5) tale.go('lost');
    if ((kept += dt) > 2) { kept = 0; ctx.persist(); }
  }
  const find = () => { tale.find(S.met.came ? null : HERS.door); };
  find();
  return tale.story({
    things, update, ahead: () => S.step === 'done' ? ['pool'] : ['gallery'],
    restore(d) { tale.back(d); if (!d.water) net.restore({ gates: { turn: 0, west: 0, east: 0 }, springs: { hill: 1 } }); for (const g of net.doors) S.wheels[g.id] = g.to; find(); },
    helped(step, key) { if (step === 2 && key === 'cross' && party.here) c.look([3, -3], 4); },
    spot: key => key === 'lost' && over() ? [EAST[0], EAST[1], 1] : key === 'back' && net.gate('west').to ? [TURN[0], TURN[1], 1] : null,
    focus: () => S.scene && S.step === 'cross' && S.met.lost ? [(her.x + player.x) / 2, (her.y + player.y) / 2] : null,
  });
}

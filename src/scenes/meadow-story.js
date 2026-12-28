// What happens in the fields: a gate that needs two, a goodbye at the boundary stone, and a leaf cup to see home.
import * as place from './meadow.js';
import { net, GATE, STONE, BEND, HERS, HERS_AT, MOUTH } from './meadow.js';
import * as words from '../data/meadow-dialogue.js';
import { say } from '../ui.js';
import { cue } from '../audio.js';
import { calm } from '../calm.js';
import { sail, sailing } from '../share.js';
import { makeTale } from '../tale.js';
const ORDER = ['gate', 'meet', 'follow', 'free', 'home'], CAUGHT = [BEND[0] - .12, BEND[1] - .02];
export function makeStory(ctx) {
  const view = { fill: 0 }, tale = makeTale(ctx, { scene: 'meadow', place, words, order: ORDER, lantern: false, state: { view, boat: { x: 0, y: 0, yaw: 0, seen: false } } }), { S, jobs, c, her, party, T, look, use, after } = tale, { player, people, go: travel, learn } = ctx, P = words.PROMPTS;
  net.restore({ gates: { field: 0 }, springs: { lane: 1 } }); net.settle();
  const lift = () => tale.play([T.gate, tale.walk(player, [[GATE[0] - .9, -.95]], 1.8), () => { player.face = people.suri.face = 1.57; player.grip = 1; people.suri.reach = 1; player.reach = 1; cue('door-heave'); }, 1.1, () => { cue('stone-scrape'); net.set('field', 1); }, 1, () => { player.grip = player.reach = 0; people.suri.reach = 0; cue('water', 1); }, calm.matches ? 1 : 3.4, T.lifted, () => tale.go('meet')]);
  // she stops here, and sends the boat on
  const meet = () => tale.play([tale.walk(player, [[-1.9, -1.3]], 1.8), () => { tale.face(player, her); c.look([player.x, player.y], 30); }, T.meet, .8, T.ask, .5, () => { c.done(); c.go(HERS_AT, { face: [.2, 0], pose: { crouch: .9, reach: 1, bow: .3 } }); }, 1.2, T.boat, () => { cue('boat-return'); Object.assign(S.boat, { x: .4, y: 0, yaw: 0, kind: 'hers' }); go(); }, 2, () => { c.done(); cue('spring'); S.marks.push({ x: her.x, y: 0, t: S.t, size: 1.2 }); }, tale.over(1, u => { her.y = HERS_AT[1] + u * .9; her.z = -u * 1.4; }), () => { her.away = true; her.z = 0; tale.mark('left'); tale.face(player, [2, 0]); }, 1.6, T.gone, () => { learn('goodbye'); tale.go('follow'); }]);
  const go = () => sail(S.boat, [[2, 0], [2, 3.4], CAUGHT], calm.matches ? 2 : 11, () => { S.boat.stuck = true; });
  const free = () => tale.play([() => { tale.face(player, BEND); player.crouch = .2; cue('splash'); }, .5, T.freed, () => { S.boat.stuck = false; player.crouch = 0; cue('boat-return'); }, next => sail(S.boat, [[BEND[0], 2.6], [MOUTH[0], .3]], 2.6, () => { S.boat.seen = false; next(); }), () => tale.go('home')]);
  const talk = id => ({ id, person: id, kind: 'talk', at: () => [people[id].x, people[id].y, 1.2], r: 1.4, label: () => P[id], when: () => after('meet'), act() { tale.face(people[id], player); say(T[id]); } });
  const things = [use('gate', [GATE[0], .5, 1.1], 1.9, [GATE[0] - .9, -.95], lift, { when: () => S.step === 'gate' }), talk('suri'), talk('lali'), talk('chinna'), { id: 'her', person: 'stranger', kind: 'talk', at: () => [her.x, her.y, 1.5], r: 1.9, when: () => S.step === 'meet' && party.here, label: () => P.her, act: meet }, look('stone', [...STONE, .9], 1.3, [STONE[0], STONE[1] - .7]),
    use('free', [BEND[0], BEND[1], .3], 1.7, [10.2, 2.65], () => S.boat.stuck ? free() : null, { when: () => (S.step === 'follow' || S.step === 'free') && !!S.boat.stuck }), use('home', [10, .1, 1.4], 1.6, [9.8, .9], () => travel('home', 'door'), { when: () => S.step === 'home' }), look('house', [9.4, -.2, 1.4], 1.5, [9, .9], { when: () => S.step === 'gate' || S.step === 'meet' })];
  function update(dt) {
    const free = tale.update(dt); sailing(S.boat, dt); if (after('meet')) view.fill = Math.min(2, view.fill + dt * .16); else if (net.gate('field').at > .6) view.fill = Math.min(2, view.fill + dt * .16);
    if (S.step === 'meet' && !c.task && party.here && !S.scene && Math.hypot(her.x - HERS_AT[0], her.y - HERS_AT[1]) > .3) c.go(HERS_AT, { face: [-6, -1] });
    if (free && S.step === 'follow' && player.x > 7.6 && S.boat.stuck) say(T.stuck, () => tale.go('free'));
  }
  const find = () => { if (after('follow') || S.met.left) { her.away = true; return; } if (tale.find(HERS.lane)) { her.x = HERS_AT[0]; her.y = HERS_AT[1]; c.wait(); } }; find();
  return tale.story({ things, update, ahead: () => after('follow') ? ['home'] : [], focus: () => S.boat.trip && S.step !== 'follow' ? [Math.max(player.x, Math.min(S.boat.x, player.x + 5)), S.boat.y * .5] : null, company: () => null, get companion() { return null; },
    restore(d) { tale.back(d); if (S.met.left && !after('follow')) S.step = 'follow'; if (after('meet')) { net.set('field', 1); net.settle(); view.fill = 2; } if (S.step === 'follow' || S.step === 'free') Object.assign(S.boat, { x: CAUGHT[0], y: CAUGHT[1], yaw: 0, seen: true, stuck: true }); find(); } });
}

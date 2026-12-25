// What happens in the turning gallery. He can send the water one way or the other; it takes two of them to have it both ways.
import * as place from './gallery.js';
import { net, DRUM, WHEEL, WAY, BASIN, STAND, middle, beside, HERS } from './gallery.js';
import * as words from '../data/gallery-dialogue.js';
import { say } from '../ui.js';
import { cue } from '../audio.js';
import { makeTale } from '../tale.js';

const ORDER = ['try', 'both', 'held', 'done'];
export function makeStory(ctx) {
  const { player, go: travel, tried, learn } = ctx, tale = makeTale(ctx, { scene: 'gallery', place, words, order: ORDER, state: { turn: 0, spin: 0, bar: 0, door: 0, shake: 0, tell: 9, wheels: { turn: 1 } } }), { S, jobs, c, party, T, look, use } = tale;
  net.restore({ gates: { turn: 1 }, springs: { hill: 1 } }); let ran = 0, kept = 0, stuck = false;
  const full = () => net.level[middle] > .55, power = () => net.level[beside] > .5 && net.flow[beside] > .3, open = () => S.met.open;
  // he does not take the water out from under her: she comes round to the other side first, and then the board swings
  function wheel() {
    if (!net.gate('turn').to || !party.here || net.holding || tale.her.x < -2.2) return swing(); player.job = 'still'; c.go([-2.7, 1.4], {}); let left = 5;
    const wait = () => { left -= .25; if (left > 0 && tale.her.x > -2.2) return jobs.add(.25, null, wait); c.done(); swing(); }; jobs.add(.25, null, wait);
  }
  function swing() {
    const to = net.gate('turn').to ? 0 : 1; player.job = 'reach'; cue('door-heave', { loud: .5 }); if (party.here && !net.holding) c.attend(WHEEL);
    jobs.add(1, u => { S.wheels.turn = to ? u : 1 - u; if (u > .4 && net.gate('turn').to !== to) net.set('turn', to); }, () => { player.job = null; cue('water', 1); S.marks.push({ x: to ? -1.4 : -2.6, y: to ? 2.6 : 1.4, t: S.t, size: .8 }); });
  }
  function jam() {
    cue('stone-knock', { loud: 1 }); cue('door-stop', { loud: .9 }); S.shake = 1; ran = 0; if (open()) return; tried(18);
    if (!S.met.jam) { S.met.jam = 1; S.scene = true; jobs.add(.9, null, () => { S.scene = false; tale.face(player, [DRUM[0], DRUM[1]]); say(T.jam, () => tale.go('both')); }); }
  }
  function opened() {
    S.met.open = 1; S.door = 1; cue('door-stop'); learn('gallery'); tale.go('done');
    if (net.holding) tale.play([.8, () => tale.face(player, tale.her), T.opened, () => { tale.lets(); jobs.add(.6, null, () => c.follow()); }]); else c.follow();
  }
  const [ask, free] = tale.asking({ stand: STAND, face: [-2.4, -1.9], names: ['lead', 'basin'], when: () => S.met.jam && !open() && full(), held: () => tale.go('held') });
  ask.act = () => S.met.asked ? (c.act('nod'), hold()) : say(T.ask, () => { S.met.asked = 1; hold(); });
  const hold = () => tale.holds({ stand: STAND, face: [-2.4, -1.9], names: ['lead', 'basin'], held: () => tale.go('held') }); free.when = () => party.here && net.holding && !open(); free.act = () => { tale.lets(); c.follow(); tale.go('both'); };
  const things = [
    use('wheel', [WHEEL[0], WHEEL[1] + .2, 1], 1.3, [WHEEL[0], WHEEL[1] + .85], wheel), ask, free,
    look('drum', [DRUM[0], DRUM[1] + 1, .8], 1.6, [2, .3], { which: () => open() ? 'done' : power() ? 'stuck' : 'dry' }), look('bar', [.2, -2.3, 1.1], 1.2, [.1, -1.3], { which: () => S.bar > .5 ? 'up' : 'dry' }),
    look('basin', [BASIN[0], -1.3, 0], 1.1, [-1.2, -.6], { which: () => full() ? 'up' : 'dry' }), look('slab', [(WAY[0] + WAY[1]) / 2, -4.5, 1.2], 1.4, [5.8, -3.7], { when: () => !open() }), look('carving', [-.5, -4.4, 1.4], 1.5, [-.5, -3.9]), look('roots', [-7, -4.2, 1], 1.2, [-6.9, -3.2]),
    tale.talkTo(() => T.her[S.step] || T.her.try, () => !net.holding),
    use('way', [(WAY[0] + WAY[1]) / 2, -4.6, 1], 1.4, [5.8, -4], () => travel('divide', 'door'), { when: open }), use('door', [-8.4, .8, 1], 1.1, [-7.9, .8], () => travel('passage', 'way')),
  ];
  things[things.length - 1].label = () => words.PROMPTS.out;
  function update(dt) {
    const free = tale.update(dt); S.tell += dt; const up = S.bar; S.bar += ((full() ? 1 : 0) - S.bar) * Math.min(1, dt * (full() ? 2 : 6)); if (Math.abs(S.bar - (full() ? 1 : 0)) < .01) S.bar = full() ? 1 : 0;
    const goes = power() && S.bar > .5; S.spin += ((goes ? 1 : 0) - S.spin) * Math.min(1, dt * (goes ? 1.6 : 7)); if (S.spin < .01) S.spin = 0; S.turn += S.spin * dt * 1.1; S.shake = Math.max(0, S.shake - dt * 1.5); if (power() && !goes) S.shake = Math.max(S.shake, .35);
    if (up > .5 && S.bar <= .5 && ran > .25) jam();
    if (goes) { ran += dt; if (!open()) { S.door = Math.min(1, S.door + dt * S.spin / 6); if (Math.floor(ran * 2.4) !== Math.floor((ran - dt) * 2.4)) cue('disc', { loud: .5 }); if (S.door >= 1) opened(); } }
    else if (!open() && S.door > 0) { S.door = Math.max(0, S.door - dt * .8); if (!S.door) cue('door-settle', { loud: .7 }); }
    if (!goes && !power()) ran = 0;
    if (S.step === 'held' && !net.holding && !c.task) { tale.go('both'); } S.beds.falls = power() ? .16 : 0;
    if (free && S.step === 'try' && !S.met.came && party.here) { S.met.came = 1; say(T.arrive, () => ctx.persist()); }
    if (free && (kept += dt) > 2) { kept = 0; ctx.persist(); }
  }
  const find = () => { if (tale.find(S.met.came ? null : HERS.door)) { if (net.holding) { Object.assign(tale.her, { x: STAND[0], y: STAND[1] }); c.arrive(); hold(); } } };
  find();
  return tale.story({
    things, update, ahead: () => open() ? ['divide'] : ['passage'],
    restore(d) { tale.back(d); if (!d.water) net.restore({ gates: { turn: 1 }, springs: { hill: 1 } }); if (S.step === 'held' && !net.holding) S.step = 'both'; S.wheels.turn = net.gate('turn').to; S.bar = full() ? 1 : 0; S.door = open() ? 1 : 0; find(); },
    evidence(key) { if (key !== 'try' && key !== 'both') return false; S.tell = 0; cue('glint'); return true; },
    helped(step, key) { if (step === 2 && key !== 'done' && party.here && !net.holding) c.look(key === 'both' ? BASIN : WHEEL, 4); },
    spot: key => key === 'both' && !full() ? [WHEEL[0], WHEEL[1], 1] : null,
  });
}

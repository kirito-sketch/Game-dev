// What happens in the yard: a watchman to keep behind, two needles, a signature, a door, and somebody on the radio.
import * as place from './yard.js';
import { HATCH, GAUGE, DOOR, STORE, RADIO, COVER, HUT, TRUCK, inArena } from './yard.js';
import * as words from '../data/yard-dialogue.js';
import { say, talking } from '../ui.js';
import { cue } from '../audio.js';
import { makeWorld } from '../movement.js';
import { ease } from '../renderer.js';
import { openPermit } from '../permit.js';
import { makePatrol } from '../patrol.js';
import { makeSpar } from '../spar.js';
import { makeTale } from '../tale.js';
const ORDER = ['gates', 'hut', 'send', 'door', 'spar', 'shutter', 'radio', 'down'], P = words.PROMPTS;
const ROUNDS = { first: [[11.2, 1.9], [11.2, 6.9], [-5.2, 6.9], [-5.2, 1.9]], second: [[.4, 1.9], [11, 2.2], [8.2, -3.6], [-7.2, -3.4], [.2, -3.4]] };
export function makeStory(ctx) {
  const { player, people, go: travel, learn, tried, dark } = ctx, foe = people.guard, tale = makeTale(ctx, { scene: 'yard', place, words, order: ORDER, state: { turn: { works: 1, village: 1 }, needle: { works: .92, village: .08 }, shutter: 0, spar: null, staff: false, radio: 0, doorOpen: 0, guard: null, open: { works: 1, village: 1 } } }), { S, jobs, T, look, use, after } = tale;
  const guard = S.guard = makePatrol(foe, { cover: COVER, route: ROUNDS.first }), world = makeWorld(place); guard.set(ROUNDS.first, 0); let safe = [-11, 7.6], turning = null, back = false;
  const ease_ = () => { const n = S.met.caught || 0; guard.pace = Math.max(.75, 1.35 - n * .12); guard.reach = Math.max(3.2, 5.2 - n * .35); guard.sure = Math.min(2.2, .85 + n * .15); guard.halt = Math.min(6, 1.3 + n * .7); }; // every time he is caught the watchman gets a little more tired
  // seen: he is walked back to where he was last out of sight. It costs a few steps
  function caught() {
    const n = S.met.caught || 0; tale.mark('caught', n + 1); tried(8); ease_(); cue('lantern');
    tale.play([() => { tale.face(foe, player); tale.face(player, foe); }, .3, T.seen[Math.min(n, T.seen.length - 1)], tale.over(.4, u => dark(u)), () => { [player.x, player.y] = safe; player.yaw = player.face = -1; guard.set(guard.route, guard.route.reduce((best, q, k, all) => Math.hypot(q[0] - safe[0], q[1] - safe[1]) > Math.hypot(all[best][0] - safe[0], all[best][1] - safe[1]) ? k : best, 0)); }, .2, tale.over(.5, u => dark(1 - u))]);
  }
  function turn(id) {
    const to = S.open[id] ? 0 : 1; player.job = 'reach'; cue('door-heave', { loud: .35 });
    jobs.add(1.1, u => { S.turn[id] = to ? u : 1 - u; player.reach = 1; if (u > .5 && S.open[id] !== to) { S.open[id] = to; cue('pipe', { loud: .5 }); } }, () => { player.job = null; turning = { id, t: 0 }; });
  }
  // what the needles have shown him
  function shown({ id }) {
    if (after('hut')) return; const w = S.open.works, v = S.open.village;
    if (id === 'village') return say(v ? T.village : T.villageShut); if (!w && v && !S.met.up) return say(T.shut, () => tale.mark('up')); if (w && v && S.met.up) return say(T.opened, () => { learn('gauges'); tale.go('hut'); });
  }
  const permit = () => openPermit({ matched: S.met.matched, book: S.met.help, booked: h => { S.met.help = h; }, onMatch() { S.met.matched = 1; ctx.persist(); }, solved() { S.met.signed = 1; }, left(done) { if ((done || S.met.signed) && !after('send')) say(T.found, () => { learn('permit'); tale.go('send'); }); } });
  function door() { // the watchman gets there first
    tale.play([() => { tale.face(player, [DOOR[0], DOOR[1]]); foe.x = 10.6; foe.y = 1.6; guard.still = true; }, () => { player.reach = .6; }, .5, tale.walk(foe, [[7, -2]], 2.6), () => { player.reach = 0; tale.face(player, foe); tale.face(foe, player); }, T.stopped, () => { S.staff = true; cue('board'); player.grip = 1; }, .8, () => { tale.go('spar'); travel('lesson', 'start'); }]);
  }
  function fight() {
    S.staff = true; S.lantern = false; guard.torch = false; [foe.x, foe.y] = [5.8, -.8]; if (!inArena(player.x, player.y)) [player.x, player.y] = [7, -3.4]; tale.face(player, foe); foe.yaw = Math.atan2(player.y - foe.y, player.x - foe.x); foe.hold = 0; foe.z = 0;
    const quiet = l => { if (!talking()) say(l, null, { auto: true }); };
    S.spar = makeSpar({ player, foe, moves: ['wide', 'wide', 'long', 'wide', 'long'], need: 3, inside: inArena, world, missed: S.met.missed || 0, on: {
      hit(kind, n) { S.met.missed = n; tried(6); if (!S.met['told ' + kind]) { S.met['told ' + kind] = 1; quiet(T[kind]); } else if (n % 3 === 0) quiet(T.hits[(n / 3 - 1) % T.hits.length]); ctx.persist(); },
      open(n) { if (n === 2) quiet(T.back); }, over() { const f = S.spar; tale.play([.4, () => { f.end(); player.grip = 1; }, tale.walk(foe, [[10.2, -3.6], [10.2, -6.6]], 2.2), () => { foe.stoop = .5; tale.face(foe, player); S.spar = null; tale.go('shutter'); }]); } } });
  }
  const pull = () => tale.play([() => { player.reach = 1; cue('door-slide'); }, tale.over(.9, u => { S.shutter = 1 - u; }), () => { cue('door-stop'); player.reach = 0; player.grip = 0; S.lantern = true; tale.mark('shut'); }, .4, T.shutter, () => { S.radio = 1; cue('ui-press'); tale.go('radio'); }]);
  const answer = () => tale.play([() => tale.face(player, RADIO), T.radio, () => { S.radio = 0; cue('ui-press'); }, 1, T.after, () => tale.go('down')]);
  const below = () => tale.play([() => cue('door-slide'), tale.over(1, u => { S.doorOpen = u; }), T.nerali, () => travel('court', 'stairs')]);
  const sneaking = () => !after('spar');
  const things = [
    { id: 'guard', person: 'guard', kind: 'use', at: () => [foe.x, foe.y, 2.3], r: 6, when: () => !!S.spar && S.spar.can(), label: () => S.spar && S.spar.opening() ? P.push : P.guard, act: () => S.spar.press() },
    ...['works', 'village'].map(id => use(id, [HATCH[id][0], HATCH[id][1], 1], 1.5, [HATCH[id][0], HATCH[id][1] + .95], () => turn(id), { when: () => !turning && (S.step === 'gates' || S.step === 'hut') })),
    use('desk', [-9.6, HUT[3], 1.2], 1.5, [-9.6, HUT[3] + 1], permit, { when: () => S.step === 'hut' }),
    use('send', [-9.6, HUT[3], 1.2], 2.4, [-9.6, HUT[3] + 1], () => tale.play([() => { player.reach = 1; }, .6, T.send, () => { tale.mark('sent'); tale.go('door'); }]), { when: () => S.step === 'send' }),
    use('door', [DOOR[0], DOOR[1], 1.2], 1.5, [DOOR[0], DOOR[1] + 1], door, { when: () => S.step === 'door' }), use('shutter', [STORE[0] - .16, STORE[3], 1.4], 1.6, [9.3, -4.4], pull, { when: () => S.step === 'shutter' }),
    use('radio', RADIO, 1.6, [RADIO[0], RADIO[1] + 1], answer, { when: () => S.step === 'radio' }), use('down', [DOOR[0], DOOR[1], 1.2], 1.5, [DOOR[0], DOOR[1] + 1], below, { when: () => S.step === 'down' }),
    look('truck', [TRUCK[0], TRUCK[1] + 1, 1.6], 1.4, [TRUCK[0], TRUCK[1] + 1.5], { when: sneaking }), look('drums', [-2.2, 5, .8], 1.2, [-2.2, 5.6], { when: sneaking }), look('staff', [5.1, -5.3, 1.2], .9, [5.2, -4.4], { when: () => sneaking() && S.step !== 'door' }),
  ];
  function update(dt) {
    const free = tale.update(dt), low = S.open.works ? .08 : .62, k = Math.min(1, dt * 2.2); S.needle.works += ((S.open.works ? .92 : .03) - S.needle.works) * k; S.needle.village += ((S.open.village ? low : .02) - S.needle.village) * k; S.beds.engine = S.open.works ? .5 : .15;
    if (turning && (turning.t += dt) > 1.6) { const q = turning; turning = null; shown(q); }
    if (S.spar) { S.spar.update(dt); return; }
    if (S.step === 'spar' && free && !S.spar) { if (back) { back = false; tale.play([.4, T.begin, fight]); } else fight(); return; }
    if (!free || !sneaking()) return;
    if (!S.met.came) { tale.mark('came'); return tale.play([.4, T.arrive]); }
    if (guard.update(dt, player)) return caught(); const far = Math.hypot(foe.x - player.x, foe.y - player.y); if (far > 6.5 && !guard.seen && S.idle > 1) for (const q of [[-11, 7.6], [-7.8, 2.7], [-4, 5.8], [.4, 4.2], [2.2, .2], [-8.4, -4.2]]) if (Math.hypot(q[0] - player.x, q[1] - player.y) < 1.8) safe = q;
  }
  const settle = () => { ease_(); guard.set(after('hut') ? ROUNDS.second : ROUNDS.first, 0); if (after('shutter')) { [foe.x, foe.y] = [10.2, -6.6]; guard.torch = false; foe.hold = 0; } S.shutter = S.met.shut ? 0 : 1; S.staff = after('spar'); S.radio = S.step === 'radio' ? 1 : 0; if (S.step === 'spar') { guard.torch = false; [foe.x, foe.y] = [5.8, -.8]; } }; S.shutter = 1;
  return tale.story({ things, update, ahead: () => after('down') ? ['court'] : S.step === 'door' || S.step === 'spar' ? ['lesson'] : [], focus: () => S.spar ? [(foe.x + player.x) / 2, (foe.y + player.y) / 2] : null,
    restore(d) { tale.back(d); settle(); }, arrive() { back = S.step === 'spar'; },
    clue: () => S.scene ? null : S.step });
}

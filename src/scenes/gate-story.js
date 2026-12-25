// What happens at the last gate. It is saved at every turn, so nobody has to go through any of it twice.
import * as place from './gate.js';
import { net, LATCH, RED, RELIEF, LIVE, HOLE, POCKET, EDGE, HERSTAND, HERS, inArena } from './gate.js';
import * as words from '../data/gate-dialogue.js';
import { say, talking } from '../ui.js';
import { cue } from '../audio.js';
import { calm } from '../calm.js';
import { ease } from '../renderer.js';
import { makeWorld } from '../movement.js';
import { makeSpar } from '../spar.js';
import { makeTale } from '../tale.js';
const ORDER = ['talk', 'first', 'latch', 'memory', 'relief', 'third', 'pin', 'fall', 'after', 'out'], P = words.PROMPTS, DOWN = [-2.6, -1.4], DOWN2 = [1.6, -1.2];
export function makeStory(ctx) {
  const { player, people, go: travel, learn, tried, dark } = ctx, { dev, kavya, basha, elder, devThen } = people, tale = makeTale(ctx, { scene: 'gate', place, words, order: ORDER, lantern: false, state: { latch: [0, 0], red: 0, relief: 0, press: 0, power: 1, pin: false, hang: false, mem: 0, still: false, spar: null } }), { S, jobs, c, her, party, T, look, use, after } = tale, world = makeWorld(place);
  net.restore({ gates: { seal: 0, last: 0 }, springs: { hill: 1, kept: 1 } }); let turned = 0;
  const quiet = l => { if (!talking()) say(l, null, { auto: true }); }, to = (key, v, secs) => next => { const a = S[key]; jobs.add(calm.matches ? Math.min(secs, .5) : secs, u => { S[key] = a + (v - a) * ease(u); }, next); };
  function fight(moves, need, then) {
    dev.sit = 0; dev.z = 0; if (!inArena(player.x, player.y)) [player.x, player.y] = [-3.6, -1.4]; if (!inArena(dev.x, dev.y) || Math.hypot(dev.x - player.x, dev.y - player.y) < 1.6) [dev.x, dev.y] = [player.x > -1 ? player.x - 3 : player.x + 3, -1.6]; tale.face(player, dev); dev.yaw = Math.atan2(player.y - dev.y, player.x - dev.x);
    S.spar = makeSpar({ player, foe: dev, moves, need, inside: inArena, world, missed: S.met.missed || 0, on: { hit(kind, n) { S.met.missed = n; tried(6); if (n % 2 === 0) quiet(T.hits[(n / 2 - 1) % T.hits.length]); ctx.persist(); }, over() { const f = S.spar; tale.play([.35, () => { f.end(); player.grip = 1; S.spar = null; dev.sit = .7; dev.z = -.25; cue('grunt'); tale.face(dev, player); }, .3, ...then]); } } });
  }
  const first = () => fight(['wide', 'long', 'wide'], 2, [T.open1, () => tale.go('latch')]), third = () => fight(['long', 'wide', 'wide', 'long'], 3, [T.open2, () => tale.go('pin')]);
  const talk = () => tale.play([tale.walk(player, [[-3.2, -2.6]], 1.8), () => { tale.face(player, dev); tale.face(dev, player); }, T.talk, .6, T.offer, () => { tale.face(dev, RED); dev.reach = 1; cue('door-heave'); }, next => jobs.add(1.4, u => { S.red = u; }, next), () => { dev.reach = 0; cue('stone-roll'); tale.face(dev, player); }, to('press', .55, 1), T.start, () => { tale.go('first'); }]);
  // the first latch: the pressure drops, a wall of silt gives, and shut-in water comes out over the floor
  const latch1 = () => tale.play([() => { player.reach = 1; cue('hinge'); }, next => jobs.add(1.3, u => { S.latch[0] = u; }, next), () => { player.reach = 0; cue('pipe'); }, to('press', .15, 1), () => { net.set('seal', 1); cue('stone-roll'); cue('water', 1); S.marks.push({ x: POCKET[0] + .4, y: LIVE, t: S.t, size: 1.2 }); }, 1.4, T.latched, () => { tale.go('memory'); }]);
  const show = (p, x, y, yaw, more = {}) => Object.assign(p, { away: false, x, y, yaw, home: yaw, face: yaw, reach: 0, crouch: 0, bow: 0, grip: 0, z: 0, ...more });
  // no buttons, no staffs, nothing to miss. It is only shown
  function memory() {
    S.gloom = [.08, .12, .28]; dev.sit = .7; dev.z = -.25; [dev.x, dev.y] = DOWN; c.go(HERSTAND, { face: [5, .6] }); tale.face(player, RELIEF);
    const dim = (v, secs) => next => { const a = S.mem; jobs.add(calm.matches ? .4 : secs, u => { S.mem = a + (v - a) * ease(u); S.dusk = S.mem; }, next); };
    tale.play([() => { S.quiet = 1; }, tale.walk(player, [[1.2, 1.2]], 1.6), () => { tale.face(player, RELIEF); cue('spring', { loud: .6 }); }, dim(1, 1.8), () => { show(elder, 6.3, 1, -.7, { reach: 1 }); show(devThen, 1.6, -3.6, .8); cue('pipe'); }, 1, T.past.slice(0, 2), T.past.slice(2, 3), () => { devThen.reach = .8; }, T.past.slice(3), .8,
      () => { devThen.reach = 0; elder.crouch = .3; elder.grip = 1; cue('stone-scrape'); }, T.hold, next => jobs.add(calm.matches ? 1 : 3, u => { S.relief = ease(u) * 2.4; elder.crouch = .3 + Math.sin(u * 24) * .06; }, next), T.falling, .6,
      () => { cue('stone-roll'); cue('crack'); }, tale.over(1.2, u => dark(u * .95)), () => { S.still = true; elder.away = devThen.away = true; S.relief = 0; }, 2.2, tale.over(1.6, u => dark(.95 * (1 - u))), 1.4, T.did, 1.6, () => c.look([player.x, player.y], 8), T.no, 1.2, () => { player.bow = .5; }, calm.matches ? 4 : 5.5, dim(0, 2), () => { S.gloom = null; S.still = false; player.bow = 0; tale.face(player, dev); }, .8, T.silence, 1.6, () => { cue('stone-roll'); S.quiet = .4; }, to('press', 1, 1.6), T.again, () => { dev.sit = 0; dev.z = 0; learn('held'); tale.go('relief'); c.follow(); }]);
  }
  // he does what his grandfather did. And then the one thing his grandfather could not
  const relief = () => tale.play([() => { player.grip = 1; tale.face(player, [RELIEF[0] + .9, RELIEF[1]]); cue('stone-scrape'); }, next => jobs.add(1.4, u => { S.relief = ease(u) * 1.2; player.crouch = .3; }, next), () => { tale.mark('holding'); net.set('last', 1); cue('water', 1); }, T.holding, () => { S.held = true; player.job = 'still'; }]);
  const letgo = () => { S.held = false; tale.play([() => { player.grip = 0; player.crouch = 0; cue('stone-scrape'); }, tale.walk(player, [[5.2, 1.2]], 2.4), () => tale.face(player, her), T.letgo.slice(0, 3), next => { tale.holds({ stand: [5.6, 1.7], face: [6.5, 2.4], names: ['live'], held: next }); jobs.add(7, null, () => { if (!net.holding) { Object.assign(her, { x: 5.6, y: 1.7 }); } }); }, to('press', .5, .8), T.letgo.slice(3), () => { tale.mark('holding', 0); [dev.x, dev.y] = [.6, -2]; tale.face(dev, player); }, T.devAgain, () => tale.go('third')]); };
  const latch2 = () => tale.play([() => { player.reach = 1; cue('hinge'); }, next => jobs.add(1.3, u => { S.latch[1] = u; }, next), T.pinned, () => { S.pin = true; player.grip = 0; player.reach = 0; cue('board'); cue('door-stop'); }, 1, () => { cue('stone-roll'); }, next => jobs.add(1.6, u => { S.power = Math.floor(u * 9) % 2 ? 1 - u : Math.max(0, 1 - u * 1.4); S.press = .5 * (1 - u); }, next), () => { S.power = 0; S.press = 0; cue('tap-off'); }, 1.6, T.dark, () => { dev.sit = 0; dev.z = 0; [dev.x, dev.y] = [3.8, 3.7]; }, tale.walk(dev, [[5.4, 4.3], [6.2, 4.7]], 1.4), () => { cue('crack'); cue('stone-roll'); hangs(); }, .4, T.slip, () => tale.go('fall')]);
  const hangs = () => { [dev.x, dev.y] = [6.35, 4.75]; dev.z = -1.15; dev.reach = 1; dev.wave = 1; dev.yaw = dev.home = dev.face = Math.PI + .3; S.hang = true; };
  const catches = () => tale.play([() => { tale.face(player, dev); player.crouch = .9; player.reach = 1; cue('grunt'); }, .8, T.caught, next => jobs.add(1.6, u => { dev.z = -1.15 * (1 - ease(u)); dev.x = 6.35 - ease(u) * 1.7; dev.y = 4.75 - ease(u) * .3; player.x = EDGE[0] - ease(u) * 1.6; player.crouch = .9 - u * .7; }, next), () => { dev.wave = 0; dev.reach = 0; dev.sit = .8; dev.z = -.28; S.hang = false; player.crouch = 0; player.reach = 0; cue('stone-down'); tale.face(dev, player); }, 1, T.safe, () => { for (const [p, y] of [[kavya, -1.9], [basha, -1.4]]) { p.away = false; p.x = -8.8; p.y = y; } tale.go('after'); arrive(); }]);
  const arrive = () => { tale.walk(kavya, [[-1, .6], [1.6, 1.4]], 3, true)(() => tale.face(kavya, player)); tale.walk(basha, [[-1.6, 0], [.8, .7]], 2.8, true)(() => tale.face(basha, dev)); };
  const talkKavya = () => tale.play([() => { tale.face(kavya, player); tale.face(player, kavya); }, T.come, () => { learn('ten'); tale.go('out'); tale.lets(); c.follow(); }]);
  const things = [
    { id: 'dev', person: 'dev', kind: 'use', at: () => [dev.x, dev.y, 2.3], r: 6, when: () => !!S.spar && S.spar.can(), label: () => S.spar && S.spar.opening() ? P.push : P.dev, act: () => S.spar.press() },
    { id: 'talkDev', person: 'dev', kind: 'talk', at: () => [dev.x, dev.y, 1.6], r: 4.4, when: () => S.step === 'talk', act: talk, label: () => P.talkDev }, use('latch1', [...LATCH[0], 1.1], 1.8, [LATCH[0][0], LATCH[0][1] + 1], latch1, { when: () => S.step === 'latch' }),
    use('relief', [RELIEF[0] + .7, RELIEF[1] + .4, 1.2], 1.7, [RELIEF[0] + .4, RELIEF[1] + 1.2], relief, { when: () => S.step === 'relief' && !S.held }), use('latch2', [...LATCH[1], 1.1], 1.8, [LATCH[1][0], LATCH[1][1] + 1], latch2, { when: () => S.step === 'pin' }),
    use('catch', [6.3, 4.7, .4], 2.4, EDGE, catches, { when: () => S.step === 'fall' }),
    { id: 'kavya', person: 'kavya', kind: 'talk', at: () => [kavya.x, kavya.y, 1.5], r: 1.7, label: () => P.kavya, when: () => after('after') && !kavya.path, act: () => S.step === 'after' ? talkKavya() : say(T.kavya) }, { id: 'devAfter', person: 'dev', kind: 'talk', at: () => [dev.x, dev.y, 1], r: 1.4, label: () => P.talkDev, when: () => S.step === 'out', act: () => say(T.devAfter) },
    tale.talkTo(() => [T.her], () => S.step === 'out'), use('out', [-9.4, -1.8, 1], 1.4, [-8.7, -1.8], () => travel('village', 'hill'), { when: () => S.step === 'out' }),
  ];
  // while he holds the wheel there is one thing to do. Nothing goes wrong if he waits
  const story = tale.story({}), letting = { id: 'letgo', kind: 'use', at: () => [RELIEF[0] + .7, RELIEF[1] + .4, 1.8], r: 3, label: () => P.letgo, act: letgo, when: () => S.held }; things.push(letting);
  function update(dt) {
    const free = tale.update(dt); S.beds.engine = S.power * (.35 + S.press * .5); S.beds.falls = S.press * .3 + (S.step === 'out' ? .3 : 0); turned += dt * S.press; if (S.step === 'relief' && !S.held && !S.scene) S.relief = Math.sin(turned * 9) * .05;
    if (S.held) { S.relief = 1.2 - Math.abs(Math.sin(S.t * 1.7)) * .25; player.grip = 1; player.crouch = .34 + Math.sin(S.t * 9) * .05; return; }
    if (S.spar) return S.spar.update(dt); player.grip = after('first') && !after('fall') && !S.scene ? 1 : player.grip;
    if (!free) return; if (S.step === 'first') return first(); if (S.step === 'memory') return memory(); if (S.step === 'third') { if (!net.holding && party.here && !c.task) { Object.assign(her, { x: 5.6, y: 1.7 }); tale.holds({ stand: [5.6, 1.7], face: [6.5, 2.4], names: ['live'] }); } return third(); }
  }
  function settle() {
    S.held = false; player.grip = 0; dev.sit = 0; dev.z = 0; dev.away = false; S.red = after('first') ? 1 : 0; S.latch = [after('memory') ? 1 : 0, after('fall') ? 1 : 0]; S.pin = after('fall'); S.power = after('fall') ? 0 : 1; S.press = after('fall') ? 0 : after('relief') ? S.step === 'relief' ? 1 : .5 : after('memory') ? .15 : after('first') ? .55 : 0;
    net.set('seal', after('memory') ? 1 : 0); net.set('last', after('third') ? 1 : 0); net.release(); net.settle(); [dev.x, dev.y] = S.step === 'pin' ? DOWN2 : after('after') ? [4.65, 4.45] : after('latch') ? DOWN : [.4, -3.4]; if (S.step === 'latch' || S.step === 'pin' || S.step === 'memory') { dev.sit = .7; dev.z = -.25; } if (S.step === 'relief') [dev.x, dev.y] = [0, -2.6]; if (S.step === 'fall') hangs(); if (after('after')) { dev.sit = .8; dev.z = -.28; for (const [p, x, y] of [[kavya, 1.6, 1.4], [basha, .8, .7]]) Object.assign(p, { away: false, x, y }); }
    if (S.step === 'first' || S.step === 'third') [player.x, player.y] = [-3.6, -1.4]; S.met.holding = 0;
  }
  const find = () => tale.find(HERS.arch); find();
  return Object.assign(story, { things, update, available: t => t === letting ? !!S.held && !talking() : (!t.when || !!t.when()) && !jobs.busy && !S.scene && !S.held, ahead: () => after('after') ? ['village'] : [], focus: () => S.spar ? [(dev.x + player.x) / 2, (dev.y + player.y) / 2] : S.mem > .2 ? [4, .4] : null, restore(d) { tale.back(d); settle(); find(); }, clue: () => S.scene || S.step === 'memory' ? null : S.held ? null : S.step, snapshot: () => ({ step: S.step, met: S.met }) });
}

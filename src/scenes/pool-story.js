// What happens at the memory pool: the diary, her leaf cup, his handwriting, the right way for the water, and two things it kept.
import * as place from './pool.js';
import { net, GATES, SLIP, RIM, SCENE, RUNGS, HERS } from './pool.js';
import * as words from '../data/pool-dialogue.js';
import { say, talking } from '../ui.js';
import { cue } from '../audio.js';
import { calm } from '../calm.js';
import { ease, clamp } from '../renderer.js';
import { openSurvey } from '../survey.js';
import { makeTale } from '../tale.js';

const ORDER = ['edge', 'survey', 'open', 'pipe', 'call', 'leave'], P = words.PROMPTS, BLIND = { north: ['north', 5.4], south: ['south', 4.6] };
export function makeStory(ctx) {
  const { player, people, go: travel, tried, learn } = ctx, tale = makeTale(ctx, { scene: 'pool', place, words, order: ORDER, state: { lit: 0, mem: 0, boat: null, book: null, tape: null, length: null, flash: 0, angle: 135, wheels: { north: 0, east: 0, south: 0 } } }), { S, jobs, c, her, party, T, look, use, after } = tale;
  net.restore({ gates: { north: 0, east: 0, south: 0 }, springs: { hill: 1 } }); let kept = 0, seen = null; const { thenRaghava, thenDev, manA, manB } = people, runs = () => net.level[net.cellOn(['east', 12])] > .5;
  // the bank gives a little under his foot, and the diary goes in. Nearly
  function slip() {
    tale.play([
      tale.walk(player, [[SLIP[0], SLIP[1]]]), () => { c.go(RIM, { face: [-4.2, -.5], pose: { reach: 1, bow: .2 } }); tale.face(player, [-3.6, .4]); }, 1, () => { cue('stone-scrape'); player.crouch = .3; S.book = { x: SLIP[0] + .3, y: SLIP[1] + .3, z: 1.1 }; },
      next => { const a = { ...S.book }, b = { x: her.x + .4, y: her.y - .3 }; jobs.add(.75, u => { S.book = { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, z: a.z + Math.sin(u * Math.PI) * .7 - u * .2 }; }, next); }, () => { cue('paper'); }, .5, T.catch,
      next => { const a = { ...S.book }; jobs.add(.8, u => { const k = ease(u); S.book = { x: a.x + (player.x - a.x) * k, y: a.y + (player.y - a.y) * k, z: a.z + Math.sin(u * Math.PI) * .3 }; }, next); }, () => { S.book = null; tale.mark('book'); c.done(); c.act('gather'); }, .5, fold, T.folded, .3, T.hand, () => { S.met.shown = 1; tale.go('survey'); c.follow(); },
    ]);
  }
  const fold = next => { c.go(RIM, { face: [-3.6, 1.1], pose: { crouch: .7, reach: .8, bow: .3 }, there() { for (let k = 0; k < 3; k++) jobs.add(.25 + k * .5, null, () => cue('fold')); jobs.add(2, null, () => { S.boat = { x: -4, y: 1, yaw: .4 }; cue('splash', { loud: .4 }); S.marks.push({ x: -4, y: 1, t: S.t, size: .4 }); jobs.add(2.4, u => { S.boat.x = -4 + ease(u) * 1.6; S.boat.y = 1 + Math.sin(u * 2) * .3; }, () => { c.done(); next(); }); }); } }); };
  const survey = () => openSurvey({ angle: S.angle, book: S.met.help, booked: h => { S.met.help = h; }, moved(a) { S.angle = a; ctx.persist(); }, solved() { S.met.aligned = 1; }, left(done) { if (done || S.met.aligned) { if (!after('open')) say(T.aligned, () => tale.go('open')); } } });
  function sluice(id) {
    const to = net.gate(id).to ? 0 : 1; player.job = 'reach'; S.scene = true; cue('door-heave', { loud: .5 }); if (party.here) c.look(GATES[id], 3);
    jobs.add(1, u => { S.wheels[id] = to ? u : 1 - u; if (u > .4 && net.gate(id).to !== to) net.set(id, to); }, () => { player.job = null; S.scene = false; cue('water', 1); const w = net.gate(id).ways[0]; S.marks.push({ x: w.x, y: w.y, t: S.t, size: 1 }); if (to && id !== 'east' && !S.met['did ' + id]) seen = id; if (to && id !== 'east') tried(12); ctx.persist(); });
  }
  const dim = (to, secs = 1.4) => next => { const a = S.mem; jobs.add(calm.matches ? .3 : secs, u => { S.mem = a + (to - a) * ease(u); S.dusk = S.mem; S.lantern = S.mem < .3; }, next); };
  const show = (p, x, y, yaw, more = {}) => Object.assign(p, { away: false, x, y, yaw, home: yaw, face: yaw, ...more });
  // two things the water saw, one after the other, where it saw them
  function memories() {
    const [x, y] = SCENE; S.gloom = [.1, .14, .3]; S.quiet = .6; learn('oldroad');
    tale.play([
      T.east, () => { c.look(SCENE, 6); tale.face(player, SCENE); cue('spring'); }, dim(1), () => { show(thenRaghava, x - 1.3, y + .2, 0); show(thenDev, x + 1.2, y - .1, Math.PI); S.tape = [[x - .8, y + .1, .75], [x + .75, y, .12]]; thenRaghava.reach = .8; cue('spring', { loud: .4 }); }, 1, T.tape.slice(0, 4), () => { thenDev.bow = .4; }, .5, T.tape.slice(4),
      () => { thenDev.bow = 0; }, .6, dim(.25, .8), () => { thenRaghava.away = thenDev.away = true; S.tape = null; }, T.between, dim(1), () => { show(manA, x - .4, y - 1, Math.PI / 2, { reach: 0 }); show(manB, x - .4, y + 1.1, -Math.PI / 2); S.length = { x: x - .1, y, z: .95 }; manA.stoop = manB.stoop = .15; cue('stone-scrape', { loud: .4 }); }, .8, T.fitting.slice(0, 2), next => { cue('grunt', { loud: .4 }); jobs.add(1.4, u => { S.length.z = .95 + ease(u) * .75; }, next); }, T.fitting.slice(2), () => cue('stone-down'), .6,
      dim(0), () => { manA.away = manB.away = true; S.length = null; S.gloom = null; S.quiet = 0; }, .5, T.after, () => { S.met.seen = 1; learn('friends'); tale.go('pipe'); c.follow(); },
    ]);
  }
  function photo() { tale.play([() => { tale.face(player, [7, -5]); player.point = .6; }, .7, () => { S.flash = 1; cue('ui-press'); }, next => jobs.add(.5, u => { S.flash = 1 - u; }, next), () => { player.point = 0; S.flash = 0; }, .4, T.photo, () => { learn('bluepipe'); tale.go('call'); }]); }
  const things = [
    use('paper', [-3.2, -1.6, .1], 1.5, [-3.2, -2], survey, { when: () => S.step === 'survey' || S.step === 'open' }),
    ...Object.keys(GATES).map(id => ({ ...use(id, [GATES[id][0], GATES[id][1] + .2, 1], 1.25, [GATES[id][0], GATES[id][1] + (id === 'south' ? .75 : .85)], () => S.met.aligned ? sluice(id) : say(T.which)), get kind() { return S.met.aligned ? 'use' : 'look'; }, when: () => S.step !== 'edge' && !(id === 'east' && net.gate('east').to), label: () => S.met.aligned ? P[id] : P.which })),
    look('pool', [-3.6, -.8, 0], 1, [-3.9, -1.5], { when: () => S.step !== 'survey' && S.step !== 'open' }), look('dark', [7, -5, 1.6], 1.9, [7, -3.5], { when: () => !S.met.seen }), look('fallen', [6.4, 2.9, .5], 1.2, [6.4, 2]), look('steps', [-5, 5, .5], 1.1, [-5, 4.1]), look('roots', [-1.9, -4.6, 1], 1, [-2.2, -3.8]), look('rungsLook', [RUNGS, -5, 1], 1.3, [8.9, -3.7], { when: () => !after('call') }),
    use('photo', [7, -5, 1.6], 2, [7, -3.4], photo, { when: () => S.step === 'pipe' }), use('call', [8.8, -4.6, 1.4], 1.6, [8.6, -3.6], () => tale.play([() => { player.reach = 1; }, .6, T.call, () => { learn('register'); tale.go('leave'); }]), { when: () => S.step === 'call' }),
    use('rungs', [RUNGS, -5, 1], 1.4, [8.9, -3.7], () => { if (S.met.bye) return travel('stand', 'path'); tale.play([() => tale.face(player, her), T.bye, () => { tale.mark('bye'); travel('stand', 'path'); }]); }, { when: () => S.step === 'leave' }),
    tale.talkTo(() => T.her[S.step] || T.her.open, () => S.step !== 'edge'), { ...use('door', [-8.8, -1.9, 1], 1.1, [-8.3, -1.9], () => travel('divide', 'way')), label: () => P.out },
  ];
  function update(dt) {
    const free = tale.update(dt); S.lit += ((runs() ? 1 : 0) - S.lit) * Math.min(1, dt * .9); if (S.lit < .01) S.lit = 0; S.beds.falls = 0;
    if (runs() && S.boat && S.boat.x < 10 && !S.scene) { const b = S.boat, to = b.x < 4.9 ? [5, 1.2] : b.y > -4.2 ? [5, -4.4] : [10.4, -4.4], d = Math.hypot(to[0] - b.x, to[1] - b.y) || 1; b.x += (to[0] - b.x) / d * dt * .8; b.y += (to[1] - b.y) / d * dt * .8; b.yaw = Math.atan2(to[1] - b.y, to[0] - b.x); if (b.x > 9.9) S.boat = null; }
    if (!free) return;
    if (S.step === 'edge' && player.x > -6.6) return slip();
    if (seen && net.level[net.cellOn(BLIND[seen])] > .5) { const id = seen; seen = null; tale.mark('did ' + id); return say(T[id]); }
    if (S.step === 'open' && runs() && S.lit > .6) return memories();
    if ((kept += dt) > 2) { kept = 0; ctx.persist(); }
  }
  const find = () => tale.find(S.met.shown ? null : HERS.door); find();
  return tale.story({
    things, update, ahead: () => after('call') ? ['stand'] : ['divide'],
    snapshot: () => ({ step: S.step, met: S.met, water: net.snapshot(), angle: S.angle }),
    restore(d) { tale.back(d); if (!d.water) net.restore({ gates: { north: 0, east: 0, south: 0 }, springs: { hill: 1 } }); if (Number.isFinite(d.angle)) S.angle = d.angle; for (const g of net.doors) S.wheels[g.id] = g.to; S.lit = runs() ? 1 : 0; S.boat = S.met.shown && !runs() ? { x: -2.4, y: 1.3, yaw: .4 } : null; find(); },
    clue: () => S.scene || S.step === 'edge' ? null : S.step, focus: () => S.mem > .1 ? SCENE : S.scene && S.step === 'edge' ? [-4.2, -.4] : null,
    helped(step, key) { if (step === 2 && key === 'open') c.look([6.4, 2.9], 4); },
  });
}

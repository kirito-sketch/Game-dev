// What happens in the court: three signs in the right order, a lever, and who it is that has been mending the boats.
import * as place from './court.js';
import { net, TURN, RUN, DRAINS, LEVER, FACES, RELIEF, SHRINE, TANK, SIT, WAY, HERS, HERS_POSE } from './court.js';
import * as words from '../data/court-dialogue.js';
import { say } from '../ui.js';
import { cue } from '../audio.js';
import { calm } from '../calm.js';
import { ease } from '../renderer.js';
import { makeTale } from '../tale.js';
const ORDER = ['come', 'turn', 'known', 'on'], P = words.PROMPTS, RIGHT = [0, 1, 2], START = [1, 3, 0];
export function makeStory(ctx) {
  const { player, people, go: travel, learn, tried, chapter } = ctx, tale = makeTale(ctx, { scene: 'court', place, words, order: ORDER, state: { at: START.slice(), lit: [0, 0, 0], lever: 0, silt: 1, pour: 0, way: 0, spin: -1, mem: 0, boat: null, petals: false } }), { S, jobs, c, her, party, T, look, use, after } = tale;
  net.restore({ gates: { p0: 0, p1: 0, p2: 0, sluice: 0 }, springs: { old: 1 } }); const face = k => (Math.round(S.at[k]) % 4 + 4) % 4, right = k => face(k) === RIGHT[k], solved = () => after('known'), set = () => { for (let k = 0; k < 3; k++) net.set('p' + k, right(k) ? 1 : 0); };
  function turn(k) { const a = S.at[k]; player.job = 'reach'; S.spin = k; cue('stone-scrape'); jobs.add(1, u => { player.reach = 1; S.at[k] = a + ease(u); }, () => { S.at[k] = (a + 1) % 4; S.spin = -1; player.job = null; cue('disc'); ctx.persist(); }); }
  // only the lever finds out. The water runs as far as the stones let it, and shows where it went instead
  function pull() {
    set(); const wrong = [0, 1, 2].findIndex(k => !right(k)); if (party.here) c.look([DRAINS[Math.max(0, wrong)], RUN], 5);
    tale.play([() => { tale.face(player, LEVER); player.reach = 1; cue('door-heave'); }, tale.over(.7, u => { S.lever = u; }), () => { player.reach = 0; net.feed('lever', 1); cue('spring'); S.marks.push({ x: -10.4, y: RUN, t: S.t, size: 1 }); }, wrong < 0 ? 4.6 : 2.2 + wrong * .7,
      ...(wrong < 0 ? [T.goes, () => { net.set('sluice', 1); }, wash] : [() => tale.face(player, [DRAINS[wrong], 2]), 1.4, S.met.sunny || face(wrong) !== 3 ? T.wrong[wrong] : T.sun, S.met.where ? null : T.where, tale.over(.6, u => { S.lever = 1 - u; }), () => { cue('door-stop'); net.feed('lever', 0); S.met.where = 1; if (face(wrong) === 3) S.met.sunny = 1; tried(15); ctx.persist(); }])]);
    S.quiet = 0;
  }
  // the silt goes, and there she is
  const wash = next => { S.quiet = .8; tale.play([() => { S.met.right = 1; tale.face(player, [RELIEF[0], RELIEF[1]]); c.go([SIT[0], SIT[1]], { face: [8, 2] }); }, tale.over(1, u => { S.pour = u; }), () => cue('water', 1), tale.walk(player, [[4.9, -2.2], [6.9, -2.4], [7.3, -4.1]], 2), () => tale.face(player, [RELIEF[0], RELIEF[1]]), tale.over(calm.matches ? 1 : 4, u => { S.silt = 1 - u; }), 1, T.carving, .8, settle, () => tale.face(player, her), 1.6, T.quiet, .6, () => { learn('she'); tale.go('known'); }]); };
  const settle = () => { c.done(); c.go([SIT[0], SIT[1]], { face: [8, 2] }); };
  const known = () => tale.play([() => tale.face(player, her), T.known, 1.6, () => { S.quiet = 0; cue('stone-scrape'); }, tale.over(1.4, u => { S.way = u; }), () => cue('door-stop'), T.dev, () => { c.done(); tale.go('on'); c.follow(); }]);
  const show = (p, x, y, yaw, more = {}) => Object.assign(p, { away: false, x, y, yaw, home: yaw, face: yaw, reach: 0, hold: 0, bow: 0, crouch: 0, ...more });
  // three people who did this every year, one pillar each
  function saw() {
    const { potter, gardener, dancer } = people, dim = to => next => { const a = S.mem; jobs.add(calm.matches ? .3 : 1.2, u => { S.mem = a + (to - a) * ease(u); S.dusk = S.mem; S.lantern = S.mem < .3; }, next); }; S.gloom = [.12, .16, .32];
    tale.play([T.saw, () => { S.quiet = .6; cue('spring'); tale.face(player, [-3.2, -2]); }, dim(1), () => { show(potter, -9.4, -2, 0, { hold: 1 }); show(gardener, -8, -.4, 0, { hold: 1 }); show(dancer, -9.8, -.4, 0); }, tale.walk(potter, [[-6.9, -2]], 1.8), () => { potter.reach = 1; potter.bow = .4; potter.face = potter.home = -1.57; cue('water', 1); S.marks.push({ x: -6.8, y: RUN, t: S.t, size: .8 }); }, 1.4,
      tale.walk(gardener, [[-4.2, -.4], [-3.2, -.5]], 2.2), () => { gardener.crouch = .7; gardener.reach = 1; gardener.face = gardener.home = -1.57; S.petals = true; cue('leaves'); }, 1.4, tale.walk(dancer, [[-3, .4], [-.6, .3], [.3, -.4]], 2.6), next => { cue('spring'); jobs.add(calm.matches ? .6 : 2.6, u => { dancer.home = dancer.face = dancer.yaw = u * 12.6; dancer.wave = 1; dancer.crouch = Math.abs(Math.sin(u * 18)) * .3; }, next); }, .8,
      dim(0), () => { for (const p of [potter, gardener, dancer]) p.away = true; S.petals = false; S.gloom = null; S.quiet = 0; }, .4, T.after, () => { tale.mark('saw'); learn('dance'); }]);
  }
  const things = [
    ...TURN.map(([x, y], k) => use('p' + k, [x, y + .8, 1.4], 1.5, [x, y + 1.35], () => turn(k), { when: () => S.step === 'turn' })), use('lever', [LEVER[0], LEVER[1], 1.2], 1.4, [LEVER[0] + .1, LEVER[1] + 1], pull, { when: () => S.step === 'turn' }),
    look('shrine', [SHRINE[0], SHRINE[1] + .4, 1], 1.5, [SHRINE[0], SHRINE[1] + 1.2], { act: () => say(T.shrine, () => { tale.mark('shrine'); learn('shrine'); }) }), look('palace', [-9.8, 6.8, .7], 1.5, [-9.8, 5.2]), look('motor', [-7.4, 3.9, .8], 1.3, [-7.4, 4.6]), look('pipe', [9.6, 4.2, 1.5], 1.7, [9.9, 5.6]), look('elephants', [-4.6, -6.3, 2.2], 1.4, [-4.7, -5.3]), look('tank', [TANK[0], 5.3, 0], 1.2, [TANK[0], 5.9]),
    look('mud', [RELIEF[0], RELIEF[1], 1.5], 1.9, [7.2, -4.6], { when: () => !solved() }), look('relief', [RELIEF[0], RELIEF[1], 1.5], 1.7, [7.6, -4.7], { when: solved }),
    use('ask', () => [her.x, her.y, 1.5], 1.6, null, saw, { person: 'stranger', kind: 'talk', when: () => S.step === 'turn' && !S.met.saw && !!S.met['said turn'] && party.here && c.state !== 'walk' }),
    { ...tale.talkTo(() => S.step === 'turn' ? T.her.turn : T.her.on, () => S.step === 'on' || S.step === 'turn' && (S.met.saw || !S.met['said turn'])) }, { id: 'known', person: 'stranger', kind: 'talk', at: () => [her.x, her.y, 1.2], r: 2.2, when: () => S.step === 'known', label: () => P.her, act: known },
    use('on', [5.4, -6.4, 1], 1.4, [5.4, -5.5], () => travel('gate', 'arch'), { when: () => S.step === 'on' }), { ...look('up', [-10.8, 1.5, 1], 1.1, [-10.2, 1.5]), act: () => say(T.upNo) },
  ];
  const find = () => tale.find(HERS.stairs); let kept = 0; find();
  function update(dt) {
    const free = tale.update(dt); S.beds.engine = solved() ? .25 : .5; S.beds.falls = S.pour * .3; for (let k = 0; k < 3; k++) { const on = S.lever > .5 && right(k) && net.level[net.cellOn(['run', DRAINS[k] + 11.4 + 1.6])] > .4; S.lit[k] += ((on ? 1 : 0) - S.lit[k]) * Math.min(1, dt * 3); }
    if (S.step === 'known' || S.scene && S.met.right) if (Math.hypot(her.x - SIT[0], her.y - SIT[1]) < .5 && S.silt < .3) { her.sit = HERS_POSE.sit; her.grip = 1; her.bow = HERS_POSE.bow; her.z = -.3; }
    if (S.step === 'on' && her.sit) { her.sit = 0; her.grip = 0; her.bow = 0; her.z = 0; }
    if (free && S.step === 'come' && !S.met.came) { tale.mark('came'); chapter(words.CHAPTER); return tale.play([2.2, T.come, () => tale.go('turn')]); } if (free && S.step === 'come') tale.go('turn');
    if (S.step === 'known' && !c.task && !S.scene) settle(); if (free && (kept += dt) > 2) { kept = 0; ctx.persist(); }
  }
  return tale.story({ things, update, ahead: () => solved() ? ['gate'] : [], focus: () => S.mem > .1 ? [-3.2, -1.6] : null, snapshot: () => ({ step: S.step, met: S.met, at: S.at.map(v => Math.round(v) % 4) }),
    restore(d) { tale.back(d); if (Array.isArray(d.at) && d.at.length === 3 && d.at.every(Number.isFinite)) S.at = d.at.map(v => (Math.round(v) % 4 + 4) % 4); if (S.met.right && !solved()) S.step = 'known'; if (solved()) { S.at = RIGHT.slice(); S.lever = 1; S.silt = 0; S.pour = 1; S.way = S.step === 'on' ? 1 : 0; set(); net.set('sluice', 1); net.feed('lever', 1); net.settle(); } find(); },
    clue: () => S.scene ? null : S.step, spot: key => { if (key !== 'turn') return null; const k = [0, 1, 2].findIndex(k => !right(k)); return k < 0 ? [LEVER[0], LEVER[1], 1.2] : [TURN[k][0], TURN[k][1] + .8, 1.4]; } });
}

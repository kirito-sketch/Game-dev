// What happens in the four painted places of Chapter I. The words are in data/chapter-one.js.
import * as at from './places.js';
import { roomTale } from './tale.js';
import { STOP, LANE, YARD, CHANNEL } from '../data/chapter-one.js';
import { say, talking } from '../ui.js';
import { cue } from '../audio.js';
import { calm } from '../calm.js';
import { showLeafCup } from './cup.js';
import * as R from '../renderer.js';

const last = (list, n) => list[Math.min(n, list.length - 1)];

function stopStory(ctx) {
  const tale = roomTale(ctx, { scene: 'busstop', room: at.busstop, words: STOP, order: ['go'] }), { S, px } = tale, T = STOP.LINES; S.bus = true;
  const things = [
    px('teaSeller', 'talk', [1010, 470], [948, 482], 78, 100, { person: 'teaSeller', act() { const n = S.met.tea || 0; tale.mark('tea', n + 1); say(last(T.tea, n)); } }),
    px('bridge', 'look', [672, 380], [672, 452], 76, 20), px('banyan', 'look', [250, 400], [470, 462], 60, 40, { at: () => [...at.busstop.world.pin(470, 440), 3.4] }),
  ];
  return tale.story({ things, restore(d) { tale.back(d); S.bus = !S.met.away; }, arrive() { S.beds.stream = .3; say(T.arrive, null, { auto: true }); },
    update(dt) {
      tale.update(dt); const [x] = tale.where(); S.beds.stream = .08 + .45 / (1 + ((x - 672) / 260) ** 2);
      if (S.bus && x > 500 && R.view.x > 446) { S.bus = false; tale.mark('away'); }
    } });
}
function laneStory(ctx) {
  const tale = roomTale(ctx, { scene: 'lane', room: at.lane, words: LANE, order: ['kavya', 'home'] }), { S, px } = tale, T = LANE.LINES, ran = () => ctx.knows('courtyard').step === 'in'; let called = false;
  const things = [
    px('kavya', 'talk', [826, 476], [766, 484], 80, 100, { person: 'kavya', act() { if (S.step === 'kavya') return say(T.kavya, () => { tale.mark('kavya'); tale.go('home'); }); if (ran() && !S.met.after) return say(T.after, () => tale.mark('after')); say(T.again); } }),
    px('slab', 'look', [905, 392], [905, 456], 56, 22, { act() { say(S.met.slab ? T.slabAgain : T.slab, () => { if (!S.met.slab) { tale.mark('slab'); ctx.learn('cuts'); } }); } }),
    px('door', 'look', [325, 270], [610, 330], 60, 20, { at: () => [...at.lane.world.pin(570, 310), 3] }),
  ];
  return tale.story({ things, update(dt) { tale.update(dt); if (!called && S.step === 'kavya' && !talking() && Math.abs(tale.where()[0] - 826) < 330) { called = true; say(T.call, null, { auto: true }); } } });
}
function yardStory(ctx) {
  const tale = roomTale(ctx, { scene: 'courtyard', room: at.courtyard, words: YARD, order: ['amma', 'look', 'channel', 'still', 'in'] }), { S, px } = tale, T = YARD.LINES, freed = () => ['home', 'dry'].includes(ctx.knows('channel').step); let hush = 0, heard = 0, told = false;
  S.fall = 0;
  const amma = () => {
    if (S.step === 'in') return say(T.ammaIn, () => ctx.go('house', 'door'));
    if (S.step === 'amma') return say(T.amma, () => tale.play([next => { hush = 1; next(); }, 2.6, next => { hush = 0; next(); }, T.quiet], () => tale.go('look')));
    const n = S.met.ammaLook || 0; tale.mark('ammaLook', n + 1); say(last(T.ammaLook, n));
  };
  // the last of the water comes through the wall, and he is here to hear it. It waits for him however long he takes
  const trickle = () => { S.fall = 1; cue('water', 0); if (S.step !== 'still') tale.go('still'); };
  function hear() {
    told = true; tale.play([tale.stepTo([708, 318], 'right'), T.hear, 4, tale.over(calm.matches ? .6 : 3.6, u => { S.fall = 1 - u; }), 1.8, T.gone], () => { S.fall = 0; tale.go('in'); });
  }
  const things = [
    px('amma', 'talk', [318, 402], [382, 410], 84, 86, { person: 'amma', label: () => S.step === 'in' ? YARD.PROMPTS.inside : YARD.PROMPTS.amma, act: amma }),
    px('stain', 'look', [760, 418], [628, 424], 62, 70, { act() { const n = S.met.stain || 0; say(n ? T.stainAgain : T.stain, () => { tale.mark('stain', n + 1); if (S.step === 'look') say(T.follow, () => tale.go('channel')); }); } }),
    px('pool', 'look', [585, 512], [532, 520], 60, 24, { act() { const n = S.met.pool || 0; say(T.pool, () => { tale.mark('pool', n + 1); if (S.step === 'look') say(T.follow, () => tale.go('channel')); }); } }),
  ];
  const begin = () => { if (freed() && !['still', 'in'].includes(S.step)) trickle(); };
  return tale.story({ things, begin, resume() { if (S.step === 'still' || freed() && S.step !== 'in') { trickle(); return true; } return false; }, focus: () => hush || S.step === 'still' && S.scene ? [...at.courtyard.world.pin(890, 400)] : null, ahead: () => S.step === 'in' ? ['house', 'lane'] : ['channel', 'lane'],
    way: () => at.courtyard.d.ways[1],
    update(dt) {
      tale.update(dt); const [x, y] = tale.where(), near = 1 / (1 + Math.hypot((x - 1000) / 420, (y - 460) / 300) ** 2); S.beds.stream = S.fall * (.35 + .5 * near); S.beds.falls = S.fall * .3 * near; S.quiet = hush ? 1 : 0;
      if (S.fall > 0 && (heard += dt) > 1.7) { heard = 0; cue('drip'); }
      if (S.step === 'still' && !told && S.fall && !S.scene && !talking() && y > 262 && ctx.player.path == null) hear();
    } });
}
const CLEAR = [.16, .16, .36, .42, .16, .3]; // how long each picture of the pull stays
function channelStory(ctx) {
  const order = ['look', 'packed', 'half', 'leaves', 'cup', 'home', 'dry'], tale = roomTale(ctx, { scene: 'channel', room: at.channel, words: CHANNEL, order }), { S, px, jobs } = tale, T = CHANNEL.LINES, { pose } = at.channel, WORK = [564, 530], SET = [548, 548];
  const SEEP = .2, lay = () => { S.block = tale.after('leaves') ? 0 : S.step === 'half' ? 1 : 2; S.heap = tale.after('half'); S.reach = tale.after('leaves') ? 1 : S.step === 'half' ? SEEP : 0; S.top = S.step === 'home' || S.step === 'dry' ? 1 : 0; S.thin = S.step === 'home' ? 1 : 0; S.cup = null; pose.act = -1; }; lay();
  // the six painted pictures of the pull. The leaves on the wall go when they are in his hands
  const pull = done => next => { let k = 0; const show = () => { if (k === CLEAR.length) { pose.act = -1; return next(); } pose.act = k; if (k === 2) cue('leaves'); if (k === 3) { done(); cue('brush'); } jobs.add(CLEAR[k++], null, show); }; show(); };
  function block() {
    if (S.step === 'look') return say(T.block, () => tale.go('packed'));
    if (S.step === 'packed') return tale.play([tale.stepTo(WORK, 'left'), pull(() => { S.block = 1; }), () => { S.heap = true; tale.go('half'); }, tale.over(calm.matches ? .3 : 1.2, (_, u) => { S.reach = SEEP * u; }), T.first]);
    tale.play([tale.stepTo(WORK, 'left'), pull(() => { S.block = 0; }), T.clear, () => { tale.go('leaves'); cue('water', 1); }, tale.over(calm.matches ? .5 : 3.6, (_, u) => { S.reach = SEEP + (1 - SEEP) * u; }), T.runs], () => { S.reach = 1; });
  }
  function stitch() { tale.play([T.leaves, next => { cue('brush'); showLeafCup(); next(); }, T.stitch], () => { showLeafCup(false); S.met.cup = 1; ctx.tell('velaneri', { met: { fold: 1 } }); tale.go('cup'); }); }
  // it goes round the bend by itself, and then the channel begins to empty, from the top
  function launch() {
    const from = SET[0] - 34, secs = calm.matches ? 2.4 : 7;
    tale.play([tale.stepTo(SET, 'left'), () => { cue('boat'); S.cup = [from, 486]; }, .7, next => { say(T.away, null, { auto: true }); next(); }, tale.over(secs, (_, u) => { const x = from - u * u * (from + 30) * .45 - u * (from + 30) * .55; const out = Math.min(1, u * 5); S.cup = [x, 486 + ((at.course(Math.max(8, x)) ?? S.cup[1]) - 486) * out]; }), () => { S.cup = null; ctx.learn('boat'); tale.go('home'); S.top = 0; S.thin = 0; }, .8,
      tale.over(calm.matches ? .6 : 4, (_, u) => { S.top = u; S.thin = 1; }), T.falling]);
  }
  const things = [
    px('damp', 'look', [418, 560], [440, 592], 60, 16, { act() { const n = S.met.damp || 0; tale.mark('damp', n + 1); say(tale.after('leaves') ? S.step === 'home' || S.step === 'dry' ? T.dry : T.full : n ? T.dampAgain : T.damp); }, label: () => tale.after('leaves') ? CHANNEL.PROMPTS.water : CHANNEL.PROMPTS.damp }),
    px('marks', 'look', [600, 482], [606, 524], 34, 14, { act() { say(T.marks, () => { tale.mark('marks'); ctx.learn('cuts'); }); }, when: () => S.step !== 'cup' }),
    px('block', 'use', [510, 470], WORK, 66, 30, { when: () => !tale.after('leaves'), kind: 'use', label: () => CHANNEL.PROMPTS[S.step === 'look' ? 'block' : S.step === 'packed' ? 'clear' : 'more'], act: block }),
    px('leaves', 'use', [702, 508], [672, 534], 58, 18, { when: () => S.step === 'leaves', act: stitch }),
    px('cup', 'use', [524, 520], SET, 72, 14, { when: () => S.step === 'cup', act: launch }),
  ];
  return tale.story({ things, restore(d) { tale.back(d); lay(); if (S.step === 'home' && ['still', 'in'].includes(ctx.knows('courtyard').step)) { S.step = 'dry'; lay(); } }, clue: () => S.scene || S.step === 'dry' && ctx.knows('courtyard').step === 'in' ? null : S.step, ahead: () => ['courtyard'],
    update(dt) { tale.update(dt); const [x, y] = tale.where(), wet = 1 - .7 * S.top; S.beds.stream = S.reach > 0 && S.step !== 'dry' ? (.25 + .6 / (1 + ((x - 560) / 380) ** 2)) * wet : .05 + .14 / (1 + Math.hypot((x - 500) / 240, (y - 480) / 160) ** 2); S.tune = tale.after('leaves') && S.step !== 'dry'; } });
}
export const SCENES = {
  busstop: { place: at.busstop, story: stopStory, beside: ['lane'] }, lane: { place: at.lane, story: laneStory, beside: ['busstop', 'courtyard'] },
  courtyard: { place: at.courtyard, story: yardStory, beside: ['lane', 'channel', 'house'] }, channel: { place: at.channel, story: channelStory, beside: ['courtyard'] },
};

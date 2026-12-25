// What happens when the water gets to the village: the board from the first morning, with a notch in the middle nobody has needed for years.
import * as place from './village.js';
import { SLATE, GATE, NOTCH } from './village.js';
import { CH } from './velaneri.js';
import * as words from '../data/village-dialogue.js';
import { say } from '../ui.js';
import { cue } from '../audio.js';
import { calm } from '../calm.js';
import { lerp, ease } from '../renderer.js';
import { makeShare, PLACES, sail, sailing, LOOP } from '../share.js';
import { makeTale } from '../tale.js';
const WELL = [-3.6, -2.3], state = share => ({ share, view: share.view, angle: 1, rows: 3, dusk: 0, burst: null, tapOn: false, full: [], boat: { x: CH.fork, y: 4.4, yaw: Math.PI / 2, seen: false } });
const person = (tale, ctx, P) => (id, lines, more = {}) => ({ id, person: id, kind: 'talk', at: () => [ctx.people[id].x, ctx.people[id].y, ['lali', 'chinna'].includes(id) ? 1.1 : 1.5], r: 1.5, label: () => P[id], when: () => !ctx.people[id].path && !ctx.people[id].away, act() { tale.face(ctx.people[id], ctx.player); const l = lines(); if (typeof l === 'function') l(); else say(l); }, ...more });
const swing = (S, jobs, player, to, then) => { const from = S.angle; player.job = 'reach'; cue('board'); jobs.add(.6, u => { player.reach = 1; S.angle = lerp(from, to, ease(u)); }, () => { player.job = null; S.angle = to; then(); }); };

export function makeStory(ctx) {
  const { player, people, go: travel, learn, tried, chapter } = ctx, share = makeShare(), tale = makeTale(ctx, { scene: 'village', place: place.village, words, order: ['come', 'share', 'lane'], lantern: false, state: { ...state(share), on: false, met: {} } }), { S, jobs, T, look, use, after } = tale, who = person(tale, ctx, words.PROMPTS);
  let both = 0, ran = 0;
  const arrives = () => tale.play([1.2, tale.walk(player, [[-.6, -7], [.6, -4.2], [3.1, 1.6], [3.7, 3.3]], 3), () => { tale.face(player, [CH.fork, CH.y]); S.on = true; cue('water', 1); }, 1, () => { S.burst = S.t; cue('boat-return'); }, 1.4, T.come, () => tale.go('share')]);
  const turn = () => { const at = PLACES.indexOf(S.angle), to = PLACES[(at + 1) % 3]; swing(S, jobs, player, to, () => { ctx.persist(); if (to === .5) return; tried(8); jobs.add(1.6, null, () => say(to ? T.one : T.shut, null, { auto: true })); }); };
  const done = () => { tale.play([T.both, () => { S.rows = 5; tale.face(people.kavya, [5.3, 4.4]); people.kavya.reach = 1; cue('pencil'); }, 1.2, T.follow, () => { people.kavya.reach = 0; learn('share'); tale.go('lane'); off(); }]); };
  const off = () => { for (const [id, path, v] of [['suri', [[-4, 4.4], [-13, 4.2], [-16.2, 4.4]], 3.4], ['lali', [[-1.6, 4.6], [-12.6, 3.6], [-15.6, 4.2]], 3], ['chinna', [[-2.4, 4.4], [-12, 3.9], [-15.4, 3.7]], 2.7]]) tale.walk(people[id], path, v, true)(() => { people[id].away = true; }); };
  const things = [
    use('board', [2, 5.6, 1.15], 1.8, [1.25, 5.1], turn, { when: () => S.step === 'share' && !both }), look('notch', [...NOTCH, .4], 1.3, [.9, 5], { lines: () => after('lane') ? T.notchAfter : T.notch, when: () => S.step === 'lane' || !S.met.notch && S.step === 'share' && !both, r: 1 }),
    who('kavya', () => T.kavya[S.step === 'lane' && S.met.kavya ? 'again' : S.step] || T.kavya.share, { act() { tale.face(people.kavya, player); say(T.kavya[S.step === 'lane' && S.met.toldKavya ? 'again' : S.step] || T.kavya.share, () => { if (S.step === 'lane') tale.mark('toldKavya'); }); } }),
    who('suri', () => T.suri[S.step] || T.suri.share), ...['lali', 'chinna', 'teaSeller', 'potWoman', 'neighbour', 'farmer'].map(id => who(id, () => T[id])), look('well', [...WELL, 1.2], 2.1, [-2.9, -.55]), look('slate', [5.3, SLATE[3], 1.3], 1.4, [5.3, 5], { when: () => after('lane') }), look('tank', [11, 5.4, 2.4], 1.5, [10.35, 4.28]),
    look('door', [6, -4.75, 2.6], 1.3, [6, -3.7]), use('lane', [GATE[0], GATE[1], 1], 1.9, [GATE[0], 4.2], () => travel('meadow', 'lane'), { when: () => S.step === 'lane' }),
  ];
  function update(dt) {
    const free = tale.update(dt); share.update(dt, S.angle, S.on); sailing(S.boat, dt); S.beds.stream = S.on ? .5 : 0;
    if (S.step === 'come' && free) { chapter(words.CHAPTER); return arrives(); }
    if (S.step === 'share' && !S.scene && share.at.basin > .95 && share.at.main > .95) { if ((both += dt) > .8) { both = 0; done(); } }
    ran += dt; if (S.step === 'share' && !calm.matches && !S.scene) for (const [id, k] of [['chinna', 0], ['lali', 1.4]]) { const p = people[id]; if (!p.path && Math.floor((ran + k) / 6) !== Math.floor((ran - dt + k) / 6)) tale.walk(p, p.x < -3 ? [[-1.2 - k * .7, 4.7 - k * .1]] : [[-3.6 - k * .6, 4.6]], 2.4, true)(() => tale.face(p, [1, CH.y])); }
  }
  return tale.story({ things, update, ahead: () => after('lane') ? ['meadow'] : [], snapshot: () => ({ step: S.step, met: S.met, board: S.angle }), focus: () => S.scene && S.step === 'share' ? [2, 4.8] : null,
    restore(d) { tale.back(d); S.on = after('share'); S.angle = after('lane') ? .5 : PLACES.includes(d.board) ? d.board : 1; if (S.on) share.settle(S.angle); if (after('lane')) { S.rows = 5; for (const id of ['suri', 'lali', 'chinna']) people[id].away = true; } } });
}
// the village to walk about in, once it is all over
export function restoredStory(ctx) {
  const { player, people, go: travel } = ctx, share = makeShare(), tale = makeTale(ctx, { scene: 'restored', place: place.restored, words: { ...words, LINES: words.RESTORED }, order: ['free'], lantern: false, state: { ...state(share), angle: .5, rows: 5 } }), { S, jobs, T, look, use } = tale, who = person(tale, ctx, words.PROMPTS); share.settle(.5);
  const turns = id => () => T[id][Math.min(T[id].length - 1, (S.met[id] = (S.met[id] || 0) + 1) - 1)]; let folded = 0;
  function fold() { const b = S.boat; player.job = 'reach'; cue('fold'); jobs.add(1.4, () => { player.reach = 1; }, () => { player.job = null; folded++; Object.assign(b, { x: 1.4, y: CH.y, yaw: Math.PI, kind: 'his' }); sail(b, [[.6, CH.y], ...LOOP, [-1.5, 6]], 7, () => { if (folded === 3) say(T.boat); }); say(T.fold, null, { auto: true }); cue('water', .3); }); }
  const things = [who('amma', turns('amma')), who('kavya', turns('kavya')), ...['suri', 'lali', 'chinna', 'teaSeller', 'potWoman', 'basha'].map(id => who(id, () => T[id])), look('well', [...WELL, 1.2], 2.1, [-2.9, -.55]), look('slate', [5.3, SLATE[3], 1.3], 1.4, [5.3, 5]), look('notch', [...NOTCH, .4], 1.3, [.9, 5.1]), look('door', [6, -4.75, 2.6], 1.3, [6, -3.7]), use('fold', [.4, 5.7, .5], 1.2, [-.2, 4.9], fold, { when: () => !S.boat.trip })];
  function update(dt) { const free = tale.update(dt); share.update(dt, .5, true); sailing(S.boat, dt); S.beds.stream = .5; if (free && !S.met.hello) { tale.mark('hello'); say(T.hello); } }
  return tale.story({ things, update, clue: () => null, resume: () => say(T.again, null, { auto: true }) });
}

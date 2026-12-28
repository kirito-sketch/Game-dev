// What happens in Velaneri in the new opening. The two things to compare can be seen in either order, and nothing waits on a clock.
// The words are in ../data/upstream.js.
import * as V from './village.js';
import { VILLAGE as WORDS, PEOPLE as NAMES } from '../data/upstream.js';
import { say, talking } from '../ui.js';
import { cue } from '../audio.js';
import { calm } from '../calm.js';
import { lerp, clamp } from '../renderer.js';
import { makeTale } from '../tale.js';
import { closeup, showBoat } from '../closeup.js';

const ORDER = ['carry', 'look', 'listen', 'pocket', 'boat', 'cuts', 'home', 'after'], WELLSIDE = [22.5, -19.4], BY_SPOUT = [32.2, -28.1];
const ROAD_UP = [[6, 4.2], [13, 3.4], [20.4, 2], [22.2, -.4], [22.1, -4.6], [22.6, -9.2], [16.4, -9.7], [15.9, -13], [16.2, -17.6], [19, -19.2], WELLSIDE], TO_SPOUT = [[22.4, -23.6], [28, -25.4], BY_SPOUT], BACK = [[28, -25.4], [22.4, -23.6], WELLSIDE];
const POTS = [[22.9, -20.6, .26, 'brass'], [22.9, -18.5, .26, 'clay']], pots = n => POTS.slice(0, n);
export function makeStory(ctx) {
  const { player, people, go: travel, learn, knows } = ctx, tale = makeTale(ctx, { scene: 'up-village', place: V, words: { ...WORDS, LINES: WORDS.LINES }, order: ORDER, lantern: false, beds: false, state: { silt: 1, heap: 0, flush: 0, trickle: 0, pots: null, boat: null, can: [45, -9.1, 0], dusk: 0 } });
  const { S, jobs, T } = tale, k = people.kavya, far = p => Math.hypot(player.x - p.x, player.y - p.y), at = ([x, y]) => Math.hypot(player.x - x, player.y - y), quietly = (lines, then) => say(lines, then, { auto: true });
  let kavyaDoes = null, chinnaRests = 2, neighbour = 0, neighbourRests = 0, called = 0; S.poleMoves = 0;
  S.view.hero = () => V.drawing.hero(player);
  const walk = (who, path, speed, then) => { kavyaDoes = who === k ? path : kavyaDoes; tale.walk(who, path, speed)(() => { if (who === k) kavyaDoes = null; if (then) then(); }); };

  /* ---------- Kavya ---------- */
  const settleAt = ([x, y], yaw) => { k.x = x; k.y = y; k.yaw = k.home = yaw; k.path = null; };
  function atWell() { S.met.there = 1; S.pots = pots(2); k.stoop = .7; if (S.step === 'carry') tale.go('look'); ctx.persist(); }
  function leads() { walk(k, ROAD_UP, 2.35, () => { cue('put'); atWell(); }); }
  // both of them seen: the step where the water used to be, and the stream that has not dropped
  function compared() {
    if (!S.met.line || !S.met.stream || S.met.both) return; tale.mark('both'); learn('up-well');
    const down = V.stepOf(player.x, player.y) > 2; tale.go('listen');
    quietly(down ? T.both : T.bothUp); if (kavyaDoes) return; k.stoop = 0; walk(k, TO_SPOUT, 2.1, () => { k.face = -1.2; });
  }
  const seen = (id, lines, again) => () => { const first = !S.met[id]; tale.mark(id); say(first ? lines : again || lines, first ? compared : null); };

  /* ---------- the box in the covered line ---------- */
  function listen() {
    if (S.step !== 'listen') return say(tale.after('pocket') && S.silt < .5 ? T.spoutWet : T.spoutEarly);
    const near = far(k) < 5; S.hush = 1; tale.play([1.6, near ? T.spout : T.spout.slice(1, 3), () => { S.hush = 0; }, T.pocketAsk], () => tale.go('pocket'));
  }
  function dig() {
    player.face = Math.atan2(V.POCKET.y - player.y, V.POCKET.x - player.x); S.scene = true; player.job = 'crouch'; let scoops = 0;
    jobs.add(calm.matches ? 1.2 : 2.6, u => { S.silt = 1 - u; S.heap = u; if (Math.floor(u * 3) > scoops) { scoops++; cue('leaves'); } }, () => {
      S.silt = 0; S.heap = 1; tale.mark('dug'); player.job = 'still'; cue('gush'); S.trickle = 1; quietly(T.flush);
      jobs.add(4.6, u => { S.flush = u < .1 ? u * 10 : u > .5 ? Math.max(0, 1 - (u - .5) / .42) : 1; }, () => { S.flush = 0; S.scene = false; player.job = null; cue('drip'); say([...T.stopped, ...T.cuts], () => { learn('up-cuts'); tale.go('boat'); quietly(T.receipt); }); });
    });
  }
  function launch() {
    player.job = 'still'; S.scene = true; showBoat(false); cue('fold');
    say(T.fold, () => { closeup(null);
      tale.mark('launched'); cue('boat'); player.job = 'crouch'; S.boat = { x: V.POCKET.x + .3, y: V.POCKET.y, z: -.1, yaw: 0 };
      jobs.add(calm.matches ? 2.5 : 5.4, u => { const [x, y, a] = V.boatAt(u); Object.assign(S.boat, { x, y, z: -.09 - Math.max(0, u - .94) * 6, yaw: S.boat.yaw + (a - S.boat.yaw) * .12 }); if (u > .2) player.job = 'still'; }, () => {
        S.boat = null; cue('splash'); jobs.add(1.4, u => { S.trickle = u < 1 ? 1 : 0; }, () => { S.trickle = 0; S.scene = false; player.job = null; say([...T.gone, ...T.onward], () => { tale.go('cuts'); walk(k, BACK, 2.1, () => { k.stoop = .7; }); }); });
      });
    });
  }

  /* ---------- everyone else ---------- */
  const talk = (id, r, lines, more = {}) => ({ id, person: id, kind: 'talk', at: () => [people[id].x, people[id].y, 2.6 + (people[id].low || 0)], r, label: () => WORDS.PROMPTS[id], when: () => !people[id].path, act() { const list = lines(), n = S.met['said ' + id] || 0; tale.mark('said ' + id, n + 1); say(list[Math.min(n, list.length - 1)]); }, ...more });
  const low = (x, y, z) => [x, y, z + V.level(x, y)], cutsHere = (id, lines) => tale.look(id, [...V.CUTS[id], .3], 1.25, [V.CUTS[id][0] + 1, V.CUTS[id][1]], { act() { tale.mark(id); if (!tale.after('cuts')) return say(T.stoneEarly); say(lines); if (S.step === 'cuts') tale.go('home'); } });
  const talkDev = () => { const first = !S.met.dev; tale.mark('dev'); say(first ? T.dev.hello : T.dev.again); };
  const things = [
    { ...talk('kavya', 1.6, () => []), when: () => !k.path && S.step !== 'home' && S.step !== 'after', act() { const own = T.kavya[S.step]; if (S.step === 'look' && !S.met.share) { S.met.share = 1; return say(T.share); } say(own ? own[0] : T.kavya.cuts[0]); } },
    talk('lali', 1.5, () => S.silt < .5 ? [T.lali.after] : [...T.lali.dry, ...T.lali.more].map(l => [l])), talk('chinna', 1.5, () => T.chinna), talk('suri', 1.7, () => T.suri), talk('potWoman', 1.5, () => T.potWoman), talk('farmer', 1.6, () => T.farmer), talk('teaSeller', 2.1, () => T.teaSeller, { stand: [7.4, -1.2] }),
    { ...talk('dev', 1.7, () => []), act: talkDev },
    tale.look('line', low(V.WORN.x, V.WORN.y, .2), 1.35, [V.WORN.x - .2, V.WORN.y + .5], { act: seen('line', T.line, T.lineAgain) }),
    tale.look('stream', [V.LOOKOUT[0], V.LOOKOUT[1] - 1, .8], 1.6, V.LOOKOUT, { act: seen('stream', T.stream, T.streamAgain) }),
    tale.look('bank', [21, -35.6, .3], 2, [21, -35.2], { label: () => WORDS.PROMPTS.stream, act: seen('stream', T.stream, T.streamAgain) }),
    tale.look('water', [23.4, -19.9, V.level(22.8, -19.9) + .1], 1.1, [22.7, -19.9], { when: () => S.step !== 'carry' }),
    tale.look('slate', [V.SLATE.x, V.SLATE.y + .2, 1.4], 1.5, [V.SLATE.x, V.SLATE.y + 1.1], { act() { const first = !S.met.slate; tale.mark('slate'); say(first ? T.slate : T.slateAgain, () => learn('up-share')); } }),
    tale.look('ditch', [V.DITCH, -4, .2], 1.2, [V.DITCH - 1, -4]),
    tale.look('spout', [V.SPOUT.x, V.SPOUT.y, 0], 1.6, [V.SPOUT.x - .3, V.SPOUT.y + 1], { when: () => S.step !== 'boat', act: listen }),
    { ...tale.use('pocket', [V.POCKET.x, V.POCKET.y, .3], 1.35, [V.POCKET.x - 1, V.POCKET.y + .5], dig), when: () => S.silt > .5, label: () => S.step === 'pocket' ? WORDS.PROMPTS.pocket : WORDS.PROMPTS.pocketLook, kind: 'use', act() { if (S.step === 'pocket') return dig(); say(T.pocketEarly); } },
    { ...tale.use('boat', [V.POCKET.x, V.POCKET.y, .3], 1.6, [V.POCKET.x - 1, V.POCKET.y + .5], launch), when: () => S.step === 'boat' },
    tale.look('cutsHere', [V.POCKET.x, V.POCKET.y, .2], 1.3, [V.POCKET.x - 1, V.POCKET.y + .5], { when: () => S.silt < .5 && S.step !== 'boat' }),
    tale.look('grate', [V.GRATE.x, V.GRATE.y, .2], 1.1, [V.GRATE.x - .8, V.GRATE.y + .5]),
    cutsHere('stoneA', T.stoneA), cutsHere('stoneB', T.stoneB),
    { id: 'door', kind: 'use', at: () => [V.drawing.DOOR, -9.6, 1.4], r: 1.35, stand: [V.drawing.DOOR, -8.7], label: () => WORDS.PROMPTS.door, act() { if (!tale.after('cuts')) return say(T.doorEarly); if (S.step === 'cuts') tale.go('home'); travel('up-home', 'door'); } },
  ];

  function pole() { // her end is on her shoulder. The other is in his hand while he is beside her, and goes back over her shoulder when he is not
    if (S.pots || S.step !== 'carry' || !people.kavya) return null;
    const c = Math.cos(k.yaw), s = Math.sin(k.yaw), top = 2.42 + (k.low || 0), mine = [k.x - s * .3, k.y + c * .3, top], d = far(k), helps = d > .8 && d < 2.9 && S.met.hello && player.run < .5;
    S.helps = clamp((S.helps || 0) + (helps ? .06 : -.08), 0, 1); const h = player.hands[0], q = S.helps * S.helps * (3 - 2 * S.helps), alone = [mine[0] - c * 1.5, mine[1] - s * 1.5, top - .1], front = [mine[0] + c * 1.2, mine[1] + s * 1.2, top + .1];
    return [front.map((v, i) => lerp(v, mine[i] + (i < 2 ? (i ? s : c) * .5 : 0), q)), alone.map((v, i) => lerp(v, h[i] + (i === 2 ? .1 : 0), q))];
  }
  function everyday(dt) {
    const c = people.chinna, n = people.neighbour; if (calm.matches) return;
    if (!c.path && !talking() && (chinnaRests -= dt) < 0) { chinnaRests = 5 + (S.t * 7) % 6; walk(c, c.x > 26 ? [[21.6, -26.1]] : [[31.4, -26.1]], 3.6); } // up and down the sixth step
    if (!n.path && (neighbourRests -= dt) < 0) { // one pot from the water to a door, and back for nothing more until everyone has had theirs
      neighbour = 1 - neighbour; n.stoop = 0; neighbourRests = 5; const way = [[30.2, -23.4], [34.4, -21.6], [38.6, -21.8], [41.6, -25.4], [42.2, -28.2], [45.6, -29.8]]; walk(n, neighbour ? way : way.slice().reverse(), 1.55, () => { n.stoop = neighbour ? .5 : .8; });
    }
    people.potWoman.stoop = Math.sin(S.t * .55) > .2 ? .8 : 0; people.teaSeller.reach = Math.sin(S.t * .8) > .2 ? .8 : 0; people.sower.stoop = .6 + Math.sin(S.t * .7) * .3;
    people.suri.stoop = Math.sin(S.t * .4) > .5 ? .7 : 0; people.farmer.stoop = 0;
  }
  const inReach = V.drawing.inset;
  return tale.story({
    things, clue: () => S.scene || S.step === 'after' ? null : S.step === 'look' ? S.met.line ? 'stream' : 'line' : S.step,
    ahead: () => ['up-home'],
    solids: () => [],
    focus: () => S.boat ? [S.boat.x, S.boat.y] : S.flush > .05 ? [V.SPOUT.x, V.SPOUT.y + .8] : null,
    arrive(skipped) { S.met.hello = 1; tale.go('carry'); quietly(skipped ? [...T.helloSkipped, ...T.hello.slice(1)] : T.hello, leads); jobs.add(9, null, () => { if (!k.path && S.step === 'carry' && !S.met.there) leads(); }); },
    helped(step, key) { if (step === 2 && key === 'line') people.lali.beckon = 2; },
    restore(d) {
      tale.back(d); if (knows('up-home').done) { S.step = 'after'; S.dusk = 1; } if (S.step === 'after') S.dusk = 1;
      if (S.met.launched && S.step === 'boat') S.step = 'cuts'; else if (S.met.dug && S.step === 'pocket') { S.step = 'boat'; learn('up-cuts'); } // closed in the middle of it: what was done stays done
      if (S.met.dug) { S.silt = 0; S.heap = 1; } S.trickle = S.step === 'boat' ? 1 : 0;
      if (S.met.line && S.met.stream && !tale.after('listen')) { S.met.both = 1; S.step = 'listen'; }
      if (S.step === 'carry') { S.met.hello = 1; settleAt([5, 4.2], 0); jobs.add(.6, null, leads); } else { S.pots = pots(2); S.met.there = 1; if (['listen', 'pocket', 'boat'].includes(S.step)) settleAt(BY_SPOUT, -1.2); else { settleAt(WELLSIDE, .4); k.stoop = .7; } }
      tale.go(S.step);
      if (S.dusk) { for (const id of ['lali', 'chinna', 'farmer', 'neighbour', 'sower', 'dev', 'kavya', 'potWoman']) people[id].away = true; S.can = null; S.pots = null; }
    },
    update(dt) {
      if (!S.dusk) everyday(dt); tale.update(dt);
      S.view.trickle = S.trickle; S.pole = pole(); S.poleMoves = k.move; if (S.helps > .4) player.hold = S.helps;
      const carrier = people.neighbour; S.carried = neighbour && carrier.path && !carrier.away ? carrier : null; carrier.carry = S.carried ? 1 : 0;
      for (const id in people) { const p = people[id]; p.low = p.z = V.level(p.x, p.y); } const under = V.level(player.x, player.y); if (under || player.low) player.low = player.z = under;
      const stream = 1 / (1 + (Math.max(0, player.y - V.midstream(player.x) - 2) / 9) ** 2), down = -(player.low || 0) / 3.5; S.beds.stream = clamp(stream * .95 + .12 + (V.drawing.inset(player.x, player.y) > 0 ? .1 : 0), 0, 1); S.beds.river = stream * .5; S.quiet = clamp((S.quiet || 0) + (S.hush ? dt : -dt), 0, 1); S.beds.leaves = .6 - down * .3;
      if (talking() || S.scene || S.dusk) return;
      const well = inReach(player.x, player.y) > -.5;
      if (S.met.hello && S.step === 'carry' && !S.met.walking && k.path && k.x > 9 && far(k) < 4) { S.met.walking = 1; return quietly(T.walking); }
      if (S.step === 'carry' && well) tale.go('look');
      if (well && !S.met.steps && far(people.lali) < 7.5) { S.met.steps = 1; people.lali.face = 0; return quietly(T.steps); }
      if (S.step === 'look' && S.met.there && !S.met.share && far(k) < 8) { S.met.share = 1; return quietly(T.share); }
      if (S.step === 'listen' && !kavyaDoes && Math.hypot(k.x - BY_SPOUT[0], k.y - BY_SPOUT[1]) > 1) { k.stoop = 0; walk(k, S.met.there ? TO_SPOUT : [...ROAD_UP.slice(-3), ...TO_SPOUT], 2.1, () => { k.face = -1.2; S.met.there = 1; }); }
      if (tale.after('cuts') && !S.met.dev && far(people.dev) < 3.6) { S.met.dev = 1; return quietly(T.dev.hello); }
      if (S.step === 'cuts' && player.x > 41 && player.y > -11 && player.y < -3) tale.go('home');
    },
  });
}
export { NAMES };

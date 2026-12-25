// The three test rooms: their plans, and what each is there to show. See docs/CHAPTER-3-PROTOTYPES.md.
import { PALETTE as C, PEOPLE } from '../config.js';
import * as R from '../renderer.js';
import * as W from '../waterworks.js';
import { WET } from '../water.js';
import { newPerson } from '../characters.js';
import { cue } from '../audio.js';
import { say, setObjective } from '../ui.js';
import { makeYard } from './yard.js';
import { makeLab, flip, BUTTONS as B } from './story.js';
import { GOALS, PLACES, WORDS, STATES, READ, STEPS, LABELS, DOOR, UNDERFOOT } from '../data/lab.js';
const { shade } = R, circle = (x, y, r, id) => ({ x, y, r, id }), box = (x0, y0, x1, y1, id) => ({ x0, y0, x1, y1, id });
// what is going on in a channel, read at its middle
const reading = (net, id) => { const r = net.reach[id], i = (r.first + r.last) >> 1, w = net.state(i); return [PLACES[id], WORDS[w]]; };

/* ---------- A: water ---------- */
const water = makeYard({ room: [-8.8, -6.4, 9, 6.6], start: { x: -2.6, y: 1.4, yaw: -Math.PI * .6 }, mouths: [[-6, .9, 'west'], [6.2, .9, 'east']],
  wheels: { feeder: [-4.9, -3.6], turn: [-4.7, .2], mid: [2, 2.9], far: [7.3, -3.6] },
  plan: { channels: { main: { path: [[-6, -6], [-6, -1]], width: .8 }, pool: { path: [[0, -1], [2.6, -1]], width: 2.4 }, east: { path: [[-6, -1], [0, -1]], width: .8 }, spill: { path: [[2.6, -1], [6.2, -1]], width: .8 }, south: { path: [[-6, -1], [-6, 4], [-1, 4]], width: .8 }, link: { path: [[-1, 4], [6.2, 4]], width: .8 }, tail: { path: [[6.2, -1], [6.2, 6.8]], width: .8 }, back: { path: [[6.2, -6], [6.2, -1]], width: .8 } },
    springs: [{ id: 'west', on: ['main', 0] }, { id: 'east', on: ['back', 0] }], outlets: [['tail', 7.8]],
    gates: [{ id: 'feeder', ways: [['main', 2.4]] }, { id: 'turn', ways: [['east', 1], ['south', 1]] }, { id: 'mid', ways: [['link', 3]] }, { id: 'far', ways: [['back', 2.4]] }] } });
function waterStory(ctx) {
  const lab = makeLab(water, ctx, { goal: GOALS.waterlab, wheels: { feeder: { at: water.colliders[0] && [-4.9, -3.6], stand: [-4.9, -2.8] }, turn: { at: [-4.7, .2], stand: [-4.7, 1] }, mid: { at: [2, 2.9], stand: [1.2, 2.9] }, far: { at: [7.3, -3.6], stand: [7.3, -2.8] } } }), { S, net } = lab;
  const buttons = [flip(B.arrows, () => S.arrows, () => { S.arrows = !S.arrows; }), flip(B.hold, () => net.holding, () => net.holding ? net.release() : net.hold(['pool'])), ...['feeder', 'turn', 'mid', 'far'].map(id => flip(LABELS[id], () => net.gate(id).to, () => lab.turn(id)))];
  return Object.assign(lab, { panel: () => ({ buttons: buttons.map(b => b), read: ['main', 'east', 'pool', 'south', 'link', 'tail'].map(id => reading(net, id)) }) });
}

/* ---------- B: her ---------- */
const PILLARS = [[-4, -1.9], [-1.4, .9], [3.6, -1.9], [3.2, 1.1], [-4.6, 4.4]], WALLS = [[1, -3, 1.4, -1.7], [1, .35, 1.4, 1.95]], CRATES = [[-2.6, 4.2, -1.5, 5.2], [6.4, -.9, 7.3, .1]];
const blocks = () => { for (const [x, y] of PILLARS) { R.drum(x, y, .38, 0, 2.5, C.granite); R.box(x - .5, y - .5, 2.5, x + .5, y + .5, 2.72, C.granite, x); for (let z = 0; z < 2.6; z += .3) R.castShadow(x, y, z, .4); } for (const [a, b, c, d] of WALLS) { R.box(a, b, 0, c, d, 1.5, C.stone, a); R.boxShadow(a, b, c, d, 1.5); } for (const [a, b, c, d] of CRATES) { R.box(a, b, 0, c, d, .8, C.wood, b); R.boxShadow(a, b, c, d, .8); } };
const companion = makeYard({ room: [-9, -6.4, 12, 7], start: { x: -3, y: -4.6, yaw: Math.PI / 4 }, her: [-4.4, -4.8, .6], mouths: [[-6.5, .9, 'west']], wheels: { spur: [6.2, 3.4] },
  plan: { channels: { main: { path: [[-6.5, -6], [-6.5, -3.5]], width: .8 }, top: { path: [[-6.5, -3.5], [5, -3.5]], width: .7 }, right: { path: [[5, -3.5], [5, 2.5]], width: .7 }, low: { path: [[5, 2.5], [-6.5, 2.5]], width: .7 }, left: { path: [[-6.5, -3.5], [-6.5, 2.5]], width: .7 }, middle: { path: [[-6.5, -.5], [5, -.5]], width: .6 }, spur: { path: [[5, 2.5], [10.4, 2.5]], width: .8 }, tail: { path: [[-3, 2.5], [-3, 7.2]], width: .7 } },
    springs: [{ id: 'west', on: ['main', 0] }], outlets: [['tail', 4.7]], gates: [{ id: 'spur', ways: [['spur', 1.2]] }] },
  more: { baked(stage) { stage.put(-9, -6, 12, 7, .1, () => {}); for (const [x, y] of PILLARS) stage.near(x, y, .6, 2.8, () => {}); stage.put(-6, -4, 9, 6, 2.8, blocks); }, solid: [...PILLARS.map(([x, y]) => circle(x, y, .4, 'pillar')), ...WALLS.concat(CRATES).map(q => box(...q, 'block'))] } });
const CROWD = [['farmer', -2.6, -2.4], ['neighbour', -1.7, -1.6], ['potWoman', -.6, -2.3], ['teaSeller', 2.4, -2.6], ['farmer', -3, .6], ['neighbour', .2, 1.5]];
companion.people = (own => () => ({ ...own(), ...Object.fromEntries(CROWD.map(([look, x, y], k) => ['c' + k, Object.assign(newPerson(PEOPLE[look], x, y, k * 1.3), { away: true })])) }))(companion.people);
function companionStory(ctx) {
  let kneel = false; const lab = makeLab(companion, ctx, { goal: GOALS.companionlab, wheels: { spur: { at: [6.2, 3.4], stand: [6.2, 4.2] } } }), { S, C: c, net } = lab, crowd = Object.entries(ctx.people).filter(([k]) => k !== 'stranger').map(([, p]) => p), at = [6.2, 3.4];
  const buttons = [flip(B.wait, () => c.mode === 'wait', () => { kneel = false; c.mode === 'wait' ? c.follow().act('nod') : c.wait().act('nod'); }), { text: B.talk, act: () => lab.talk() }, { text: B.point, act: () => c.act('point', at) }, { text: B.beckon, act: () => c.act('beckon') }, { text: B.refuse, act: () => c.act('refuse') },
    flip(B.kneel, () => kneel, () => { kneel = !kneel; if (!kneel) return c.done(); const bank = q => [q.x - Math.abs(q.dy) * .7, q.y - Math.abs(q.dx) * .7], i = net.near(c.p.x, c.p.y, 9, k => net.level[k] > WET && c.canReach(...bank(net.cells[k]))), q = net.cells[i]; if (q) c.go(bank(q), { face: [q.x, q.y], pose: KNEEL }); else kneel = false; }),
    flip(B.crowd, () => !crowd[0].away, () => crowd.forEach(p => { p.away = !p.away; })), flip(B.mind, () => S.mind, () => { S.mind = !S.mind; })];
  return Object.assign(lab, { panel: () => ({ buttons, read: [[READ.she, STATES[c.state]], [READ.bond, Math.round(c.bond * 100) + '%']] }) });
}
const KNEEL = { crouch: .95, reach: 1, bow: .3 };

/* ---------- C: both ---------- */
const DOORWAY = [7.05, 8.45], MILL = [9.7, -2.4];
const mill = (S, t) => { const [x, y] = MILL, a0 = S.mill || 0; for (let n = 0; n < 8; n++) { const a = a0 + n * Math.PI / 4, c = Math.cos(a), s = Math.sin(a); for (let q = .1; q < .95; q += .045) for (const e of [-.3, .3]) R.plot(x + e, y + c * q, .72 + s * q, shade(C.wood, e > 0 ? 2 : 1)); for (let e = -.3; e <= .3; e += .045) for (let q = .72; q < .98; q += .045) R.plot(x + e, y + c * q, .72 + s * q, shade(C.wood, s > .3 ? 4 : 2)); } for (let e = -.62; e <= .62; e += .045) for (let a = 0; a < 6.3; a += .5) R.plot(x + e, y + Math.cos(a) * .07, .72 + Math.sin(a) * .07, shade(C.steel, 2)); };
const slab = S => { const z = (S.door || 0) * 1.9; for (let a = DOORWAY[0]; a < DOORWAY[1]; a += .045) for (let q = z; q < 2.1; q += .045) R.plot(a, -6.62, q, shade(C.stone, Math.abs(a - 7.75) < .04 ? 1 : q - z < .1 ? 4 : R.noise(a * 3, (q - z) * 3) > .5 ? 3 : 2)); };
const together = makeYard({ room: [-11.2, -6.4, 11.4, 6.6], start: { x: -6.2, y: 2.8, yaw: -.5 }, her: [-7, 2.2, 0], mouths: [[-8.6, .9, 'west'], [6.2, .9, 'east']],
  wheels: { west: [-5.2, -1.2], feeder: [5.1, -3.1], turn: [6.9, 2.1] },
  plan: { channels: { rill: { path: [[-8.6, -6], [-8.6, -.4]], width: .8 }, pool: { path: [[-8.6, -.4], [-8.6, 1.8]], width: 2.6, kind: 'deep' }, over: { path: [[-8.6, 1.8], [-8.6, 6.8]], width: .7 }, path: { path: [[-7.3, .9], [0, .9]], width: .8 }, lead: { path: [[-8.6, -3], [-6.2, -3], [-6.2, .9]], width: .7 }, basin: { path: [[0, .9], [1.6, .9]], width: 2.5 }, neck: { path: [[1.6, .9], [6.2, .9]], width: .8 }, head: { path: [[6.2, -6], [6.2, .9]], width: .8 }, race: { path: [[6.2, .9], [9.7, .9], [9.7, -6.2]], width: .8 } },
    springs: [{ id: 'west', on: ['rill', 0] }, { id: 'east', on: ['head', 0] }], outlets: [['over', 5], ['race', 10.6]],
    falls: [{ id: 'sill', from: ['path', 0], to: ['pool', 1.3] }], // the channel is a hand higher than the pool: it runs over into it, and never the other way
    gates: [{ id: 'west', ways: [['lead', 4.1]] }, { id: 'feeder', ways: [['head', 2.9]] }, { id: 'turn', ways: [['neck', 4.1], ['race', .9]] }] },
  more: { solid: [circle(MILL[0], MILL[1], .75, 'mill')], way: (x, y) => x > DOORWAY[0] + .3 && x < DOORWAY[1] - .3 && y > -6.2 && y < -5.7, hole: (a, z) => a > DOORWAY[0] && a < DOORWAY[1] && z < 2.1,
    baked(stage) { stage.put(6.9, -7.2, 8.6, -5.6, 2.6, () => { for (let a = DOORWAY[0]; a < DOORWAY[1]; a += .045) for (let z = 0; z < 2.1; z += .045) R.plot(a, -7.1, z, R.rgb(24, 20, 34)); for (const x of [6.85, 8.45]) R.box(x, -6.7, 0, x + .22, -6.3, 2.3, C.granite, x); R.box(6.8, -6.7, 2.2, 8.72, -6.3, 2.5, C.granite, 4); });
      for (const s of [-1, 1]) stage.near(MILL[0] + s * .62, MILL[1], .3, 1, () => { const x = MILL[0] + s * .62; R.box(x - .1, MILL[1] - .14, 0, x + .1, MILL[1] + .14, .78, C.granite, s); }); },
    draw: (S, t) => { mill(S, t); slab(S); }, lamps: [[7.75, -6, 1, 40, [1, .92, .78]]] } });
function togetherStory(ctx) {
  const wheels = { west: { at: [-5.2, -1.2], stand: [-5.2, -.4], when: () => S.seen.filled }, feeder: { at: [5.1, -3.1], stand: [5.1, -2.3] }, turn: { at: [6.9, 2.1], stand: [6.9, 2.9] } };
  const mine = () => { const i = net.cellOn(['basin', .8]), j = net.cellOn(['path', 4.5]); return net.level[i] > WET && net.joined(i, j); };
  const goal = () => { const s = S.seen, G = GOALS.together; return ['person', !s.crossed ? G.cross : !s.feeder ? G.feeder : !s.joined ? G.wait : !s.held ? G.hold : !s.worked ? G.turn : !s.cut ? G.cut : !s.back ? G.back : !s.met ? G.meet : G.free]; };
  let shown = ''; const lab = makeLab(together, ctx, { wheels, goal, more: { asks: () => asks(), restore(d) { S.seen = d.seen && typeof d.seen === 'object' ? d.seen : {}; S.door = d.door ? 1 : 0; S.holding = net.holding; if (S.holding) kneel(true); shown = goal()[1]; }, snapshot: () => ({ seen: S.seen, door: S.door >= 1 }),
    update(dt) {
      const s = S.seen, p = ctx.player, dry = net.level[net.cellOn(['path', 5])] < .05, her = c.p, f = net.cellOn(['race', 7]), runs = net.flow[f] * net.level[f], was = S.door;
      S.mill -= runs * dt * 2.6; if (runs > .5 && S.door < 1) { if (!S.door) cue('door-heave', { loud: .7 }); S.door = Math.min(1, S.door + dt / 3.5); if (S.door >= 1) cue('door-stop'); }
      if (p.x > -1 && dry && !s.filled) s.crossed = 1; if (c.acting === 'refuse' && dry) s.refused = 1; if (net.gate('feeder').to) s.feeder = 1; if (mine()) s.filled = 1; if (s.filled && her.x > -1 && lab.near() < 3) s.joined = 1;
      if (net.holding) s.held = 1; if (net.holding && net.gate('turn').to && S.door > 0) s.worked = 1; if (s.joined && !net.holding && c.bond < .97 && c.state !== 'walk') s.cut = 1; if (s.cut && c.bond < .4) s.faded = 1; if (s.faded && c.bond > .9) { if (!s.back) S.from = net.gate('west').to ? 'west' : 'east'; s.back = 1; } if (s.back && lab.near() < 2.6 && c.bond > .9 && c.mode === 'follow') s.met = 1;
      const g = goal(); if (g[1] !== shown) { shown = g[1]; setObjective(...g); }
    } } });
  const { S, C: c, net } = lab; Object.assign(S, { seen: {}, door: 0, mill: 0, holding: false });
  // she kneels at the basin with both hands in it, and what is there stays, from the basin to the pool
  const kneel = already => { S.holding = true; c.go([.8, -.72], { face: [.8, .9], pose: KNEEL, there() { if (net.hold(['basin', 'path', 'neck'])) { cue('spring', { loud: .5 }); S.marks.push({ x: .8, y: .1, t: S.t, size: .5 }); ctx.persist(); } } }); if (already) { c.p.x = .8; c.p.y = -.72; c.arrive(); } };
  const asks = () => !S.holding && c.bond > .6 && c.mode === 'follow' && c.p.x > -3 && net.level[net.cellOn(['basin', .8])] > .6 && c.canReach(.8, -.72);
  lab.things.unshift({ id: 'hold', person: 'stranger', kind: 'talk', at: () => [c.p.x, c.p.y, 1.5], r: 2.7, when: asks, label: () => LABELS.hold, act: () => { c.act('nod'); kneel(); } },
    { id: 'free', person: 'stranger', kind: 'talk', at: () => [c.p.x, c.p.y, 1.3], r: 2.7, when: () => S.holding && net.holding, label: () => LABELS.free, act: () => { S.holding = false; net.release(); c.done().act('nod'); ctx.persist(); } },
    { id: 'door', kind: 'look', at: () => [7.75, -6.5, 1], stand: [7.75, -5.5], r: 1.3, when: () => S.door >= 1, label: () => LABELS.door, act: () => say(DOOR) });
  lab.solids = () => S.door < .9 ? [box(DOORWAY[0], -6.9, DOORWAY[1], -6, 'slab')] : [];
  const buttons = [flip(B.arrows, () => S.arrows, () => { S.arrows = !S.arrows; }), flip(B.mind, () => S.mind, () => { S.mind = !S.mind; })], KEYS = ['crossed', 'refused', 'feeder', 'filled', 'joined', 'held', 'worked', 'cut', 'faded', 'back', 'met'];
  return Object.assign(lab, { panel: () => ({ buttons, steps: STEPS.map((text, k) => [text, !!S.seen[KEYS[k]]]), read: [reading(net, 'path'), reading(net, 'basin'), reading(net, 'race'), [READ.she, STATES[c.state]], [READ.bond, Math.round(c.bond * 100) + '%']] }) });
}
/* ---------- D: three kinds of water, two kinds of gate, two levels ---------- */
const STONES = [-1.56, -.85, -.14].map((x, k) => [x, -2.6 + (k % 2 ? .14 : -.1)]), SLAB = [-2, 2.6, .3, 3.7];
const river = makeYard({ room: [-9.4, -6.4, 12.2, 7], start: { x: -7.6, y: 1.2, yaw: 0 }, her: [-6.6, 2.2, 0], mouths: [[-5, .9, 'a'], [-.85, 1.1, 'b'], [4, .9, 'c']], wheels: { turn: [2.7, -2.1], lift: [9.5, -2.2], sealed: [6.1, 1.7], bars: [11, 1.7] },
  plan: { channels: { shallow: { path: [[-5, -6], [-5, 7.2]], width: .9 }, deep: { path: [[-.85, -6], [-.85, 7.2]], width: 2, kind: 'deep' }, head: { path: [[4, -6], [4, -3.4]], width: 1.1, kind: 'current' }, current: { path: [[4, -3.4], [4, 7.2]], width: 1.1, kind: 'current' }, aside: { path: [[4, -3.4], [6.6, -3.4]], width: .8 }, high: { path: [[8.4, -6.2], [8.4, -3.7]], width: .7, z: 1.5 }, low: { path: [[8.4, -3.5], [8.4, 1.2]], width: .9 }, one: { path: [[8.4, 1.2], [7.2, 1.2], [7.2, 7.2]], width: .8 }, two: { path: [[8.4, 1.2], [9.8, 1.2], [9.8, 7.2]], width: .8 } },
    springs: [{ id: 'a', on: ['shallow', 0] }, { id: 'b', on: ['deep', 0] }, { id: 'c', on: ['head', 0] }, { id: 'd', on: ['high', 0] }], outlets: [['shallow', 13], ['deep', 13], ['current', 10.6], ['aside', 2.6], ['one', 7.2], ['two', 7.4]], falls: [{ id: 'spout', from: ['high', 2.5], to: ['low', 0] }],
    gates: [{ id: 'turn', ways: [['current', .8], ['aside', .7]] }, { id: 'lift', ways: [['high', 1.2]] }, { id: 'sealed', ways: [['one', 3.2]] }, { id: 'bars', grate: true, ways: [['two', 3.4]] }] },
  more: { crossings: [...STONES.map(([x, y]) => ({ x, y, r: .44 })), { x0: SLAB[0] - .2, y0: SLAB[1], x1: SLAB[2] + .2, y1: SLAB[3] }], solid: [box(7.9, -6.2, 8.9, -3.6, 'trough'), box(6.9, -3.9, 7.3, -2.9, 'sump')],
    baked(stage) { STONES.forEach(([x, y], k) => stage.near(x, y, .6, .3, () => W.steppingStone(x, y, .24, k))); stage.put(SLAB[0], SLAB[1], SLAB[2], SLAB[3], .3, () => W.slabBridge(...SLAB)); stage.put(7.7, -6.6, 9.1, -3.4, 2, () => { W.trough(river.net, 'high', [-5.4, -3.95]); R.box(7.85, -6.7, 1.3, 8.95, -6.1, 2.2, C.granite, 3); }); stage.put(6.5, -4, 7.5, -2.8, .5, () => { R.box(6.75, -3.95, 0, 7.25, -2.85, .3, C.granite, 2); }); },
    draw(S, t) { W.troughWater(river.net, 'high', t); } } });
function riverStory(ctx) {
  const lab = makeLab(river, ctx, { goal: GOALS.riverlab, wheels: { turn: { at: [2.7, -2.1], stand: [2.7, -1.3] }, lift: { at: [9.5, -2.2], stand: [9.5, -1.4] }, sealed: { at: [6.1, 1.7], stand: [6.1, 2.5] }, bars: { at: [11, 1.7], stand: [11, 2.5] } } }), { S, net, C: c } = lab;
  const by = () => { const k = river.ford.what(ctx.player.x + Math.cos(ctx.player.yaw) * .6, ctx.player.y + Math.sin(ctx.player.yaw) * .6), i = net.near(ctx.player.x, ctx.player.y, .9); return UNDERFOOT[k || (i < 0 ? 'none' : net.kind(i))]; };
  const buttons = [flip(B.arrows, () => S.arrows, () => { S.arrows = !S.arrows; }), flip(B.mind, () => S.mind, () => { S.mind = !S.mind; })];
  return Object.assign(lab, { panel: () => ({ buttons, read: [[READ.by, by()], reading(net, 'current'), reading(net, 'low'), [READ.she, STATES[c.state]]] }) });
}
export const ROOMS = { riverlab: { place: river, story: riverStory, beside: [] }, waterlab: { place: water, story: waterStory, beside: [] }, companionlab: { place: companion, story: companionStory, beside: [] }, togetherlab: { place: together, story: togetherStory, beside: [] } };

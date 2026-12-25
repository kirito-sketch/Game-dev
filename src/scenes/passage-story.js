// What happens in the dry passage. She stops where the water stops; he can go on, and she cannot. The words are in data/passage-dialogue.js.
import * as place from './passage.js';
import { net, bed, WHEEL, RELIEF, ROAD, EDGE, ARCH, WAY, MARKS, HERS } from './passage.js';
import { LINES as T, OBJECTIVES, PROMPTS } from '../data/passage-dialogue.js';
import { say, setObjective, talking, speaker } from '../ui.js';
import { cue } from '../audio.js';
import { calm } from '../calm.js';
import { ease } from '../renderer.js';
import { WET } from '../water.js';
import { makeJobs } from '../jobs.js';
import { makeAlongside, loudness } from '../alongside.js';

const ORDER = ['follow', 'road', 'fill', 'done'], GATE = net.gate('feeder').ways[0];
export function makeStory({ player, people, persist, learn, go: travel, company }) {
  const S = { step: 'follow', met: {}, lantern: true, idle: 0, t: 0, view: {}, marks: [], wheel: 0, tell: 9, scene: false, flood: 99, beds: {}, quiet: 0 }, jobs = makeJobs(), her = people.stranger;
  net.linger = null; net.release(); net.restore({ gates: { feeder: 0 }, springs: { west: 1, hill: 1 } });
  const party = makeAlongside({ S, player, her, place, net, bed }), c = party.C, after = step => ORDER.indexOf(S.step) >= ORDER.indexOf(step), wet = () => net.gate('feeder').to === 1;
  const objective = () => OBJECTIVES[S.step], go = step => { S.step = step; S.idle = 0; setObjective(...objective()); persist(); };
  const middle = net.cellOn(['road', 4]), mine = net.cellOn(['basin', .7]), road = net.reach.road, all = () => net.level[middle] > WET && net.joined(middle, mine);
  // how far the water has come down the old channel
  const front = () => { let x = null; for (let i = road.last; i >= road.first; i--) { if (net.level[i] < .25) break; x = net.cells[i].x; } return x == null ? [GATE.x, Math.min(ROAD, GATE.y + S.flood * 1.6)] : [x, ROAD]; };
  /* ---------- her ---------- */
  function ahead(there) { if (there) { her.x = EDGE.x; her.y = EDGE.y; c.arrive(); } c.go([EDGE.x, EDGE.y], { face: [.4, ROAD], there() { c.look([.4, ROAD], 3); } }); } // she goes on to where the water ends, and stops
  function edge() {
    S.scene = true; player.job = 'still'; player.face = Math.atan2(ROAD - player.y, .6 - player.x); c.look([.6, ROAD], 2.6);
    jobs.add(1.1, null, () => { player.job = null; player.face = Math.atan2(her.y - player.y, her.x - player.x); say(T.edge, () => { S.scene = false; c.follow(); go('road'); }); });
  }
  function touch() { // it has reached her. She puts her hand in it before anything else
    S.met.joined = 1; persist(); c.go([her.x, her.y], { face: [-3.2, ROAD], pose: { crouch: .85, reach: .9, bow: .3 }, there() { S.rings.push({ x: -3.1, y: ROAD, t: S.t + .5 }); jobs.add(calm.matches ? .4 : 1.7, null, () => c.follow()); } });
  }
  function together() {
    S.scene = true; player.job = null; player.face = Math.atan2(her.y - player.y, her.x - player.x); c.look([player.x, player.y], 4);
    say(T.crossed, () => { S.scene = false; learn('road'); go('done'); c.follow(); });
  }
  /* ---------- the wheel ---------- */
  function turn() {
    player.job = 'reach'; S.scene = true; cue('door-heave', { loud: .8 }); c.attend([WHEEL[0], WHEEL[1]]);
    jobs.add(.7, u => { S.wheel = .06 * Math.sin(u * Math.PI); }, () => { cue('door-slide', { loud: .7 }); jobs.add(1.7, u => { S.wheel = ease(u); if (u > .3) net.set('feeder', 1); }, () => { S.wheel = 1; player.job = null; S.scene = false; S.flood = 0; cue('door-stop', { loud: .6 }); cue('water', 1); S.marks.push({ x: GATE.x, y: GATE.y + .4, t: S.t, size: 1.1 }); player.face = Math.PI * .5; go('fill'); }); });
  }
  const look = (id, at, r, stand, more = {}) => ({ id, kind: 'look', at: () => at, r, stand, label: () => PROMPTS[id], act: () => { S.met[id] = 1; persist(); const l = T[id]; say(Array.isArray(l) ? l : wet() ? l.wet : l.dry); }, ...more });
  const things = [
    { id: 'wheel', get kind() { return S.met.wheel ? 'use' : 'look'; }, at: () => [WHEEL[0], WHEEL[1] + .3, 1], stand: [WHEEL[0], WHEEL[1] + 1], r: 1.35, when: () => S.step === 'road', label: () => S.met.wheel ? PROMPTS.turn : PROMPTS.wheel, act: () => { if (S.met.wheel) return turn(); S.met.wheel = 1; persist(); say(T.wheel); } },
    look('gate', [6.7, -3.1, .5], 1.1, [7.3, -2.4]), look('carving', [RELIEF.x, -4.2, 1.6], 1.7, [RELIEF.x, -3.1]), look('channel', [-.9, ROAD, 0], 1.15, [-.9, ROAD + .9], { when: () => after('road') }), look('stain', [3.4, -1.2, .4], 1.2, [4.3, -.7]), look('lines', [8.1, -4.3, 1], 1.1, [8, -3.5]),
    look('roots', [-6.3, -4, 1], 1.2, [-6.2, -3]), look('fallen', [-2.7, 3.6, .5], 1.2, [-2.7, 2.6]), look('way', [(WAY[0] + WAY[1]) / 2, -4.4, 1.2], 1.4, [9.6, -3.4], { when: () => S.step !== 'done' }),
    { id: 'on', kind: 'use', at: () => [(WAY[0] + WAY[1]) / 2, -4.4, 1.2], stand: [9.6, -3.6], r: 1.4, when: () => S.step === 'done', label: () => PROMPTS.on, act: () => travel('gallery', 'door') },
    { id: 'her', person: 'stranger', kind: 'talk', at: () => [her.x, her.y, 1.5], r: 1.5, when: () => party.here && c.still > 1 && (S.step === 'road' || S.step === 'done') && c.state !== 'walk', label: () => PROMPTS.her, act: () => { const list = S.step === 'done' ? T.after : T.ask, n = S.met.asked || 0; if (S.step === 'road') { S.met.asked = n + 1; persist(); } say(list[Math.min(n, list.length - 1)]); } },
    { id: 'door', kind: 'use', at: () => [-9.2, -1.7, 1], stand: [-8.7, -1.7], r: 1.1, label: () => PROMPTS.out, act: () => travel('cave', 'arch') },
  ];
  let kept = 0;
  function update(dt) {
    S.t += dt; S.idle += dt; S.tell += dt; S.flood += dt; jobs.update(dt); net.update(dt); player.hold = 1;
    if (S.step === 'fill' && !all() && net.level[middle] > .1) c.look(front(), .4); else if (S.step === 'fill' && S.flood < 4) c.look([3.4, ROAD], .4); // she watches it come
    if (S.near === 'wheel' && S.step === 'road') c.attend([WHEEL[0], WHEEL[1]]);
    party.update(dt, { talking: talking() && !!speaker() });
    S.beds.stream = .1 + .8 * loudness(net, player.x, player.y); S.beds.falls = wet() ? .25 * loudness(net, player.x, player.y, 1.6) : 0;
    if (S.scene || talking() || player.job) return;
    if (S.step === 'follow' && party.here && (player.x > -3.3 || c.task && c.task.on && Math.hypot(her.x - player.x, her.y - player.y) < 2.6)) edge();
    if (S.step === 'fill' && all() && !S.met.joined && !c.task) touch();
    if (S.step === 'fill' && S.met.joined && player.x > ARCH.x1) {
      if (her.x > ARCH.x1 + .1 && Math.hypot(her.x - player.x, her.y - player.y) < 2.8 && (c.still > .5 || player.x > 7)) together();
      else if (her.x < ARCH.x1 + .1 && c.still > 2.5 && c.state === 'stand' && !c.task) c.go([4.2, .1], { there: () => c.follow() }); // near enough to stop, but still under the arch: she comes the rest of the way
    }
    if ((kept += dt) > 2) { kept = 0; persist(); }
  }
  find();
  return { S, C: c, net, things, ahead: () => S.step === 'done' ? ['gallery'] : ['cave'], available: t => (!t.when || !!t.when()) && !jobs.busy && !S.scene, update, objective, turnBack: T.turnBack,
    begin() { if (!S.met.came) { S.met.came = 1; persist(); } },
    restore(d) {
      S.step = OBJECTIVES[d.step] ? d.step : 'follow'; S.met = d.met && typeof d.met === 'object' ? d.met : {}; const run = after('fill') ? 1 : 0; S.wheel = run; net.restore({ gates: { feeder: run }, springs: { west: 1, hill: 1 } }); setObjective(...objective()); find();
    },
    snapshot: () => ({ step: S.step, met: S.met }), busy: () => S.scene || jobs.busy,
    focus: () => S.scene && S.step === 'follow' ? [.2, ROAD] : S.step === 'fill' && S.flood < 9 && player.move < .05 && !all() ? front() : null,
    clue: () => S.scene || !party.here && S.step !== 'done' ? null : S.step === 'fill' ? all() ? 'cross' : null : S.step,
    // help, first step: the lime along the old channel catches the light, from the gate down to the arch. Second: she looks along it herself
    evidence(key) { if (key !== 'road') return false; S.tell = 0; S.marks.push({ x: GATE.x, y: GATE.y + .5, t: S.t, size: .4 }); cue('drip'); return true; },
    helped(step, key) { if (key !== 'road' || !party.here) return; if (step === 2) { c.look([1.6, ROAD], 4.5); if (Math.hypot(her.x - player.x, her.y - player.y) < 7) c.act('point', [1.6, ROAD]); } },
    get companion() { return party.here ? c : null; }, company: () => party.record('passage'),
  };
  // where she is: the journey says so. The first time, she has only just gone in ahead of him
  function find() { c.done(); const d = company(); if (!party.come(!S.met.came || !d ? { scene: 'passage', ...HERS.door } : d, 'passage')) return; if (S.step === 'follow') ahead(S.met.came && !!d && d.scene === 'passage'); }
}

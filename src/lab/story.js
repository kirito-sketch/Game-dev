// What every lab shares: wheels that turn gates, wading, rings and prints, her, and what the panel asks for.
import { say, setObjective, talking, speaker } from '../ui.js';
import { cue } from '../audio.js';
import { makeJobs } from '../jobs.js';
import { WET } from '../water.js';
import { makeAlongside, loudness } from '../alongside.js';
import { LABELS, EDGE, TALK, BUTTONS } from '../data/lab.js';

export function makeLab(yard, { player, people, persist }, { wheels = {}, goal, more = {} }) {
  const { net, bed } = yard, S = { step: 'lab', met: {}, view: {}, lantern: true, idle: 0, t: 0, marks: [], arrows: false, mind: false }, jobs = makeJobs(), her = people.stranger;
  net.restore({ gates: Object.fromEntries(net.doors.map(g => [g.id, g.first])), springs: Object.fromEntries(net.heads.map(h => [h.id, 1])) }); let slept = 0;
  const party = makeAlongside({ S, player, her, place: yard, net, bed, ford: yard.ford }), { C } = party;
  function turn(id) { // the wheel goes round, the board moves, and what was behind it comes
    player.job = 'reach'; S.at = wheels[id].at; cue('door-slide', { loud: .6 }); jobs.add(.45, null, () => { player.job = null; const g = net.gate(id), was = g.ways.map(w => net.level[w.a] > WET || net.level[w.b] > WET), open = net.turn(id); persist();
      jobs.add(.5, null, () => { cue('door-stop', { loud: .6 }); g.ways.forEach((w, k) => { const goes = g.ways.length > 1 ? !!k === open : open; if (goes && was[k]) { S.marks.push({ x: w.x + w.dx * .4, y: w.y + w.dy * .4, t: S.t, size: .8 }); cue('water', 1); } }); if (S.marks.length > 6) S.marks.splice(0, 2); if (!open && g.ways.length < 2) cue('tap-off'); }); }); }
  const things = Object.entries(wheels).map(([id, { at, stand, when }]) => ({ id, kind: 'use', at: () => [...at, .9], stand, r: 1.25, when, label: () => LABELS[id][net.gate(id).to], act: () => turn(id) }));
  const near = () => her && Math.hypot(her.x - player.x, her.y - player.y);
  if (her) things.push(
    { id: 'come', person: 'stranger', kind: 'talk', at: () => [her.x, her.y, 1.5], r: 1.7, when: () => C.mode === 'wait' && !C.task && C.bond > .5, label: () => LABELS.come, act: () => { C.follow().act('nod'); persist(); } },
    { id: 'wait', person: 'stranger', kind: 'talk', at: () => [her.x, her.y, 1.5], r: 1.6, when: () => C.mode === 'follow' && !C.task && C.still > 1.4 && C.state === 'stand' && !(more.asks && more.asks()), label: () => LABELS.wait, act: () => { C.wait().act('nod'); persist(); } });
  const lab = {
    S, C, jobs, net, things, turn, near, talk() { if (near() < 4) { player.face = Math.atan2(her.y - player.y, her.x - player.x); say(TALK); } },
    available: t => (!t.when || !!t.when()) && !jobs.busy, objective: () => typeof goal === 'function' ? goal() : goal, focus: () => null, clue: () => null, busy: () => jobs.busy, turnBack: { end: EDGE },
    update(dt) {
      S.t += dt; S.idle += dt; jobs.update(dt); net.update(dt); player.hold = 1;
      if (C && player.job === 'reach' && S.at) C.attend(S.at);
      party.update(dt, { talking: talking() && !!speaker(), solid: [...Object.entries(people).filter(([k, p]) => k !== 'stranger' && !p.away).map(([, p]) => ({ x: p.x, y: p.y, r: .22 })), ...(lab.solids ? lab.solids() : [])] });
      S.beds = { stream: .06 + loudness(net, player.x, player.y) * .8 };
      if ((slept += dt) > 1) { slept = 0; persist(); } if (more.update) more.update(dt);
    },
    restore(d) { net.restore(d.water); if (C) C.restore(d.her); if (more.restore) more.restore(d); setObjective(...lab.objective()); }, snapshot: () => ({ step: 'lab', met: S.met, water: net.snapshot(), her: C ? C.snapshot() : null, ...(more.snapshot ? more.snapshot() : {}) }),
    begin() { if (C) C.arrive(); },
  };
  return lab;
}
// a button that reads one way or the other
export const flip = (names, is, act) => ({ get text() { return names[Number(!!is())]; }, act });
export { BUTTONS };

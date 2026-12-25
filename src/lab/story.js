// What every lab shares: wheels that turn gates, wading, rings and prints, her, and what the panel asks for.
import { say, setObjective, talking, speaker } from '../ui.js';
import { cue } from '../audio.js';
import { calm } from '../calm.js';
import { makeJobs } from '../jobs.js';
import { DEPTH, WET } from '../water.js';
import { makeCompanion } from '../companion.js';
import { LABELS, EDGE, TALK, BUTTONS } from '../data/lab.js';

export function makeLab(yard, { player, people, persist }, { wheels = {}, goal, more = {} }) {
  const { net, bed } = yard, S = { step: 'lab', met: {}, view: {}, lantern: true, idle: 0, t: 0, marks: [], rings: [], prints: [], arrows: false, mind: false, her: null, stream: 0 }, jobs = makeJobs(), her = people.stranger;
  net.restore({ gates: Object.fromEntries(net.doors.map(g => [g.id, g.first])), springs: Object.fromEntries(net.heads.map(h => [h.id, 1])) }); let n = 0, waded = 0, slept = 0;
  const C = her ? S.her = makeCompanion({ p: her, place: yard, water: net, calm, heard(name) { if (name === 'foot') { cue('wet-foot', { at: [her.x, her.y], loud: .4 }); S.prints.push({ x: her.x, y: her.y, yaw: her.yaw, t: S.t, n: n++ }); if (S.prints.length > 16) S.prints.shift(); if (bed.wet(her.x, her.y)) ring(her); } } }) : null;
  const ring = p => { S.rings.push({ x: p.x, y: p.y, t: S.t }); if (S.rings.length > 10) S.rings.shift(); };
  function turn(id) { // the wheel goes round, the board moves, and what was behind it comes
    player.job = 'reach'; cue('door-slide', { loud: .6 }); jobs.add(.45, null, () => { player.job = null; const g = net.gate(id), was = g.ways.map(w => net.level[w.a] > WET || net.level[w.b] > WET), open = net.turn(id); persist();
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
      for (const p of [player, her]) if (p) { const e = bed.off(p.x, p.y), to = e < -.04 ? -DEPTH + .04 : 0; p.z += (to - p.z) * Math.min(1, dt * 12); if (Math.abs(p.z) < .004) p.z = 0; p.wade = p.z < -.02; }
      if (player.wade && player.move > .3 && bed.wet(player.x, player.y) && (waded += dt) > .3) { waded = 0; ring(player); }
      if (C) C.update(dt, player, { talking: talking() && !!speaker(), solid: [...Object.entries(people).filter(([k, p]) => k !== 'stranger' && !p.away).map(([, p]) => ({ x: p.x, y: p.y, r: .22 })), ...(lab.solids ? lab.solids() : [])] });
      let loud = 0; for (let i = 0; i < net.cells.length; i += 3) if (net.flow[i] * net.level[i] > .3) { const c = net.cells[i], d = Math.hypot(c.x - player.x, c.y - player.y); loud = Math.max(loud, 1 / (1 + (d / 2.5) ** 2)); } S.beds = { stream: .06 + loud * .8 };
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

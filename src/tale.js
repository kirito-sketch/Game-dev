// What every later story has in common: its steps, things to look at, somebody beside him, and small scenes told one beat at a time.
// A story file says only what is its own. See "Adding a scene" in CLAUDE.md.
import { say, setObjective, talking, speaker } from './ui.js';
import { cue } from './audio.js';
import { calm } from './calm.js';
import { ease } from './renderer.js';
import { turnTo, stride } from './characters.js';
import { makeJobs } from './jobs.js';
import { makeAlongside, loudness } from './alongside.js';

// somebody the water remembers: the same person, paler and bluer
export const kept = look => ({ ...Object.fromEntries(Object.entries(look).map(([k, v]) => [k, Array.isArray(v) ? v.map((c, i) => c * .58 + [150, 196, 226][i] * .42) : v])), pale: true });

export function makeTale(ctx, { scene, place, words, order, state = {}, lantern = true, beds = true }) {
  const { player, people, persist, company } = ctx, { LINES: T, OBJECTIVES, PROMPTS } = words, { net = null, bed = null, ford = null } = place, her = people.stranger || null;
  const S = { step: order[0], met: {}, lantern, idle: 0, t: 0, view: {}, marks: [], scene: false, beds: {}, quiet: 0, ...state }, jobs = makeJobs(), walkers = [];
  if (net) { net.linger = null; net.release(); }
  const party = makeAlongside({ S, player, her: net ? her : null, place, net, bed, ford }), c = party.C;
  const tale = {
    S, jobs, party, c, her, T,
    after: step => order.indexOf(S.step) >= order.indexOf(step),
    objective: () => OBJECTIVES[S.step] || OBJECTIVES[order[0]],
    go(step) { S.step = step; S.idle = 0; setObjective(...tale.objective()); persist(); },
    mark(id, v = 1) { S.met[id] = v; persist(); },
    face(who, at) { const a = Array.isArray(at) ? at : [at.x, at.y]; who.face = Math.atan2(a[1] - who.y, a[0] - who.x); if (who !== player) who.home = who.face; },
    // a scene told in beats: a number waits, a list of lines is said, a function is done; one that takes `next` calls it when it is over
    play(list, then) {
      S.scene = true; player.job = 'still'; let k = 0;
      const next = () => {
        if (k >= list.length) { S.scene = false; player.job = null; if (then) then(); return; }
        const q = list[k++]; if (q == null || q === false) return next();
        if (typeof q === 'number') return jobs.add(calm.matches ? Math.min(q, 1) : q, null, next);
        if (Array.isArray(q)) { player.job = null; return say(q, () => { player.job = 'still'; next(); }); }
        if (q.length) return q(next); q(); next();
      }; next();
    },
    // over: something that changes from 0 to 1 in that many seconds, as a beat
    over: (secs, tick) => next => jobs.add(secs, u => tick(ease(u), u), next),
    // somebody walks through these points, as a beat or by themselves
    walk: (who, path, speed = 1.7, run = false) => next => { walkers.push({ who, path: path.slice(), speed, run, next }); who.path = path; },
    look: (id, at, r, stand, more = {}) => ({ id, kind: 'look', at: () => at, r, stand, label: () => PROMPTS[id], act() { tale.mark(id); const l = more.lines ? more.lines() : T[id]; say(Array.isArray(l) ? l : l[more.which ? more.which() : 'dry']); }, ...more }),
    use: (id, at, r, stand, act, more = {}) => ({ id, kind: 'use', at: typeof at === 'function' ? at : () => at, r, stand, label: () => PROMPTS[id], act, ...more }),
    // her, to talk to. lines(): what she has to say now, a list of short talks; the last one stays
    talkTo: (lines, when = () => true) => ({ id: 'her', person: 'stranger', kind: 'talk', at: () => [her.x, her.y, 1.5], r: 1.5, when: () => party.here && c.still > 1 && c.state !== 'walk' && !c.task && when(), label: () => PROMPTS.her, act() { const list = lines(), n = S.met['said ' + S.step] || 0; tale.mark('said ' + S.step, n + 1); say(list[Math.min(n, list.length - 1)]); } }),
    // asking her to keep the water where it is. stand: where; face: what she reaches into; names: the channels; from: how near he must be
    asking({ stand, face, names, when, r = 2.7, held }) {
      const ask = { id: 'hold', person: 'stranger', kind: 'talk', at: () => [her.x, her.y, 1.5], r, when: () => party.here && !net.holding && c.state !== 'walk' && (!c.task || !c.task.on) && when(), label: () => PROMPTS.hold, act() { c.act('nod'); tale.holds({ stand, face, names, held }); } };
      const free = { id: 'free', person: 'stranger', kind: 'talk', at: () => [her.x, her.y, 1.5], r, when: () => party.here && net.holding, label: () => PROMPTS.free, act() { tale.lets(); } };
      return [ask, free];
    },
    holds({ stand, face, names, held }) { c.go(stand, { face, pose: { crouch: .95, reach: 1, bow: .3 }, there() { if (net.hold(names)) { cue('spring', { loud: .5 }); S.marks.push({ x: face[0], y: face[1], t: S.t, size: .6 }); if (held) held(); persist(); } else c.done(); } }); },
    lets() { net.release(); c.done().act('nod'); persist(); },
    update(dt) {
      S.t += dt; S.idle += dt; jobs.update(dt); if (net) net.update(dt); player.hold = S.lantern ? 1 : 0;
      for (let i = 0; i < walkers.length; i++) {
        const w = walkers[i], p = w.who; let left = w.speed * dt, gone = 0; while (w.path.length && left > 0) { const [x, y] = w.path[0], d = Math.hypot(x - p.x, y - p.y); if (d <= left) { p.x = x; p.y = y; left -= d; gone += d; w.path.shift(); } else { turnTo(p, Math.atan2(y - p.y, x - p.x), dt * 9); p.x += (x - p.x) / d * left; p.y += (y - p.y) / d * left; gone += left; left = 0; } }
        const on = w.path.length > 0; if (stride(p, gone, dt, on, w.run) && !p.away) cue('footstep', { running: w.run, surface: place.underfoot ? place.underfoot(p.x, p.y) : 'stone', at: [p.x, p.y], loud: .5 }); if (!on) { p.path = null; p.face = p.yaw; p.home = p.yaw; p.settle = .5; walkers.splice(i--, 1); if (w.next) w.next(); }
      }
      for (const id in people) { const p = people[id]; if (p.settle > 0 && !p.path) { p.settle -= dt; stride(p, 0, dt, false, false); } }
      if (net) party.update(dt, { talking: talking() && !!speaker() });
      if (net && beds) S.beds.stream = .1 + .8 * loudness(net, player.x, player.y);
      return !(S.scene || talking() || player.job);
    },
    // where she is: the journey says so. True if she is here
    find(first) { if (!c) return false; c.done(); const d = company(); return party.come(first && (!d || d.scene !== scene) ? { scene, ...first } : d, scene); },
    story(own) {
      return { S, C: c, net, steps: order, update: dt => { tale.update(dt); }, objective: tale.objective, turnBack: T.turnBack, restore(d) { tale.back(d); },
        available: t => (!t.when || !!t.when()) && !jobs.busy && !S.scene, busy: () => S.scene || jobs.busy, focus: () => null, clue: () => S.scene ? null : S.step,
        snapshot: () => ({ step: S.step, met: S.met, ...(net ? { water: net.snapshot() } : {}) }),
        get companion() { return party.here ? c : null; }, company: () => c ? party.record(scene) : company(), ...own };
    },
    back(d) { S.step = order.includes(d.step) ? d.step : order[0]; S.met = d.met && typeof d.met === 'object' ? d.met : {}; if (net && d.water) net.restore(d.water); setObjective(...tale.objective()); },
  };
  return tale;
}

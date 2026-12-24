// The opening puzzle. Owns progress; the scene only draws what this says. The words are in data/velaneri-dialogue.js.
import { CH, LEN, EXIT, VALVE, TRAIL_LENGTH } from './scenes/velaneri.js';
import { LINES as T, OBJECTIVES, PROMPTS } from './data/velaneri-dialogue.js';
import { say, setObjective } from './ui.js';
import { cue } from './audio.js';
import { turnTo, stride } from './characters.js';
import { clamp, lerp, ease } from './renderer.js';

const REED = { x: 3.85, y: CH.y }, TAP = [VALVE.x - .95, VALVE.y - .05], passing = { auto: true };

export function makeStory({ player, people, persist, onEnd }) {
  const S = {
    step: 'boat', board: 'basin', choke: true, brushed: false, met: {},
    // drawn state
    angle: 0, chokeLeft: 1, valve: 0, tapOn: true, t: 0, idle: 0,
    view: { water: { main: { from: 0, to: LEN.main, flow: 1 }, basin: { from: 0, to: LEN.basin, flow: 1 }, culvert: { from: 9, to: 9, flow: 0 } }, capSouth: 0, capNorth: 0, trail: 0, brushed: 0 },
    boat: { x: REED.x, y: REED.y, yaw: Math.PI, spin: 0, seen: true, mode: 'reed', t: 0 },
  };
  const go = step => { S.step = step; setObjective(...OBJECTIVES[step]); S.idle = 0; persist(snapshot()); };
  // a sequence is a list of [seconds, fn]; it runs beside the player rather than taking control away
  let script = [], wait = 0;
  const run = list => { script = list.slice(); wait = script.length ? script[0][0] : 0; };
  const busy = () => script.length > 0 || S.step === 'under';
  // one-off jobs with an ease from 0 to 1
  const jobs = [];
  const job = (secs, tick, then) => jobs.push({ secs, tick, then, t: 0 });

  function snapshot() {
    return { step: S.step === 'under' ? 'slab' : S.step, board: S.board, choke: S.choke, brushed: S.brushed, met: S.met, x: player.x, y: player.y };
  }
  function restore(d) {
    S.board = d.board === 'culvert' ? 'culvert' : 'basin'; S.choke = d.choke !== false; S.brushed = !!d.brushed; S.met = d.met || {};
    S.step = OBJECTIVES[d.step] ? d.step : 'boat';
    S.angle = S.board === 'culvert' ? 1 : 0; S.chokeLeft = S.choke ? 1 : 0;
    const w = S.view.water;
    if (S.step === 'boat') {
      if (S.board === 'culvert') { w.basin.flow = 0; w.culvert = { from: 0, to: S.choke ? .75 : LEN.culvert, flow: S.choke ? 0 : 1 }; }
    } else {
      S.tapOn = false; S.valve = 1; S.boat.seen = false; S.view.capNorth = 9; afterReversal(w);
      [people.kavya.x, people.kavya.y] = TAP; people.kavya.yaw = 1.2;
      if (S.step === 'trail' || S.step === 'done') S.view.trail = 99;
      S.view.brushed = S.brushed ? 1 : 0;
    }
    setObjective(...OBJECTIVES[S.step]);
  }
  function afterReversal(w) {
    w.main = { from: 3.9, to: LEN.main, flow: -.8, damp: true }; w.culvert = { from: 0, to: LEN.culvert, flow: -1, damp: true }; w.basin = { from: 3, to: LEN.basin, flow: 0, damp: true };
  }

  /* ---------- the puzzle ---------- */
  function turnBoard() {
    S.board = S.board === 'basin' ? 'culvert' : 'basin';
    cue('board', S.board);
    const to = S.board === 'culvert' ? 1 : 0, from = 1 - to;
    gesture(.8);
    job(.55, u => { S.angle = lerp(from, to, u); }, () => { redirect(); persist(snapshot()); });
  }
  function redirect() {
    const w = S.view.water;
    if (S.step !== 'boat') return;
    if (S.board === 'basin') {
      w.culvert = { ...w.culvert, flow: 0, damp: true };
      const from = w.culvert.to;
      job(1.2, u => { w.culvert.from = from >= 9 ? 9 : lerp(0, from + .1, u); });
      job(1, u => { w.basin.to = lerp(2.2, LEN.basin, u); w.basin.from = 0; }, () => { w.basin.flow = 1; });
      if (S.boat.mode === 'choke' || S.boat.mode === 'reed') sail('basin', [[2.75, CH.y], [.8, CH.y], ...ring(1), [.6, 6.5], [2.4, CH.y + .05], [REED.x, REED.y]], 5.2, () => { S.boat.mode = 'reed'; if (S.met.kavya) say(T.boatReturns, null, passing); });
    } else {
      w.basin.flow = 0; w.basin.damp = true;
      job(1.4, u => { w.basin.from = lerp(0, 3, u); });
      const stop = S.choke ? .75 : LEN.culvert;
      w.culvert = { from: 0, to: 0, flow: 1, damp: true };
      job(.9, u => { w.culvert.to = stop * u; }, () => { if (S.choke) w.culvert.flow = 0; });
      if (S.choke) sail('choke', [[2.7, CH.y], [CH.fork, 5.35]], 1.8, () => say(T.boatStuck, null, passing));
      else under();
    }
  }
  function clearChoke() {
    S.choke = false; cue('leaves');
    player.job = 'crouch';
    job(1, u => { S.chokeLeft = 1 - u; }, () => {
      player.job = null;
      persist(snapshot());
      if (S.board === 'culvert') {
        const w = S.view.water.culvert; w.flow = 1;
        job(.4, u => { w.to = lerp(.75, LEN.culvert, u); });
        under();
      } else say(T.leavesCleared, null, passing);
    });
  }
  const ring = turns => Array.from({ length: 12 * turns }, (_, k) => { const a = -.2 - k / 12 * 6.283; return [CH.basin.x + Math.cos(a) * .8, CH.basin.y + Math.sin(a) * .8]; });
  function sail(mode, path, secs, then) {
    const b = S.boat, pts = [[b.x, b.y], ...path], lens = [0];
    for (let k = 1; k < pts.length; k++) lens.push(lens[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
    b.mode = mode; b.trip = { pts, lens, secs, t: 0, then };
  }
  // the boat goes under, Kavya shuts the tap, and the water comes back on its own
  function under() {
    go('under');
    const w = S.view.water, v = S.view, kav = people.kavya;
    sail('under', [[2.7, CH.y], [CH.fork, 5.3], [CH.fork, 4.1]], 2, () => { S.boat.seen = false; });
    run([
      [1.9, () => { say(T.boatUnder, null, passing); job(2.2, u => { v.capSouth = u * 4.4; }); }],
      [2.6, () => { say(T.shutTap, null, passing); kav.goal = TAP; }],
      [2.8, () => { kav.goal = null; kav.face = .1; kav.job = 'reach'; cue('tap-off'); job(1, u => { S.valve = u; }); }],
      [1, () => {
        S.tapOn = false; kav.job = null; w.main.damp = true; w.culvert.damp = true;
        job(2, u => { w.main.from = u * LEN.main; }, () => { w.main.flow = 0; job(.8, q => { w.culvert.from = q * LEN.culvert; v.capSouth = 4.4 * (1 - q); }, () => { w.culvert.flow = 0; }); });
      }],
      [2.6, () => say(T.tapShut, null, passing)],
      [1.9, () => { job(1.6, u => { v.capNorth = u * 4.4; }); cue('water', 1); }],
      [1.7, () => {
        cue('boat-return');
        w.culvert = { from: LEN.culvert, to: LEN.culvert, flow: -1.6, damp: true }; w.main = { from: LEN.main, to: LEN.main, flow: -1.4, damp: true };
        job(.5, u => { w.culvert.from = LEN.culvert * (1 - u); }, () => job(1.6, u => { w.main.from = lerp(LEN.main, 3.9, u); }));
        Object.assign(S.boat, { x: CH.fork, y: 4.3, seen: true });
        sail('return', [[CH.fork, 5.5], [3.1, CH.y], [5.65, CH.y]], 2.6, () => { S.boat.mode = 'spin'; });
        say(T.comingBack, null, passing);
      }],
      [5.2, () => { S.boat.mode = 'sink'; S.boat.t = 0; say(T.boatLost, null, passing); }],
      [1.6, () => { S.boat.seen = false; afterReversal(w); v.capNorth = 9; go('slab'); }],
    ]);
  }
  function brush() {
    player.job = 'crouch'; cue('brush');
    job(1.6, u => { S.view.brushed = u; }, () => {
      player.job = null; S.brushed = true;
      say(T.slabBrushed, () => go('amma'));
    });
  }
  function gesture(secs) { player.job = 'reach'; job(secs, () => {}, () => { player.job = null; }); }

  /* ---------- conversations ---------- */
  const seen = id => { const n = S.met[id] || 0; S.met[id] = n + 1; persist(snapshot()); return n; };
  function talkKavya() {
    const n = seen('kavya');
    if (S.step === 'boat') return say(!n ? T.kavyaFirst : S.board === 'culvert' ? T.kavyaStuck : !S.choke ? T.kavyaCleared : T.kavyaHint);
    say(S.step === 'slab' ? T.kavyaSlab : S.step === 'amma' ? T.kavyaCuts : T.kavyaTrail);
  }
  function talkAmma() {
    const n = seen('amma');
    if (S.step === 'amma') return say(T.ammaCuts, () => { go('trail'); job(9, u => { S.view.trail = u * TRAIL_LENGTH; }); cue('water', .4); });
    if (S.step === 'trail' || S.step === 'done') return say(T.ammaTrail);
    say(!n ? T.ammaFirst : n % 2 ? T.ammaWell : T.ammaMuggu);
  }
  const after = () => S.step !== 'boat' && S.step !== 'under';
  const things = [
    { id: 'kavya', at: () => [people.kavya.x, people.kavya.y, 2.75], r: 1.7, person: 'kavya', label: () => PROMPTS.kavya, act: talkKavya },
    { id: 'amma', at: () => [people.amma.x, people.amma.y, 2.6], r: 1.7, person: 'amma', label: () => PROMPTS.amma, act: talkAmma },
    { id: 'board', at: () => [2, 5.6, 1.15], stand: [1.25, 5.1], r: 1.35, when: () => S.step === 'boat', label: () => PROMPTS.board, act: turnBoard },
    { id: 'choke', at: () => [CH.fork, 4.6, .75], stand: [3.7, 4.75], r: 1.35, when: () => S.step === 'boat' && S.choke, label: () => PROMPTS.choke, act: clearChoke },
    { id: 'slab', at: () => [2.6, -.8, .5], stand: [2.6, -.5], r: 1.5, when: () => !S.brushed && S.step !== 'under',
      label: () => after() ? PROMPTS.slabWet : PROMPTS.slab, act: () => after() ? brush() : say(T.slabDry) },
    { id: 'well', at: () => [-3.6, -2.3, 1.2], stand: [-2.9, -.55], r: 2.1, label: () => PROMPTS.well, act: () => { seen('well'); say(after() ? T.wellAfter : T.well); } },
    { id: 'tea', at: () => [-10.4, 6.6, 3.4], stand: [-9, 7.4], r: 1.9, person: 'teaSeller', label: () => PROMPTS.tea, act: () => { seen('tea'); say(after() ? T.teaAfter : T.tea); } },
    { id: 'pots', at: () => [9.1, 7.7, .9], stand: [8.9, 8.75], r: 1.2, label: () => PROMPTS.pots, act: () => say(T.pots) },
    { id: 'tank', at: () => [11, 5.4, 2.4], stand: [10.35, 4.28], r: 1.5, when: () => S.step !== 'under', label: () => PROMPTS.tank, act: () => say(S.tapOn ? T.tank : T.tankShut) },
    { id: 'dog', at: () => [-6.8, -3.5, .8], stand: [-6.4, -2.6], r: 1.4, label: () => PROMPTS.dog, act: () => say(T.dog) },
    { id: 'exit', at: () => [EXIT.x, EXIT.y, .6], stand: [-.6, -7.8], r: 1.5, when: () => S.step === 'trail' || S.step === 'done', label: () => PROMPTS.exit, act: () => { go('done'); cue('end'); onEnd(); } },
  ];
  const available = t => !t.when || t.when();

  /* ---------- time ---------- */
  function update(dt) {
    S.t += dt; S.idle += dt;
    for (let k = jobs.length - 1; k >= 0; k--) {
      const j = jobs[k]; j.t = Math.min(1, j.t + dt / j.secs); j.tick(ease(j.t));
      if (j.t === 1) { jobs.splice(k, 1); if (j.then) j.then(); }
    }
    if (script.length && (wait -= dt) <= 0) { const [, fn] = script.shift(); if (script.length) wait += script[0][0]; fn(); }
    const b = S.boat; b.t += dt;
    if (b.trip) {
      const tr = b.trip; tr.t = Math.min(1, tr.t + dt / tr.secs);
      const want = tr.t * tr.lens[tr.lens.length - 1]; let k = 1;
      while (k < tr.lens.length - 1 && tr.lens[k] < want) k++;
      const u = clamp((want - tr.lens[k - 1]) / (tr.lens[k] - tr.lens[k - 1] || 1), 0, 1), p = tr.pts[k - 1], q = tr.pts[k];
      b.x = lerp(p[0], q[0], u); b.y = lerp(p[1], q[1], u);
      const yaw = Math.atan2(q[1] - p[1], q[0] - p[0]);
      b.yaw += Math.atan2(Math.sin(yaw - b.yaw), Math.cos(yaw - b.yaw)) * Math.min(1, dt * 7);
      if (tr.t === 1) { b.trip = null; if (tr.then) tr.then(); }
    } else if (b.mode === 'spin') b.yaw += dt * 5;
    else if (b.mode === 'sink') { b.yaw += dt * 9; b.y = lerp(b.y, CH.y - .5, dt * 2.5); }
    const kav = people.kavya;
    let moved = 0;
    if (kav.goal) {
      const dx = kav.goal[0] - kav.x, dy = kav.goal[1] - kav.y, d = Math.hypot(dx, dy);
      if (d > .05) { moved = Math.min(d, 2.4 * dt); kav.x += dx / d * moved; kav.y += dy / d * moved; turnTo(kav, Math.atan2(dy, dx), dt * 10); }
    } else if (kav.face != null) turnTo(kav, kav.face, dt * 8);
    stride(kav, moved, dt, moved > 0, false);
  }
  // where the camera should look while something important happens: [x, y], or null to stay with Vinay
  const focus = () => {
    if (S.step === 'under') return [5.3, 5.2];                                       // culvert, boat, Kavya and the tap together
    if (S.boat.trip) return [clamp(S.boat.x, 1.2, 4.2), S.boat.y - .4];               // the boat under way
    if (player.job === 'crouch') return S.step === 'boat' ? [CH.fork + .3, 4.8] : [2.6, -.6]; // clearing leaves, or the survey cuts
    return null;
  };
  return { S, things, focus, available, update, busy, restore, snapshot, objective: () => OBJECTIVES[S.step],
    hint: () => S.step === 'boat' ? (!S.choke ? 'board' : S.board === 'culvert' ? 'choke' : 'board') : { slab: 'slab', amma: 'amma', trail: 'exit', done: 'exit' }[S.step] };
}

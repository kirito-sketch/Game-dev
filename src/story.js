// The opening puzzle and its dialogue. Owns progress; the scene only draws what this says.
import { CH, SLAB, LEN, EXIT } from './scenes/velaneri.js';
import { say, setObjective } from './ui.js';
import { cue } from './audio.js';
import { turnTo, stride } from './characters.js';
import { clamp, lerp, ease } from './renderer.js';

const OBJECTIVES = {
  boat: 'Keep the boat moving', under: 'Watch the wet stones', slab: 'Follow the wet stones back',
  amma: 'Show Amma the three cuts', trail: 'Follow the wet trail', done: 'Follow the wet trail',
};
const REED = { x: 3.85, y: CH.y }, V = 'Vinay', K = 'Kavya', A = 'Lakshmi Amma';

export function makeStory({ player, people, persist, onEnd }) {
  const S = {
    step: 'boat', board: 'basin', choke: true, brushed: false, met: {},
    // drawn state
    angle: 0, chokeLeft: 1, valve: 0, tapOn: true, t: 0, idle: 0,
    view: { water: { main: { from: 0, to: LEN.main, flow: 1 }, basin: { from: 0, to: LEN.basin, flow: 1 }, culvert: { from: 9, to: 9, flow: 0 } }, capSouth: 0, capNorth: 0, trail: 0, brushed: 0 },
    boat: { x: REED.x, y: REED.y, yaw: Math.PI, spin: 0, seen: true, mode: 'reed', t: 0 },
  };
  const go = step => { S.step = step; setObjective(OBJECTIVES[step]); S.idle = 0; persist(snapshot()); };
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
      people.kavya.x = 9.1; people.kavya.y = 4.95;
      if (S.step === 'trail' || S.step === 'done') S.view.trail = 99;
      S.view.brushed = S.brushed ? 1 : 0;
    }
    setObjective(OBJECTIVES[S.step]);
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
      if (S.boat.mode === 'choke' || S.boat.mode === 'reed') sail('basin', [[2.75, CH.y], [.8, CH.y], ...ring(1), [.6, 6.5], [2.4, CH.y + .05], [REED.x, REED.y]], 5.2, () => { S.boat.mode = 'reed'; if (S.met.kavya) say([[K, 'Round it goes. Straight back to the reed.']], null, { auto: true }); });
    } else {
      w.basin.flow = 0; w.basin.damp = true;
      job(1.4, u => { w.basin.from = lerp(0, 3, u); });
      const stop = S.choke ? .75 : LEN.culvert;
      w.culvert = { from: 0, to: 0, flow: 1, damp: true };
      job(.9, u => { w.culvert.to = stop * u; }, () => { if (S.choke) w.culvert.flow = 0; });
      if (S.choke) sail('choke', [[2.7, CH.y], [CH.fork, 5.35]], 1.8, () => say([[K, 'It wants to go under the road. Something is packed in the mouth.']], null, { auto: true }));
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
      } else say([[V, 'Neem leaves and sticks. A clear run under the road, and nothing in it.']], null, { auto: true });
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
      [1.9, () => { say([[K, 'There it goes. Under the road!']], null, { auto: true }); job(2.2, u => { v.capSouth = u * 4.4; }); }],
      [2.6, () => { say([[K, 'I will shut the tap before we lose the rest.']], null, { auto: true }); kav.goal = [9.1, 4.95]; }],
      [2.8, () => { kav.goal = null; kav.face = 1.05; kav.job = 'reach'; cue('tap-off'); job(1, u => { S.valve = u; }); }],
      [1, () => {
        S.tapOn = false; kav.job = null; w.main.damp = true; w.culvert.damp = true;
        job(2, u => { w.main.from = u * LEN.main; }, () => { w.main.flow = 0; job(.8, q => { w.culvert.from = q * LEN.culvert; v.capSouth = 4.4 * (1 - q); }, () => { w.culvert.flow = 0; }); });
      }],
      [2.6, () => say([[K, 'That is the tank off.']], null, { auto: true })],
      [1.9, () => { job(1.6, u => { v.capNorth = u * 4.4; }); cue('water', 1); }],
      [1.7, () => {
        cue('boat-return');
        w.culvert = { from: LEN.culvert, to: LEN.culvert, flow: -1.6, damp: true }; w.main = { from: LEN.main, to: LEN.main, flow: -1.4, damp: true };
        job(.5, u => { w.culvert.from = LEN.culvert * (1 - u); }, () => job(1.6, u => { w.main.from = lerp(LEN.main, 3.9, u); }));
        Object.assign(S.boat, { x: CH.fork, y: 4.3, seen: true });
        sail('return', [[CH.fork, 5.5], [3.1, CH.y], [5.65, CH.y]], 2.6, () => { S.boat.mode = 'spin'; });
        say([[V, 'It is coming back.'], [K, 'The tap is shut, Vinay.']], null, { auto: true });
      }],
      [5.2, () => { S.boat.mode = 'sink'; S.boat.t = 0; say([[K, 'My boat!'], [V, 'Then what is pushing it?']], null, { auto: true }); }],
      [1.6, () => { S.boat.seen = false; afterReversal(w); v.capNorth = 9; go('slab'); }],
    ]);
  }
  function brush() {
    player.job = 'crouch'; cue('brush');
    job(1.6, u => { S.view.brushed = u; }, () => {
      player.job = null; S.brushed = true;
      say([
        [V, 'Three cuts, side by side.', 'cuts'],
        ['Vinay, age eight', 'What do they mean, Thatha?', 'memory'],
        ['Thatha', 'That I measured here. You should check my work.', 'memory'],
        [V, 'The mud is wet on this side. The side away from the tank.', 'cuts'],
      ], () => go('amma'));
    });
  }
  function gesture(secs) { player.job = 'reach'; job(secs, () => {}, () => { player.job = null; }); }

  /* ---------- conversations ---------- */
  const seen = id => { const n = S.met[id] || 0; S.met[id] = n + 1; persist(snapshot()); return n; };
  function talkKavya() {
    const n = seen('kavya');
    if (S.step === 'boat') {
      if (!n) return say([
        [K, 'You are home two minutes and I am giving you work.'],
        [K, 'The tank leaks into this old channel. I put a boat in, to see where our water goes.'],
        [V, 'And where does it go?'],
        [K, 'Round and round. The red handle turns the board.'],
      ]);
      if (S.board === 'culvert') return say([[K, 'See it nosing at those leaves? It wants to go under the road.']]);
      if (!S.choke) return say([[K, 'You cleared the mouth. Now send it some water.']]);
      return say([[K, 'It always turns into the basin. What if it could not?'], [K, 'There is an old way under the road. I have never seen it wet.']]);
    }
    if (S.step === 'slab') return say([[K, 'The tap is shut and the stones are still wet. They are wet towards the big slab.']]);
    if (S.step === 'amma') return say([[K, 'Three cuts? Show your grandmother. Go.']]);
    return say([[K, 'I will fold another boat. You find out where the first one went.']]);
  }
  function talkAmma() {
    const n = seen('amma');
    if (S.step === 'amma') return say([
      [A, 'You have mud on your hands. Good.'],
      [V, 'Three cuts, Amma. On the slab by the road.'],
      [A, 'He cuts them wherever he means to come back.'],
      [A, 'Yesterday I lifted the broken tiles. His field diary was under them, wrapped in oilcloth.'],
      [V, 'A paper boat. And a channel that splits in two.', 'diary'],
      [A, 'The page beside it is torn out. I waited for you to open it.', 'diary'],
      [V, 'The tank is down there. This water is coming from up the hill.'],
      [A, 'There is no water up the hill. Everybody knows that.'],
      [A, 'So go and look.'],
    ], () => { go('trail'); job(5, u => { S.view.trail = u * 12; }); cue('water', .4); });
    if (S.step === 'trail' || S.step === 'done') return say([[A, 'Follow it while it is wet. I will keep your plate covered.']]);
    if (!n) return say([
      [A, 'You are thin.'], [V, 'I am the same as last year, Amma.'], [A, 'Last year you were thin.'],
      [A, 'The roof can wait. Kavya has something by the channel. Go, before she does it without you.'],
    ]);
    return say([n % 2 ? [A, 'The well gave dust again this morning. Your Thatha says wells sulk.'] : [A, 'Mind the muggu. I drew it with the last of the rice flour.']]);
  }
  const after = () => S.step !== 'boat' && S.step !== 'under';
  const things = [
    { id: 'kavya', at: () => [people.kavya.x, people.kavya.y, 2.75], r: 1.7, person: 'kavya', label: () => 'Talk to Kavya', act: talkKavya },
    { id: 'amma', at: () => [people.amma.x, people.amma.y, 2.6], r: 1.7, person: 'amma', label: () => 'Talk to Amma', act: talkAmma },
    { id: 'board', at: () => [2, 5.6, 1.15], stand: [1.25, 5.1], r: 1.35, when: () => S.step === 'boat', label: () => 'Turn the board', act: turnBoard },
    { id: 'choke', at: () => [CH.fork, 4.6, .75], stand: [3.7, 4.75], r: 1.35, when: () => S.step === 'boat' && S.choke, label: () => 'Clear the leaves', act: clearChoke },
    { id: 'slab', at: () => [2.6, -.8, .5], stand: [2.6, -.5], r: 1.5, when: () => !S.brushed && S.step !== 'under',
      label: () => after() ? 'Brush the mud away' : 'Look at the slab', act: () => after() ? brush() : say([[V, 'An old inspection slab. The mud on it has baked hard.']]) },
    { id: 'well', at: () => [-3.6, -2.3, 1.2], stand: [-2.9, -.55], r: 2.1, label: () => 'Look into the well', act: () => { seen('well'); say(after()
      ? [[V, 'Still dry. But the stones on the hill side are cold.']]
      : [[V, 'The rope stops short. They kept digging and it kept getting deeper.'], [V, 'No splash. Just a click, a long way down.']]); } },
    { id: 'tea', at: () => [-10.4, 6.6, 3.4], stand: [-9, 7.4], r: 1.9, person: 'teaSeller', label: () => 'Talk to the tea seller', act: () => { seen('tea'); say([['Tea seller', after() ? 'Wet stones, on a dry day? Drink something, you are seeing things.' : 'Half a glass today. The tanker comes Thursday. Maybe.']]); } },
    { id: 'pots', at: () => [9.1, 7.7, .9], stand: [8.9, 8.75], r: 1.2, label: () => 'Look at the pots', act: () => say([[V, 'A queue of pots with nobody in it. They leave the pots to wait for them.']]) },
    { id: 'tank', at: () => [11, 5.4, 2.4], stand: [9.9, 4.6], r: 1.5, when: () => S.step !== 'under', label: () => 'Look at the tank', act: () => say([[V, S.tapOn ? 'Vardhana Waterworks, one blue band. It leaks more than it pours.' : 'Shut tight. Not a drop is leaving this tank.']]) },
    { id: 'dog', at: () => [-6.8, -3.5, .8], stand: [-6.4, -2.6], r: 1.4, label: () => 'Greet the dog', act: () => say([[V, 'Fast asleep in the only good shade. Clever.']]) },
    { id: 'exit', at: () => [EXIT.x, EXIT.y, .6], stand: [-.6, -7.8], r: 1.5, when: () => S.step === 'trail' || S.step === 'done', label: () => 'Follow the trail', act: () => { go('done'); cue('end'); onEnd(); } },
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
  return { S, things, available, update, busy, restore, snapshot, objective: () => OBJECTIVES[S.step],
    hint: () => S.step === 'boat' ? (!S.choke ? 'board' : S.board === 'culvert' ? 'choke' : 'board') : { slab: 'slab', amma: 'amma', trail: 'exit', done: 'exit' }[S.step] };
}

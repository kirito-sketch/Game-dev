// What happens in Velaneri: the reunion, the board and leaves, the water that comes back, Dev, and the way indoors.
// Owns progress; the scene only draws what this says. The words are in data/velaneri-dialogue.js.
import { CH, LEN, VALVE, HOSE } from './velaneri.js';
import { LINES as T, OBJECTIVES, PROMPTS } from '../data/velaneri-dialogue.js';
import { say, setObjective } from '../ui.js';
import { cue } from '../audio.js';
import { calm } from '../calm.js';
import { closeup, showBoat } from '../closeup.js';
import { turnTo, stride } from '../characters.js';
import { clamp, lerp, ease } from '../renderer.js';

const REED = { x: 3.85, y: CH.y }, TAP = [VALVE.x - .95, VALVE.y - .05], passing = { auto: true };
const DEV_IN = [[17.2, 1.9], [10.7, .7], [8.5, -1.75]], DEV_OUT = [[10.7, .7], [24, 1.8]], INDOORS = [[6.4, -3.7], [6, -4.7]];

export function makeStory({ player, people, persist, learn, go: travel, tell, knows, tried, point }) {
  const S = {
    step: 'boat', board: 'basin', choke: true, brushed: false, met: {},
    // drawn state
    angle: 0, chokeLeft: 1, valve: 0, tapOn: true, t: 0, idle: 0, dusk: 0, burst: null,
    view: { water: { main: { from: 0, to: LEN.main, flow: 1 }, basin: { from: 0, to: LEN.basin, flow: 1 }, culvert: { from: 9, to: 9, flow: 0 } }, capSouth: 0, capNorth: 0, trail: 0, brushed: 0 }, can: null,
    boat: { x: REED.x, y: REED.y, yaw: Math.PI, spin: 0, seen: false, mode: 'reed', t: 0 }, // Kavya has it in her hands until he has finished it
  };
  const objective = () => OBJECTIVES[S.step === 'boat' && !S.met.kavya ? 'meet' : S.step];
  const go = step => { S.step = step; setObjective(...objective()); S.idle = 0; persist(); };
  // a sequence is a list of [seconds, fn]; it runs beside the player rather than taking control away
  let script = [], wait = 0;
  const run = list => { script = list.slice(); wait = script.length ? script[0][0] : 0; };
  const busy = () => script.length > 0 || S.step === 'under';
  const walk = (p, path, speed, then) => { p.path = path.slice(); p.speed = speed; p.then = then; };
  // one-off jobs with an ease from 0 to 1
  const jobs = [];
  const job = (secs, tick, then) => jobs.push({ secs, tick, then, t: 0 });

  // what has not been seen to its end is not saved as seen: he meets her again, turns the board again, brushes the slab again
  function snapshot() {
    const early = S.step === 'under' && !S.turned, met = { ...S.met }; if (S.meeting) { delete met.kavya; delete met.fold; }
    return { step: early ? 'boat' : S.step === 'under' ? 'slab' : S.step, board: early ? 'basin' : S.board, choke: S.choke, brushed: S.step !== 'slab' && S.brushed, met, can: !!S.can };
  }
  function restore(d) {
    S.board = d.board === 'culvert' ? 'culvert' : 'basin'; S.choke = d.choke !== false; S.brushed = !!d.brushed && d.step !== 'slab'; S.met = d.met || {};
    // the first review build ended on a hill trail; those saves pick up at Amma, where the story now turns
    S.step = d.step === 'trail' ? 'amma' : OBJECTIVES[d.step] && d.step !== 'meet' ? d.step : 'boat';
    if (S.step !== 'boat') S.met.kavya = S.met.kavya || 1; // nobody gets this far without having met her
    S.angle = S.board === 'culvert' ? 1 : 0; S.chokeLeft = S.choke ? 1 : 0;
    const w = S.view.water; S.boat.seen = S.step === 'boat' && !!S.met.kavya;
    if (S.step === 'boat') {
      if (S.board === 'culvert') { w.basin.flow = 0; w.culvert = { from: 0, to: S.choke ? .75 : LEN.culvert, flow: S.choke ? 0 : 1 }; }
    } else {
      S.tapOn = false; S.valve = 1; S.boat.seen = false; S.view.capNorth = 9; afterReversal(w);
      [people.kavya.x, people.kavya.y] = TAP; people.kavya.yaw = 1.2;
      S.view.brushed = S.brushed ? 1 : 0;
      if (S.step === 'amma') devAtHouse();
      if (S.step === 'house' || S.step === 'well' || S.step === 'done') { people.amma.away = true; S.can = [9.35, -4.4, .45]; }
      if (S.step === 'done') S.dusk = 1;
    }
    setObjective(...objective());
  }
  function afterReversal(w) {
    w.main = { from: 3.9, to: LEN.main, flow: -.8, damp: true }; w.culvert = { from: 0, to: LEN.culvert, flow: -1, damp: true }; w.basin = { from: 3, to: LEN.basin, flow: 0, damp: true };
  }

  const devAtHouse = () => { const d = people.dev; d.away = false; [d.x, d.y] = DEV_IN[DEV_IN.length - 1]; d.yaw = -2.3; d.hold = 1; S.devHere = true; };
  function devArrives() {
    const d = people.dev; d.away = false; [d.x, d.y] = DEV_IN[0]; d.yaw = Math.PI; d.hold = 1;
    say(T.devComing, null, passing);
    walk(d, DEV_IN.slice(1), 2.5, () => { d.face = Math.atan2(people.amma.y - d.y, people.amma.x - d.x); people.amma.face = Math.atan2(d.y - people.amma.y, d.x - people.amma.x); S.devHere = true; });
  }

  /* ---------- the puzzle ---------- */
  // someone who goes straight to the water is caught up with first
  const launch = () => { const b = S.boat; Object.assign(b, { x: 5.7, y: CH.y, yaw: Math.PI, seen: true }); sail('basin', [[REED.x, REED.y]], 1.5, () => { b.mode = 'reed'; }); };
  function fold(then) { // the last fold is his, and it comes out a little crooked
    player.job = 'reach'; cue('fold'); showBoat(true);
    job(1.5, () => {}, () => { player.job = null; S.met.fold = 1; launch(); say(T.folded, () => { closeup(null); S.meeting = false; go('boat'); then(); }); });
  }
  const met = then => { if (S.met.kavya) return then(); S.met.kavya = 1; S.meeting = true; people.kavya.face = Math.atan2(player.y - people.kavya.y, player.x - people.kavya.x); showBoat(false); say(T.reunion, () => fold(then)); };
  function turnBoard() {
    if (S.choke && S.met.stuck) tried(8); // he knows it sticks
    S.board = S.board === 'basin' ? 'culvert' : 'basin';
    cue('board', S.board);
    const to = S.board === 'culvert' ? 1 : 0, from = 1 - to;
    gesture(.8);
    job(.55, u => { S.angle = lerp(from, to, u); }, () => { redirect(); persist(); });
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
      if (S.choke) sail('choke', [[2.7, CH.y], [CH.fork, 5.35]], 1.8, () => { S.met.stuck = 1; say(T.boatStuck, null, passing); });
      else under();
    }
  }
  function clearChoke() {
    S.choke = false; cue('leaves');
    player.job = 'crouch';
    job(1, u => { S.chokeLeft = 1 - u; }, () => {
      player.job = null;
      persist();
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
      [2.4, () => say(T.tapShut, null, passing)],
      // the channel lies empty for a moment, then the lid of the culvert darkens from the far side
      [2.3, () => { job(1.6, u => { v.capNorth = u * 4.4; }); cue('water', 1); }],
      [1.7, () => { // the water arrives, and nobody speaks until it has run the length of the channel
        cue('boat-return');
        w.culvert = { from: LEN.culvert, to: LEN.culvert, flow: -1.6, damp: true }; w.main = { from: LEN.main, to: LEN.main, flow: -1.4, damp: true };
        job(.7, u => { w.culvert.from = LEN.culvert * (1 - u); }, () => job(2.4, u => { w.main.from = lerp(LEN.main, 3.9, u); }));
        Object.assign(S.boat, { x: CH.fork, y: 4.3, seen: true }); S.burst = S.t + .35;
        sail('return', [[CH.fork, 5.5], [3.1, CH.y], [5.65, CH.y]], 3.4, () => { S.boat.mode = 'spin'; });
        kav.face = Math.PI * .8; player.face = Math.atan2(CH.y - player.y, 3.6 - player.x);
      }],
      [3.2, () => { kav.face = Math.atan2(player.y - kav.y, player.x - kav.x); S.turned = true; say(T.comingBack, null, passing); learn('boat'); }],
      [8.4, () => { S.boat.mode = 'sink'; S.boat.t = 0; say(T.boatLost, null, passing); }],
      [1.6, () => { S.boat.seen = false; afterReversal(w); v.capNorth = 9; go('slab'); say(T.wrongWay, null, passing); point('kavya', [2.6, -.8], 2.6); }],
    ]);
  }
  function brush() {
    player.job = 'crouch'; cue('brush');
    job(1.6, u => { S.view.brushed = u; }, () => {
      player.job = null; S.brushed = true;
      say(T.slabBrushed, () => { learn('cuts'); go('amma'); devArrives(); });
    });
  }
  function gesture(secs) { player.job = 'reach'; job(secs, () => {}, () => { player.job = null; }); }

  /* ---------- conversations ---------- */
  const seen = id => { const n = S.met[id] || 0; S.met[id] = n + 1; persist(); return n; };
  function talkKavya() {
    if (!S.met.kavya) return met(() => {});
    const n = seen('kavya');
    if (S.step === 'boat') { point('kavya', S.board === 'culvert' ? [CH.fork, 4.6] : [2, 5.6]); return say(S.board === 'culvert' ? T.kavyaStuck : !S.choke ? T.kavyaCleared : n > 1 ? T.kavyaBoard : T.kavyaHint); }
    if (S.step === 'slab') { point('kavya', [2.6, -.8]); return say(T.kavyaSlab); }
    if (S.step === 'amma') { point('kavya', [people.amma.x, people.amma.y]); return say(T.kavyaCuts); }
    if (!S.met.hose) return say(T.kavyaHose, () => { S.met.hose = 1; learn('hose'); persist(); });
    if (S.step === 'done') { const first = !S.met.told; S.met.told = 1; return say(first ? T.kavyaTold : T.kavyaNight); }
    if (S.step === 'well') { point('kavya', [-3.6, -2.3]); return say(T.kavyaWell); }
    say(T.kavyaAfter);
  }
  function talkAmma() {
    if (S.step === 'amma') return S.devHere ? talkDev() : say(T.ammaWait);
    const n = seen('amma'); if (after()) return say(n ? T.ammaWet : T.ammaFirst.concat(T.ammaWet));
    if (n && !S.met.kavya) { point('amma', [people.kavya.x, people.kavya.y]); return say(T.ammaKavya); }
    say(!n ? T.ammaFirst.concat(after() ? [] : T.ammaLater) : n % 2 ? T.ammaWell : T.ammaMuggu);
  }
  function talkDev() {
    const d = people.dev, amma = people.amma, thin = S.met.amma ? [] : T.ammaFirst;
    S.met.amma = S.met.amma || 1;
    d.face = Math.atan2(player.y - d.y, player.x - d.x); amma.face = Math.atan2(player.y - amma.y, player.x - amma.x);
    say(T.devHello, () => {
      d.hold = 0; S.can = [9.35, -4.4, .45];
      say(thin.concat(T.devWater), () => {
        learn('pipe'); S.met.dev = 1; S.devHere = false;
        walk(d, DEV_OUT, 2.6, () => { d.away = true; });
        say(T.devBye.concat(T.ammaInvite), () => { go('house'); walk(amma, INDOORS, 1.7, () => { amma.away = true; }); });
      });
    });
  }
  const after = () => S.step !== 'boat' && S.step !== 'under', here = p => !people[p].away && !people[p].path;
  // kind says which first-time hint suits it: talk, look or use
  const things = [
    { id: 'kavya', kind: 'talk', at: () => [people.kavya.x, people.kavya.y, 2.75], r: 1.7, person: 'kavya', label: () => PROMPTS.kavya, act: talkKavya },
    { id: 'amma', kind: 'talk', at: () => [people.amma.x, people.amma.y, 2.6], r: 1.7, person: 'amma', when: () => here('amma'), label: () => PROMPTS.amma, act: talkAmma },
    { id: 'dev', kind: 'talk', at: () => [people.dev.x, people.dev.y, 2.8], stand: [7.6, -.25], r: 1.95, person: 'dev', when: () => S.devHere && here('dev'), label: () => PROMPTS.dev, act: talkDev },
    { id: 'board', kind: 'use', at: () => [2, 5.6, 1.15], stand: [1.25, 5.1], r: 1.35, when: () => S.step === 'boat', label: () => PROMPTS.board, act: () => met(turnBoard) },
    { id: 'choke', kind: 'use', at: () => [CH.fork, 4.6, .75], stand: [3.7, 4.75], r: 1.35, when: () => S.step === 'boat' && S.choke, label: () => PROMPTS.choke, act: () => met(clearChoke) },
    { id: 'boat', kind: 'look', at: () => [REED.x + .5, 5.75, .9], stand: [4.7, 5.1], r: .95, when: () => S.step === 'boat' && !!S.met.kavya && S.boat.mode === 'reed' && !S.boat.trip, label: () => PROMPTS.boat, act: () => { seen('boat'); say(T.boat); } },
    { id: 'slab', kind: 'look', at: () => [2.6, -.8, .5], stand: [2.6, -.5], r: 1.5, when: () => !S.brushed && S.step !== 'under',
      label: () => after() ? PROMPTS.slabWet : PROMPTS.slab, act: () => after() ? brush() : say(T.slabDry) },
    { id: 'well', kind: 'look', at: () => [-3.6, -2.3, 1.2], stand: [-2.9, -.55], r: 2.1, label: () => S.step === 'well' || S.step === 'done' ? PROMPTS.wellNow : PROMPTS.well, act: lookInWell },
    { id: 'tea', kind: 'talk', at: () => [-10.4, 6.6, 3.4], stand: [-9, 7.4], r: 1.9, person: 'teaSeller', label: () => PROMPTS.tea, act: () => { const n = seen('tea'); say(S.step === 'done' ? T.teaNight : S.met.dev ? T.teaDev : after() ? T.teaAfter : n ? T.teaAgain : T.tea); } },
    { id: 'pots', kind: 'look', at: () => [9.1, 7.7, .9], stand: [8.9, 8.75], r: 1.2, label: () => PROMPTS.pots, act: () => say(T.pots) },
    { id: 'tank', kind: 'look', at: () => [11, 5.4, 2.4], stand: [10.35, 4.28], r: 1.5, when: () => S.step !== 'under', label: () => PROMPTS.tank, act: () => say(S.tapOn ? T.tank : T.tankShut) },
    { id: 'hose', kind: 'look', at: () => [HOSE.x, HOSE.y, .8], stand: [12.1, 3.6], r: 1.3, when: () => S.step !== 'under', label: () => PROMPTS.hose, act: () => say(T.hose) },
    { id: 'dog', kind: 'look', at: () => [-6.8, -3.5, .8], stand: [-6.4, -2.6], r: 1.4, label: () => PROMPTS.dog, act: () => say(T.dog) },
    { id: 'door', kind: 'use', at: () => [6, -4.75, 2.6], stand: [6, -3.7], r: 1.3, when: () => S.step === 'house' || S.step === 'well' || S.step === 'done', label: () => PROMPTS.door, act: () => travel('house', 'door') },
  ];
  function lookInWell() {
    seen('well');
    if (S.step !== 'well' && S.step !== 'done') return say(after() ? T.wellAfter : T.well);
    player.job = 'crouch'; job(1.1, () => {}, () => { player.job = null; if (S.step === 'done') return say(T.wellAgain); cue('water', .3); say(T.wellNow, () => { learn('listen'); tell('house', { step: 'lamp' }); go('done'); }); });
  }
  const available = t => !t.when || t.when();

  /* ---------- time ---------- */
  function update(dt) {
    S.t += dt; S.idle += dt; if (S.step === 'done') S.dusk = calm.matches ? 1 : Math.min(1, S.dusk + dt / 14); // the evening comes on while he walks back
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
    for (const p of [people.dev, people.amma]) {
      let moved = 0;
      if (p.path) {
        const [gx, gy] = p.path[0], dx = gx - p.x, dy = gy - p.y, d = Math.hypot(dx, dy), blocked = Math.hypot(player.x - p.x - dx / d * .7, player.y - p.y - dy / d * .7) < .75;
        if (!blocked) { moved = Math.min(d, p.speed * dt); p.x += dx / d * moved || 0; p.y += dy / d * moved || 0; turnTo(p, Math.atan2(dy, dx), dt * 7); }
        else p.waited = (p.waited || 0) + dt;
        if (p.waited > 1.2) { p.x += dx / d * dt * p.speed; p.y += dy / d * dt * p.speed; } // nobody can hold him up for ever
        if (d < .08) { p.path.shift(); if (!p.path.length) { const fn = p.then; p.path = p.then = null; p.face = null; if (fn) fn(); } }
      }
      stride(p, moved, dt, moved > 0, false);
    }
    const kav = people.kavya;
    // she waves until he has come over
    kav.wave += ((S.step === 'boat' && !S.met.kavya && Math.hypot(player.x - kav.x, player.y - kav.y) > 1.9 && (calm.matches || S.t % 4.5 < 3.2) || kav.beckon > 0 ? 1 : 0) - kav.wave) * Math.min(1, dt * 7);
    if (S.step === 'boat' && !S.met.kavya) kav.face = Math.atan2(player.y - kav.y, player.x - kav.x);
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
    if (player.job === 'crouch') return S.step === 'boat' ? [CH.fork + .3, 4.8] : S.step === 'slab' ? [2.6, -.6] : null; // clearing leaves, or the survey cuts
    return null;
  };
  return { S, things, focus, available, update, busy, restore, snapshot, objective,
    // what the player may be trying to work out just now: a name in data/guidance.js
    clue: () => S.step === 'under' || S.meeting ? null : S.step === 'boat' ? (!S.met.kavya ? 'meet' : !S.choke ? 'clear' : S.board === 'culvert' ? 'stuck' : 'basin') : S.step,
    evidence(key) { // the board creaks against the water; the boat noses at the leaves; the slab drips
      const was = S.angle; if (key === 'basin' || key === 'clear') { cue('board', S.board); job(.9, u => { S.angle = was + Math.sin(u * 12.6) * .05 * (1 - u) * (was ? -1 : 1); }, () => { S.angle = was; }); } else if (key === 'stuck') cue('leaves'); else if (key === 'slab') cue('water', .2);
      return false;
    },
    arrive(skipped) { S.t = 0; say(skipped ? T.arriveSkipped.concat(T.arrive) : T.arrive, null, passing); }, // off the bus. Whoever passed over the opening is told why he came
    mark: (k, v) => { S[k] = v; }, // another scene changes something here
  };
}

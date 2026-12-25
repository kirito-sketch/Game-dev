// What happens in Suri's field: a lantern, three boars and a gap in the fence. Nobody can fail at it; it only takes longer.
// The words are in data/field-dialogue.js.
import { FIELD, GAP, TRAIL } from './field.js';
import { LINES as T, OBJECTIVES, PROMPTS, CHAPTER } from '../data/field-dialogue.js';
import { say, setObjective, speaker } from '../ui.js';
import { cue } from '../audio.js';
import { puff } from '../effects.js';
import { stride, turnTo } from '../characters.js';
import { clamp } from '../renderer.js';

const ORDER = ['suri', 'boars', 'tracks', 'hill'], SHY = 3.7;
export function makeStory({ player, people, persist, learn, go: travel, chapter, tried, struggle, point }) {
  const herd = () => [[-6.2, .6, 1, .4], [1.4, -.8, .92, 2.4], [-1.2, -3, .58, 4]].map(([x, y, size, seed]) => ({ x, y, size, seed, yaw: seed, phase: 0, go: 0, gone: false }));
  const S = { step: 'suri', met: {}, boars: herd(), lantern: false, wetPrints: false, shut: 0, suri: people.suri, lamps: [], idle: 0, t: 0, herding: 0, view: {} };
  const objective = () => OBJECTIVES[S.step], after = s => ORDER.indexOf(S.step) >= ORDER.indexOf(s);
  const settle = () => { S.lantern = after('boars'); S.wetPrints = after('tracks'); player.hold = S.lantern ? 1 : 0; };
  const go = step => { S.step = step; S.idle = 0; setObjective(...objective()); settle(); persist(); };
  function restore(d) { S.step = OBJECTIVES[d.step] ? d.step : 'suri'; S.met = d.met || {}; settle(); S.boars.forEach((b, k) => { if (S.wetPrints || Array.isArray(d.out) && d.out[k]) b.gone = b.out = true; }); if (S.step === 'boars' && S.boars.every(b => b.out)) { S.step = 'tracks'; settle(); } setObjective(...objective()); }
  const quiet = lines => { if (!speaker()) say(lines, null, { auto: true }); };
  const out = () => S.boars.filter(b => b.out).length, offer = () => S.step === 'boars' && !S.met.helping && (S.met.suri > 1 || S.met.offer);
  function suri() {
    if (S.step === 'suri') return say(T.suri, () => { cue('lantern'); go('boars'); });
    if (S.step !== 'boars') return say(S.step === 'tracks' ? T.suriAfter : T.suriTracks);
    point('suri', [GAP.x, FIELD.y0]); if (S.met.helping) return say(T.suriHelping);
    if (offer()) return say(T.suriHelp, () => { S.met.helping = 1; persist(); }); // only ever because he was asked
    S.met.suri = (S.met.suri || 0) + 1; persist(); say(S.met.suri > 1 ? T.suriAgain : out() === 2 ? T.suriLast : T.suriBoars);
  }
  const tracks = () => say(T.tracks, () => { learn('tracks'); go('hill'); });
  const things = [
    { id: 'suri', kind: 'talk', person: 'suri', at: () => [people.suri.x, people.suri.y, 2.7], r: 1.8, label: () => offer() ? PROMPTS.help : PROMPTS.suri, act: suri },
    { id: 'kavya', kind: 'talk', person: 'kavya', at: () => [people.kavya.x, people.kavya.y, 2.6], stand: [GAP.x - .4, FIELD.y0 - .9], r: 2, label: () => PROMPTS.kavya, act: () => S.step === 'tracks' ? tracks() : say(S.step === 'hill' ? T.kavyaHill : out() === 2 ? T.kavyaLast : T.kavyaBoars) },
    { id: 'children', kind: 'talk', at: () => [7.3, 3.2, 3.4], stand: [6.6, 4.3], r: 1.9, label: () => PROMPTS.children, act: () => say(after('tracks') ? T.childrenAfter : T.children) },
    { id: 'tracks', kind: 'look', at: () => [-2.9, -8.4, .3], r: 1.5, when: () => S.step === 'tracks', label: () => PROMPTS.tracks, act: tracks },
    { id: 'hill', kind: 'use', at: () => [-2.6, -13.4, .4], r: 1.6, when: () => S.step === 'hill', label: () => PROMPTS.hill, act: () => travel('fork', 'below') },
  ];
  // a boar walks away from the light, and would rather leave by the gap than anywhere else
  function moveBoar(b, dt) {
    const dx = b.x - player.x, dy = b.y - player.y, far = Math.hypot(dx, dy) || 1, gx = GAP.x - b.x, gy = FIELD.y0 - .9 - b.y, near = Math.hypot(gx, gy) || 1;
    let vx = 0, vy = 0, speed = 0; const out = b.y < FIELD.y0 - .1, afraid = S.lantern && far < SHY;
    if (out) { vx = -2.4 - b.x; vy = -6; speed = 4.4; }
    else if (afraid) { const pull = near < 3.4 ? 2.4 : 1; vx = dx / far + gx / near * pull; vy = dy / far + gy / near * pull; if (Math.hypot(vx, vy) < .5) { vx -= dy / far; vy += dx / far; } speed = 2.3 + (1 - far / SHY) * 2; }
    else if (S.met.helping && S.step === 'boars') { vx = gx; vy = gy; speed = .8; } // Suri was asked, and is making a noise behind them
    const l = Math.hypot(vx, vy) || 1, was = [b.x, b.y];
    if (speed) {
      b.x += vx / l * speed * dt; b.y += vy / l * speed * dt; const gap = Math.abs(b.x - GAP.x) < .95;
      if (!out) { b.x = clamp(b.x, FIELD.x0 + .9, FIELD.x1 - .9); b.y = clamp(b.y, gap ? -99 : FIELD.y0 + .8, FIELD.y1 - .9); if (b.y < FIELD.y0 + .8) b.x = clamp(b.x, GAP.x0 + .7, GAP.x1 - .7); }
      turnTo(b, Math.atan2(vy, vx), dt * 7);
    }
    const moved = Math.hypot(b.x - was[0], b.y - was[1]); b.phase = (b.phase + moved / (1.1 * b.size)) % 1; b.go += (Math.min(1, moved / Math.max(dt, .001) / 2) - b.go) * Math.min(1, dt * 8);
    if (b.go > .6 && Math.floor(b.phase * 2) !== b.half) { b.half = Math.floor(b.phase * 2); puff(b.x, b.y, b.yaw, 1, [150, 112, 92]); cue('hooves', { at: [b.x, b.y], loud: b.size }); }
    if (afraid && !b.afraid && !out) cue('squeal', { at: [b.x, b.y] }); 
    if (afraid && !b.afraid) b.from = near; if (!afraid && b.afraid && !out && near > b.from + .6) tried(4); // it got round him
    b.afraid = afraid; if ((b.snort = (b.snort == null ? 1 + b.seed : b.snort) - dt) < 0) { b.snort = 2.5 + (b.x * 7.3 + b.seed + S.t) % 4; cue('grunt', { at: [b.x, b.y], loud: b.size }); }
    if (!b.out && b.y < FIELD.y0 - .6) { // through the gap
      b.out = true; cue('through', { at: [b.x, b.y] }); const n = S.boars.filter(q => q.out).length; S.wetPrints = true; S.idle = 0; if (n < 3) quiet(n === 1 ? T.oneOut : T.twoOut); persist();
    }
    if (b.y < FIELD.y0 - 8) b.gone = true;
  }
  function update(dt) {
    S.t += dt; S.idle += dt; player.hold = S.lantern ? 1 : 0;
    for (const id in people) stride(people[id], 0, dt, false, false);
    const s = people.suri; if (s.face == null) turnTo(s, 2.6, dt * 3);
    if (!after('tracks')) {
      if (S.step === 'boars') { S.herding += dt; if (struggle() > 3 || S.herding > 120) S.met.offer = 1; if (S.met.helping && (S.bang = (S.bang || 0) - dt) < 0) { S.bang = 1.6; cue('tin-plate', { at: [people.suri.x, people.suri.y] }); } }
      for (const b of S.boars) if (!b.gone) moveBoar(b, dt);
      if (S.step === 'boars' && S.boars.every(b => b.out)) { go('tracks'); say(T.allOut, null, { auto: true }); }
    } else for (const b of S.boars) if (!b.gone) moveBoar(b, dt);
    if (S.step === 'hill' && player.y < -14.2) travel('fork', 'below');
  }
  return { S, things, available: t => !t.when || t.when(), update, restore, objective, trail: TRAIL, turnBack: T.turnBack,
    snapshot: () => ({ step: S.step, met: S.met, out: S.boars.map(b => !!b.out) }), busy: () => false, focus: () => null,
    clue: () => S.step === 'boars' ? ['boars', 'one', 'two'][Math.min(2, out())] : S.step,
    // last of all, where to stand: on the far side of the nearest boar from the gap
    spot(key) {
      if (!['boars', 'one', 'two'].includes(key) || struggle() < 4) return null; let best = null, d = 99;
      for (const b of S.boars) if (!b.out) { const q = Math.hypot(b.x - player.x, b.y - player.y); if (q < d) { d = q; best = b; } }
      const a = Math.atan2(best.y - FIELD.y0 + .9, best.x - GAP.x); return [clamp(best.x + Math.cos(a) * 1.9, FIELD.x0 + .6, FIELD.x1 - .6), clamp(best.y + Math.sin(a) * 1.9, FIELD.y0 + .6, FIELD.y1 - .5), .3];
    },
    begin() { if (S.step === 'suri' && !S.met.came) { S.met.came = 1; chapter(CHAPTER); quiet(T.call); } },
  };
}

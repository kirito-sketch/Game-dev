// What happens under the lotus door: a page, two drawings of one place, and someone by the water. The words are in data/cave-dialogue.js.
import { TABLE, NICHE, SEAT, FOOT } from './cave.js';
import { LINES as T, OBJECTIVES, PROMPTS } from '../data/cave-dialogue.js';
import { say, setObjective, talking } from '../ui.js';
import { closeup, showFound } from '../closeup.js';
import { openPages } from '../pages.js';
import { cue } from '../audio.js';
import { calm } from '../calm.js';
import { ease } from '../renderer.js';
import { makeJobs } from '../jobs.js';

const ORDER = ['search', 'page', 'map', 'follow', 'met'];
export function makeStory({ player, people, persist, learn, go: travel, knows, dark, onEnd }) {
  const S = { step: 'search', met: {}, pages: {}, lantern: true, idle: 0, t: 0, view: {}, old: FOOT.old, trail: FOOT.trail, shown: 0, splash: -1, ripple: 9, quiet: 0, reveal: 0, bundle: true, paper: false, boat: null, turnBoat: 0, scene: false };
  const jobs = makeJobs(), objective = () => OBJECTIVES[S.step], after = step => ORDER.indexOf(S.step) >= ORDER.indexOf(step), her = people.stranger;
  const go = step => { S.step = step; S.idle = 0; setObjective(...objective()); persist(); };
  const look = (id, at, r, stand, more = {}) => ({ id, kind: 'look', at: () => at, r, stand, label: () => PROMPTS[id], act: () => { S.met[id] = 1; persist(); say(T[id]); }, ...more });
  function spread() { // the diary on the table. What has been done, and where the paper was left, is kept
    if (S.met.compared) return compared();
    openPages({ stage: S.step === 'page' ? 'page' : 'map', at: S.pages, help: S.met.help || {}, helped(at) { S.met.help = at; persist(); },
      moved(at) { S.pages = at; persist(); },
      joined() { S.pages = {}; learn('torn'); go('map'); },
      left(done) { if (!done) return say(T.putAway, null, { auto: true }); S.pages = {}; S.met.compared = 1; learn('survey'); persist(); compared(); } });
  }
  const compared = () => say(T.compared, stir); // kept as still to be said until it has been
  function stir() { // something moves up the passage: a splash, rings coming down the stream, then one wet foot after another
    S.scene = true; S.quiet = .7; jobs.add(.9, null, () => { cue('splash'); S.splash = 0; S.ripple = 0; jobs.add(1.5, null, () => { go('follow'); walkIn(); }); });
  }
  function walkIn() { let n = Math.floor(S.shown); jobs.add(FOOT.trail.length * .42, u => { S.shown = u * FOOT.trail.length; if (Math.floor(S.shown) > n && n < FOOT.trail.length) { n = Math.floor(S.shown); cue('wet-foot', { x: FOOT.trail[n - 1][0], y: FOOT.trail[n - 1][1] }); } if (n > 3) S.scene = false; }, () => { S.shown = FOOT.trail.length; S.scene = false; S.quiet = .35; }); }
  // the one time they meet. Everything holds still round it
  function meet() {
    S.scene = true; S.met.stranger = 1; S.quiet = 1; her.away = false; S.boat = her; player.job = 'still'; player.face = Math.atan2(SEAT.y - player.y, SEAT.x - player.x);
    jobs.add(calm.matches ? .3 : 2.6, u => { S.reveal = ease(u); }, () => { S.reveal = 1; jobs.add(.7, null, () => { player.job = null;
      say(T.boat.concat(knows('velaneri').met && knows('velaneri').met.fold ? [] : T.recall), () => { player.job = 'still'; learn('blueboat');
        jobs.add(1.3, u => { her.bow = .55 * (1 - ease(u)); her.yaw = .1 + .55 * ease(u); }, () => jobs.add(.5, null, () => { showFound(); cue('paper');
          jobs.add(calm.matches ? 1.2 : 2.6, u => { S.turnBoat = u * 6.283; }, () => { closeup(null); S.turnBoat = 0; player.job = null;
            say(T.stranger, () => { player.job = 'still'; S.step = 'met'; persist(); S.silent = 1; jobs.add(3.4, null, () => jobs.add(1.8, u => dark(u), () => { dark(1); cue('end'); onEnd(); settle(); })); }); }); }));
      }); }); });
  }
  function settle() { // afterwards, and whenever he comes back: she is out of sight again, and he is beside the table
    S.scene = false; S.reveal = 0; S.quiet = .2; S.silent = 0; S.boat = null; her.away = true; her.bow = .55; her.yaw = .1; player.job = null; Object.assign(player, { x: .8, y: .9, face: null, yaw: Math.PI * .75 }); setObjective(...objective()); persist();
  }
  const things = [
    look('cord', [-4.6, .6, .1], 1.25, [-4.3, 1.6]), look('pipe', [-5.6, 3.4, .8], 1.2, [-4.8, 3.4]), look('channel', [.2, -3.9, 0], 1.1, [.2, -3.3]), look('lotus', [-1.9, -4.4, 1.7], 1.5, [-1.8, -3.4]), look('cuts', [2.25, -3, 1], 1.2, [2.3, -2.2], { when: () => S.step !== 'follow' }),
    look('table', [-2, .6, 1], 1.35, [-2, 1.5], { when: () => S.step === 'search' || after('follow') }), look('feet', [1, 1.9, 0], 1, [1, 2.7], { when: () => !after('follow') }),
    { id: 'bundle', kind: 'use', at: () => [NICHE.x, NICHE.y, 1], stand: [NICHE.x + .1, -3.7], r: 1.3, when: () => S.bundle, label: () => PROMPTS.bundle, act: () => { player.job = 'reach'; cue('unwrap'); jobs.add(1.1, null, () => { player.job = null; S.bundle = false; say([...T.bundle, ...T.edge], () => go('page')); }); } },
    { id: 'pages', kind: 'use', at: () => [-2.2, .5, 1.1], stand: [-2.2, 1.5], r: 1.5, when: () => S.step === 'page' || S.step === 'map', label: () => PROMPTS[S.step], act: spread },
    { id: 'door', kind: 'use', at: () => [-1, 6.9, 1], stand: [-1, 6.2], r: 1.25, label: () => PROMPTS.out, act: () => travel('valley', 'door') },
  ];
  function update(dt) {
    S.t += dt; S.idle += dt; jobs.update(dt);
    if (S.echo >= 0) { const n = Math.floor(S.echo); S.echo += dt * 5; S.shown = Math.min(FOOT.trail.length, S.echo); if (Math.floor(S.echo) > n && n < FOOT.trail.length) cue('wet-foot', { x: FOOT.trail[n][0], y: FOOT.trail[n][1] }); if (S.echo >= FOOT.trail.length) { S.echo = -1; S.shown = FOOT.trail.length; } } player.hold = 1; S.paper = S.step === 'map' || after('follow'); if (S.splash >= 0) S.splash += dt; S.ripple += dt;
    if (S.step === 'follow' && !S.scene && !S.met.stranger && player.y < -9.4 && !talking()) meet();
  }
  return { S, things, available: t => (!t.when || !!t.when()) && !jobs.busy && !S.scene, update, objective,
    get turnBack() { return { ...T.turnBack, deep: S.step === 'met' ? T.turnBack.after : T.turnBack.deep }; },
    solids: () => S.step === 'follow' ? [] : [{ x: 3.5, y: -7.6, r: 1.3 }],
    restore(d) {
      S.step = OBJECTIVES[d.step] ? d.step : 'search'; S.met = d.met || {}; const p = d.pages || {}; S.pages = [p.x, p.y, p.a].every(Number.isFinite) ? p : {}; S.bundle = S.step === 'search'; delete S.met.stranger;
      if (S.step === 'follow') { S.shown = FOOT.trail.length; S.quiet = .35; } if (S.step === 'met') { S.shown = FOOT.trail.length; S.met.stranger = 1; } setObjective(...objective());
    },
    snapshot: () => ({ step: S.step, met: S.met, pages: S.pages }), busy: () => S.scene || jobs.busy,
    focus: () => S.reveal || S.met.stranger && S.scene ? [SEAT.x - .4, SEAT.y + .6] : S.scene && S.ripple < 3 ? [3.6, -6] : null,
    clue: () => S.met.compared && S.step === 'map' || S.scene || S.step === 'met' ? null : S.step === 'search' ? S.met.cord ? 'cord' : 'look' : S.step,
    evidence(key) { if (key !== 'follow') return false; S.echo = 0; return true; }, // the wet steps are heard again, one after another, going up the passage
    resume: () => S.met.compared && S.step === 'map' && (compared(), true),
  };
}

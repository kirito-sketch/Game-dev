// What happens under the lotus door: a page, two drawings of one place, and someone by the water. The words are in data/cave-dialogue.js.
import * as place from './cave.js';
import { TABLE, NICHE, SEAT, FOOT, ARCH, HERS } from './cave.js';
import { LINES as T, OBJECTIVES, PROMPTS, CHAPTER } from '../data/cave-dialogue.js';
import { say, setObjective, talking } from '../ui.js';
import { LOOK } from '../look.js';
import { showLeafCup, fetchLeafCup } from '../rooms/cup.js';
import { closeup, showFound, showNeedle } from '../closeup.js';
import { openPages } from '../pages.js';
import { cue } from '../audio.js';
import { calm } from '../calm.js';
import { ease } from '../renderer.js';
import { makeJobs } from '../jobs.js';
import { makeAlongside } from '../alongside.js';

const ORDER = ['search', 'page', 'map', 'follow', 'met', 'lead'];
export function makeStory({ player, people, persist, learn, go: travel, knows, chapter, company }) {
  const S = { step: 'search', met: {}, pages: {}, lantern: true, idle: 0, t: 0, view: {}, old: FOOT.old, trail: FOOT.trail, shown: 0, splash: -1, ripple: 9, quiet: 0, reveal: 0, bundle: true, paper: false, boat: null, turnBoat: 0, scene: false, lead: false, shows: false };
  const jobs = makeJobs(), went = () => !!knows('passage').step, objective = () => OBJECTIVES[S.step === 'lead' && went() ? 'back' : S.step], after = step => ORDER.indexOf(S.step) >= ORDER.indexOf(step), her = people.stranger; let party = null;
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
  function meet() { if (LOOK.art) fetchLeafCup();
    S.scene = true; S.met.stranger = 1; S.quiet = 1; her.away = false; S.boat = her; player.job = 'still'; player.face = Math.atan2(SEAT.y - player.y, SEAT.x - player.x);
    jobs.add(calm.matches ? .3 : 2.6, u => { S.reveal = ease(u); }, () => { S.reveal = 1; jobs.add(.7, null, () => { player.job = null;
      say(T.boat.concat(knows('velaneri').met && knows('velaneri').met.fold ? [] : T.recall), () => { player.job = 'still'; learn('blueboat');
        jobs.add(1.3, u => { her.bow = .55 * (1 - ease(u)); her.yaw = .1 + .55 * ease(u); }, () => jobs.add(.5, null, () => { LOOK.art ? showLeafCup(true, showFound) : showFound(); cue('paper');
          jobs.add(calm.matches ? 1.2 : 2.6, u => { S.turnBoat = u * 6.283; }, () => { closeup(null); S.turnBoat = 0; player.job = null;
            say(T.stranger, () => { player.job = 'still'; S.step = 'met'; persist(); S.silent = 1; jobs.add(3.4, null, () => { chapter(CHAPTER); jobs.add(3.6, u => { S.silent = u < .5 ? 1 : 0; }, () => { S.silent = 0; talkOn(T.taught); }); }); }); }); }));
      }); }); });
  }
  // he comes back to her after closing the game there. She has not moved
  function again() { S.scene = true; S.quiet = .8; S.boat = her; player.job = 'still'; player.face = Math.atan2(SEAT.y - player.y, SEAT.x - player.x); chapter(CHAPTER); jobs.add(calm.matches ? 1 : 3.6, null, () => { if (!S.met.name) return talkOn([...T.again, ...T.taught]); player.job = null; say([...T.named, ...T.waiting], rise); }); } // or, once he has her name, goes on from there
  // the rest of their first talk: she sees the compass, she smiles, she gives him something to call her, and she gets up
  function talkOn(first) {
    const hold = v => jobs.add(.4, u => { player.point = (v ? u : 1 - u) * .7; }); player.job = null;
    say(first, () => { player.job = 'still'; S.shows = true; hold(1); jobs.add(.5, u => { her.bow = .35 * u; }, () => { showNeedle(); cue('hinge'); jobs.add(calm.matches ? 1 : 2.2, null, () => { closeup(null); player.job = null;
      say(T.found, () => { player.job = 'still'; hold(0); jobs.add(.45, null, () => { S.shows = false; }); jobs.add(1.1, u => { her.bow = .35 * (1 - u) + Math.sin(u * Math.PI) * .12; her.glance = Math.sin(u * Math.PI) * .5; }, () => { her.glance = 0; player.job = null; // she smiles
        say(T.name, () => { S.met.name = 1; persist(); say(T.waiting, rise); }); }); }); }); }); });
  }
  function rise() { // the boat goes away in the end of her sari. She stands, goes up to the old channel, and looks back
    player.job = 'still'; const y0 = her.yaw; jobs.add(.8, u => { her.reach = Math.sin(u * Math.PI) * .7; her.bow = Math.sin(u * Math.PI) * .3; if (u > .5) S.boat = null; }, () => { S.boat = null; learn('nerali'); go('lead');
      jobs.add(1.1, u => { const k = ease(u); her.sit = 1 - k; her.carry = 1 - k; her.z = -.3 + .45 * k; her.yaw = y0 + (-Math.PI * .75 - y0) * k; }, () => { her.z = 0; lead(); }); });
  }
  function lead(there = false) { // she waits in the mouth of the arch until he comes, then goes on ahead
    Object.assign(her, { sit: 0, carry: 0, bow: 0, z: 0, away: false }); S.lead = true; S.reveal = 1; S.boat = null; walkWith(); const c = party.C, at = [3.5, -13.75]; if (there) { her.x = at[0]; her.y = at[1]; } else { her.x = 3.55; her.y = SEAT.y; } c.arrive();
    c.go(at, { there() { c.look([3.1, -14.4], 1.3); jobs.add(1.4, null, () => { c.look([player.x, player.y], 3); if (!there) c.act('beckon'); player.job = null; S.scene = false; S.waits = true; S.quiet = .1; }); } });
  }
  const walkWith = () => { party = makeAlongside({ S, player, her, place, net: place.net }); her.glance = 0; };
  const things = [
    look('cord', [-4.6, .6, .1], 1.25, [-4.3, 1.6]), look('pipe', [-5.6, 3.4, .8], 1.2, [-4.8, 3.4]), look('channel', [.2, -3.9, 0], 1.1, [.2, -3.3]), look('lotus', [-1.9, -4.4, 1.7], 1.5, [-1.8, -3.4]), look('cuts', [2.25, -3, 1], 1.2, [2.3, -2.2], { when: () => S.step !== 'follow' }),
    look('table', [-2, .6, 1], 1.35, [-2, 1.5], { when: () => S.step === 'search' || after('follow') }), look('feet', [1, 1.9, 0], 1, [1, 2.7], { when: () => !after('follow') }),
    { id: 'bundle', kind: 'use', at: () => [NICHE.x, NICHE.y, 1], stand: [NICHE.x + .1, -3.7], r: 1.3, when: () => S.bundle, label: () => PROMPTS.bundle, act: () => { player.job = 'reach'; cue('unwrap'); jobs.add(1.1, null, () => { player.job = null; S.bundle = false; say([...T.bundle, ...T.edge], () => go('page')); }); } },
    { id: 'pages', kind: 'use', at: () => [-2.2, .5, 1.1], stand: [-2.2, 1.5], r: 1.5, when: () => S.step === 'page' || S.step === 'map', label: () => PROMPTS[S.step], act: spread },
    { id: 'door', kind: 'use', at: () => [-1, 6.9, 1], stand: [-1, 6.2], r: 1.25, label: () => PROMPTS.out, act: () => { const near = party && party.here && went(); if (!near || S.met.stays === (knows('passage').step === 'done' ? 2 : 1)) return travel('valley', 'door'); const wet = knows('passage').step === 'done'; S.met.stays = wet ? 2 : 1; persist(); say(wet ? T.stays.wet : T.stays.first, () => travel('valley', 'door')); } },
    { id: 'arch', kind: 'use', at: () => [(ARCH.x0 + ARCH.x1) / 2, -14.5, 1], stand: [3.45, -13.8], r: 1.25, when: () => S.step === 'lead' && (S.waits || went()), label: () => PROMPTS.arch, act: () => travel('passage', 'door') },
    { id: 'her', person: 'stranger', kind: 'talk', at: () => [her.x, her.y, 1.5], r: 1.5, when: () => went() && !!party && party.here && party.C.still > 1.2 && party.C.state !== 'edge', label: () => PROMPTS.her, act: () => say(T.chat) },
  ];
  function update(dt) {
    S.t += dt; S.idle += dt; jobs.update(dt);
    if (S.echo >= 0) { const n = Math.floor(S.echo); S.echo += dt * 5; S.shown = Math.min(FOOT.trail.length, S.echo); if (Math.floor(S.echo) > n && n < FOOT.trail.length) cue('wet-foot', { x: FOOT.trail[n][0], y: FOOT.trail[n][1] }); if (S.echo >= FOOT.trail.length) { S.echo = -1; S.shown = FOOT.trail.length; } } player.hold = 1; S.paper = S.step === 'map' || after('follow'); if (S.splash >= 0) S.splash += dt; S.ripple += dt;
    if (S.step === 'follow' && !S.scene && !S.met.stranger && player.y < -9.4 && !talking()) meet();
    if (S.step === 'met' && !S.scene && player.y < -9.4 && !talking()) again();
    if (party) { party.update(dt, { talking: talking() }); if (S.waits && !S.gone && Math.hypot(her.x - player.x, her.y - player.y) < 2.1) { S.gone = true; party.C.go([3.5, -14.3], { there() { her.away = true; } }); } }
  }
  return { S, things, available: t => (!t.when || !!t.when()) && !jobs.busy && !S.scene, update, objective,
    get turnBack() { return { ...T.turnBack, deep: S.step === 'lead' ? T.turnBack.after : T.turnBack.deep }; },
    solids: () => after('follow') ? [] : [{ x: 3.5, y: -7.6, r: 1.3 }],
    restore(d) {
      S.step = OBJECTIVES[d.step] ? d.step : 'search'; S.met = d.met || {}; const p = d.pages || {}; S.pages = [p.x, p.y, p.a].every(Number.isFinite) ? p : {}; S.bundle = S.step === 'search'; delete S.met.stranger;
      if (S.step === 'follow') { S.shown = FOOT.trail.length; S.quiet = .35; } if (S.step === 'met') { S.shown = FOOT.trail.length; S.met.stranger = 1; her.away = false; S.reveal = 1; S.boat = her; } if (S.step === 'lead') { S.shown = FOOT.trail.length; S.met.stranger = 1; S.lead = true; S.reveal = 1; if (!went()) lead(true); else { walkWith(); Object.assign(her, { sit: 0, carry: 0, bow: 0, z: 0 }); party.come(company(), 'cave'); } } setObjective(...objective());
    },
    snapshot: () => ({ step: S.step, met: S.met, pages: S.pages }), busy: () => S.scene || jobs.busy,
    get companion() { return party && went() ? party.C : null; }, company: () => party && went() ? party.record('cave') : null, ahead: () => after('met') ? ['passage'] : null,
    focus: () => S.scene && S.reveal || S.met.stranger && S.scene ? S.lead ? [3.6, -13.2] : [SEAT.x - .4, SEAT.y + .6] : S.scene && S.ripple < 3 ? [3.6, -6] : null,
    clue: () => S.met.compared && S.step === 'map' || S.scene || S.step === 'lead' && went() ? null : S.step === 'search' ? S.met.cord ? 'cord' : 'look' : S.step,
    evidence(key) { if (key !== 'follow') return false; S.echo = 0; return true; }, // the wet steps are heard again, one after another, going up the passage
    resume: () => S.met.compared && S.step === 'map' && (compared(), true),
  };
}

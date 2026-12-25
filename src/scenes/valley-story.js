// What happens in the hidden valley: the river, the bridge, and the compass under the lotus door. The words are in data/valley-dialogue.js.
import { BRIDGE, DOOR, FRONT, SILL, REST, WEDGE, HOME, mayLie, beyond, level } from './valley.js';
import { LINES as T, OBJECTIVES, PROMPTS } from '../data/valley-dialogue.js';
import { say, setObjective, speaker, talking } from '../ui.js';
import { closeup, showWedged, showNeedle } from '../closeup.js';
import { cue } from '../audio.js';
import { ease, lerp } from '../renderer.js';
import { makeJobs } from '../jobs.js';

const IDS = ['round', 'thick', 'flat'], homes = () => Object.fromEntries(IDS.map(id => [id, HOME[id].slice()]));
export function makeStory({ player, persist, learn, go: travel, has, take, tried, struggle }) {
  const S = { step: 'bridge', met: {}, lantern: true, idle: 0, t: 0, looking: 0, view: {},
    stones: homes(), hands: null, held: false, has: true, // which stone he carries; whether the thin one holds the door; whether the compass is still under it
    drop: 0, tug: 0, dust: 0, slide: 0, moving: null, quiet: 0 }; // what is moving just now
  const jobs = makeJobs(), objective = () => OBJECTIVES[S.step];
  const go = step => { S.step = step; S.idle = 0; setObjective(...objective()); persist(); };
  const busyWith = pose => { player.job = pose; }, done = () => { player.job = null; };
  // he works from one side, so that what the door does can be seen
  function sidle(x, then) { const a = player.x, b = player.y; busyWith('still'); S.atDoor = true; jobs.add(.28, u => { player.x = lerp(a, x, u); player.y = lerp(b, -8.62, u); player.face = -1.25; }, () => { player.face = null; done(); then(); }); }
  const front = z => [.4, FRONT + .1, z], lying = id => S.stones[id];
  // the nearest place to him where a stone may be left. Always somewhere on this bank, so none is ever lost
  function spotNear(x, y, id) {
    for (let r = .7; r < 6; r += .3) for (let k = 0; k < 12; k++) { const a = player.yaw + (k % 2 ? -1 : 1) * Math.ceil(k / 2) * .52, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; if (mayLie(px, py) && IDS.every(q => q === id || S.hands === q || Math.hypot(px - S.stones[q][0], py - S.stones[q][1]) > .8)) return [px, py]; }
    return HOME[id].slice();
  }
  const shake = secs => jobs.add(secs, u => { S.dust = Math.sin(Math.min(1, u * 1.4) * Math.PI) || 0; }, () => { S.dust = 0; });
  function move(id, points, secs, then, spin = 0) { // [x, y, z] from place to place
    S.moving = { id, x: points[0][0], y: points[0][1], z: points[0][2], turn: 0 };
    jobs.add(secs, u => { const f = u * (points.length - 1), k = Math.min(points.length - 2, Math.floor(f)), v = f - k; for (const [n, q] of [['x', 0], ['y', 1], ['z', 2]]) S.moving[n] = lerp(points[k][q], points[k + 1][q], v); S.moving.turn = u * spin; }, () => { S.moving = null; then(); });
  }
  function putDown(at, quietly) { const id = S.hands; S.stones[id] = at || spotNear(player.x, player.y, id); S.hands = null; if (!quietly) cue('stone-down', id); persist(); }
  function lift(id) { busyWith('crouch'); jobs.add(.45, null, () => { S.hands = id; cue('stone-up', id); done(); persist(); }); }

  function examine() { showWedged(); cue('hinge'); S.quiet = 1;
    say(T.hinge, () => { closeup(null); S.quiet = 0; learn('compass'); go('compass'); });
  }
  function pull() { // it comes, and the door comes with it
    busyWith('reach'); const far = S.met.pull ? .16 : .33; cue('hinge'); jobs.add(.35, u => { S.tug = u * .5; }, () => {
      cue('door-slide'); shake(1.5); jobs.add(.8, u => { S.tug = .5 + u * .4; S.drop = far * ease(u); }, () => { cue('door-stop'); // he lets go at once, and shoves it back
        jobs.add(.35, null, () => { cue('door-heave'); jobs.add(.8, u => { S.tug = .9 * (1 - u); S.drop = far * (1 - ease(u)); }, () => { S.drop = S.tug = 0; done(); cue('door-settle'); say(S.met.pull ? T.pulledAgain : T.pulled, null, { auto: !!S.met.pull }); S.met.pull = 1; tried(6); persist(); }); });
      });
    });
  }
  function push() {
    busyWith('reach'); cue('door-heave'); shake(1.2); jobs.add(.6, u => { S.drop = -.07 * ease(u); }, () => jobs.add(.5, u => { S.drop = -.07 * (1 - u * u); }, () => { S.drop = 0; cue('door-stop'); done(); if (S.held) return; tried(5); S.met.pushed = 1; say(T.pushed, null, { auto: true }); }));
  }
  const inArms = () => [player.x + .2, player.y - .5, 1.7], onRest = [WEDGE.x, FRONT - .1, REST.top];
  function wedge() { const id = S.hands; busyWith('reach'); cue('stone-scrape', id);
    if (id === 'round') { // it sits for a moment, the door leans on it, and out it comes
      const to = spotNear(-.6, -7.1, id); move(id, [inArms(), onRest], .6, () => { S.moving = { id, x: onRest[0], y: onRest[1], z: onRest[2], turn: 0 }; cue('door-stop'); shake(.8);
        jobs.add(.4, u => { S.drop = .05 * u; }, () => { cue('stone-roll'); jobs.add(.4, u => { S.drop = .05 * (1 - u); }); move(id, [onRest, [.7, FRONT + .5, 1.15], [.6, FRONT + 1, SILL], [.3, FRONT + 1.6, .3], [.1, FRONT + 2, 0], [lerp(.1, to[0], .6), lerp(FRONT + 2, to[1], .6), 0], [...to, 0]], 1.5, () => { putDown(to, true); done(); tried(12); say(S.met.rolled ? T.rolledAgain : T.rolled, null, { auto: true }); S.met.rolled = 1; persist(); }, 7); }); });
    } else if (id === 'thick') { // twice against the edge of the slab: it is thicker than the gap
      const at = [WEDGE.x, FRONT + .42, REST.top - .06], back = [WEDGE.x, FRONT + .62, REST.top - .06]; move(id, [inArms(), back, at], .7, () => { cue('door-stop'); shake(.6);
        move(id, [at, back, back, at], .7, () => { cue('door-stop'); shake(.6); move(id, [at, back, inArms()], .6, () => { done(); tried(12); say(S.met.thick ? T.thickAgain : T.thick, null, { auto: true }); S.met.thick = 1; persist(); }); }); });
    } else move(id, [inArms(), [WEDGE.x, FRONT + .5, REST.top]], .6, () => { // it slides in flat, and the weight goes over to it
      S.hands = null; S.held = true; S.slide = .6; cue('stone-scrape', 'in'); jobs.add(.8, u => { S.slide = .6 * (1 - ease(u)); }, () => { S.slide = 0; cue('door-settle'); shake(1.6);
        jobs.add(.9, u => { S.drop = .035 * Math.min(1, u * 2); S.tug = .25 * u; }, () => { done(); persist(); say(T.held, null, { auto: true }); }); });
    });
  }
  function free() { busyWith('reach'); cue('hinge'); jobs.add(.8, u => { S.tug = .25 + u * .75; }, () => { S.has = false; done(); take('compass'); showNeedle(); cue('needle'); S.quiet = .6; go('open'); S.breath = .9; say(T.works, () => { closeup(null); S.quiet = 0; }); }); }
  function under() { S.met.under = 1; busyWith('crouch'); cue('crawl'); const { x, y } = player; jobs.add(.9, u => { player.x = lerp(x, -.5, Math.min(1, u * 2)); player.y = lerp(y, FRONT + .45, u); }, () => { done(); travel('cave', 'door'); }); }

  const look = (id, at, r, words, more = {}) => ({ id, kind: 'look', at: () => at, r, label: () => PROMPTS[id], act: () => say(T[words || id]), ...more }), over = () => beyond(player.x, player.y);
  const things = [
    look('water', [5.6, 3.2, .3], 1.7, null, { stand: [5.6, 4.3] }),
    look('falls', [-7, 3.4, .5], 1.9, null, { stand: [-6.6, 4.8], act: () => { S.looking = 3.5; say(T.falls); } }),
    { id: 'gap', kind: 'use', at: () => front(1.3), stand: [0, -8.62], r: 1.3, when: () => S.step === 'door' || S.step === 'compass', label: () => PROMPTS[S.step === 'door' ? 'gap' : S.held ? 'take' : S.hands ? 'wedge' : 'pull'], act: () => S.step === 'door' ? examine() : sidle(0, S.held ? free : S.hands ? wedge : pull) },
    { id: 'slab', kind: 'use', at: () => [-.75, FRONT + .1, 1.9], stand: [-.9, -8.62], r: 1.15, when: () => S.step === 'compass' && !S.hands && !S.held, label: () => PROMPTS.push, act: () => sidle(-.9, push) },
    { id: 'door', kind: 'use', at: () => [-.3, FRONT + .1, 1.4], stand: [-.4, -8.62], r: 1.4, when: () => S.step === 'open' && !S.hands && !(S.breath > 0), label: () => PROMPTS.under, act: under },
    ...IDS.map(id => ({ id, kind: 'use', at: () => [...lying(id), .6], r: 1.35, when: () => over() && !S.hands && !(id === 'flat' && S.held), label: () => PROMPTS[S.met['felt-' + id] ? 'up' : 'stone'], act: () => { if (S.met['felt-' + id]) return lift(id); S.met['felt-' + id] = 1; persist(); cue('stone-touch', id); say(T.feel[id], null, { auto: true }); } })),
    { id: 'put', kind: 'use', at: () => [player.x + Math.cos(player.yaw) * .9, player.y + Math.sin(player.yaw) * .9, 1.2], r: .95, when: () => S.hands && player.move < .1 && over(), label: () => PROMPTS.down, act: () => { busyWith('crouch'); jobs.add(.4, null, () => { putDown(); done(); }); } },
    look('lotus', [-1.7, FRONT + .2, 3.4], 1.3, null, { stand: [-1.7, -8.55], when: () => !S.hands, act: () => { S.looking = 2.5; say(T.lotus); } }),
    look('cuts', [-2.95, FRONT + .5, 1.1], 1.3, null, { stand: [-2.95, -8.4], when: () => !S.hands }), look('channel', [2.3, -6.9, .1], 1.05, null, { stand: [1.5, -6.9], when: () => !S.hands }),
    look('brook', [6.5, -6.6, .1], 1.3, null, { stand: [5.7, -6.6], when: () => !S.hands }), look('wall', [-7, -5.1, 1], 1.05, null, { stand: [-6.2, -5.3], when: () => !S.hands }), look('roots', [4, -9.6, 1.8], 1.4, null, { stand: [3.7, -8.5], when: () => !S.hands }),
  ];
  function update(dt) {
    S.t += dt; S.idle += dt; S.looking = Math.max(0, S.looking - dt); jobs.update(dt);
    player.z = level(player.x, player.y); if (!jobs.busy) S.atDoor = false; S.belt = !!S.hands || !!S.atDoor; player.hold = S.belt ? 0 : 1; player.carry = S.hands ? 1 : 0; // the lantern goes on his belt when he needs both hands
    if (S.step === 'bridge' && player.y < .4 && !speaker()) { learn('river'); go('cross'); say(T.bridge, null, { auto: true }); S.looking = 3; }
    if (S.step === 'cross' && player.y < -2.4 && (!talking() || speaker())) { S.up = 4.5; go('door'); say(T.crossing, null, { auto: true }); }
    S.up = Math.max(0, (S.up || 0) - dt); if (S.breath > 0 && !talking()) S.breath -= dt; // a press too many at the end of a line must not send him under the door
    if (S.hands && player.y > -5 && !jobs.busy) { putDown(spotNear(player.x, -6, S.hands)); say(T.noFarther, null, { auto: true }); }
  }
  const spot = (id, q) => Array.isArray(q) && Number.isFinite(q[0]) && Number.isFinite(q[1]) && mayLie(q[0], q[1]) ? [q[0], q[1]] : HOME[id].slice();
  return { S, things, available: t => (!t.when || !!t.when()) && !(jobs.busy), update, objective, turnBack: T.turnBack, solids: () => IDS.filter(id => S.hands !== id && !(id === 'flat' && S.held) && !(S.moving && S.moving.id === id)).map(id => ({ x: S.stones[id][0], y: S.stones[id][1], r: .24 })),
    // whatever was saved, these three always agree: the step, the compass in his bag, and what holds the door
    restore(d) {
      S.step = d.step === 'seen' ? 'cross' : OBJECTIVES[d.step] ? d.step : 'bridge'; S.met = d.met || {}; const at = d.stones || {}; for (const id of IDS) S.stones[id] = spot(id, at[id]);
      if (has('compass')) S.step = 'open'; else if (S.step === 'open') take('compass');
      S.has = S.step !== 'open'; S.held = S.step === 'open' || S.step === 'compass' && !!d.held; if (S.held) { S.drop = .035; S.tug = .25; } setObjective(...objective());
    },
    snapshot: () => { const stones = { ...S.stones }; if (S.hands) stones[S.hands] = spotNear(player.x, Math.min(player.y, -6), S.hands); return { step: S.step, met: S.met, stones, held: S.held }; },
    busy: () => jobs.busy,
    focus: () => S.looking && player.y < 2 ? [DOOR.x, DOOR.y + 2.4] : S.up ? [-7, -1] : S.step === 'bridge' && S.idle < 5 && player.y > 6 ? [0, 0] : null,
    clue: () => S.step !== 'compass' ? S.step : S.held ? 'take' : S.hands ? S.hands !== 'flat' && S.met[S.hands === 'round' ? 'rolled' : 'thick'] ? 'wrong' : 'carry' : S.met.pull || S.met.pushed || IDS.some(id => S.met['felt-' + id]) ? 'stones' : 'pull',
    // the broken wall is shown long before the one stone out of it that will do
    spot: key => key === 'stones' || key === 'wrong' ? struggle() < 4 ? [-6.6, -5.4, 1] : [...lying('flat'), .5] : null,
    begin() { if (!S.met.came) { S.met.came = 1; persist(); say(T.arrive, null, { auto: true }); } },
    ahead: () => S.step === 'bridge' ? [] : ['cave'],
  };
}

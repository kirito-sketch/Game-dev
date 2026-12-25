// Somebody who goes along with Vinay. This decides where she stands, when she walks, what she looks at and how she shows it.
// It draws nothing and knows no story. She is never solid, never put anywhere by magic, and always walks on her own feet.
//   place   what a scene exports: colliders, inBounds, GRID
//   water   a network from water.js, or null for somebody who can go anywhere. She keeps to ground within REACH of water that
//           joins on to the water she is standing by; the rest is closed to her, however short the way
import { makeWorld } from './movement.js';
import { MOVE, COMPANION } from './config.js';
import { stride, turnTo } from './characters.js';
import { WET } from './water.js';

export const REACH = COMPANION.reach;
const G = .25, chance = n => { const s = Math.sin(n * 91.7 + 3.1) * 43758.5; return s - Math.floor(s); }, turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), towards = (p, x, y) => Math.atan2(y - p.y, x - p.x), far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export function makeCompanion({ p, place, water = null, calm = { matches: false }, heard = () => {}, sights = [], tune = {} }) {
  const K = { ...COMPANION, ...tune }, REACH = K.reach;
  p.own = true; p.glance = 0;
  const { GRID } = place, NX = GRID.nx, NY = GRID.ny, mask = new Uint8Array(NX * NY), solids = [];
  let version = -1, maskAt = -9, home = -1;
  const may = (x, y) => { if (!water) return true; const a = Math.round((x - GRID.x) / G), b = Math.round((y - GRID.y) / G); return a >= 0 && b >= 0 && a < NX && b < NY && mask[b * NX + a] === 1; };
  const open = makeWorld(place), hers = makeWorld({ ...place, inBounds: (x, y) => place.inBounds(x, y) && may(x, y) }); open.extra = solids; hers.extra = solids;
  const wetNear = (x, y, r) => water ? water.near(x, y, r, i => water.level[i] > WET) : -1;
  // the water she belongs to: what she was by already comes first, so she does not step round the end of a shut gate; then any that is fed; then whatever is left
  const ours = r => { const at = ok => water.near(p.x, p.y, r, ok); let i = home >= 0 ? at(k => water.lives(k) && water.joined(home, k)) : -1; if (i < 0) i = at(water.lives); return i < 0 ? wetNear(p.x, p.y, r) : i; };
  // the ground she may use: near any length of water that touches hers
  function ground(force) {
    if (!water || version === water.version && !force || !force && C.time - maskAt < .2) return; version = water.version; maskAt = C.time;
    const by = ours(REACH + .3); if (by >= 0) home = by; else if (home >= 0 && water.region[home] < 0) home = -1;
    mask.fill(0); if (by < 0) { C.grounds++; return; }
    for (const c of water.cells) { if (!water.joined(home, c.i)) continue; const r = REACH + c.half, a0 = Math.max(0, Math.ceil((c.x - r - GRID.x) / G)), a1 = Math.min(NX - 1, Math.floor((c.x + r - GRID.x) / G)), b0 = Math.max(0, Math.ceil((c.y - r - GRID.y) / G)), b1 = Math.min(NY - 1, Math.floor((c.y + r - GRID.y) / G));
      for (let b = b0; b <= b1; b++) for (let a = a0; a <= a1; a++) if (!mask[b * NX + a]) { const dx = GRID.x + a * G - c.x, dy = GRID.y + b * G - c.y; if (dx * dx + dy * dy < r * r) mask[b * NX + a] = 1; } }
    C.grounds++; path = null;
  }
  const C = {
    p, mode: 'follow', state: 'stand', gait: 'behind', sights, mind: null, whim: 'him', cutFor: 0, tune: K, time: 0, bond: 1, task: null, goal: null, blocked: false, blockedFor: 0, side: 1, idle: 0, grounds: 0, routes: 0, still: 0, get path() { return path; }, may, get world() { return hers; },
    follow() { C.mode = 'follow'; C.task = null; return C; }, wait() { C.mode = 'wait'; C.task = null; C.goal = null; path = null; return C; },
    // go somewhere and do something there. How she stands while doing it is `pose`; `there` runs once she has arrived
    go(at, { face = null, pose = null, there = null } = {}) { C.task = { at, face, pose, there, on: false }; path = null; return C; },
    done() { C.task = null; return C; },
    look(at, secs = 2.5) { C.eye = { at, left: secs }; }, // something has caught her attention
    // he is at work on something: she watches that, and him, and does nothing else until a moment after
    attend(at) { if (at) { C.mind = { at, left: 1.2, t: C.mind && C.mind.at[0] === at[0] ? C.mind.t : 0 }; } },
    act(name, at = null) { C.move = { name, at, t: 0, long: { point: 2.6, beckon: 2, refuse: 1.9, nod: 1, gather: 1.3, greet: K.greet }[name] }; if (at) C.look(at, C.move.long); heard(name); }, get acting() { return C.move ? C.move.name : null; },
    canReach: (x, y) => hers.free(x, y), reaches(x, y, r = 1.7) { for (let b = -r; b <= r; b += .25) for (let a = -r; a <= r; a += .25) if (a * a + b * b < r * r && hers.free(x + a, y + b)) return true; return false; }, snapshot: () => ({ x: p.x, y: p.y, yaw: p.yaw, mode: C.mode }),
    restore(d) { if (d && Number.isFinite(d.x) && Number.isFinite(d.y) && open.free(d.x, d.y)) { p.x = d.x; p.y = d.y; p.yaw = Number.isFinite(d.yaw) ? d.yaw : p.yaw; C.mode = d.mode === 'wait' ? 'wait' : 'follow'; } C.arrive(); },
    arrive() { vx = vy = 0; path = null; trail.length = 0; was = null; ground(true); C.bond = !water || water.near(p.x, p.y, REACH + .3, water.lives) >= 0 ? 1 : 0; },
  };
  let vx = 0, vy = 0, path = null, aimed = null, since = 9, stuck = 0, was = null, hx = 0, hy = 0, speed = 0, pause = 0, refusedAt = -9, near = false, walked = 0, level = -9, tight = 0, hail = 0, blockedOnce = false, next = 3, whimAt = 0, whims = 0, whimEye = null, watching = 0; const trail = [], seen = new Map();

  /* ---------- where to be ---------- */
  // a place beside him and a little behind, on the side she is already on. If that is a wall, the other side, then behind, then where he has walked.
  // On a long walk she comes up level with him now and then; when he runs she drops back; where there is no room for two she goes straight after him
  const behind = (v, x, y) => Math.abs((x - v.x) - (y - v.y)) < 1 && x + y < v.x + v.y + .3; // straight behind him in the picture, where nobody could see her
  function spot(v) {
    const h = Math.hypot(hx, hy) > .2 ? Math.atan2(hy, hx) : v.yaw, c = Math.cos(h), s = Math.sin(h);
    const room = q => open.free(v.x - s * q, v.y + c * q) && open.free(v.x - s * q - c * .7, v.y + c * q - s * .7), narrow = speed > .4 && !room(.9) && !room(-.9); tight = narrow ? .6 : tight;
    C.gait = tight > 0 ? 'file' : speed > 4 ? 'lag' : level > 0 ? 'level' : 'behind';
    if (C.gait === 'file') for (let k = trail.length - 1; k >= 0; k--) if (far(trail[k], v) > K.file) { if (hers.free(trail[k].x, trail[k].y)) return trail[k]; break; }
    const BACK = C.gait === 'lag' ? K.lag : C.gait === 'level' ? -.05 : K.behind, BESIDE = C.gait === 'level' ? K.beside + .1 : C.gait === 'lag' ? K.beside * .75 : K.beside;
    for (const seen of [true, false]) for (const [back, side] of [[BACK, BESIDE * C.side], [BACK, -BESIDE * C.side], [.1, 1.25 * C.side], [.1, -1.25 * C.side], [1.5, 0]]) {
      const x = v.x - c * back - s * side, y = v.y - s * back + c * side; if (seen && speed <= .4 && (behind(v, x, y) || dip(x, y))) continue; if (hers.free(x, y, MOVE.radius + .06) && open.clear(v.x, v.y, x, y)) { if (side * C.side < 0) C.side = -C.side; return { x, y }; }
    }
    for (let k = trail.length - 1; k >= 0; k--) if (far(trail[k], v) > 1 && hers.free(trail[k].x, trail[k].y)) return trail[k];
    return null;
  }
  // the bank of what is left, on the far side, where she can be seen in it
  function last() { if (C.brink) return C.brink; let best = null, bd = 3.2; for (const c of water.cells) if (water.level[c.i] > WET && water.joined(home, c.i)) { const x = c.x - c.half * .72 - .22, y = c.y - c.half * .72 - .22, d = Math.hypot(x - p.x, y - p.y) - c.half * 1.2; if (d < bd && open.free(x, y) && !dip(x, y)) { bd = d; best = { x, y }; } } return C.brink = best; }
  const dip = (x, y) => !!water && water.near(x, y, .001) >= 0; // in the channel itself
  // the nearest she can come to him, when the way itself is closed to her
  function edge(v) { let best = null, bd = 1e9; for (let b = 0; b < NY; b += 2) for (let a = 0; a < NX; a += 2) if (mask[b * NX + a]) { const x = GRID.x + a * G, y = GRID.y + b * G, d = Math.hypot(x - v.x, y - v.y) + .15 * Math.hypot(x - p.x, y - p.y); if (d < bd && hers.free(x, y)) { bd = d; best = { x, y }; } } return best; }
  function decide(v, dt) {
    C.blocked = false;
    if (C.left) return C.bond > .55 && C.cutFor > .9 ? last() : null; // cut off: she looks up at him, then goes to the last of it and kneels, and stays there
    if (hail > 0) return null;
    if (C.task) return { x: C.task.at[0], y: C.task.at[1] };
    if (C.mode === 'wait') return null;
    const d = far(p, v), ahead = (p.x - v.x) * hx + (p.y - v.y) * hy, across = (p.x - v.x) * -hy + (p.y - v.y) * hx;
    if (pause > 0) return null;
    if (speed > .4 && ahead > 0 && ahead < 2 && Math.abs(across) < .62) { const s = across >= 0 ? 1 : -1; for (const q of [s, -s]) { const at = { x: p.x - hy * q * .95, y: p.y + hx * q * .95 }; if (hers.free(at.x, at.y)) return Object.assign(at, { aside: true }); } } // out of his way
    if (speed > .4 && ahead > .3 && d < 2.6) return null; // he is coming; let him pass
    if (speed <= .4 && C.still > .25 && d > .85 && d < 2.3 && !((behind(v, p.x, p.y) || dip(p.x, p.y)) && C.still < 3) && open.clear(p.x, p.y, v.x, v.y)) return null; // near enough
    if (speed <= .4 && d <= .85) { const a = Math.atan2(p.y - v.y, p.x - v.x) || 0; for (const q of [0, .8, -.8, 1.6, -1.6, 2.4, -2.4]) { const at = { x: v.x + Math.cos(a + q) * 1.2, y: v.y + Math.sin(a + q) * 1.2 }; if (hers.free(at.x, at.y) && open.clear(v.x, v.y, at.x, at.y)) return at; } }
    const at = spot(v); if (at && far(at, v) < 2.6) return at; // further than that, the last place on his path that she can use is where her water ends
    C.blocked = true; if (!C.rim || C.time - C.rimAt > .5) { C.rim = edge(v); C.rimAt = C.time; } return C.rim && far(C.rim, p) > .35 ? C.rim : null;
  }
  /* ---------- what catches her eye ---------- */
  const nearestSight = r => { let best = null, bd = r; for (const q of C.sights) { const d = Math.hypot(q[0] - p.x, q[1] - p.y); if (d < bd && (seen.get(q) ?? -99) < C.time - 45) { bd = d; best = q; } } return best; };
  // passing something worth a look, she turns her head to it, once
  let passing = null; function noticed() { if (passing) { if (C.time < passing.till) return passing.at; passing = null; } const q = nearestSight(K.notice); if (!q) return null; seen.set(q, C.time); passing = { at: q, till: C.time + 1.8 }; return q; }
  // standing, she leaves long gaps, never does the same thing twice running, and spends most of the time simply with him
  let lastWhim = null; function whim() {
    if (calm.matches) { C.whim = 'him'; return; } if (C.idle < next) return;
    if (C.whim !== 'him') { C.whim = 'him'; whimEye = null; next = C.idle + K.glances[0] + chance(whims) * (K.glances[1] - K.glances[0]); return; }
    whims++; const sight = nearestSight(5), wet = wetNear(p.x, p.y, 2) >= 0, touch = wetNear(p.x, p.y, .75) >= 0, all = [sight && 'sight', touch && 'touch', 'round', wet && 'water'].filter(q => q && q !== lastWhim); C.whim = lastWhim = sight && lastWhim !== 'sight' ? 'sight' : all[Math.floor(chance(whims * 3 + 1) * all.length)]; whimAt = C.idle;
    if (C.whim === 'sight') { whimEye = sight; seen.set(sight, C.time); } next = C.idle + (C.whim === 'round' ? 3.7 : 2.6 + chance(whims + 7) * 1.4);
  }
  // where her water stops, on the side he has gone
  function gap(v) { let best = null, bd = 4; for (const c of water ? water.cells : []) if (water.level[c.i] <= WET && c.z <= 0) { const d = Math.hypot(c.x - p.x, c.y - p.y) + .3 * Math.hypot(c.x - v.x, c.y - v.y); if (d < bd) { bd = d; best = [c.x, c.y]; } } return best; }
  /* ---------- getting there ---------- */
  function lead(goal, dt) { // the next point to walk to, and how far there is still to go
    since += dt; if (hers.clear(p.x, p.y, goal.x, goal.y)) { path = null; return [goal.x, goal.y, far(p, goal)]; }
    if (!path || since > .4 && Math.hypot(aimed.x - goal.x, aimed.y - goal.y) > .7) { if (path || since > .3) { path = hers.route(p.x, p.y, goal.x, goal.y) || []; aimed = { ...goal }; since = 0; C.routes++; } }
    while (path && path.length > 1 && (Math.hypot(path[0][0] - p.x, path[0][1] - p.y) < .2 || hers.clear(p.x, p.y, ...path[1]))) path.shift();
    if (!path || !path.length) return null;
    let long = Math.hypot(path[0][0] - p.x, path[0][1] - p.y); for (let k = 1; k < path.length; k++) long += Math.hypot(path[k][0] - path[k - 1][0], path[k][1] - path[k - 1][1]);
    return [...path[0], long];
  }
  C.update = function (dt, v, { talking = false, solid = [] } = {}) {
    C.time += dt; solids.length = 0; solids.push(...solid);
    if (was) { const dx = v.x - was.x, dy = v.y - was.y, now = Math.hypot(dx, dy) / dt; speed += (now - speed) * Math.min(1, dt * 12); if (now > .4) { const nx = dx / (now * dt), ny = dy / (now * dt); if (C.mode === 'follow' && !C.task && nx * hx + ny * hy < -.3 && far(p, v) < 3) { pause = calm.matches ? 0 : .3; } const k = Math.min(1, dt * 7); hx += (nx - hx) * k; hy += (ny - hy) * k; const m = Math.hypot(hx, hy); if (m > 1) { hx /= m; hy /= m; } } } was = { x: v.x, y: v.y };
    C.still = speed < .4 ? C.still + dt : 0; walked = speed > .4 && speed < 4 ? walked + dt : Math.max(0, walked - dt * 4); tight -= dt; hail = Math.max(0, hail - dt);
    level -= dt; if (walked > K.level[0] && level < -K.level[1] * (.7 + .6 * chance(whims + 11)) && !calm.matches) { level = K.level[2]; whims++; } if (speed > 4 || speed < .4 && C.still > .5) level = Math.min(level, 0); pause = Math.max(0, pause - dt);
    if (!trail.length || far(trail[trail.length - 1], v) > .35) { trail.push({ x: v.x, y: v.y }); if (trail.length > 160) trail.shift(); }
    ground();
    const wet = !water || water.near(p.x, p.y, REACH + .2, water.lives) >= 0; { const was = C.cutFor; C.cutFor = wet ? 0 : C.cutFor + dt; if (wet && was > 1.4) { hail = K.greet; C.act('greet', [v.x, v.y]); } } C.left = !wet;
    if (water) water.linger = !wet && C.bond > 0 ? [p.x, p.y, 1.6] : null; // what is left gathers where she is, until her reflection has gone
    C.bond = wet ? Math.min(1, C.bond + dt / K.back) : Math.max(0, C.bond - dt / K.fade); // it goes slowly and comes back quicker
    if (!C.left) C.brink = null; let goal = decide(v, dt); if (talking && !C.task && far(p, v) < 3.2 && !(goal && goal.aside)) goal = null; C.goal = goal;
    C.blockedFor = C.blocked ? C.blockedFor + dt : 0; if (!C.blocked && far(p, v) < 2.4) blockedOnce = false; if (C.mind && (C.mind.t += dt, C.mind.left -= dt) <= 0) C.mind = null;
    /* walking */
    let wx = 0, wy = 0, long = 0; const on = Math.hypot(vx, vy) > .3;
    if (goal && !C.move) {
      const next = far(p, goal) > (on ? .1 : C.task ? .12 : .45) ? lead(goal, dt) : null;
      if (next) { long = next[2]; const d = Math.hypot(next[0] - p.x, next[1] - p.y) || 1, along = speed > .4 && !C.task ? speed * Math.max(0, (hx * (next[0] - p.x) + hy * (next[1] - p.y)) / d) : 0, fast = goal.aside ? 2.4 : Math.min(MOVE.run * 1.04, long > 4 || speed > 3.6 ? MOVE.run * 1.04 : MOVE.walk * 1.12, along + long * 2 + .25); wx = (next[0] - p.x) / d * fast; wy = (next[1] - p.y) / d * fast; if (d < .3 && long < .3) { wx *= d / .3; wy *= d / .3; } }
    }
    const k = Math.min(1, dt * 9); vx += (wx - vx) * k; vy += (wy - vy) * k; if (Math.hypot(vx, vy) < .12 && !wx && !wy) vx = vy = 0;
    let went = 0; if (vx || vy) { if (hers.free(p.x, p.y)) went = hers.move(p, vx * dt, vy * dt); else went = open.move(p, vx * dt, vy * dt); }
    if (C.left) { /* she keeps still */ } else if (!went && !hers.free(p.x, p.y)) { const q = hers.nearest(p.x, p.y); if (q) { const a = Math.atan2(q[1] - p.y, q[0] - p.x), s = Math.min(1.5 * dt, Math.hypot(q[0] - p.x, q[1] - p.y)); went = open.move(p, Math.cos(a) * s, Math.sin(a) * s); if (went) { vx = Math.cos(a) * 1.4; vy = Math.sin(a) * 1.4; } } } // the edge has moved: she steps back inside it
    stuck = (wx || wy) && went < .25 * Math.hypot(wx, wy) * dt ? stuck + dt : 0; if (stuck > .5) { stuck = 0; path = null; since = 9; aimed = null; C.side = -C.side; vx = vy = 0; }
    const going = went > .22 * dt, run = going && Math.hypot(vx, vy) > 4; C.state = C.left && !going ? 'cut' : going ? goal && goal.aside ? 'aside' : run ? 'hurry' : 'walk' : C.task && C.task.on ? 'busy' : C.blocked ? 'edge' : C.mode === 'wait' ? 'wait' : 'stand';
    if (stride(p, went, dt, going, run)) heard('foot');
    if (C.task && !C.task.on && !going && Math.hypot(p.x - C.task.at[0], p.y - C.task.at[1]) < .3) { C.task.on = true; if (C.task.there) C.task.there(); }
    /* what she looks at */
    if (C.eye && (C.eye.left -= dt) <= 0) C.eye = null; C.idle = going || talking || C.task || C.move || C.mind || C.state === 'cut' ? 0 : C.idle + dt;
    const d = far(p, v); let face = null, eye = null, turnRate = 7; if (!C.idle) { C.whim = 'him'; whimAt = 0; next = K.glances[0] * .7; }
    if (going) { face = Math.atan2(vy, vx); turnRate = 11; if (d < 3 && speed > .4 && !C.task && !calm.matches) { const q = noticed(); eye = q ? towards(p, ...q) : C.gait === 'level' && Math.sin(C.time * 1.1) > .2 || Math.sin(C.time * .8) > .75 ? towards(p, v.x, v.y) : null; } }
    else if (C.eye) face = towards(p, ...C.eye.at);
    else if (C.mind) { const m = towards(p, ...C.mind.at), h = towards(p, v.x, v.y); watching = C.mind.t % 3.4 < 2.2 ? 0 : 1; face = Math.abs(turn(m, h)) < 1.5 ? m + turn(m, h) * .35 : m; eye = watching && !calm.matches ? h : m; }
    else if (C.task && C.task.on && C.task.face) face = towards(p, ...C.task.face);
    else if (talking || pause > 0 || hail > 0) face = towards(p, v.x, v.y);
    else if (C.state === 'cut') { const i = water.near(p.x, p.y, 3), h = towards(p, v.x, v.y); if (C.cutFor < 1 || i < 0 || C.bond <= .05) face = C.cutFor < 1 || C.cutFor % 11 < 6 ? h : null; else { face = towards(p, water.cells[i].x, water.cells[i].y); if (C.cutFor % 7 > 4.6 && !calm.matches) eye = h; } }
    else if (C.blocked) { const q = C.blockedFor % 9 > 6 && !calm.matches && gap(v); face = q ? towards(p, ...q) : towards(p, v.x, v.y); }
    else { whim(); const w = C.whim === 'water' || C.whim === 'touch' ? wetNear(p.x, p.y, 3) : -1;
      if (w >= 0) face = towards(p, water.cells[w].x, water.cells[w].y); else if (C.whim === 'sight' && whimEye) face = towards(p, ...whimEye); else if (C.whim === 'round') eye = p.yaw + Math.sin((C.idle - whimAt) * 1.7) * .95;
      else if (C.mode === 'wait') face = towards(p, v.x, v.y); else if (speed <= .4) { const a = towards(p, v.x, v.y); if (Math.abs(turn(p.yaw, a)) > 1) near = true; if (near) face = a; if (Math.abs(turn(p.yaw, a)) < .15) near = false; eye = a; } }
    if (face != null) turnTo(p, face, dt * turnRate);
    /* how she holds herself: every pose is eased into and out of */
    const w = { crouch: 0, reach: 0, bow: 0, point: 0, wave: 0, hold: 0, glance: eye == null ? 0 : Math.max(-1, Math.min(1, turn(p.yaw, eye))) };
    if (C.state === 'cut') { if (C.cutFor > 1) { const up = eye != null || C.bond <= .05 && C.cutFor % 11 < 6; w.crouch = .85; w.bow = up ? .12 : .5; } } else if (C.task && C.task.on && C.task.pose) Object.assign(w, C.task.pose);
    else if (C.mind) w.bow = watching ? 0 : .1; else if (C.whim === 'water' || C.whim === 'sight') w.bow = C.whim === 'water' ? .2 : .08; else if (C.whim === 'touch' && wetNear(p.x, p.y, .75) >= 0) { w.crouch = .75; w.reach = .75; w.bow = .25; }
    if (C.move) { const m = C.move, u = (m.t += dt) / m.long, still = calm.matches ? 0 : 1; if (m.name === 'point') w.point = u < .85 ? 1 : 0; if (m.name === 'beckon') w.wave = u < .85 ? 1 : 0; if (m.name === 'refuse') { w.hold = u > .15 && u < .8 ? .8 : 0; w.bow = .16; w.glance = u > .2 && u < .85 ? Math.sin((u - .2) * 14) * .55 * still : 0; } if (m.name === 'nod') w.bow = Math.sin(u * Math.PI * 2) > 0 ? .3 : 0; if (m.name === 'greet') w.bow = u > .3 && u < .62 ? .32 : 0; if (m.name === 'gather') { w.reach = .5; w.bow = .3; } if (u >= 1) C.move = null; }
    for (const n in w) { p[n] += (w[n] - p[n]) * Math.min(1, dt * (n === 'glance' ? 6 : n === 'bow' ? 5 : 7)); if (Math.abs(p[n]) < .004) p[n] = 0; }
    // he has gone on over dry ground: once, she shows that she cannot
    if (C.blocked && !going && C.blockedFor > .6 && !C.move && !talking && !blockedOnce && C.time - refusedAt > 14) { refusedAt = C.time; blockedOnce = true; C.act('refuse'); }
  };
  C.arrive(); return C;
}
/* ---------- from place to place ---------- */
// The journey keeps one record of her: { scene, x, y, yaw, mode, late }. She is in one place at a time, and nowhere by magic.
// A place that she can come into names where she steps in: HERS = { entry: { x, y, yaw } }. Without that, her water does not go there.
// Does she come too, when he goes from here to there? Returns the record to keep: with him, a little after him, or where she was
export function goesWith(C, from, to, entry, hers, exit) {
  if (!C) return null; const stays = { scene: from, ...C.snapshot() }, at = hers && hers[entry];
  if (!at || C.mode !== 'follow' || C.task || C.left || !C.reaches(exit.x, exit.y)) return stays;
  return { scene: to, ...at, mode: 'follow', was: stays, late: Math.min(6, Math.max(0, (Math.hypot(C.p.x - exit.x, C.p.y - exit.y) - 2.4) / MOVE.walk)) };
}

// Game loop: input -> movement -> story -> camera -> three cached render layers.
import { TIMING, MOVE, PEOPLE } from './config.js';
import * as R from './renderer.js';
import * as scene from './scenes/velaneri.js';
import { paperBoat, BUS } from './props.js';
import { newPerson, drawPerson, stride, turnTo } from './characters.js';
import { makeWorld } from './movement.js';
import { makeInput } from './input.js';
import { makeStory } from './story.js';
import * as saves from './save.js';
import { ui, say, talking, speaker, advance, hush, tickDialogue, setObjective, setPrompt } from './ui.js';
import { cue } from './audio.js';
import { makeCamera, viewFor } from './camera.js';
import { LINES, SPEAKERS } from './data/velaneri-dialogue.js';

const canvas = document.getElementById('game'), ctx = canvas.getContext('2d');
const query = new URLSearchParams(location.search);
const calm = matchMedia('(prefers-reduced-motion: reduce)');

const DOOR = { x: 4.35, y: 3.95 }, BUS_STOP = DOOR.x - BUS.doorX;
let player, people, story, world, bus, birds, time = 0, ambientClock = 1, paused = false, tap = null, marker = null, near = null, control = false, idle = 0, endShown = false, turned = -9;
let unit = 4; // css pixels per game pixel
const camera = makeCamera(calm);
const stats = { frames: [], work: [], bake: 0 };

function start(fresh) {
  if (fresh) saves.clear();
  const data = fresh ? null : saves.load();
  hush(); setPrompt(null);
  player = newPerson(PEOPLE.vinay, DOOR.x, 2.35, Math.PI / 2);
  people = scene.people();
  world = makeWorld(scene.colliders, scene.inBounds);
  story = makeStory({ player, people, persist: saves.save, onEnd: showEnd });
  birds = [[-.6, -3.3], [.1, -3.9], [-9.2, 1.8]].map(([x, y], k) => ({ x, y, z: 0, k, home: [x, y] }));
  bus = null; tap = marker = near = null; time = 0; ambientClock = 1; idle = 0; endShown = false; turned = -9;
  if (data) {
    const spot = world.free(data.x, data.y) ? [data.x, data.y] : [DOOR.x, DOOR.y];
    [player.x, player.y] = spot; player.z = 0; player.yaw = Math.PI / 4;
    story.restore(data); control = true;
  } else {
    control = false;
    bus = { x: BUS_STOP + offscreen(), from: BUS_STOP + offscreen(), y: 2.05, v: 0, open: false, bounce: 0, phase: 'arrive', t: 0 };
    setObjective(); cue('bus-arrive');
  }
  camera.snap(player);
}
// far enough along the road that the bus starts, or ends, out of sight whatever the window's shape
const offscreen = () => R.view.w / 2 / 7 + 6;
/* ---------- the arrival ---------- */
function updateBus(dt) {
  if (!bus) return;
  bus.t += dt;
  const x0 = bus.x;
  if (bus.phase === 'arrive') {
    const u = Math.min(1, bus.t / 2.9); bus.x = R.lerp(bus.from, BUS_STOP, 1 - (1 - u) ** 2.2);
    if (u === 1) { bus.phase = 'stop'; bus.t = 0; }
  } else if (bus.phase === 'stop') {
    if (bus.t > .35) bus.open = true;
    if (bus.t > .7) { // from the dark stair, down to the road
      const u = Math.min(1, (bus.t - .7) / 1.1), was = player.y;
      player.y = R.lerp(2.5, DOOR.y, u); player.z = Math.max(0, R.lerp(BUS.floor, 0, R.clamp((player.y - 3) / .55, 0, 1)));
      stride(player, Math.abs(player.y - was), dt, u < 1, false);
      if (u === 1) {
        bus.phase = 'leave'; bus.t = 0; player.z = 0; control = true; cue('bus-leave');
        setObjective(...story.objective()); saves.save(story.snapshot());
        say(LINES.arrival, null, { auto: true });
      }
    }
  } else {
    if (bus.t > .4) bus.open = false;
    if (bus.t > .7) { bus.v = Math.min(11, bus.v + dt * 5); bus.x -= bus.v * dt; }
    if (bus.x < -14 && !scene.busSeen(bus)) { bus = null; return; }
  }
  const moving = Math.abs(bus.x - x0) > .001;
  bus.bounce = moving && !calm.matches ? Math.abs(Math.sin(bus.t * 13)) * .05 : 0;
  // the bus is solid; if somebody is standing in its way it waits
  const ahead = player.x < bus.x + 1 && player.x > bus.x - 1.8 && Math.abs(player.y - bus.y) < BUS.half + .5;
  if (bus.phase === 'leave') {
    if (ahead) { bus.x = x0; bus.v = 0; }
    bus.solid = { x0: bus.x, y0: bus.y - BUS.half, x1: bus.x + BUS.length, y1: bus.y + BUS.half, id: 'bus' };
  }
}

/* ---------- walking and interacting ---------- */
function walkTo(sx, sy) {
  if (paused) return;
  if (talking()) return advance();
  if (!control || player.job) return;
  // a tap on or near something interactive walks up to it and uses it
  let best = null, bd = 17;
  for (const t of story.things) {
    if (!story.available(t)) continue;
    const [x, y, z] = t.at(), p = R.project(x, y, z * .45), d = Math.hypot(sx - p.sx, (sy - p.sy) * .9);
    if (d < bd) { bd = d; best = t; }
  }
  const g = R.unproject(sx, sy), at = best ? (best.stand || standBy(best)) : [g.x, g.y];
  const now = performance.now(), quick = tap && now - tap.when < 350;
  if (best && inReach(best)) { tap = null; return use(best); }
  const route = world.route(player.x, player.y, ...at);
  if (!route || !route.length) return;
  const long = route.reduce((s, q, k) => s + Math.hypot(q[0] - (k ? route[k - 1][0] : player.x), q[1] - (k ? route[k - 1][1] : player.y)), 0);
  tap = { route, thing: best, run: quick || long > MOVE.tapRun, when: now, stuck: 0 };
  marker = { x: route[route.length - 1][0], y: route[route.length - 1][1], t: 0 };
}
function standBy(t) { // in front of people, on the side the player is coming from
  const [x, y] = t.at(), a = Math.atan2(player.y - y, player.x - x);
  return [x + Math.cos(a) * 1.15, y + Math.sin(a) * 1.15];
}
const reachOf = t => { const [x, y] = t.at(); return Math.hypot(player.x - x, player.y - y); };
const inReach = t => reachOf(t) < t.r + .05;
function use(t) {
  if (player.job || !story.available(t)) return;
  story.S.idle = 0;
  const [x, y] = t.at();
  player.face = Math.atan2(y - player.y, x - player.x);
  if (t.person) { const p = people[t.person]; if (!p.goal) p.face = Math.atan2(player.y - p.y, player.x - p.x); }
  cue('talk', t.id);
  t.act();
}
function act() {
  if (paused) return;
  if (talking()) return advance();
  if (control && near) use(near);
}
const input = makeInput(canvas, { onAct: act, onPause: () => setPaused(true), onTap: (px, py) => walkTo(px + R.view.x, py + R.view.y) });

let vx = 0, vy = 0;
function updatePlayer(dt) {
  if (!control) return;
  const locked = talking() || player.job, dir = locked ? null : input.direction();
  let wx = 0, wy = 0, running = false;
  if (dir) { tap = null; running = dir.run; wx = dir.x; wy = dir.y; }
  else if (tap && !locked) {
    let [tx, ty] = tap.route[0], d = Math.hypot(tx - player.x, ty - player.y);
    while (d < (tap.route.length > 1 ? .3 : .09) && tap.route.length) {
      tap.route.shift();
      if (!tap.route.length) break;
      [tx, ty] = tap.route[0]; d = Math.hypot(tx - player.x, ty - player.y);
    }
    if (!tap.route.length || tap.thing && !tap.thing.stand && inReach(tap.thing) && reachOf(tap.thing) < 1.25) { const t = tap.thing; tap = null; if (t && inReach(t)) use(t); }
    else { running = tap.run; const ease = tap.route.length === 1 ? Math.min(1, d / .35 + .25) : 1; wx = (tx - player.x) / d * ease; wy = (ty - player.y) / d * ease; }
  }
  const speed = running ? MOVE.run : MOVE.walk, k = Math.min(1, dt * MOVE.accel);
  vx += (wx * speed - vx) * k; vy += (wy * speed - vy) * k;
  if (locked) { vx *= .7; vy *= .7; }
  if (Math.hypot(vx, vy) < .06) vx = vy = 0;
  if (!world.free(player.x, player.y)) world.unstick(player, dt);
  const moved = vx || vy ? world.move(player, vx * dt, vy * dt) : 0;
  // at an open end of the world he says why he is not going further
  const end = (wx || wy) && moved < .4 * Math.hypot(vx, vy) * dt && scene.turnBack(player.x, player.y);
  if (end && time - turned > 9 && !speaker() && !story.busy()) { turned = time; say(LINES.turnBack[end], null, { auto: true }); }
  if (tap) { tap.stuck = moved < .2 * dt ? tap.stuck + dt : 0; if (tap.stuck > .4) tap = null; }
  const going = moved > .25 * dt;
  if (going) { player.face = null; turnTo(player, Math.atan2(vy, vx), dt * MOVE.turn); }
  else if (player.face != null) turnTo(player, player.face, dt * MOVE.turn);
  if (stride(player, moved, dt, going, running && going)) cue('footstep', { running, surface: player.y > .4 && player.y < 4 ? 'road' : 'earth' });
  if (going || wx || wy) idle = 0;
}
function pose(p, dt) {
  const go = (key, to, rate) => { p[key] += (to - p[key]) * Math.min(1, dt * rate); if (Math.abs(p[key]) < .004) p[key] = 0; };
  go('crouch', p.job === 'crouch' ? 1 : p.stoop || 0, 9); go('reach', p.job ? 1 : p.stoop ? .9 : 0, 10);
}
function update(dt) {
  time += dt; idle += dt;
  updateBus(dt);
  world.extra.length = 0;
  if (bus && bus.solid) world.extra.push(bus.solid);
  for (const p of [people.kavya, people.amma, people.potWoman]) world.extra.push({ x: p.x, y: p.y, r: .22 });
  updatePlayer(dt); story.update(dt); tickDialogue(dt);
  camera.update(dt, player, story.focus(), talking() ? ui.box.offsetHeight / unit : 0);
  const said = speaker(), names = SPEAKERS;
  for (const [id, p] of Object.entries(people)) {
    if (id !== 'kavya' && p.face != null) turnTo(p, p.face, dt * 6);
    p.talk += ((said === names[id] ? 1 : 0) - p.talk) * Math.min(1, dt * 8);
    pose(p, dt);
  }
  // the woman by the queue stoops now and then to straighten a pot; the tea seller stirs
  if (!calm.matches) { people.potWoman.stoop = Math.sin(time * .55) > .45 ? .75 : 0; people.teaSeller.reach = Math.sin(time * .8) > .2 ? .8 : 0; }
  player.talk += ((said === SPEAKERS.vinay ? .6 : 0) - player.talk) * Math.min(1, dt * 8);
  pose(player, dt);
  for (const b of birds) {
    const close = Math.hypot(player.x - b.x, player.y - b.y) < 1.7 || bus && Math.abs(bus.y - b.y) < 2 && bus.x < b.x + 2 && bus.x + 6 > b.x;
    if (!b.fly && close && !b.gone) b.fly = Math.atan2(b.y - player.y, b.x - player.x) || .1;
    if (b.fly) { b.x += Math.cos(b.fly) * dt * 4; b.y += Math.sin(b.fly) * dt * 4 - dt * 2; b.z += dt * 4.5; if (b.z > 14) { b.fly = 0; b.gone = 14; } }
    else if (b.gone && (b.gone -= dt) <= 0) { b.gone = 0; [b.x, b.y] = b.home; b.z = 0; }
  }
  if (marker && (marker.t += dt) > .5) marker = null;
  near = null;
  if (control && !talking() && !player.job) {
    let bd = 9;
    for (const t of story.things) if (story.available(t) && inReach(t)) { const d = reachOf(t) / t.r; if (d < bd) { bd = d; near = t; } }
  }
}

/* ---------- drawing ---------- */
const INK = R.rgb(44, 32, 48), GOLD = R.rgb(255, 206, 84), CREAM = R.rgb(255, 250, 236);
function draw(dt) {
  ambientClock += dt;
  const v = R.view;
  if (camera.apply() || ambientClock >= 1 / TIMING.ambientFps) {
    ambientClock = 0; scene.ensure(v.x - 16, v.y - 16, v.x + v.w + 16, v.y + v.h + 16);
    scene.drawAmbient(story.S.view, calm.matches ? 1.2 : time, [scene.heroAt(player), ...(story.S.step === 'under' ? [scene.heroAt(people.kavya)] : [])]);
  }
  const t = calm.matches ? 1.2 : time, S = story.S;
  R.beginActors();
  R.asActor(1, () => {
    for (const p of Object.values(people)) if (scene.visible(p.x, p.y)) drawPerson(p, t);
    scene.drawBoard(S.angle * Math.PI / 2); scene.drawChoke(S.chokeLeft); scene.drawReed(t); scene.drawValve(S.valve * 4);
    if (S.chokeLeft < .5) scene.drawClearedLeaves();
    if (S.tapOn) scene.drawSpout(t);
    if (S.boat.seen) { const b = S.boat, still = calm.matches ? 0 : Math.sin(time * 3); paperBoat(b.x, b.y, -.17 + still * .025 - (b.mode === 'sink' ? b.t * .25 : 0), b.yaw + (b.mode === 'reed' ? still * .12 : 0), still * .1); }
    for (const b of birds) if (!b.gone) scene.drawBird(b, t);
    if (bus) scene.drawBus(bus);
  });
  if (!bus || bus.phase !== 'arrive') R.asActor(control ? 2 : 1, () => drawPerson(player, t));
  R.endActors();
  if (marker) { // a small ring where the tap landed
    const p = R.project(marker.x, marker.y, 0), r = 6 - marker.t * 7;
    for (let a = 0; a < 6.283; a += .2) R.dot(p.sx + Math.cos(a) * r, p.sy + Math.sin(a) * r * .5, CREAM);
  }
  // after a quiet spell, one small sign over the thing worth trying
  const hint = control && !talking() && !story.busy() && idle > TIMING.hintAfter && story.things.find(q => q.id === story.hint());
  if (hint && hint !== near) sign(hint);
  R.present(ctx);
  if (near && !paused) { // above the object, and above Vinay's head too when the label would reach across it
    const [x, y, z] = near.at(), p = R.project(x, y, z), head = R.project(player.x, player.y, 3.8), half = ui.prompt.offsetWidth / 2 / unit + 7;
    const top = Math.min(p.sy, Math.abs(head.sx - p.sx) < half ? head.sy : 1e9);
    setPrompt(near.label(), left + (p.sx - v.x) * unit, (top - v.y) * unit - 4);
  } else setPrompt(null);
}
function sign(t) {
  const [x, y, z] = t.at(), p = R.project(x, y, z + .3), by = calm.matches ? 0 : Math.floor(time * 2.5) % 2;
  ['...#...', '..#o#..', '.#ooo#.', '#ooooo#', '.#ooo#.', '..#o#..', '...#...'].forEach((row, j) => [...row].forEach((c, i) => { if (c !== '.') R.dot(p.sx - 3 + i, p.sy - 8 + j - by, c === '#' ? INK : GOLD); }));
}
let left = 0;
function fit() { // the canvas always covers the window; a part-pixel of overhang is split between the two sides
  const f = viewFor(innerWidth, innerHeight, window.devicePixelRatio || 1);
  R.resize(f.w, f.h); unit = f.unit; left = f.left;
  canvas.width = f.w; canvas.height = f.h; // clears it, so draw again at once
  Object.assign(canvas.style, { width: f.w * unit + 'px', height: f.h * unit + 'px', left: left + 'px' });
  if (player) { camera.snap(player); ambientClock = 1; draw(0); }
}

/* ---------- menus ---------- */
function setPaused(on) {
  paused = on; input.release();
  if (on) { if (!ui.pause.open) ui.pause.showModal(); } else if (ui.pause.open) ui.pause.close();
}
function showEnd() { endShown = true; paused = true; input.release(); ui.end.showModal(); }
document.getElementById('pause').addEventListener('click', () => setPaused(true));
document.getElementById('resume').addEventListener('click', () => setPaused(false));
for (const id of ['restart', 'again']) document.getElementById(id).addEventListener('click', () => { ui.pause.close(); ui.end.close(); start(true); paused = false; canvas.focus(); });
document.getElementById('stay').addEventListener('click', () => ui.end.close());
for (const d of [ui.pause, ui.end]) d.addEventListener('close', () => { paused = false; canvas.focus({ preventScroll: true }); });
ui.prompt.addEventListener('click', act);
ui.box.addEventListener('click', () => { if (talking()) advance(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && control && !endShown) setPaused(true); });
addEventListener('resize', fit);

/* ---------- boot ---------- */
scene.begin();
fit();
const t0 = performance.now();
start(false);
camera.apply(); { const v = R.view; scene.ensure(v.x - 16, v.y - 16, v.x + v.w + 16, v.y + v.h + 16); }
stats.bake = performance.now() - t0; draw(0);
let baking = true, waited = 0;
let last = performance.now(), frozen = false;
function frame(now) {
  requestAnimationFrame(frame);
  if (frozen) return;
  const gap = now - last, begin = performance.now(); last = now;
  if (!paused) { update(Math.min(TIMING.maxStep, gap / 1000)); draw(Math.min(TIMING.maxStep, gap / 1000)); }
  // the rest of the country is baked in whatever time this frame has left over
  const spare = 11 - (performance.now() - begin);
  if (baking && (spare > 4 || ++waited > 6)) { waited = 0; const c = camera.centre(); baking = scene.bakeMore(c.x, c.y, Math.min(4, spare)); if (!baking) stats.whole = performance.now(); }
  if (stats.on) { stats.frames.push(gap); stats.work.push(performance.now() - begin); }
}
requestAnimationFrame(frame);
canvas.focus({ preventScroll: true });
stats.ready = performance.now();
document.documentElement.dataset.ready = '1';
// a handle for the automated tests, only with ?test in the address
if (query.has('test')) window.__koneru = {
  stats, R, scene, camera, get baking() { return baking; }, use: id => use(story.things.find(t => t.id === id)),
  get player() { return player; }, get story() { return story; }, get people() { return people; }, get world() { return world; }, get bus() { return bus; }, get near() { return near && near.id; }, get control() { return control; }, get paused() { return paused; }, talking, advance,
  freeze(on = true) { frozen = on; last = performance.now(); },
  step(seconds, dt = 1 / 60) { for (let t = 0; t < seconds; t += dt) update(dt); ambientClock = 1; draw(dt); },
  // where a point in the world is on the page, for real clicks
  toPage(x, y, z = 0) { const p = R.project(x, y, z), r = canvas.getBoundingClientRect(), v = R.view; return [r.left + (p.sx - v.x) / v.w * r.width, r.top + (p.sy - v.y) / v.h * r.height]; },
};

// A painted place that Vinay walks about in: one picture, the pieces of it that stand in front of him, and a map of where he may go.
// The rest of the game does not know the difference. The ground of the world is laid over the picture, so that saves, reach, help,
// the camera and clicks work as everywhere else; only walking and drawing are done here. Lengths in this file are pixels of the
// picture, two of them to a game pixel. The pictures are made by tools/rooms.py. See docs/CHAPTER-ONE.md
import * as R from '../renderer.js';
import { cue } from '../audio.js';
import { picture } from './pictures.js';

const W = 1280, H = 720, HOME = 'assets/illustrated/chapter-one/';
// pixels a second across, and how much slower up and down. A walk covers 56 pixels in eight frames, along the way he faces
const PACE = 91, RUN = 146, DEEP = .75, CYCLE = 56, CELL = [96, 128], FOOT = [48, 116], S = 20, R2 = Math.SQRT2, SIN = .5;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// between the picture and the ground of the world. The corner of the picture is pixel (0, 0), whatever is being drawn
export const pin = (x, y) => { const u = (x - 360) / S, v = (y - 306) / (S * SIN); return [(u + v) / R2, (v - u) / R2]; };
export const spot = (x, y) => [360 + (x - y) / R2 * S, 306 + (x + y) / R2 * S * SIN];
const HIS = ['right', 'towards', 'away'].flatMap(d => ['walk-' + d, 'stand-' + d]).concat('clear');
let him = null; // his pictures, the same everywhere
const read = i => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0); return g.getImageData(0, 0, i.width, i.height).data; };
let about = null; const layersOf = () => about = about || picture.json(HOME + 'layers.json').catch(e => { about = null; throw e; });

// d: { id, entries: { name: [x, y, facing] }, ways: [{ on(x, y), to, entry }], people: { id: [look, x, y, picture, flipped] }, more: [pictures], solids(S), paint(g, S, t, more), things(S, t, more), stone(x, y), turnBack(x, y) }
export function makeRoom(d) {
  let state = 'idle', art = null, mask = null, light = null, failedAt = 0, promise = null; const pose = { dir: 'side', left: false, gone: 14, moving: false, sun: 1, act: -1 }, extra = [];
  const load = () => {
    if (state === 'ready' || state === 'loading' || state === 'failed' && performance.now() - failedAt < 3000) return promise; state = 'loading';
    return promise = (async () => {
      const base = HOME + d.id + '/', [rows, ground, front, walk, vinay, ...rest] = await Promise.all([layersOf(), picture(base + 'ground.webp'), picture(base + 'front.webp'), picture(base + 'walk.png'), him || Promise.all(HIS.map(n => picture(HOME + 'people/vinay-' + n + '.webp'))), ...(d.more || []).map(n => picture(HOME + (n.includes('/') ? n : d.id + '/' + n) + '.webp'))]);
      him = vinay; art = { ground, front, rows: rows[d.id], more: Object.fromEntries((d.more || []).map((n, k) => [n.split('/').pop(), rest[k]])) }; mask = read(walk); light = read(ground); state = 'ready';
    })().catch(e => { state = 'failed'; failedAt = performance.now(); room.why = String(e && e.message || e); });
  };
  const seen = i => mask[i] > 0 || mask[i + 1] > 0;
  const open = (x, y) => { x = Math.floor(x); y = Math.floor(y); if (!mask || x < 0 || y < 0 || x >= W || y >= H || !seen((y * W + x) * 4)) return false; for (const s of extra) if (s[4] ? Math.abs(x - s[0]) < s[2] && Math.abs(y - s[1]) < s[3] : ((x - s[0]) / s[2]) ** 2 + ((y - s[1]) / s[3]) ** 2 < 1) return false; return true; };
  const roomy = (x, y) => open(x - 3, y) && open(x + 3, y) && open(x, y - 2) && open(x, y + 2); // a little clear of every corner
  // the way to a spot: the shortest over squares of four pixels, then pulled straight
  function route(x0, y0, tx, ty) {
    const Q = 4, w = W / Q, h = H / Q, at = (x, y) => y * w + x, fine = new Uint8Array(w * h), ok = (x, y) => { if (x < 0 || y < 0 || x >= w || y >= h) return false; const k = at(x, y); if (!fine[k]) fine[k] = roomy(x * Q + 2, y * Q + 2) ? 2 : 1; return fine[k] === 2; };
    const nearest = (x, y) => { x = clamp(Math.floor(x / Q), 0, w - 1); y = clamp(Math.floor(y / Q), 0, h - 1); if (ok(x, y)) return [x, y]; let best = 1e9, to = null; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const far = (i - x) ** 2 + (j - y) ** 2; if (far < best && ok(i, j)) { best = far; to = [i, j]; } } return to; };
    const go = nearest(tx, ty), me = nearest(x0, y0); if (!go || !me) return null; const [gx, gy] = go, [sx, sy] = me;
    const from = new Int32Array(w * h).fill(-1), cost = new Float64Array(w * h).fill(1e9), heap = [[0, sx, sy]]; cost[at(sx, sy)] = 0; // the least first
    const push = q => { let i = heap.length; heap.push(q); while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
    const pop = () => { const top = heap[0], end = heap.pop(); if (heap.length) { heap[0] = end; let i = 0; for (;;) { let c = i * 2 + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[i][0] <= heap[c][0]) break; [heap[c], heap[i]] = [heap[i], heap[c]]; i = c; } } return top; };
    while (heap.length) { const [c, x, y] = pop(); if (x === gx && y === gy) break; if (c > cost[at(x, y)]) continue;
      for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { if (!i && !j || !ok(x + i, y + j) || !ok(x + i, y) || !ok(x, y + j)) continue; const far = c + Math.hypot(i, j / DEEP), k = at(x + i, y + j); if (far < cost[k]) { cost[k] = far; from[k] = at(x, y); push([far, x + i, y + j]); } } }
    let k = at(gx, gy); if (cost[k] > 1e8) return null; const cells = []; for (; k !== at(sx, sy) && k >= 0; k = from[k]) cells.unshift([k % w * Q + 2, Math.floor(k / w) * Q + 2]);
    const clear = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])); for (let i = 0; i <= n; i++) if (!roomy(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; };
    const out = []; let here = [x0, y0]; for (let i = 0; i < cells.length;) { let j = cells.length - 1; while (j > i && !clear(here, cells[j])) j--; out.push(here = cells[j]); i = j + 1; } return out.length ? out : null;
  }
  // the way he goes on the picture. He keeps the facing he has until the other is clearly nearer, and keeps his stride through a turn
  function face(dx, dy) { const steep = Math.abs(dy) * DEEP / (Math.abs(dx) + 1e-6); pose.dir = steep < (pose.dir === 'side' ? 1.15 : .85) ? 'side' : dy > 0 ? 'down' : 'up'; if (pose.dir === 'side') pose.left = dx < 0; }
  // one step the way he wants to go, along the edge of whatever is in the way. Gives back how far he got, on the ground of the world
  function step(p, dx, dy, running, dt, ease = 1) {
    const far = Math.hypot(dx, dy), was = pose.moving; pose.moving = false; if (!far) return 0; dx /= far; dy /= far; face(dx, dy);
    const go = (running ? RUN : PACE) * dt * ease, [x0, y0] = spot(p.x, p.y); let x = x0, y = y0; const nx = x + dx * go, ny = y + dy * go * DEEP;
    if (open(nx, ny)) { x = nx; y = ny; } else if (dx && open(nx, y)) x = nx; else if (dy && open(x, ny)) y = ny;
    else for (const s of [1, -1]) { const qx = x + (dx * .6 - dy * .8 * s) * go * .6, qy = y + (dy * .6 + dx * .8 * s) * go * .6 * DEEP; if (open(qx, qy)) { x = qx; y = qy; break; } } // a slanting edge
    if (x === x0 && y === y0) round: for (let k = 1; k < 9; k++) for (const s of [1, -1]) { // a corner in the way, a few pixels wide: he goes round it
      const ax = -dy * s, ay = dx * s; if (open(x + ax * k + dx * 4, y + ay * k + dy * 4) && open(x + ax * k, y + ay * k) && open(x + ax * go * .7, y + ay * go * .7)) { x += ax * go * .7; y += ay * go * .7; break round; } }
    const did = Math.hypot(x - x0, (y - y0) / DEEP); pose.moving = did > go * .12; if (!pose.moving) return 0; if (!was) pose.gone = CYCLE * 2 / 8; // he sets off with his feet together
    const old = pose.gone; pose.gone += Math.abs(pose.dir === 'side' ? x - x0 : y - y0); if (Math.floor(old / 28) !== Math.floor(pose.gone / 28)) cue('footstep', { surface: d.stone && d.stone(x, y) ? 'stone' : 'earth', running });
    const [wx, wy] = pin(x, y), got = Math.hypot(wx - p.x, wy - p.y); p.x = wx; p.y = wy; return got;
  }
  const world = {
    extra, pin, // things that stand in the way for now: [x, y, half its width, half its depth, square]
    free: (x, y) => open(...spot(x, y)), unstick(p) { const at = spot(p.x, p.y), to = route(...at, ...at); if (to) [p.x, p.y] = pin(...to[to.length - 1]); },
    route(x, y, tx, ty) { const all = route(...spot(x, y), ...spot(tx, ty)); return all && all.map(q => pin(...q)); }, step,
    // where he is going, from the ground of the world to the picture
    onPicture: (x, y, keys) => keys ? [x - y, x + y] : [x - y, (x + y) * SIN / DEEP],
  };

  /* ---------- drawing ---------- */
  const bright = (x, y) => { let s = 0, n = 0; for (let j = -4; j <= 4; j += 2) for (let i = -10; i <= 10; i += 2) { const k = (clamp(Math.floor(y + j), 0, H - 1) * W + clamp(Math.floor(x + i), 0, W - 1)) * 4; s += light[k] * .3 + light[k + 1] * .59 + light[k + 2] * .11; n++; } return clamp((s / n - 45) / 50, 0, 1); };
  function shadow(g, x, y, sun, wide = 1) { const ink = [19 + 53 * sun, 26 + 10 * sun, 40 - 10 * sun].map(Math.round), a = .22 + .11 * sun; for (const [rx, ry, v] of [[22 * wide, 7, .5], [17 * wide, 5, .6]]) { g.fillStyle = `rgba(${ink},${a * v})`; for (let j = -ry; j <= ry; j++) { const w = Math.round(rx * Math.sqrt(1 - (j / (ry + .5)) ** 2)); g.fillRect(x - w, y - 1 + j, w * 2, 1); } } }
  function drawHim(g, p) {
    const [px, py] = spot(p.x, p.y), x = Math.round(px), y = Math.round(py); pose.sun += (bright(x, y) - pose.sun) * .12; shadow(g, x, y, pose.sun);
    const k = pose.dir === 'side' ? 0 : pose.dir === 'down' ? 2 : 4, act = pose.act >= 0, pic = act ? him[6] : him[k + (pose.moving ? 0 : 1)], n = act ? pose.act : pose.moving ? Math.floor(pose.gone / CYCLE * 8) % 8 : 0, flip = !act && pose.dir === 'side' && pose.left;
    g.save(); g.translate(flip ? x + 1 : x, y); if (flip) g.scale(-1, 1); g.drawImage(pic, n * CELL[0], 0, ...CELL, -FOOT[0], -FOOT[1], ...CELL); g.restore(); // turned about his foot
  }
  function draw(g, S, t, player, people) {
    const v = R.view; g.imageSmoothingEnabled = false; g.setTransform(1, 0, 0, 1, -v.x, -v.y); g.drawImage(art.ground, 0, 0); if (d.paint) d.paint(g, S, t, art.more);
    const list = art.rows.map(([, x, y, w, h, sx, sy, base]) => [base, () => g.drawImage(art.front, sx, sy, w, h, x, y, w, h)]);
    for (const [base, put] of d.things ? d.things(g, S, t, art.more, shadow) : []) list.push([base, put]);
    for (const id in people) { const [, , , name, back] = d.people[id], p = people[id], [x, y] = spot(p.x, p.y).map(Math.round), i = art.more[name], [hx] = spot(player.x, player.y), flip = Math.abs(hx - x) < 170 && Math.abs(hx - x) > 12 ? hx < x : !!back; list.push([y, () => { shadow(g, x, y, bright(x, y), i.width > 50 ? 1.4 : 1); g.save(); g.translate(flip ? x + 1 : x, y + 3); if (flip) g.scale(-1, 1); g.drawImage(i, -(i.width >> 1), -i.height); g.restore(); }]); }
    list.push([spot(player.x, player.y)[1] + .01, () => drawHim(g, player)]); list.sort((a, b) => a[0] - b[0]); for (const q of list) q[1](); g.setTransform(1, 0, 0, 1, 0, 0);
  }
  const room = {
    painted: true, spot, load, get state() { return state; }, why: null, world, pose, draw, d, get art() { return art; }, unload() { state = 'idle'; art = mask = light = null; },
    LOW: 1.4, MOST: { w: 480, h: 356 }, // how high the camera looks, in steps; the most of the picture that a window may show, in game pixels
    ENTRIES: Object.fromEntries(Object.entries(d.entries).map(([k, [x, y, f]]) => { const [a, b] = pin(x, y); return [k, { x: a, y: b, yaw: 0, facing: f }]; })), RECT: { x0: -30, y0: -30, w: W + 60, h: H + 60 },
    enter(player, entry) { const at = entry && d.entries[entry]; Object.assign(pose, { dir: 'side', left: false, moving: false, act: -1, gone: 14 }); if (at) Object.assign(pose, { dir: at[2] === 'left' || at[2] === 'right' ? 'side' : at[2], left: at[2] === 'left' }); player.low = room.LOW; },
    solidsNow(S) { extra.length = 0; for (const id in d.people) extra.push([d.people[id][1], d.people[id][2], 24, 9]); if (d.solids) extra.push(...d.solids(S)); },
    turn(yaw) { face(...world.onPicture(Math.cos(yaw), Math.sin(yaw))); }, // he looks at something without going there
    way(p) { const [x, y] = spot(p.x, p.y); return d.ways.find(w => w.on(x, y)) || null; },
    turnBack: (x, y) => d.turnBack ? d.turnBack(...spot(x, y)) : null, still: () => { pose.moving = false; },
  };
  return room;
}

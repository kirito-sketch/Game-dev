// A granite hall under the hill, made from a plan: paving, two walls at the back, arches, pillars, moonlight, and channels with
// their gates. The Dry Passage was built by hand; every hall after it is one of these. How water behaves is in water.js.
import { PALETTE as C, PEOPLE } from './config.js';
import * as R from './renderer.js';
import { LOOK } from './look.js';
import * as L from './countryside.js';
import * as N from './night.js';
import * as T from './terrain.js';
import * as FX from './effects.js';
import * as W from './waterworks.js';
import { newPerson } from './characters.js';
import { makeStage } from './stage.js';
import { lay, STEPS } from './look/light.js';
import { makeWater, makeFord, KINDS, BRIM } from './water.js';
import { GRANITE, DARK, MOSS, LIME, HILL, wall, archway, surround, pillar, roots } from './granite.js';
import { print } from './scenes/cave.js';
const { noise, hash, clamp } = R, MOON = [.74, .9, 1.16];
export const circle = (x, y, r, id) => ({ x, y, r, id }), box = (x0, y0, x1, y1, id) => ({ x0, y0, x1, y1, id });
export const lampAt = (x, y, z, r, mul) => { const p = R.project(x, y, z); return { x: p.sx, y: p.sy, r, mul }; };

// room: [x0, y0, x1, y1]. doors: [{ side: 'x' or 'y', a0, a1, h }], arches in the west and north walls. holes: [[x, z]], where the moon gets in.
// wheels: { gate: [x, y] }. more: { baked(stage), solid, draw(S, t, still), over(S, t, you), ambient(t), light(S, t), top(x, y, e, fine, ix, iy), way(x, y), crossings, sights }
export function makeHall({ room, plan, rect = { x: -260, y: -200, w: 880, h: 660 }, doors = [], holes = [], pillars = [], hangs = [], root = [], rocks = [], wheels = {}, more = {}, entries, hers = {}, her = true, grade = [.31, .35, .58], high = 3.5, lime = 0 }) {
  const [x0, y0, x1, y1] = room, net = makeWater(plan), bed = W.makeBed(net, rect), ford = makeFord(net, more.crossings || []), most = Math.max(...net.cells.map(c => KINDS[c.kind].depth)), inside = (x, y) => x > x0 && x < x1 && y > y0 && y < y1;
  const arches = side => doors.filter(d => d.side === side).map(d => archway(d.a0, d.a1, d.h || 2.35)), inY = arches('y'), inX = arches('x');
  // where a channel goes in or out through a wall: [across, half its width]
  const ends = plan.channels, slots = { y: [], x: [] }; for (const id in ends) { const { path, width } = ends[id]; for (const p of [path[0], path[path.length - 1]]) { if (p[1] < y0 + .1) slots.y.push([p[0], width / 2]); if (p[0] < x0 + .1) slots.x.push([p[1], width / 2]); } }
  const slot = side => (a, z) => slots[side].some(([m, w]) => Math.abs(a - m) < w && z < .6), sy = slot('y'), sx = slot('x');
  const inYs = (a, z) => holes.some(([x, h]) => Math.abs(a - x) < .3 && Math.abs(z - h) < .24) || inY.some(f => f(a, z)) || sy(a, z), inXs = (a, z) => inX.some(f => f(a, z)) || sx(a, z);
  const wide = (list, q, z) => list.some(d => z < (d.h || 2.35) + .5 && Math.abs(q - (d.a0 + d.a1) / 2) < (d.a1 - d.a0) / 2 + .4), on = { on: bed.wet, light: W.TONES };
  const colliders = [
    ...Object.entries(wheels).map(([id, [x, y]]) => circle(x, y, .22, id)), ...pillars.map(([x, y]) => box(x - .5, y - .5, x + .5, y + .5, 'pillar')), ...rocks.map(([x, y, k]) => circle(x, y, k * 1.1, 'rock')),
    ...net.doors.flatMap(g => g.ways.flatMap(w => { const r = w.half + .16, across = Math.abs(w.dx) > Math.abs(w.dy); return [-1, 1].map(s => circle(across ? w.x : w.x + s * r, across ? w.y + s * r : w.y, .2, 'post')).concat(across ? box(w.x - .04, w.y - r, w.x + .04, w.y + r, 'gate') : box(w.x - r, w.y - .04, w.x + r, w.y + .04, 'gate')); })), ...(more.solid || [])];
  const hall = {
    net, bed, ford, room, sights: more.sights || [], colliders,
    open() {
      bed.fresh();
      const stage = makeStage({ rect, lit: lay({ steps: STEPS.HALL, up: .1, pools: [...more.pools || [], ...Object.values(wheels).map(([x, y]) => [x, y, 3, 2.6]), ...doors.map(d => d.side === 'y' ? [(d.a0 + d.a1) / 2, y0 + 1, 3, 3] : [x0 + 1, (d.a0 + d.a1) / 2, 3, 3]), ...net.doors.flatMap(g => g.ways.map(w => [w.x, w.y, 3, 2.6]))] }),
        ground: T.carved({ deep: bed.deep, max: most, near: bed.near,
          top: (stage, x, y, ix, iy, fine) => {
            if (!inside(x, y)) return LOOK.art && LOOK.art.beyond ? LOOK.art.beyond(x, y, ix, iy, room) : T.mix(DARK, .8 + noise(x * .5, y * .5) * .32 + (fine - .5) * .12, ix, iy);
            bed.note(ix, iy, x, y, 0); const e = bed.off(x, y); if (more.top) { const c = more.top(x, y, e, fine, ix, iy); if (c) return c; }
            const s = T.slab(x, y, 1.3, 1.9), n = noise(x * 1.1 + 4, y * 1.1);
            if (e < 1.1 && e > .16 && n + (1.1 - e) * .3 > .9) return LOOK.art && LOOK.art.moss ? LOOK.art.moss(x, y, T.mix(GRANITE, .82 + (noise(x * .8, y * .8) - .5) * .2, ix, iy)) : T.mix(MOSS, .78 + fine * .32, ix, iy);
            if (lime && e > .2 && e < .62 && noise(x * .9, y * 2.4) > .72 - lime * .3 + (e - .2) * .5) return T.mix(LIME, .74 + (fine - .5) * .1, ix, iy);
            return T.mix(GRANITE, (e < .2 ? 1 : .82 - s.dark) + (hash(s.col, s.row) - .5) * .1 + (noise(x * .8, y * .8) - .5) * .2 + (e >= .2 && e < .27 ? -.2 : 0) + (fine - .5) * .08, ix, iy);
          },
          cut: (px, py, h, steep, onX, ix, iy, fine) => { bed.note(ix, iy, px + h * R.SINK, py + h * R.SINK, h); return T.mix(GRANITE, (steep ? onX ? .44 : .62 : .58) + (noise(px * 3, py * 3) - .5) * .14 + (fine - .5) * .1, ix, iy); } }),
        place(stage) {
          const ny = doors.filter(d => d.side === 'y'), nx = doors.filter(d => d.side === 'x');
          for (let a = x0 - 8; a < x1 + 9; a += 2) stage.put(a, y0 - 9, a + 2, y0 + .3, 6, () => { T.rockFace('y', y0 - 1.3, a, a + 1.95, high + 1.1, 21, { c: HILL, back: 9, hole: (q, z) => wide(ny, q, z) || z < 1 && slots.y.some(([m, w]) => Math.abs(q - m) < w + .2) || holes.some(([x, h]) => Math.abs(q - x) < .5 && Math.abs(z - h) < .45) }); if (a + 2 > x0) wall('y', y0, Math.max(x0, a), Math.min(x1 + (LOOK.art && LOOK.art.beyond ? .1 : 2), a + 1.98), high, { hole: inYs, seed: 1 }); });
          for (let b = y0; b < y1; b += 2) stage.put(x0 - 8, b, x0 + .3, b + 2, 6, () => { T.rockFace('x', x0 - 1.2, b, Math.min(y1 + .3, b + 1.95), high + .9, 31, { c: HILL, back: 8, hole: (q, z) => wide(nx, q, z) || z < .8 && slots.x.some(([m, w]) => Math.abs(q - m) < w + .2) }); wall('x', x0, b, Math.min(y1, b + 1.98), high - .2, { hole: inXs, seed: 5 }); });
          for (const [x, z] of holes) stage.put(x - .5, y0 - .6, x + .5, y0 + .3, z + .5, () => { for (let a = -.3; a <= .3; a += .045) for (let q = -.24; q <= .24; q += .045) R.plot(x + a, y0 - .3, z + q, R.rgb(166, 196, 226)); R.box(x - .42, y0 - .05, z - .36, x + .42, y0 + .12, z - .25, C.granite, x); });
          for (const d of doors) { const h = d.h || 2.35; if (d.side === 'y') stage.put(d.a0 - .5, y0 - 1, d.a1 + .5, y0 + .3, h + .7, () => surround('y', y0, d.a0, d.a1, h)); else stage.put(x0 - 1, d.a0 - .5, x0 + .3, d.a1 + .5, h + .7, () => surround('x', x0, d.a0, d.a1, h)); }
          for (const [m, w] of slots.y) stage.put(m - w - .3, y0 - .5, m + w + .3, y0 + .4, 1, () => { for (let a = m - w; a < m + w; a += .045) for (let z = -.1; z < .6; z += .045) R.plot(a, y0 - .3, z, R.rgb(18, 26, 38)); R.box(m - w - .2, y0 - .1, .56, m + w + .2, y0 + .18, .8, C.granite, 3); });
          for (const [m, w] of slots.x) stage.put(x0 - .4, m - w - .3, x0 + .3, m + w + .3, 1, () => { for (let b = m - w; b < m + w; b += .045) for (let z = 0; z < .55; z += .045) R.plot(x0 - .3, b, z, R.rgb(18, 26, 38)); R.box(x0 - .1, m - w - .16, .52, x0 + .16, m + w + .16, .72, C.granite, 3); });
          if (root.length) stage.put(x0, y0, x1, y0 + 2.4, 4.5, () => roots(root, y0));
          for (const [x, y, h, r = .36] of pillars) stage.near(x, y, .7, h, () => pillar(x, y, h, r));
          for (const g of net.doors) for (const w of g.ways) stage.near(w.x, w.y, w.half + .5, 1.4, () => W.gateFrame(w));
          for (const id in wheels) stage.near(...wheels[id], .4, 1, () => W.wheelPost(...wheels[id]));
          for (let a = x0; a < x1; a += 1.5) if (bed.off(a + .7, y1 + .1) > .8 && !(more.gap && more.gap(a + .7, y1))) stage.put(a, y1, a + 1.4, y1 + .5, .5, () => R.box(a, y1 + .02, 0, a + 1.42, y1 + .4, .3, C.granite, a));
          for (let b = y0; b < y1; b += 1.5) if (bed.off(x1 + .1, b + .7) > .8 && !(more.gap && more.gap(x1, b + .7))) stage.put(x1, b, x1 + .5, b + 1.4, .5, () => R.box(x1 + .02, b, 0, x1 + .4, b + 1.42, .3, C.granite, b));
          for (const [x, y, k, n] of rocks) stage.near(x, y, 2.9 * k, 3.4 * k, () => L.boulders(x, y, k * .8, n));
          if (more.baked) more.baked(stage); if (LOOK.art && LOOK.art.round) LOOK.art.round(stage, room);
        } });
      return { stage, drawAmbient(view, t) { R.beginAmbient(); bed.draw(t); if (more.ambient) more.ambient(t, view); R.endAmbient(); } };
    },
    people: () => ({ ...(her ? { stranger: Object.assign(newPerson(PEOPLE.stranger, 0, 0, 0), { away: true }) } : {}), ...(more.people ? more.people() : {}) }),
    drawActors(S, t, still) {
      for (const g of net.doors) g.ways.forEach((w, k) => g.grate ? W.grate(w, g.at) : W.gateBoard(w, g.ways.length > 1 ? k ? g.at : 1 - g.at : g.at));
      for (const id in wheels) W.stoneWheel(...wheels[id], S.wheels && S.wheels[id] != null ? S.wheels[id] : net.gate(id) ? net.gate(id).at : 0);
      hangs.forEach(([a, b, z], k) => T.hanging(a, b, y0 + .16, z - 1.7, z, still ? 1 : t, 0, C.bark)); if (more.draw) more.draw(S, t, still);
    },
    over(S, t, v) {
      for (const d of net.drops) if (net.cells[d.a].z !== net.cells[d.b].z) W.pour(net, d.id, net.pours(d.id), t);
      W.shimmer(net, y0 + .04, x0, x1, 1.4, t);
      for (const q of S.marks) FX.splash(q.x, q.y, -BRIM, t - q.t, q.size, on); for (const q of S.rings || []) FX.ring(q.x, q.y, -BRIM, t - q.t, { life: 1.1, reach: .5, force: 1, seed: q.t, ...on }); for (const q of S.prints || []) print([q.x, q.y, q.yaw], q.n, t, clamp((9 - (t - q.t)) / 5, 0, .8));
      if (S.her && !S.her.p.away) bed.mirror(R.rider(0), S.her.p.x, S.her.p.y, S.her.bond, t); if (v) bed.mirror(R.rider(1), v.x, v.y, 1, t); if (more.over) more.over(S, t, v);
    },
    light(S, t) {
      const lamps = [...N.carried(S, t, 82), ...holes.map(([x]) => lampAt(x + .2, y0 + 1.9, .6, 66, MOON)), ...(more.lamps || []).map(l => lampAt(...l)), ...(more.light ? more.light(S, t) : [])], w = [.5, .84, .92];
      for (let i = 6; i < net.cells.length; i += 14) if (net.level[i] > .3) lamps.push(lampAt(net.cells[i].x, net.cells[i].y, 0, 40 * net.level[i], w));
      if (S.her && !S.her.p.away) lamps.push(lampAt(S.her.p.x, S.her.p.y, .9, 26, [.76, .94, 1.04]));
      R.grade(S.gloom ? grade.map((g, i) => g + (S.gloom[i] - g) * (S.dusk ?? 1)) : grade, lamps);
      for (const [x, z] of holes) FX.shaft([x, y0 - .1, z], [x + .5, y0 + 2.6, 0], 7, t, [.55, .95, 1.35], [206, 226, 255]); if (more.after) more.after(S, t);
      N.lanternFlame(S, t);
    },
    NIGHT: true, DUST: [128, 122, 132], underfoot: (x, y) => bed.wet(x, y) ? 'wet' : 'stone',
    inBounds: (x, y) => !ford.bars(x, y) && (x > x0 + .5 && x < x1 - .15 && y > y0 + .62 && y < y1 - .12 || !!more.way && more.way(x, y)),
    turnBack: (x, y) => y > y1 - .8 || x > x1 - .8 ? 'end' : null,
    GRID: { x: Math.floor(x0) - 1, y: Math.floor(y0) - 1, nx: Math.ceil(x1 - x0 + 3) * 4, ny: Math.ceil(y1 - y0 + 3) * 4 }, ENTRIES: entries, HERS: hers, WHEELS: wheels,
  };
  return hall;
}

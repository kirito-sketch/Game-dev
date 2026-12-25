// A test room of old waterworks: paving, two rock walls, channels cut from a plan, gates and wheels. Every lab is one of these.
import { PALETTE as C, PEOPLE } from '../config.js';
import * as R from '../renderer.js';
import * as T from '../terrain.js';
import * as N from '../night.js';
import * as FX from '../effects.js';
import * as W from '../waterworks.js';
import { makeStage } from '../stage.js';
import { makeWater, makeFord, KINDS, BRIM } from '../water.js';
import { newPerson } from '../characters.js';
import { print } from '../scenes/cave.js';
const { noise, clamp } = R, STONE = [150, 142, 146], MOSS = [52, 100, 70], RECT = { x: -240, y: -170, w: 860, h: 640 };

// room: [x0, y0, x1, y1]. wheels: { gate: [x, y] }. mouths: where springs come out of the far wall. more: { baked(stage), solid: [], draw(S, t) }
export function makeYard({ room, plan, wheels = {}, mouths = [], more = {}, start, her = null }) {
  const [x0, y0, x1, y1] = room, net = makeWater(plan), bed = W.makeBed(net, RECT), ford = makeFord(net, more.crossings || []), most = Math.max(...net.cells.map(c => KINDS[c.kind].depth)), inside = (x, y) => x > x0 && x < x1 && y > y0 && y < y1;
  const light = R.rgb, circle = (x, y, r, id) => ({ x, y, r, id });
  const colliders = [...Object.entries(wheels).map(([id, [x, y]]) => circle(x, y, .22, id)), ...net.doors.flatMap(g => g.ways.flatMap(w => { const r = w.half + .16, on = Math.abs(w.dx) > Math.abs(w.dy); return (w.z > 0 ? [] : [-1, 1]).map(s => circle(on ? w.x : w.x + s * r, on ? w.y + s * r : w.y, .2, 'post')).concat(w.z > 0 ? [] : on ? { x0: w.x - .04, x1: w.x + .04, y0: w.y - r, y1: w.y + r, id: 'gate' } : { x0: w.x - r, x1: w.x + r, y0: w.y - .04, y1: w.y + .04, id: 'gate' }); })), ...(more.solid || [])];
  const yard = {
    net, bed, room, ford, sights: more.sights || [],
    open() {
      bed.fresh();
      const stage = makeStage({ rect: RECT,
        ground: T.carved({ deep: bed.deep, max: most, near: bed.near,
          top: (stage, x, y, ix, iy, fine) => {
            if (!inside(x, y)) return T.mix([52, 46, 62], .85 + noise(x * .6, y * .6) * .3 + (fine - .5) * .14, ix, iy);
            bed.note(ix, iy, x, y, 0); const row = Math.floor(y / 1.2), u = x / 1.7 + row % 2 * .5, seam = Math.abs(y / 1.2 - Math.round(y / 1.2)) < .04 || Math.abs(u - Math.round(u)) < .028, e = bed.off(x, y);
            if (e > .3 && noise(x * 1.1 + 4, y * 1.1) > .85) return T.mix(MOSS, .8 + fine * .3, ix, iy);
            return T.mix(STONE, (e < .22 ? .98 : seam ? .62 : .84) + (noise(x * .8, y * .8) - .5) * .22 + (e >= .22 && e < .3 ? -.2 : 0) + (fine - .5) * .08, ix, iy); // a dressed edge along every channel
          },
          cut: (px, py, h, steep, onX, ix, iy, fine) => { bed.note(ix, iy, px + h * R.SINK, py + h * R.SINK, h); return T.mix(STONE, (steep ? onX ? .44 : .62 : .56) + (noise(px * 3, py * 3) - .5) * .12 + (fine - .5) * .1, ix, iy); } }),
        place(stage) {
          const gap = more.hole || (() => false);
          for (let a = x0 - 7; a < x1 + 9; a += 2) stage.put(a, y0 - 8, a + 2, y0 + 1.2, 5, () => T.rockFace('y', y0 - .5, a, a + 1.95, 3.5, 21, { c: STONE, back: 8, moss: .07, hole: gap }));
          for (let b = y0 - .5; b < y1; b += 2) stage.put(x0 - 7, b, x0 + 1.2, b + 2, 5, () => T.rockFace('x', x0 - .5, b, Math.min(y1 + .4, b + 1.95), 3.3, 31, { c: STONE, back: 7, moss: .06 }));
          for (let a = x0; a < x1; a += 1.5) if (bed.off(a + .7, y1 + .1) > .8) stage.put(a, y1, a + 1.4, y1 + .5, .5, () => R.box(a, y1 + .05, 0, a + 1.42, y1 + .4, .32, C.granite, a)); // a low kerb where the floor stops
          for (let b = y0; b < y1; b += 1.5) if (bed.off(x1 + .1, b + .7) > .8) stage.put(x1, b, x1 + .5, b + 1.4, .5, () => R.box(x1 + .05, b, 0, x1 + .4, b + 1.42, .32, C.granite, b));
          for (const [x, z] of mouths) stage.put(x - .6, y0 - .6, x + .6, y0 + .9, 2, () => W.mouth(x, y0 + .5, z));
          for (const g of net.doors) for (const w of g.ways) stage.near(w.x, w.y, w.half + .5, 1.4, () => W.gateFrame(w));
          for (const id in wheels) stage.near(...wheels[id], .4, 1, () => W.wheelPost(...wheels[id]));
          if (more.baked) more.baked(stage);
        } });
      return { stage, drawAmbient(view, t) { R.beginAmbient(); bed.draw(t); if (more.ambient) more.ambient(t); R.endAmbient(); } };
    },
    people: () => her ? { stranger: newPerson(PEOPLE.stranger, ...her) } : {},
    drawActors(S, t) { for (const g of net.doors) g.ways.forEach((w, k) => g.grate ? W.grate(w, g.at) : W.gateBoard(w, g.ways.length > 1 ? k ? g.at : 1 - g.at : g.at)); for (const id in wheels) W.ironWheel(...wheels[id], net.gate(id).at, id === 'turn'); if (more.draw) more.draw(S, t); },
    over(S, t, v) {
      for (const d of net.drops) if (net.cells[d.a].z !== net.cells[d.b].z) W.pour(net, d.id, net.pours(d.id), t);
      mouths.forEach(([x, z, id], k) => W.spring(x, y0 + .7, z, net.spring(id).on, t, k * 3));
      W.shimmer(net, y0 - .35, x0, x1, 1.6, t); const on = { on: bed.wet, light: W.TONES }; for (const q of S.marks) FX.splash(q.x, q.y, -BRIM, t - q.t, q.size, on); for (const q of S.rings) FX.ring(q.x, q.y, -BRIM, t - q.t, { life: 1.1, reach: .5, force: 1, seed: q.t, ...on });
      for (const q of S.prints) print([q.x, q.y, q.yaw], q.n, t, clamp((9 - (t - q.t)) / 5, 0, .8));
      if (S.arrows) for (let i = 2; i < net.cells.length; i += 4) { const c = net.cells[i]; if (net.level[i] < .3 || net.flow[i] < .3) continue; const [a, b] = net.way(i), u = t * 1.6 % 1 * .5 - .25; for (let q = 0; q < .3; q += .05) for (const s of [-1, 1]) FX.mote(c.x + a * (u - q) - b * q * s, c.y + b * (u - q) + a * q * s, .05, [255, 214, 100]); }
      const c = S.her; if (c) { bed.mirror(R.rider(0), c.p.x, c.p.y, c.bond, t); if (S.mind) mind(c, t); }
      if (v) bed.mirror(R.rider(1), v.x, v.y, 1, t); if (more.over) more.over(S, t);
    },
    light(S, t) {
      const at = (x, y, z, r, mul) => { const p = R.project(x, y, z); return { x: p.sx, y: p.sy, r, mul }; };
      R.grade([.6, .64, .82], [...N.carried(S, t, 78), ...mouths.map(([x]) => at(x, y0 + .8, .6, 52, [.74, .98, 1.06])), ...Object.values(wheels).map(([x, y]) => at(x, y, .8, 34, [1, .94, .82])), ...(S.her ? [at(S.her.p.x, S.her.p.y, .9, 25, [.8, .98, 1.08])] : []), ...(more.lamps || []).map(l => at(...l))]); N.lanternFlame(S, t);
    },
    DUST: [150, 146, 156], underfoot: (x, y) => bed.wet(x, y) ? 'wet' : 'stone', colliders,
    inBounds: (x, y) => !ford.bars(x, y) && (x > x0 + .55 && x < x1 - .1 && y > y0 + .6 && y < y1 - .1 || !!more.way && more.way(x, y)), turnBack: () => 'end',
    GRID: { x: Math.floor(x0), y: Math.floor(y0) - 2, nx: Math.ceil(x1 - x0 + 2) * 4, ny: Math.ceil(y1 - y0 + 4) * 4 }, ENTRIES: { door: start },
  };
  // for whoever is testing: the ground open to her, the way she means to go
  function mind(c, t) { const G = yard.GRID; for (let b = 0; b < G.ny; b += 2) for (let a = 0; a < G.nx; a += 2) { const x = G.x + a * .25, y = G.y + b * .25; if (inside(x, y) && c.canReach(x, y)) FX.mote(x, y, .02, [120, 230, 210], .8); } if (c.path) for (const [x, y] of c.path) for (let a = 0; a < 6.3; a += .7) FX.mote(x + Math.cos(a) * .15, y + Math.sin(a) * .15, .04, [255, 214, 100]); if (c.goal) for (let a = 0; a < 6.3; a += .4) FX.mote(c.goal.x + Math.cos(a) * .25, c.goal.y + Math.sin(a) * .25, .04, [255, 150, 90]); }
  return yard;
}

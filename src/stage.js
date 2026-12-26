// A place: a baked world in sections, the trees and grass that move in it, and nothing about what it depicts.
// makeStage({ rect, ground, place, clear }) -> ground(stage, x0, y0, x1, y1) paints the floor of a pixel rectangle,
// lit: pools of light and shade over it (look/light.js), clumped: the ground chooses its own patches of grass,
// place(stage) says what stands where, shade darkens every plant (a yard seen past a lit room), clear(x, y) keeps grass off a spot. Baking can run for a place not on show.
import { PALETTE as C, inSeason } from './config.js';
import { LOOK } from './look.js';
import * as R from './renderer.js';
import * as L from './countryside.js';
const { clamp, hash, rgb, bayerAt } = R;
const SIZE = { w: 50, h: 52 };

export function makeStage({ lit = null, clumped = false, rect, ground, place, clear, season = 'dry', shade: deep = null, around = fn => fn() }) {
  rect = { x: rect.x * R.FINE, y: rect.y * R.FINE, w: rect.w * R.FINE, h: rect.h * R.FINE }; // a place is measured in game pixels, whatever the picture is drawn in
  const objects = [], trees = [], sections = [], surface = R.surface(rect.x, rect.y, rect.w, rect.h);
  let tufts = null, tones = null, whole = false; const own = { id: LOOK.id, fine: LOOK.fine, grain: LOOK.grain, dither: LOOK.dither, dot: LOOK.dot, art: LOOK.art, light: LOOK.light }; if (!own.light) lit = null; // it stays in the look it was opened in
  const stage = {
    surface, trees, season, fine: R.FINE,
    enter(same) { R.enter(surface, same); },
    // each object says which part of the world it touches, so a section only draws what it needs, and only once
    put(x0, y0, x1, y1, h, draw) {
      let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
      for (const x of [x0, x1]) for (const y of [y0, y1]) for (const [px, py, pz] of [[x, y, 0], [x, y, h], [x + .95 * h, y - .3 * h, 0]]) { const p = R.project(px, py, pz); a = Math.min(a, p.sx); b = Math.min(b, p.sy); c = Math.max(c, p.sx); d = Math.max(d, p.sy); }
      objects.push({ box: [a - 9, b - 9, c + 9, d + 9], draw });
    },
    near: (x, y, r, h, draw) => stage.put(x - r, y - r, x + r, y + r, h, draw),
    plant(kind, x, y) { // a tree or bush: its trunk and shadow are baked, its leaves sway
      const [reach, height] = L.sizeOf(kind), dark = lit && lit.tree ? lit.tree(kind, x, y) : null, shade = dark || deep; const tree = L.placed(kind, x, y), low = shade && { ...tree.flat, c: tree.flat.c.map(c => rgb((c & 255) * shade[0], (c >> 8 & 255) * shade[1], (c >> 16 & 255) * shade[2])) }; trees.push(low ? { ...tree, flat: low } : tree);
      stage.near(x, y, reach, height, () => shade ? R.dim(shade, () => L.kindOf(kind).trunk(x, y)) : L.kindOf(kind).trunk(x, y));
    },
    tuft(ix, iy) { tufts.push([ix, iy]); },
    // everything touching this world-pixel box must exist now
    ensure(x0, y0, x1, y1) { const left = sections.filter(s => !s.done && s.x0 < x1 && s.x1 > x0 && s.y0 < y1 && s.y1 > y0); if (left.length) building(() => { for (const s of left) while (!advance(s)); }); },
    // spend a few spare milliseconds on the nearest unfinished section. False when the whole place is ready
    bakeMore(cx, cy, ms) {
      if (whole || (whole = sections.every(s => s.done))) return false;
      const t0 = performance.now(); let best = null, bd = 1e9, more = true;
      building(() => { do {
        if (!best || best.done) { best = null; bd = 1e9; for (const s of sections) if (!s.done) { const d = s.work ? -1 : Math.hypot((s.x0 + s.x1) / 2 - cx, (s.y0 + s.y1) / 2 - cy); if (d < bd) { bd = d; best = s; } } }
        if (!best) { more = false; return; }
        advance(best);
      } while (performance.now() - t0 < ms); });
      return more;
    },
    covers: (x0, y0, x1, y1) => sections.every(s => s.done || s.x0 >= x1 || s.x1 <= x0 || s.y0 >= y1 || s.y1 <= y0),
    drawGrass(t) {
      tones = tones || [C.dryGrass, [C.leafDeep, C.leafDeep, C.leafMid, C.leafMid, C.leafLight]].map(a => a.map(c => rgb(...c.map((v, k) => v * (deep ? deep[k] : 1)))));
      for (const s of sections) if (s.done && R.inView(s.x0 - 4, s.y0 - 6, s.x1 + 4, s.y1 + 2)) for (const b of s.blades) {
        const gust = Math.sin(t * .8 + b.phase) + .5 * Math.sin(t * 2.1 + b.phase * 2.3), tone = b.tone || tones[b.green ? 1 : 0];
        for (let k = 0; k <= b.h; k++) {
          const j = R.at(b.ix + Math.round(gust * .3 * k), b.iy - k);
          if (j >= 0 && R.zb[j] === R.groundZ[j]) R.pix[j] = tone[clamp(b.base + (k / LOOK.dot | 0), 0, 4)];
        }
      }
    },
    drawTrees(t, heroes = []) { for (const q of trees) if (R.inView(...q.box)) drawFoliage(q, t, heroes); },
  };
  function* build(s) {
    s.tufts = [];
    for (let y = s.y0; y < s.y1; y += 13) { tufts = s.tufts; ground(stage, s.x0, y, s.x1, Math.min(s.y1, y + 13)); yield; }
    for (const o of objects) if (!o.done && o.box[0] < s.x1 + 5 && o.box[2] > s.x0 - 5 && o.box[1] < s.y1 + 5 && o.box[3] > s.y0 - 5) { o.done = true; o.draw(); yield; }
    R.finishSection(s); if (lit) R.paintLight(lit.at, s); growGrass(s); s.done = true;
  }
  const advance = s => (s.work || (s.work = build(s))).next().done, building = fn => { R.into(surface); around(() => inSeason(season, () => R.wearing(own, fn))); };
  function growGrass(s) {
    for (const [ix, iy] of s.tufts) {
      const i = R.at(ix, iy);
      if (R.zb[i] !== R.groundZ[i] || hash(ix * 3, iy * 5) > (LOOK.dot > 1 ? .045 : .2)) continue;
      const g = R.unproject(ix, iy);
      if (clear && clear(g.x, g.y)) continue;
      if (LOOK.art && !clumped && !LOOK.art.grassy(g.x, g.y)) continue;
      s.blades.push({ ...(LOOK.art && { tone: LOOK.art.blade(lit, g.x, g.y, ix, iy, deep) }), ix, iy, h: (1 + (hash(ix, iy * 2) * 3.4 | 0)) * LOOK.dot, base: hash(ix, iy * 9) * 2 | 0, phase: ix * .11 + iy * .19, green: hash(ix * 7, iy) > .86 });
    }
    s.tufts = null;
  }
  for (let y = 0; y < rect.h; y += SIZE.h) for (let x = 0; x < rect.w; x += SIZE.w) sections.push({ x0: rect.x + x, y0: rect.y + y, x1: Math.min(rect.x + rect.w, rect.x + x + SIZE.w), y1: Math.min(rect.y + rect.h, rect.y + y + SIZE.h), done: false, work: null, blades: [] });
  R.into(surface); inSeason(season, () => { place(stage); if (LOOK.art && LOOK.art.dress) LOOK.art.dress(stage); });
  return stage;
}
export const heroAt = p => { const q = R.project(p.x, p.y, 1.3 + (p.low || 0)); return { sx: q.sx, sy: q.sy, d: q.d + .3 }; };
export const visible = (x, y, up = 30, wide = 26) => { const p = R.project(x, y, 0); return R.inView(p.sx - wide * R.FINE, p.sy - up * R.FINE, p.sx + wide * R.FINE, p.sy + 14 * R.FINE); };
// leaves in front of someone who matters part in a dithered window round them. heroes: [{ sx, sy, d }]
function drawFoliage(q, t, heroes) {
  const wide = LOOK.dot, mine = heroes.filter(h => h.sx > q.box[0] - 20 && h.sx < q.box[2] + 20 && h.sy > q.box[1] - 20 && h.sy < q.box[3] + 20), { pix, zb, W, H, X0, Y0 } = R, f = q.flat, { ix: fx, iy: fy, d: fd, c: fc, start } = f;
  const sway = (x, z, k) => (Math.sin(t * .8 + x * .5 + z * .6) + .5 * Math.sin(t * 2.1 + k * 1.7)) * clamp((z - .9) / 5, .1, 1);
  for (let n = 0; n < f.count; n++) {
    const reach = clamp((f.z[n] - .9) / 5, .1, 1), dx = q.dx + Math.round(sway(f.x[n] + q.x, f.z[n], f.k[n]) * (LOOK.art ? .55 : .8)) - X0, dy = q.dy + Math.round(Math.sin(t * 1.2 + f.y[n] + q.y + f.k[n]) * reach * .42) - Y0;
    const cx = f.sx[n] + dx, cy = f.sy[n] + dy;
    if (cx < -40 || cy < -40 || cx > W + 40 || cy > H + 40) continue;
    let part = null; for (const h of mine) if (Math.abs(cx + X0 - h.sx) < 60 * wide && Math.abs(cy + Y0 - h.sy) < 60 * wide) part = h;
    for (let o = start[n], e = start[n + 1]; o < e; o++) {
      const ix = fx[o] + dx, iy = fy[o] + dy;
      if (ix < 1 || iy < 1 || ix >= W - 1 || iy >= H - 1) continue;
      const i = iy * W + ix, d = fd[o] + q.dd;
      if (d <= zb[i]) continue;
      if (part && d > part.d && (ix + X0 - part.sx) ** 2 + ((iy + Y0 - part.sy) * .9) ** 2 < 460 * wide * wide * (.55 + bayerAt(ix + X0, iy + Y0))) continue;
      zb[i] = d; pix[i] = fc[o];
    }
  }
  if (q.shade) for (const l of q.shade) R.castShadow(l.x + sway(l.x, l.z, l.k) * .1, l.y, l.z, l.r);
}

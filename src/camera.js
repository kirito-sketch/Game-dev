// A gently following camera. It only ever slides: the angle and the scale are fixed.
import { VIEW, CAMERA as K } from './config.js';
import { LOOK } from './look.js';
import * as R from './renderer.js';
import { WORLD, clamp } from './renderer.js';

// how many game pixels fit the window, and how big one is. A game pixel is always a whole number of device pixels
export function viewFor(width, height, dpr, close = 1, most = VIEW.max) {
  const [phone, tablet] = VIEW.short, short = phone + (tablet - phone) * clamp((width - 430) / 390, 0, 1);
  const want = Math.min(height / VIEW.tall, width / short), least = Math.max(width / most.w, height / most.h);
  const k = Math.max(1, Math.round(want * close * dpr), Math.ceil(least * dpr - 1e-6)), unit = k / dpr;
  const w = Math.ceil(width / unit - 1e-6), h = Math.ceil(height / unit - 1e-6);
  return { w, h, unit, left: -Math.floor((w * unit - width) / 2 * dpr) / dpr };
}

const RIM = 15; // the hidden margin the renderer needs round the view
export function makeCamera(calm) {
  let x = 0, y = 0, hold = 0, lift = 0, px = 0, py = 0; // x, y: the centre, exactly
  // everything here is in game pixels, however finely the picture is drawn, so that every edition is framed the same
  const view = { get w() { return R.view.w / R.FINE; }, get h() { return R.view.h / R.FINE; } }, project = (x, y, z) => { const q = R.project(x, y, z); return { sx: q.sx / R.FINE, sy: q.sy / R.FINE }; };
  const rim = () => { const f = R.FINE; return { x: WORLD.x / f, y: WORLD.y / f, w: WORLD.w / f, h: WORLD.h / f }; };
  const at = p => { const q = project(p.x, p.y, K.head + (p.low || 0)); px = q.sx; py = q.sy; };
  const zone = (c, p, z) => clamp(c, p - z, p + z);
  const bound = () => {
    const w = rim(); x = clamp(x, w.x + RIM + view.w / 2, w.x + w.w - RIM - view.w / 2);
    y = clamp(y, w.y + RIM + view.h / 2, w.y + w.h - RIM - view.h / 2);
  };
  return {
    slide: { x: 0, y: 0 }, // the part of a pixel the finished picture is moved by
    snap(p) { at(p); if (LOOK.drive) LOOK.drive.snap(); x = px; y = py; hold = lift = 0; bound(); },
    // focus: a place in the world to share the view with, or null. covered: game pixels hidden by a dialogue box
    update(dt, p, focus, covered) {
      at(p);
      if (LOOK.drive) { [x, y] = LOOK.drive.move(dt, { x, y, px, py, focus: focus && project(focus[0], focus[1], .6), covered, w: view.w, h: view.h, calm: calm.matches, bound(a, b) { x = a; y = b; bound(); return [x, y]; } }); return; }
      const ease = rate => calm.matches ? 1 : 1 - Math.exp(-dt * rate);
      lift += ((calm.matches ? 0 : Math.min(covered * .5, view.h * .16)) - lift) * ease(4);
      hold += ((focus ? 1 : 0) - hold) * ease(K.story * 2);
      let tx = zone(x, px, K.zone.x), ty = zone(y, py + lift, covered ? 2 : K.zone.y);
      if (focus) {
        const f = project(focus[0], focus[1], .6), kx = view.w / 2 - K.keep.x, ky = view.h / 2 - K.keep.y; // Vinay always stays in the picture
        tx = zone(f.sx, px, kx); ty = zone(f.sy, py, ky);
      }
      const k = ease(focus ? K.story : K.follow - hold * (K.follow - K.story));
      x += (tx - x) * k; y += (ty - y) * k;
      bound();
    },
    apply() { return this.aim(x, y); },
    aim(cx, cy) { // look at any point. True when the cached layer under the camera must be redrawn
      const w = rim(), f = R.FINE, l = clamp(cx - view.w / 2, w.x + RIM, w.x + w.w - RIM - view.w), t = clamp(cy - view.h / 2, w.y + RIM, w.y + w.h - RIM - view.h);
      this.slide.x = (l - Math.floor(l)) * f; this.slide.y = (t - Math.floor(t)) * f;
      return R.look(Math.floor(l) * f, Math.floor(t) * f);
    },
    centre: () => ({ x: R.view.x + R.view.w / 2, y: R.view.y + R.view.h / 2 }), // in pixels of the picture
    get x() { return x; }, get y() { return y; },
  };
}

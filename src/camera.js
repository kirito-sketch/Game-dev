// A gently following camera. It only ever slides: the angle and the scale are fixed.
import { VIEW, CAMERA as K } from './config.js';
import { WORLD, view, look, project, clamp } from './renderer.js';

// how many game pixels fit the window, and how big one is. A game pixel is always a whole number of device pixels
export function viewFor(width, height, dpr, close = 1) {
  const [phone, tablet] = VIEW.short, short = phone + (tablet - phone) * clamp((width - 430) / 390, 0, 1);
  const want = Math.min(height / VIEW.tall, width / short), least = Math.max(width / VIEW.max.w, height / VIEW.max.h);
  const k = Math.max(1, Math.round(want * close * dpr), Math.ceil(least * dpr - 1e-6)), unit = k / dpr;
  const w = Math.ceil(width / unit - 1e-6), h = Math.ceil(height / unit - 1e-6);
  return { w, h, unit, left: -Math.floor((w * unit - width) / 2 * dpr) / dpr };
}

const RIM = 15; // the hidden margin the renderer needs round the view
export function makeCamera(calm) {
  let x = 0, y = 0, cx = 0, cy = 0, hold = 0, lift = 0, px = 0, py = 0; // x, y: the smooth centre. cx, cy: the whole pixel actually shown
  const at = p => { const q = project(p.x, p.y, K.head); px = q.sx; py = q.sy; };
  const zone = (c, p, z) => clamp(c, p - z, p + z);
  const bound = () => {
    x = clamp(x, WORLD.x + RIM + view.w / 2, WORLD.x + WORLD.w - RIM - view.w / 2);
    y = clamp(y, WORLD.y + RIM + view.h / 2, WORLD.y + WORLD.h - RIM - view.h / 2);
  };
  // Standing still, the picture stays put until it is clearly wrong. Travelling, it steps on exactly the frames
  // Vinay's own pixels step, so neither he nor the ground trembles.
  const step = (shown, want, speed, p, was) => {
    const c = speed > 4 ? shown + Math.floor(p) - Math.floor(was) : shown;
    return Math.abs(c - want) > .75 ? c + Math.sign(want - c) * Math.ceil(Math.abs(c - want) - .75) : c;
  };
  return {
    snap(p) { at(p); x = px; y = py; hold = lift = 0; bound(); cx = Math.round(x); cy = Math.round(y); },
    // focus: a place in the world to share the view with, or null. covered: game pixels hidden by a dialogue box
    update(dt, p, focus, covered) {
      const wasX = px, wasY = py, fromX = x, fromY = y; at(p);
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
      cx = step(cx, x, Math.abs(x - fromX) / dt, px, wasX); cy = step(cy, y, Math.abs(y - fromY) / dt, py, wasY);
    },
    apply() { // returns true when the cached layer under the camera must be redrawn
      return look(clamp(cx - (view.w >> 1), WORLD.x + RIM, WORLD.x + WORLD.w - RIM - view.w), clamp(cy - (view.h >> 1), WORLD.y + RIM, WORLD.y + WORLD.h - RIM - view.h));
    },
    centre: () => ({ x: view.x + view.w / 2, y: view.y + view.h / 2 }),
  };
}

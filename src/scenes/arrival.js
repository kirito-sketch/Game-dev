// The bus that brings Vinay to Velaneri, and the three birds it disturbs.
import * as R from '../renderer.js';
import { BUS } from '../props.js';
import { stride } from '../characters.js';
import { busSeen, ENTRIES } from './velaneri.js';
import { cue } from '../audio.js';
import { calm } from '../calm.js';

const DOOR = ENTRIES.bus, STOP = DOOR.x - BUS.doorX, ROAD = 1.82, SIDE = ROAD + BUS.half;
// far enough along the road that the bus starts, or ends, out of sight whatever the window's shape
const offscreen = () => R.view.w / 2 / 7 + 9;
// Getting down, as a person does it: along to the door, one step, the next, then the ground, with a hand on the rail.
// [when, how far from the bus's side (minus is inside), how high]
const WAY = [[0, -1.9, 1], [.75, -.98, 1], [1.05, -.98, 1], [1.5, -.6, .72], [1.62, -.6, .72], [2.05, -.2, .42], [2.25, -.2, .42], [2.8, .32, 0], [2.95, .32, 0], [3.5, DOOR.y - SIDE, 0]];
export const INSIDE = SIDE + WAY[0][1];
function getDown(p, t, dt) {
  let k = 0; while (k < WAY.length - 2 && t >= WAY[k + 1][0]) k++;
  const [t0, y0, z0] = WAY[k], [t1, y1, z1] = WAY[k + 1], u = R.clamp((t - t0) / (t1 - t0), 0, 1), was = p.y, drop = z0 - z1;
  p.y = SIDE + R.lerp(y0, y1, R.ease(u)); p.z = z0 - drop * R.ease(R.clamp(u * 1.7 - .7, 0, 1)); // the foot reaches out first, then the weight comes down on it
  p.x = DOOR.x - .42 * (1 - R.clamp((p.y - SIDE + .1) / .8, 0, 1)); // keeps to the rail until he is on the ground
  p.crouch = drop ? Math.sin(Math.PI * u) * .22 : t > 2.8 && t < 2.95 ? Math.sin((t - 2.8) / .15 * Math.PI) * .16 : 0; p.reach = t > .9 && t < 2.5 ? Math.min(1, (t - .9) * 4, (2.5 - t) * 4) * .55 : 0;
  return stride(p, Math.abs(p.y - was) * (drop ? 1.5 : 1), dt, y1 !== y0 && u < 1, false);
}
export function makeBus(player, onDown) {
  const bus = { x: STOP + offscreen(), from: STOP + offscreen(), y: ROAD, v: 0, open: false, bounce: 0, phase: 'arrive', t: 0, gone: false, down: false };
  player.y = INSIDE; player.z = BUS.floor; cue('bus-arrive');
  bus.update = dt => {
    bus.t += dt;
    const x0 = bus.x;
    if (bus.phase === 'arrive') { // an even slowing down, and a small rock on the springs as it stops
      const u = Math.min(1, bus.t / 4.6); bus.x = STOP + (bus.from - STOP) * (1 - u) ** 2;
      if (u === 1) { bus.phase = 'stop'; bus.t = 0; cue('bus-stop'); }
    } else if (bus.phase === 'stop') {
      if (bus.t > .7 && !bus.open) { bus.open = true; cue('bus-door', 'open'); }
      if (bus.t > 1.1) {
        if (getDown(player, bus.t - 1.1, dt) && player.z) cue('footstep', { surface: 'metal' });
        if (bus.t - 1.1 > 2.8 && !bus.down) { bus.down = true; cue('footstep', { surface: 'road' }); }
        if (bus.t - 1.1 >= WAY[WAY.length - 1][0]) { bus.phase = 'leave'; bus.t = 0; player.z = player.crouch = player.reach = 0; cue('bus-leave'); onDown(); }
      }
    } else {
      if (bus.t > .5 && bus.open) { bus.open = false; cue('bus-door', 'shut'); }
      if (bus.t > 1) { bus.v = Math.min(11, bus.v + dt * (1.2 + bus.v * .55)); bus.x -= bus.v * dt; }
      if (bus.x < -18 && !busSeen(bus)) { bus.gone = true; cue('bus-gone'); return; }
    }
    const speed = dt ? Math.abs(bus.x - x0) / dt : 0; // the body rides softly on the road, and dips once when it halts
    bus.bounce = calm.matches ? 0 : Math.sin(bus.t * 9) * .035 * R.clamp(speed / 6, 0, 1) + (bus.phase === 'stop' ? -Math.sin(bus.t * 9) * .09 * Math.exp(-bus.t * 3.5) : 0);
    // the bus is solid; if somebody is standing in its way it waits
    const ahead = player.x < bus.x + 1 && player.x > bus.x - 1.8 && Math.abs(player.y - bus.y) < BUS.half + .4;
    if (bus.phase === 'leave') {
      if (ahead) { bus.x = x0; bus.v = 0; }
      bus.solid = { x0: bus.x, y0: bus.y - BUS.half, x1: bus.x + BUS.length, y1: bus.y + BUS.half, id: 'bus' };
    }
  };
  return bus;
}
export const makeBirds = () => [[-.6, -3.3], [.1, -3.9], [-9.2, 1.8]].map(([x, y], k) => ({ x, y, z: 0, k, home: [x, y] }));
export function updateBirds(birds, dt, player, bus) {
  for (const b of birds) {
    const close = Math.hypot(player.x - b.x, player.y - b.y) < 1.7 || bus && Math.abs(bus.y - b.y) < 2 && bus.x < b.x + 2 && bus.x + BUS.length > b.x;
    if (!b.fly && close && !b.gone) b.fly = Math.atan2(b.y - player.y, b.x - player.x) || .1;
    if (b.fly) { b.x += Math.cos(b.fly) * dt * 4; b.y += Math.sin(b.fly) * dt * 4 - dt * 2; b.z += dt * 4.5; if (b.z > 14) { b.fly = 0; b.gone = 14; } }
    else if (b.gone && (b.gone -= dt) <= 0) { b.gone = 0; [b.x, b.y] = b.home; b.z = 0; }
  }
}

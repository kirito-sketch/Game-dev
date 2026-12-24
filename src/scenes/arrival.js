// The bus that brings Vinay to Velaneri, and the three birds it disturbs.
import * as R from '../renderer.js';
import { BUS } from '../props.js';
import { stride } from '../characters.js';
import { busSeen, ENTRIES } from './velaneri.js';
import { cue } from '../audio.js';
import { calm } from '../calm.js';

const DOOR = ENTRIES.bus, STOP = DOOR.x - BUS.doorX;
// far enough along the road that the bus starts, or ends, out of sight whatever the window's shape
const offscreen = () => R.view.w / 2 / 7 + 6;
export function makeBus(player, onDown) {
  const bus = { x: STOP + offscreen(), from: STOP + offscreen(), y: 2.05, v: 0, open: false, bounce: 0, phase: 'arrive', t: 0, gone: false };
  cue('bus-arrive');
  bus.update = dt => {
    bus.t += dt;
    const x0 = bus.x;
    if (bus.phase === 'arrive') {
      const u = Math.min(1, bus.t / 3.4); bus.x = R.lerp(bus.from, STOP, 1 - (1 - u) ** 2.2);
      if (u === 1) { bus.phase = 'stop'; bus.t = 0; }
    } else if (bus.phase === 'stop') {
      if (bus.t > .35) bus.open = true;
      if (bus.t > .7) { // from the dark stair, down to the road
        const u = Math.min(1, (bus.t - .7) / 1.1), was = player.y;
        player.y = R.lerp(2.5, DOOR.y, u); player.z = Math.max(0, R.lerp(BUS.floor, 0, R.clamp((player.y - 3) / .55, 0, 1)));
        stride(player, Math.abs(player.y - was), dt, u < 1, false);
        if (u === 1) { bus.phase = 'leave'; bus.t = 0; player.z = 0; cue('bus-leave'); onDown(); }
      }
    } else {
      if (bus.t > .4) bus.open = false;
      if (bus.t > .7) { bus.v = Math.min(11, bus.v + dt * 5); bus.x -= bus.v * dt; }
      if (bus.x < -14 && !busSeen(bus)) { bus.gone = true; return; }
    }
    bus.bounce = Math.abs(bus.x - x0) > .001 && !calm.matches ? Math.abs(Math.sin(bus.t * 13)) * .05 : 0;
    // the bus is solid; if somebody is standing in its way it waits
    const ahead = player.x < bus.x + 1 && player.x > bus.x - 1.8 && Math.abs(player.y - bus.y) < BUS.half + .5;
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
    const close = Math.hypot(player.x - b.x, player.y - b.y) < 1.7 || bus && Math.abs(bus.y - b.y) < 2 && bus.x < b.x + 2 && bus.x + 6 > b.x;
    if (!b.fly && close && !b.gone) b.fly = Math.atan2(b.y - player.y, b.x - player.x) || .1;
    if (b.fly) { b.x += Math.cos(b.fly) * dt * 4; b.y += Math.sin(b.fly) * dt * 4 - dt * 2; b.z += dt * 4.5; if (b.z > 14) { b.fly = 0; b.gone = 14; } }
    else if (b.gone && (b.gone -= dt) <= 0) { b.gone = 0; [b.x, b.y] = b.home; b.z = 0; }
  }
}

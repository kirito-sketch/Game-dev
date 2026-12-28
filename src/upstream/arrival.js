// Getting down, between the film and the village: the painted bus stop, framed and still, and Vinay already on the ground beside
// the bus, whose door is painted shut. It is sized so that he is as tall as in the game and stood where the game will stand him,
// so that he is in the same spot when the dark lifts on the village. Nothing here can be walked on.
import * as R from '../renderer.js';
import { BUS } from '../props.js';
import { busSeen } from '../scenes/velaneri.js';
import { ENTRIES } from './village.js';
import { cue } from '../audio.js';
import { calm } from '../calm.js';
import { clamp } from '../renderer.js';
import { pictures, havePictures, painted } from './film.js';

const W = 480, H = 270, FEET = [246, 205], PIVOT = [16, 44], TALL = 37, HIS = 32; // his height in the painting, and in the game's own pixels
//          landing, standing, listening, and dark again, the village: seconds from the moment the dark begins to lift.
// The two places have different buses, so they are never seen through each other
const BEATS = { stand: 1.15, listen: 1.95, close: 3.3, open: 3.65, over: 4.1 }, AT_ONCE = { stand: 0, listen: 0, close: 1.4, open: 1.4, over: 1.4 };

// it is there already, with its door shut, and it is gone the first time nobody is looking
export function parkedBus() {
  const x = ENTRIES.bus.x - BUS.doorX, y = 1.82;
  return { x, y, v: 0, open: false, bounce: 0, phase: 'leave', t: 0, gone: false, down: true, solid: { x0: x, y0: y - BUS.half, x1: x + BUS.length, y1: y + BUS.half, id: 'bus' }, update() { if (!busSeen(this)) this.gone = true; } };
}
export function getDown({ player, camera, unit, toPage, onDown }) {
  const bus = parkedBus(); if (!painted() || !havePictures()) { onDown(); return bus; }
  const dark = document.createElement('div'), sheet = document.createElement('canvas'), c = sheet.getContext('2d'); dark.className = 'reel arrival'; sheet.width = W; sheet.height = H; dark.append(sheet); document.getElementById('stage').append(dark);
  let t = 0, pose = 0, down = false;
  const oval = (x, y, rx, ry, dark) => { c.save(); c.translate(x, y); c.scale(rx, ry); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(20,14,26,${dark})`); g.addColorStop(.6, `rgba(20,14,26,${dark * .75})`); g.addColorStop(1, 'rgba(20,14,26,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, 7); c.fill(); c.restore(); };
  const paint = n => { if (n === pose) return; pose = n; c.drawImage(pictures.arrival, 0, 0); oval(188, 192, 90, 6, .6); c.drawImage(pictures.bus, 96, 99); oval(FEET[0], FEET[1] - 2, 11, 2.6, .55); c.drawImage(pictures['vinay-' + n], FEET[0] - PIVOT[0], FEET[1] - PIVOT[1]); };
  // the view behind it is moved a little, inside the room he has to walk in, so that both have him in the same place
  const lay = () => {
    camera.snap(player); camera.apply(); const k = Math.max(HIS * unit() / TALL, innerWidth / W, innerHeight / H), at = toPage(player.x, player.y);
    const x = clamp(at[0], innerWidth - (W - FEET[0]) * k, FEET[0] * k), y = clamp(at[1], innerHeight - (H - FEET[1]) * k, FEET[1] * k);
    camera.snap({ ...player, low: (player.low || 0) + clamp((y - at[1]) / unit(), -26, 26) / (.866 * 10) }); camera.apply();
    Object.assign(sheet.style, { width: W * k + 'px', height: H * k + 'px', left: x - FEET[0] * k + 'px', top: y - FEET[1] * k + 'px' });
  };
  lay(); addEventListener('resize', lay);
  const arrival = Object.assign(bus, {
    update(dt) {
      if (down) { if (!busSeen(bus)) bus.gone = true; return; }
      const b = calm.matches ? AT_ONCE : BEATS, before = t; t += dt; paint(t < b.stand ? 1 : t < b.listen ? 2 : 3);
      if (!before && b.stand) cue('footstep', { surface: 'road' });
      sheet.style.opacity = calm.matches ? 1 : clamp(t / .7, 0, 1) * (1 - clamp((t - b.close) / .3, 0, 1)); dark.style.opacity = calm.matches ? 1 : 1 - clamp((t - b.open) / (b.over - b.open), 0, 1);
      if (t >= b.over) arrival.drop(), onDown();
    },
    drop() { if (down) return; down = true; removeEventListener('resize', lay); dark.remove(); },
  });
  Object.defineProperty(bus, 'painted', { get: () => down ? null : { t, pose } });
  paint(1); sheet.style.opacity = 0; return arrival;
}

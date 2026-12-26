// The twenty seconds before the bus stops: three knocks on a pipe at bedtime, three that come back, and the same three out of a
// bridge years later. Both shots are ones the older opening already draws, on a road that is green and has a river under it.
import * as R from '../renderer.js';
import { PALETTE as C, inSeason } from '../config.js';
import { OPENING } from '../film/opening.js';
import { makeStage } from '../stage.js';
import { carved, drawWater, mix } from '../terrain.js';
import * as FX from '../effects.js';
import { KNOCKS } from '../data/opening.js';
import { MEMORY } from '../data/upstream.js';
const { noise, hash, clamp } = R, was = id => OPENING.shots.find(s => s.id === id), night = was('night'), ride = was('wake');
const BEFORE = KNOCKS[0] - MEMORY.knocks[0], LATE = 2.4; // how far this clock is from the older film's, in each shot

const river = (x, y) => Math.abs(x - 32 - Math.sin(y * .2) * 1.2 - y * .08), deep = (x, y) => y > -.3 && y < 4.4 ? 0 : river(x, y) < 3 ? 1.5 : river(x, y) < 3.6 ? .7 : 0;
function openBridge() {
  const water = [], ground = carved({ deep, max: 1.5, near: (x, y) => x > 24 && x < 42, surface: 1, wet: (x, y) => deep(x, y) > .9, water,
    top(stage, x, y, ix, iy, fine) {
      const e = Math.max(.1 - y, y - 4) + (noise(x * .5, 2) - .5) * .7, over = river(x, clamp(y, 0, 4)) < 4;
      if (e < 0 && !over) return mix(C.road[2], .97 + (noise(x * .6, y * 1.6) - .5) * .16, ix, iy);
      if (over && y > -.3 && y < 4.4) return mix(C.stone, ((x + 50) % 2.1 < .14 ? .5 : .92) + (hash(Math.floor((x + 50) / 2.1), Math.floor(y * 1.4)) - .5) * .1, ix, iy);
      if (fine > .66 && noise(x * .4, y * .4) > .4) stage.tuft(ix, iy); return mix(C.grass[clamp(Math.floor(2 + (noise(x * .3, y * .3) - .5) * 4), 0, 3)], 1, ix, iy);
    }, cut: (x, y, h, steep, onX, ix, iy) => mix(C.stone, (steep ? onX ? .5 : .62 : .5) + noise(x * 2, h * 4) * .14, ix, iy) });
  const stage = makeStage({ rect: { x: -300, y: -150, w: 960, h: 620 }, ground, season: 'green', place(stage) {
    for (const y of [-.42, 4.36]) stage.put(27, y - .2, 37, y + .2, .8, () => { R.box(27.4, y - .14, 0, 36.6, y + .14, .5, C.stone, 3); for (let x = 27.4; x < 37; x += 2.3) R.box(x - .2, y - .2, 0, x + .2, y + .2, .78, C.stone, x); });
    for (let x = -46, n = 0; x < 60; x += 6.4 + hash(n, 3) * 3, n++) { if (Math.abs(x - 32) > 6) { stage.plant(['tamarind', 'palmyra', 'tamarind', 'coconut', 'palmyraShort'][n % 5], x, -4.6 - hash(n, 5) * 5); if (n % 2) stage.plant('bush', x + 3, 8.5 + hash(n, 6) * 5); } stage.plant('scrub', x + 2, -2.2); }
    for (const [x, y] of [[24, -12], [41, -10], [18, -15], [48, -14]]) stage.plant('tamarind', x, y);
  } });
  return { stage, drawAmbient: t => inSeason('green', () => { R.beginAmbient(); drawWater(water, t, { flow: [.3, 3.4], along: 'y', glint: .7 }); stage.drawGrass(t); stage.drawTrees(t); R.endAmbient(); }) };
}
export const REEL = {
  name: 'memory', length: MEMORY.length, open: { room: OPENING.open.room, bridge: openBridge },
  cues: MEMORY.cues,
  shots: [
    { ...night, at: 0, join: ['fade', 1.2], still: 4, draw(u, t, at) { night.draw(u, t, at > 50 ? at : at + BEFORE); } },
    { id: 'up-bus', at: 8.6, place: 'bridge', state: null, join: ['dissolve', 1.6], still: 7.6, eye: u => ride.eye(u - LATE), draw() {}, shadow: u => ride.shadow(u - LATE), ride: (u, t) => ride.ride(u - LATE, t), over(u, t) { FX.rings(32, 7, -1, t, .8, { on: () => true }); } },
  ],
};
// what is heard, second by second
const list = (times, name) => times.map(t => [t, name]);
export const HEARD = [...list(MEMORY.knocks, 'pipe'), ...list(MEMORY.answer, 'pipe-far'), ...list(MEMORY.bridge, 'knock')];
export const SHOTS = { 'up-bus': { song: null, beds: { engine: .8, river: .55 } } };

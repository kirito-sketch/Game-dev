// The Hidden Valley, painted. Its shape, its people, its puzzle and everything that can be walked on come from scenes/valley.js,
// and nothing is kept here that the story could notice. This file only says how that same valley looks.
// Order, back to front: the dark wood, the hill and the banyan, the banks and the river, bridge and door, Vinay, leaves close by.
import * as R from '../../renderer.js';
import * as N from '../../night.js';
import * as T from '../../terrain.js';
import * as FX from '../../effects.js';
import { makeStage } from '../../stage.js';
import { lay } from '../../look/light.js';
import { BRIDGE, DOOR, SILL, GAP, FRONT, COMPASS, WEDGE, REST, HOME, SHAPE, river, drawStone, carry } from '../../scenes/valley.js';
import { pack } from '../asset-loader.js';
import { ILLUSTRATED_LOOK, illustratedLook } from './look.js';
import { grass, earth, flags, blocks, bank, clump, trailing, pool, water, torn, ink, ROCK, FLAG, MOSS, GRASS, FLOWER, WATER } from './paint.js';
import { makeHero } from './hero.js';
import { makeCast } from './cast.js';
import { stand, onWall, sized, cut, toned, mirror, grove } from './sprites.js';
const { near, far, brook, runnel, trench, wetAt, courses, CUT, DEEP, LOW, FALLS, WALL, RUBBLE } = SHAPE, { noise, hash, clamp } = R;
export const PACK = 'assets/illustrated/valley', PACKS = [PACK, 'assets/illustrated/vinay', 'assets/illustrated/cast', 'assets/illustrated/cast-2'];

/* ---------- light ---------- */
// painted light, falling where he should go: the way in, the bridge, the bank by the door. Everything else belongs to the wood
const STEPS = [[.62, [1.3, 1.24, 1.02]], [.42, [1.16, 1.13, 1.02]], [.2, [1.02, 1.02, 1]], [-.02, [.86, .89, .96]], [-.28, [.68, .74, .86]], [-.62, [.54, .62, .76]], [-1.1, [.44, .52, .68]], [-9, [.36, .44, .6]]];
const LIT = lay({ steps: STEPS, ragged: .3, up: .035, pools: [[.2, 7.2, 7.8, 5.6], [0, -.4, 3.2, 7.4], [-.4, -7.6, 6.4, 4], [0, -9.8, 4.2, 3.6, 1.5], [-12.6, -1, 4, 4.6, .8], [6.6, 5.6, 4.6, 2.6, .7]], front: 11.5 });

/* ---------- dressed stone ---------- */
// a block with a worn top, a lit edge and moss that spills over it. Seen from above, from the left and from the right
function block(x0, y0, z0, x1, y1, z1, seed, { moss = .2, tone = 0, side = 0 } = {}) {
  const grain = (a, b) => (noise(a * 2.1 + seed, b * 2.1 + seed) - .5) * 1.5 + tone, green = (x, y) => moss && noise(x * 1.25 + seed * 3, y * 1.25) > 1 - moss * 1.15, e = .075, q = (list, v) => list[clamp(Math.floor(v), 0, list.length - 1)];
  R.top(x0, y0, x1, y1, z1, (x, y) => { const rim = x1 - x < e || y1 - y < e, back = x - x0 < .06 || y - y0 < .06; return green(x, y) ? q(MOSS, 2.1 + grain(x * 3, y * 3) * .8 + (rim ? .6 : 0)) : q(FLAG, (rim ? 3.7 : back ? 1.4 : 2.6) + grain(x, y)); });
  const skin = (a, z, lit, along) => { const down = z1 - z, r = green(...along(a)) ? .1 + noise(a * 7 + seed, seed) * .55 : 0; return down < r ? q(MOSS, 1.9 - down * 3 + (lit ? .5 : 0)) : q(ROCK, (lit ? 3.5 : 2.4) - side + grain(a, z * 1.6) * .8 + (down < .06 ? .8 : 0) - (z - z0 < .08 ? .8 : 0)); };
  R.face('y', y1, x0, x1, z0, z1, (a, z) => skin(a, z, true, a => [a, y1 - .02])); R.face('x', x1, y0, y1, z0, z1, (a, z) => skin(a, z, false, a => [x1 - .02, a]));
}
const heap = (s, x, y, o = {}) => { stand(s, x, y, o); const r = s.w / 2 / R.S * .8; grove([[x, y - .2, .1, r], [x, y - .3, s.h / R.S / COS * .5, r * .7]]); }, COS = Math.sqrt(3) / 2;

/* ---------- the pictures, in the sizes this place needs ---------- */
function prepare(p) {
  const rock = { heap: p.boulders, big: cut(p.boulders, [58, 32, 115, 80], 1.35), left: cut(p.boulders, [0, 48, 40, 80], 1.5), block: cut(p.wall, [138, 53, 169, 80], 1.6), pebble: cut(p.wall, [60, 73, 86, 91]) };
  const night = [.52, .6, .8], wood = [16, 34, 46];
  return { ...p, rock, bush: p.fern, arch: sized(p.arch, .74, .76), slab: toned(sized(p.lotus, .74, .76), [1.12, 1.1, 1.08]), leaves: cut(p.fern, [36, 40, 104, 64]),
    far: toned(p.banyan, night, wood, .42), farBanana: toned(p.banana, night, wood, .3), farFern: toned(p.fern, night, wood, .22), dark: toned(p.fern, [.3, .4, .56], [6, 14, 26], .5), darkBanana: toned(p.banana, [.34, .46, .6], [6, 14, 26], .45) };
}

/* ---------- the place, built once ---------- */
function build(art) {
  const wide = pool((x, y, low) => clamp(1.15 - Math.hypot((x + .6) * .11, (y + .3) * .16), 0, 1) * .8 + clamp(1.2 - Math.hypot(x + 12.4, y + 1.2) * .24, 0, 1) * .8 + (low < .22 ? .32 : 0)), small = pool((x, y, low) => .62 + (low < .2 ? .25 : 0)), under = (x, y) => Math.abs(x) < BRIDGE.x1 + .5 && y > BRIDGE.y0 && y < BRIDGE.y1;
  const way = (x, y) => y > 0 ? Math.abs(x - Math.sin(y * .5) * .6) : Math.abs(x - Math.sin(y * .6) * .25);
  const path = (x, y) => clamp(1 - way(x, y) / (y > 0 ? 1.5 : 1.35), 0, 1), bright = (x, y) => clamp(1.1 - Math.min(Math.hypot(x * .2, (y - 6.2) * .24), Math.hypot(x * .2, (y + 7.2) * .3)), -.4, 1);
  const thick = (px, py) => { const g = R.unproject(px, py), k = way(g.x, g.y); return k < .62 ? 0 : k < 1.5 ? .5 : .3 + clamp((noise(g.x * .5 + 3, g.y * .5) - .38) * 2.4, 0, .62); };
  const stage = makeStage({ lit: LIT, clumped: true, season: 'green', rect: { x: -170, y: -150, w: 700, h: 566 },
    ground: T.carved({ deep: (x, y) => { const e = Math.min(near(x) - y, y - far(x)); return e < 0 ? trench(x, y) : Math.min(DEEP, .3 + e * .9); }, max: DEEP, near: (x, y) => y < 5.8 && y > -6 || y > -11 && y < 0 && (x > 5.6 && x < 9 || x > 1.9 && x < 4), surface: LOW, wet: wetAt, water: { push: p => (river(p.x, p.y) ? wide : small).push(p) },
      top(_, x, y, ix, iy) {
        const slabs = Math.hypot(x, (y - 4.6) * .9) < 1.5 || y < -5.2 && y > DOOR.y && Math.abs(x) < 1.7 || y < -6.2 && y > -7.7 && Math.abs(x - 1.6) < .8, stone = slabs && flags(ix, iy, x, y, y < -5 ? .16 : .3); if (stone) return stone;
        const k = path(x, y) + torn(ix, iy) * .3, blades = k > .3 && clump(ix, iy, 15, 9, thick, 0) >= 0; return k > .3 && !blades ? earth(ix, iy, x, y, k) : grass(ix, iy, x, y, bright(x, y), thick);
      }, cut: (x, y, h, steep, onX, ix, iy) => bank(ix, iy, x, y, h, steep, onX, LOW) }),
    place(stage) {
      const put = (s, x, y, o = {}, how = heap) => { const a = s.w / R.S; stage.put(x - a, y - a, x + a, y + a, s.h / R.S / COS + .5, () => how(s, x, y, o)); }, plant = (s, x, y, o = {}) => put(s, x, y, o, (s, x, y, o) => { stand(s, x, y, o); grove([[x, y, .2, s.w / R.S * .2], [x, y - .1, .9, s.w / R.S * .16]]); }), hole = (a, z) => Math.abs(a - DOOR.x) < 1.24 && z < 4.1;
      // the hill, round the door and behind the fall. Between them is the wood, and the banyan that holds the bank together
      for (let a = -4; a < 27; a += 2) stage.put(a, DOOR.y - 10, a + 2, DOOR.y + 1.4, 8, () => T.rockFace('y', DOOR.y, a, a + 1.95, 5.8, 9, { back: 9, hole, moss: .5 }));
      for (let b = -9; b < 7; b += 2) stage.put(FALLS.x - 7, b, FALLS.x + 1.4, b + 2, 7, () => T.rockFace('x', FALLS.x, b, b + 1.95, FALLS.high + .4, 14, { back: 6, moss: .5 }));
      for (const [x, y, flip] of [[-14.5, -15.5, 1], [-5.5, -19.5, 0], [-21, -9, 0], [-12, -22, 1], [-22, -18, 1]]) plant(art.far, x, y, { flip });
      for (const [x, y, s, flip] of [[-12.4, -11.4, art.farFern], [-4.6, -12.6, art.farFern, 1], [-9.6, -14, art.farBanana], [-3.6, -14.8, art.farBanana, 1], [-16, -11, art.farFern, 1], [-7.6, -15.6, art.farFern]]) plant(s, x, y, { flip });
      // what grows on top of the hill, so that nothing up there is bare
      for (let n = 0, x = -2.6; x < 26; x += 1.5 + hash(n, 71) * .8, n++) for (const row of [0, 1, 2]) { const y = DOOR.y - 1.2 - row * 3 - hash(n, 72 + row) * 1.4, s = [art.farFern, art.farFern, art.farBanana][Math.floor(hash(n, 75 + row) * 3)]; stage.put(x - 3, y - 3, x + 3, y + 3, 14, () => stand(s, x + row, y, { z: 5.2, flip: hash(n, 78 + row) > .5 })); }
      for (const [x, y, flip] of [[5.6, -17, 0], [13, -16.4, 1], [20, -15, 0]]) stage.put(x - 6, y - 6, x + 6, y + 6, 18, () => stand(art.far, x, y, { z: 5.2, flip }));
      stage.put(-13, -14, -3, -6, 11, () => { stand(art.banyan, -7.9, -10.2); grove([[-7.9, -10.2, .2, 1.8], [-7.9, -10.2, 1.6, 1.2], [-7.9, -10.2, 3, 1.1], [-8.4, -9.4, 6, 3], [-6.4, -11.4, 6, 3], [-9.8, -10.4, 6.4, 2.6], [-7.6, -10, 7.4, 3]]); });
      // the door: painted pillars and gable, let into the hill. The slab itself moves, so it is drawn with the actors
      stage.put(DOOR.x - 3, DOOR.y - .6, DOOR.x + 2.8, DOOR.y + 3, 6, () => {
        const y = FRONT; block(-2, -9.5, 0, 1.7, -8.6, SILL, 2, { moss: .3 }); block(-2.2, -8.6, 0, 1.8, -8, SILL / 2, 8, { moss: .36 });
        for (let q = y - .75; q < y + .2; q += .03) for (let z = SILL; z < 4.4; z += .05) R.plot(2.62, q, z, ROCK[noise(q * 5, z * 2) > .5 ? 2 : 1]); // the side of the frame, which a front view cannot show
        for (let a = -1.3; a <= 1.3; a += .04) { for (let z = SILL; z < 4.2; z += .045) R.plot(a, y - .75, z, z < SILL + .2 && noise(a * 3, z * 9) > .45 ? WATER[2] : ink([12, 14, 26])); for (let q = y - .75; q < y + .2; q += .04) R.plot(a, q, SILL, q < y - .2 ? ROCK[1] : FLAG[0]); }
        onWall(art.arch, 0, y + .2, SILL - .06, { lift: .06 }); block(REST.x0, y - .32, SILL, REST.x1, y + .02, REST.top, 12, { moss: 0, tone: .3 }); R.boxShadow(-2.6, y - .5, 2.6, y + .3, 4);
      });
      stage.put(-4.2, FRONT - .8, -1.8, FRONT + 1.2, 2.6, () => heap(art.marker, -2.95, FRONT + .5)); // his three cuts, on the stone beside the door
      // the retaining wall in the west. The middle of it has come away, and lies where it always lay
      for (let y = -9.6, n = 0; y < -4.9; y += .82, n++) stage.put(WALL - .6, y, WALL, y + .82, 1.8, () => { for (let k = 0; k < courses(y); k++) { const off = k % 2 * .14; block(WALL - .55 - (hash(n, k) - .5) * .1, y + off, k * .38, WALL + (hash(k, n) - .5) * .12, y + .76 + off, k * .38 + .35, n * 5 + k, { moss: k === courses(y) - 1 ? .42 : .1 }); } R.boxShadow(WALL - .55, y, WALL, y + .8, courses(y) * .38); });
      for (const [x, y, w, d, h] of RUBBLE) stage.near(x, y, .8, .7, () => { block(x - w / 2, y - d / 2, 0, x + w / 2, y + d / 2, h, x * 3 + y, { moss: .3 }); R.boxShadow(x - w / 2, y - d / 2, x + w / 2, y + d / 2, h); });
      stage.put(1.7, -7.7, 2.9, -6.2, .2, () => block(1.85, -7.6, -.06, 2.75, -6.3, .08, 7));
      // the bridge: long slabs over three piers, with stubs of a parapet
      stage.put(BRIDGE.x0 - .3, BRIDGE.y0, BRIDGE.x1 + .3, BRIDGE.y1, 1, () => {
        for (const y of [-3, -.6, 1.8]) { for (const x of [-.95, .95]) block(x - .2, y - .22, -DEEP, x + .2, y + .22, .02, x + y, { moss: .3, side: .6 }); block(-1.35, y - .26, -.12, 1.35, y + .26, .04, y, { side: .4 }); }
        for (let y = BRIDGE.y0, n = 0; y < BRIDGE.y1 - .1; y += 1.1, n++) { const m = (hash(n, 6) - .5) * .7; block(BRIDGE.x0, y, -.04, m - .02, y + 1.07, BRIDGE.z, n * 3, { moss: .24, tone: .25 }); block(m + .02, y, -.04, BRIDGE.x1, y + 1.07, BRIDGE.z, n * 3 + 1, { moss: .2, tone: .25 }); }
        for (let y = -4.4; y < 3.7; y += 2.35) for (const x of [BRIDGE.x0 + .08, BRIDGE.x1 - .08]) block(x - .15, y - .15, BRIDGE.z, x + .15, y + .15, .62, y + x, { moss: .4 });
      });
      // stones along the water, both sides, where nobody can stand. They hide the cut edge, and leave the bridge and the streams open
      const { rock } = art, sorts = [rock.left, rock.pebble, rock.big, rock.block, rock.pebble, rock.left];
      for (let x = -17, n = 0; x < 19; x += .9 + hash(n, 4) * 1.1, n++) { const s = sorts[Math.floor(hash(n, 5) * 6)]; if (Math.abs(x) > 2.3) put(s, x, near(x) - .25, { z: -LOW, flip: hash(n, 6) > .5, deep: .1 }); }
      for (let x = -17, n = 40; x < 19; x += 1.05 + hash(n, 4) * 1.2, n++) { const s = sorts[Math.floor(hash(n, 5) * 6)]; if (Math.abs(x) > 1.9 && Math.abs(x - CUT) > .9 && Math.abs(x - 6.9) > 1.3) put(s, x, far(x) + .3, { z: -LOW, flip: hash(n, 6) > .5, deep: .1 }); }
      for (const [x, y, s, flip] of [[-7.4, 2.2, rock.big], [6.4, -3, rock.big, 1], [11.4, 2.6, rock.heap], [-9.4, -2.2, rock.big], [-13, 4.6, rock.heap, 1], [16.4, -4.6, rock.heap], [-12.6, -3.4, rock.heap], [-12.2, 2.6, rock.big, 1], [-4.6, .4, rock.pebble], [4.4, -.4, rock.pebble]]) put(s, x, y, { flip, z: river(x, y) ? -LOW : 0 });
      put(mirror(art.wall), 11.6, -6.4); put(art.wall, -10.8, -5.6);
      // green things on the banks, each where Classic has a bush, a tree or nothing anybody can reach
      for (const [x, y, s, flip] of [[-4, 5, art.fern], [4.9, 5.5, art.fern, 1], [-9.4, 5.4, art.fern, 1], [9.4, 5, art.fern], [5, -9.1, art.fern, 1], [9, -7.4, art.banana, 1], [-9.2, -5.4, art.farFern, 1], [-11.4, -8, art.farBanana], [14, -8.8, art.farBanana], [13.6, 5.4, art.banana], [-13.4, 7.6, art.banana, 1], [15, 4.6, art.fern], [8.6, -9.4, art.fern], [-5.4, -11.4, art.fern]]) plant(s, x, y, { flip });
      // close by, and dark: the edge of the wood he comes out of
      for (const [x, y, s, flip] of [[3.6, 12, rock.big], [-3.7, 11.7, rock.big, 1], [12.8, 9.6, art.dark, 1], [-12.4, 10.6, art.dark], [5.2, 14.6, art.dark], [-5.4, 14.8, art.dark, 1], [14.6, 11.4, art.darkBanana], [-15, 12.4, art.darkBanana, 1], [8.6, 15.6, art.darkBanana, 1], [-9.4, 16.4, art.darkBanana], [18, 6.6, art.dark]]) plant(s, x, y, { flip });
      // old roots wound together over the way in, for the curtain to hang from
      stage.put(-3.6, 10, 3.6, 11.8, 5.6, () => {
        const line = [[-2.7, -.1], [-2.2, .9], [-1.9, 2.1], [-1.2, 3.3], [0, 3.95], [1.2, 3.6], [2, 2.5], [2.3, 1.1], [2.9, -.1]], tint = [[58, 44, 48], [84, 64, 58], [108, 82, 68], [70, 54, 54], [96, 72, 62]];
        for (let s = 0; s < 5; s++) for (let k = 1; k < line.length; k++) { const at = k => { const w = Math.sin(k * 1.3 + s * 1.26), low = Math.max(0, 1 - line[k][1] / 1.4); return [line[k][0] + w * .16 + (s - 2) * low * .3, 11 + Math.cos(k * 1.3 + s * 1.26) * .16 + low * (s % 2 ? .3 : -.2), line[k][1] + w * .08]; }; R.capsule(at(k - 1), at(k), .15 - s * .012, .14 - s * .012, tint[s], 'solid'); }
        grove([[-2.3, 11, .3, .5], [2.4, 11, .3, .5], [0, 11, 3.7, .5]]);
      });
      flowers(stage);
    } });
  return { stage, drawAmbient(view, t) {
    R.beginAmbient(); water(wide, t, [11, 5.5]); water(small, t, [-6, 8]); falls(t); R.endAmbient();
  } };
}
// small violet flowers in twos and threes, off the way. The dropped stones must never be taken for them, nor they for stones
function flowers(stage) {
  for (const [x, y] of [[-2.7, 7.6], [2.9, 8.2], [5.6, 7], [-6.4, 6.6], [3.2, -5.6], [-3.4, -5.2], [-8.4, 7.4], [4.6, -7.4]]) stage.near(x, y, .6, .8, () => { for (let k = 0; k < 3; k++) {
    const a = x + (hash(k, x) - .5) * .8, b = y + (hash(k, y) - .5) * .8, p = R.project(a, b, .24 + k * .09), px = Math.floor(p.sx), py = Math.floor(p.sy); for (let q = 0; q < 6; q++) R.put(px, py + q, p.d, GRASS[3], a);
    for (const [i, j] of [[0, -1], [0, -2], [-1, 0], [-2, 0], [1, 0], [2, 0], [0, 1], [0, 2], [-1, -1], [1, -1]]) R.put(px + i, py + j, p.d + .05, FLOWER[j > 0 ? 1 : 0], a); R.put(px, py, p.d + .06, FLOWER[2], a); } });
}
// a fall that comes down in three steps, breaking white on each, narrower at the lip than at the foot, with foam lying round it
const SPILL = [[34, 74, 92], [62, 116, 132], [104, 164, 176], [164, 208, 212], [232, 244, 240]].map(ink), LEDGES = [.3, .62];
function falls(t) {
  const wide = FALLS.y1 - FALLS.y0, n = Math.ceil(wide * 28), H = FALLS.high + LOW, base = R.project(FALLS.x + 1.4, (FALLS.y0 + FALLS.y1) / 2, -LOW); if (!R.inView(base.sx - 90, base.sy - 150, base.sx + 90, base.sy + 50)) return;
  for (let k = 0; k < n; k++) {
    const q = (k + .5) / n, y = FALLS.y0 + q * wide, strand = Math.floor(k / 4), fine = hash(k, 21); let was = 1;
    for (let z = FALLS.high; z > -LOW; z -= .055) {
      const down = (FALLS.high - z) / H, wander = (noise(strand * .5, 8) - .5) * .07; let step = 0, since = down; for (const l of LEDGES) if (down > l + wander) { step++; since = down - l - wander; }
      const inset = [[.17, .12], [.09, .07], [.02, .03]][step], rag = noise(down * 9 - t * 1.4, step * 5 + (q > .5 ? 2 : 0)) * .09; if (q < inset[0] + rag || q > 1 - inset[1] - rag) continue;
      const run = since * 9 - t * 2.2, v = noise(strand * .72 + step * 9, run) * .62 + noise(k * .5, run * 1.6 + 4) * .3 + Math.max(0, .5 - since * 6) + (down > .9 ? (down - .9) * 5 : 0) + (fine - .5) * .1 - Math.max(0, since - .1) * .5, out = 1 + step * .2 + Math.min(since * 3, .1);
      for (let o = out; ; o -= .05) { const p = R.project(FALLS.x + o, y + down * .2, z); if (o < out) R.put(Math.floor(p.sx) + 1, Math.floor(p.sy), p.d, SPILL[3], FALLS.x); R.put(Math.floor(p.sx), Math.floor(p.sy), p.d, SPILL[o < out ? 3 : clamp(Math.floor(v * 5), 0, 4)], FALLS.x); if (o - .05 <= was) break; } was = out; // over each edge it lies flat for a moment
    }
  }
  for (let iy = -26; iy < 34; iy++) for (let ix = -78; ix < 84; ix++) { // foam, in flat patches that open and close
    const r = Math.hypot((ix - 6) / 74, (iy + ix * -.32 + 2) / 17); if (r > 1) continue; const wx = Math.floor(base.sx) + ix, wy = Math.floor(base.sy) + iy, i = R.at(wx, wy); if (i < 0 || R.zb[i] !== R.groundZ[i]) continue;
    const g = R.unproject(wx, wy); if (!river(g.x - LOW * R.SINK, g.y - LOW * R.SINK)) continue; const v = noise(ix * .09 - t * .7, iy * .34 + t * .3) * .6 + noise(ix * .22 + 5, iy * .6 - t * .6) * .4; if (v > .3 + r * .42) R.pix[i] = SPILL[v > .62 + r * .3 ? 4 : v > .45 + r * .34 ? 3 : 2];
  }
}

/* ---------- what moves ---------- */
let art = null;
function drawDoor(S) {
  const low = GAP - S.drop, y = FRONT - .2;
  onWall(art.slab, 0, y, low, { keep: (a, up) => Math.abs(a) < 1.34 && low + up < 4.5 }); // the frame hides the rest
  for (let a = -1.24; a <= 1.24; a += .04) for (let q = -.6; q < -.2; q += .05) R.plot(a, FRONT + q, low, ROCK[0]);
  if (S.has) { // the compass, on its edge between the slab and the rest
    const x = COMPASS.x + S.tug * .06, cy = FRONT - .02 + S.tug * .3, z = REST.top + .17; for (let q = -.18; q <= .18; q += .03) for (let w = -.18; w <= .18; w += .03) { const r = Math.hypot(q, w); if (r < .185) R.plot(x + q, cy, z + w, BRASS[r > .13 ? 1 : w > q ? 3 : 2]); }
    for (let w = -.06; w <= .06; w += .03) R.plot(x + .2, cy, z + w, R.rgb(236, 240, 248));
  }
  if (S.held) drawStone('flat', WEDGE.x, FRONT - .1 + (S.slide || 0), REST.top - .01);
}
const BRASS = [[92, 58, 34], [150, 98, 44], [206, 150, 66], [248, 214, 130]].map(ink);
const ROOTS = [[40, 32, 40], [66, 50, 52], [92, 70, 62], [122, 94, 78]].map(ink);
// roots that hang down in cords, moving only a little at the ends
function cords(a0, a1, at, z0, z1, t, part = 0) {
  const n = Math.round((a1 - a0) * 5), mid = (a0 + a1) / 2;
  for (let k = 0; k < n; k++) { const a = a0 + (k + .5) / n * (a1 - a0), len = (z1 - z0) * (.6 + hash(k, 3) * .42), fat = hash(k, 4) > .55 ? 3 : 2, side = a < mid ? -1 : 1;
    for (let z = z1; z > z1 - len; z -= .05) { const down = (z1 - z) / (z1 - z0), p = R.project(a + side * part * down * (1.1 - Math.abs(a - mid) / (a1 - a0)) + Math.sin(t * .7 + k * 1.7 + down * 2) * .045 * down + Math.sin(down * 5 + k) * .06, at + (k % 3) * .07, z), leaf = k % 4 === 0 && hash(k, Math.floor(z * 4)) > .5; for (let i = 0; i < fat + (leaf ? 1 : 0); i++) R.put(Math.floor(p.sx) + i, Math.floor(p.sy), p.d, leaf ? MOSS[i ? 1 : 2] : ROOTS[i === 0 ? 3 : i === fat - 1 ? 0 : 2 - (hash(k, Math.floor(z * 3)) > .7 ? 1 : 0)], a); } }
}
const drawActors = (S, t) => {
  cords(-1.5, 1.5, 11.05, 1.1, 3.5, t, .5); cords(3.9, 5.9, DOOR.y + 1.05, 1.2, 5.1, t + 2, 0);
  R.still('door', `${S.drop} ${S.has} ${S.tug} ${S.held} ${S.slide}`, () => drawDoor(S, t));
  for (const id of Object.keys(HOME)) { const m = S.moving && S.moving.id === id ? S.moving : null; if (m || S.hands !== id && !(id === 'flat' && S.held)) { const at = m ? [m.x, m.y, m.z, m.turn] : [...S.stones[id], 0]; R.still('stone ' + id, at.join(), () => drawStone(id, ...at)); } }
};
const LIGHTS = [[16, 50, 60], [30, 88, 92], [58, 128, 124], [150, 206, 194], [214, 238, 226]], onRiver = (x, y) => river(x, y) && !(Math.abs(x) < 1.3 && y > BRIDGE.y0 && y < BRIDGE.y1);
function over(S, t) {
  for (const y of [-3, -.6, 1.8]) FX.rings(1.3, y, -LOW, t + y, 1.8, { on: onRiver, reach: .62, light: LIGHTS });
  FX.drip(-1.6, FRONT + .4, 2.9, SILL, t, 2.9, { on: () => false, light: LIGHTS }); FX.drip(1.5, FRONT + .4, 2.6, .1, t + 2, 4.3, { on: () => false, light: LIGHTS });
  const low = GAP - S.drop;
  if (S.dust > 0) for (let k = 0; k < 34; k++) { const u = (t * 1.6 + hash(k, 1)) % 1, a = -1 + hash(k, 2) * 2, fall = k % 3 ? low + .1 : 2.9; FX.mote(a + Math.sin(k) * u * .1, FRONT - .05 + u * .16, SILL + (fall - SILL) * (1 - u * u), k % 4 ? [178, 168, 160] : [120, 112, 116], S.dust * (1 - u * .4)); }
  if (S.has) { const u = (t % 3.2) / .55, p = [COMPASS.x + S.tug * .1, FRONT + .02 + S.tug * .3, REST.top + .2]; if (u < 1) for (const [a, b] of [[0, 0], [.1, 0], [-.1, 0], [0, .1], [0, -.1], [.2, 0], [-.2, 0], [0, .2], [0, -.2]]) if (Math.hypot(a, b) < Math.sin(u * 3.14) * .26) FX.mote(p[0] + a * .7, p[1] + .1 - a * .7, p[2] + b, [255, 244, 196]); }
}
// his: this is his own picture, which is shown as it was painted. Only what flies in front of him is laid over it
function light(S, t, player, his) {
  if (!his) R.grade([.86, .9, .99], N.carried(S, t, 58 * R.FINE).map(l => ({ ...l, mul: [1.24, 1.08, .92] })));
  if (S.flame) FX.moths(...S.flame, t); FX.fireflies([-12, 3.6, 15, 12], 5, t, 5); FX.fireflies([-9, -9, 12, -4.8], 4, t, 6);
}
// fetches the pictures, and gives back how this place is to be drawn
export async function dress(trial) {
  const [own, his, cast, more] = await Promise.all(PACKS.map(pack)); art = prepare(own); const person = makeCast({ ...cast, ...more }); ILLUSTRATED_LOOK.art.things = { person }; return { pack: PACKS, hero: makeHero({ ...art, ...his }, trial), look: ILLUSTRATED_LOOK, worn: illustratedLook, open: () => build(art), drawActors, over, light, carry };
}

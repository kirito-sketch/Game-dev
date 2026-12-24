// The two places of Amma's story: a dry kingdom with a banyan at its edge, and the spring once it has been given steps.
import { PALETTE as C, inSeason } from '../config.js';
import * as R from '../renderer.js';
import * as P from '../props.js';
import * as L from '../countryside.js';
import { makeStage } from '../stage.js';
import { banyan } from '../title.js';
import { mix, plain, carved, drawWater } from '../terrain.js';
const { hash, noise, rgb, shade, clamp } = R;

const SAND = [206, 160, 112], CLAY = [188, 124, 86], PALE = [226, 196, 156];
const crackle = (x, y, k) => { const u = x * k + noise(x * 1.7, y * 1.7) * .8, v = y * k + noise(x * 1.7 + 9, y * 1.7) * .8, a = u + Math.floor(v) * .43; return Math.min(a - Math.floor(a), v - Math.floor(v)); };
/* ---------- the dry kingdom: the palace court, then open land, then the banyan ---------- */
export const WELL = { x: 0, y: 0 };
export const BANYAN = { x: 33, y: -36 };
export const SPRING = { x: 34.6, y: -31.6 };
export const SAGE = { x: 17.6, y: -19.4 };
export const walkLine = k => [6 + k * 11, -5.5 - k * 13 + Math.sin(k * 5) * .5];
function pillar(x, y, h) { R.box(x - .34, y - .34, 0, x + .34, y + .34, .3, C.stone, x); R.drum(x, y, .2, .3, h - .3, PALE); R.box(x - .32, y - .32, h - .3, x + .32, y + .32, h, C.stone, y); }
export function openOld() {
  const me = {}, court = (x, y) => Math.max(Math.abs(x + 1), Math.abs(y + 1)) < 8;
  me.stage = makeStage({ rect: { x: -130, y: -110, w: 960, h: 520 }, ground: plain((stage, x, y, ix, iy, fine) => {
    if (court(x, y)) { const row = Math.floor(y / 1.3), u = x / 1.6 + (row % 2) * .5, col = Math.floor(u), joint = y / 1.3 - row < .05 || u - col < .04; return mix(PALE, joint ? .66 : .84 + hash(col, row) * .12 - (noise(x * .7, y * .7) > .66 ? .16 : 0), ix, iy); }
    const c = crackle(x, y, .85), green = Math.hypot(x - BANYAN.x, y - BANYAN.y); if (c < .055) return mix(CLAY, .5, ix, iy);
    if (green < 9 && fine > .6 && noise(x * .7, y * .7) > .45) stage.tuft(ix, iy);
    return mix(noise(x * .22, y * .22) > .5 ? SAND : CLAY, .92 + (noise(x * .6, y * .6) - .5) * .22 + (fine - .5) * .06 + (c < .12 ? .06 : 0), ix, iy);
  }), place(stage) {
    stage.near(WELL.x, WELL.y, 1.8, 1, () => { R.drum(WELL.x, WELL.y, 1.35, 0, .7, C.stone, null, true); for (let a = 0; a < 6.283; a += .02) for (let q = 1; q < 1.36; q += .045) R.plot(Math.cos(a) * q, Math.sin(a) * q, .7, shade(C.stone, hash(Math.floor(a * 5), 3) > .5 ? 4 : 3)); for (let a = 0; a < 6.283; a += .03) for (let q = 0; q < 1; q += .045) R.plot(Math.cos(a) * q, Math.sin(a) * q, .5 - (1 - q) * .3, rgb(44, 30, 42)); R.shadowBox(-1, -1, 1, 1, .7); });
    // a pillared hall along the far side
    stage.put(-8, -8.6, 7, -5.4, 4.6, () => { R.box(-8, -8.6, 0, 7, -5.4, .45, C.stone, 3); R.box(-2.6, -5.4, 0, 1.6, -4.8, .22, C.stone, 5); R.face('y', -8.2, -7.6, 6.6, .45, 3.4, (a, z) => Math.abs((a + 40) % 2.5 - 1.25) < .5 && z < 2.6 ? shade(C.darkWood, 1) : shade(CLAY, z > 3 ? 4 : 3)); for (let x = -7.4; x < 7; x += 2.3) pillar(x, -5.8, 3.6); R.box(-8.3, -8.8, 3.6, 7.3, -5.2, 4.1, C.laterite, 7); for (let x = -8; x < 7.2; x += .8) R.box(x, -5.5, 4.1, x + .4, -5.2, 4.4, C.laterite, x); R.shadowBox(-8, -8.6, 7, -5.4, 4); });
    stage.put(-9.4, -8, -8.2, 7, 2.2, () => R.box(-9.4, -8, 0, -8.6, 7, 2, C.laterite, 11));
    for (const [x, y] of [[7.4, 6.6], [7.4, -1.4], [-7.8, 7]]) stage.near(x, y, .5, 2.6, () => pillar(x, y, 2.3));
    stage.near(-3.4, 3.4, .8, .8, () => { P.pot(-3.6, 3.2, 0, .3, C.clay); P.pot(-2.9, 3.7, 0, .24, C.clay); P.pot(-3.9, 4, 0, .26, C.clay); });
    for (const [x, y, k, n] of [[8.4, -18.6, .9, 2], [17.4, -25, 1.7, 3], [8.6, -22, .8, 5], [24, -18, 1, 6], [21.4, -31, 1, 8], [40, -22, 1.2, 9], [1, -21, 1.2, 12], [27, -10, 1.3, 13], [14.5, -7, .5, 14]]) stage.near(x, y, 3 * k, 4 * k, () => L.boulders(x, y, k, n));
    for (const [k, x, y] of [['tamarindDry', 11.6, -23], ['thorn', 9, -11.2], ['thorn', 16, -10], ['tamarindDry', 25.4, -24.4], ['thorn', 21.4, -14.6], ['scrub', 11.4, -7.6], ['scrub', 28, -26.4], ['tamarindDry', -12, -12], ['thorn', -3, 11.4], ['scrub', 10.4, 3], ['thorn', 13.4, 1], ['tamarindDry', 4.6, 13], ['scrub', 38, -29], ['thorn', 24, -38], ['scrub', 30, -21]]) stage.plant(k, x, y);
    banyan(stage, BANYAN);
  } });
  me.drawAmbient = t => { R.beginAmbient(); me.stage.drawGrass(t); me.stage.drawTrees(t); R.endAmbient(); };
  return me;
}
// the spring breaking out of the ground. grow 0..1; painted each frame over the ground, under whoever stands there
export const inSpring = (x, y, grow) => { const dx = x - SPRING.x, dy = y - SPRING.y, a = Math.atan2(dy, dx); return Math.hypot(dx, dy) < grow * (1.75 + (noise(Math.cos(a) * 1.6 + 5, Math.sin(a) * 1.6 + 5) - .5) * 1.4); };
export function drawSpring(t, crack, grow, run) {
  const p = R.project(SPRING.x, SPRING.y, 0), lit = C.water.map(c => rgb(...c));
  for (let iy = Math.floor(p.sy - 34); iy < p.sy + 52; iy++) for (let ix = Math.floor(p.sx - 40); ix < p.sx + 60; ix++) {
    const i = R.at(ix, iy); if (i < 0 || R.zb[i] !== R.groundZ[i]) continue;
    const g = R.unproject(ix + .5, iy + .5), dx = g.x - SPRING.x, dy = g.y - SPRING.y, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx), pool = inSpring(g.x, g.y, grow);
    const bed = Math.abs(dx - Math.sin(dy * 1.4) * .3) < .26 + noise(dy * 2, 4) * .14 && dy > .6 && dy < run * 7; // the first path it takes, towards us
    if (pool || bed) { const v = noise(g.x * 2 - (bed ? 0 : Math.cos(a) * t), g.y * 2 - t * (bed ? 3 : .8)) * 3 + .8; R.pix[i] = lit[clamp(Math.floor(v + R.bayerAt(ix, iy) * .6), 0, 4)]; }
    else if (inSpring(g.x, g.y, grow * 1.18) || r < 3.2 * crack && Math.abs(Math.sin(a * 3.5 + noise(r * 2, 3) * 1.6)) < .62 * (1.02 - r / 3.3) || r < .34 * crack) R.pix[i] = rgb(58, 34, 42);
  }
}

/* ---------- the spring with its steps, and the houses it is shared between ---------- */
const RIM = 4.6, TREAD = .75, RISE = .3, LEVELS = 5, DEPTH = 1.5, LOW = 1.15;
const rung = (x, y) => { const q = Math.max(Math.abs(x), Math.abs(y)); return q > RIM ? 0 : Math.min(DEPTH, (Math.floor((RIM - q) / TREAD) + 1) * RISE); };
export const CHANNEL = { y: 6.4, half: .42, from: -2, to: 24, wall: 4.4 };
const inChannel = (x, y) => Math.abs(y - CHANNEL.y) < CHANNEL.half && x > CHANNEL.from && x < CHANNEL.to || Math.abs(x) < CHANNEL.half && y > RIM - .1 && y <= CHANNEL.y;
export const stepAt = (x, y) => -rung(x, y);
export const HOUSES = [[7, 'limewash'], [12.6, 'ochrewash'], [18.2, 'bluewash']];
export function openSpring(season = 'green') {
  const pool = [], run = [], me = {}, isPool = (x, y) => Math.max(Math.abs(x), Math.abs(y)) < RIM - 2 * TREAD - .75;
  const bank = carved({ deep: (x, y) => inChannel(x, y) ? .4 : rung(x, y), max: DEPTH, near: (x, y) => Math.max(Math.abs(x), Math.abs(y)) < RIM + 2.4 || y > CHANNEL.y - 1 && y < CHANNEL.y + 1.6 && x > CHANNEL.from - .5 && x < CHANNEL.to + 1,
    surface: LOW, wet: isPool, water: pool,
    top: (stage, x, y, ix, iy, fine) => {
      const q = Math.max(Math.abs(x), Math.abs(y)); if (q < RIM + .7) return mix(PALE, (((Math.abs(x) > Math.abs(y) ? y : x) / 1.1 + 40) % 1 < .06 ? .7 : .92) + (fine - .5) * .06, ix, iy);
      if (Math.abs(Math.abs(y - CHANNEL.y) - CHANNEL.half - .12) < .12 && x > CHANNEL.from && x < CHANNEL.to) return mix(C.stone, .96 + (fine - .5) * .1, ix, iy);
      const lawn = noise(x * .35 + 2, y * .35) + noise(x * 1.3, y * 1.3) * .3, path = Math.abs(y - 8.6 - Math.sin(x * .4) * .3) < .8; if (path) return mix(SAND, .95 + (fine - .5) * .08, ix, iy);
      if (lawn > .5) { if (fine > .6) stage.tuft(ix, iy); return mix(C.grass[2], .9 + (fine - .5) * .2 + (lawn - .6) * .3, ix, iy); } return mix(C.earth[2], .95 + (noise(x, y) - .5) * .16, ix, iy);
    },
    cut: (x, y, h, steep, onX, ix, iy, fine) => { const along = Math.abs(x) > Math.abs(y) ? y : x, n = Math.floor(along / .9 + Math.floor(h / RISE) * .5), joint = along / .9 + Math.floor(h / RISE) * .5 - n < .05; return inChannel(x, y) ? mix(steep ? C.stone : C.bed[2], steep ? .7 : .8, ix, iy) : mix(PALE, (steep ? onX ? .52 : .72 : .92) * (joint ? .8 : 1) + (hash(n, Math.floor(h / RISE)) - .5) * .1 + (fine - .5) * .05, ix, iy); },
  });
  me.stage = makeStage({ rect: { x: -150, y: -110, w: 700, h: 520 }, season, ground(stage, x0, y0, x1, y1) {
    bank(stage, x0, y0, x1, y1);
    for (let iy = y0; iy < y1; iy++) for (let ix = x0; ix < x1; ix++) { const g = R.unproject(ix + .5, iy + .5), x = g.x - .16 * R.SINK, y = g.y - .16 * R.SINK; if (inChannel(x, y) && inChannel(g.x - .1, g.y - .1)) run.push({ ix, iy, x, y, low: .4 }); }
  }, place(stage) {
    HOUSES.forEach(([x, wall], n) => stage.put(x - 1, -.6, x + 4.6, 4.6, 4.6, () => L.house({ x0: x, y0: 0, x1: x + 3.8, y1: 3.6, wall: C[wall], seed: 40 + n, tile: C.thatch })));
    for (const [k, x, y] of [['tamarind', -9, 2], ['coconut', -7.6, -8], ['coconutTall', 6.4, -7], ['palmyra', 14, -7], ['bush', -6.6, 6.6], ['bush', 5.2, 11.4], ['tamarind', 25, -2], ['coconut', 24, 8], ['bush', -3, 11], ['tamarind', 1, -13], ['tamarind', 29, 19], ['bush', 11.2, -1.4], ['coconutTall', -13, -4]]) stage.plant(k, x, y);
    for (const [x, y] of [[RIM + .3, RIM + .3], [-RIM - .3, RIM + .3], [RIM + .3, -RIM - .3], [-RIM - .3, -RIM - .3]]) stage.near(x, y, .5, 1.4, () => { R.box(x - .28, y - .28, 0, x + .28, y + .28, .9, C.stone, x); R.sphere(x, y, 1.1, .2, C.stone, 'rough'); });
  } });
  // to: how far along the channel water has got. full: how much is in the pool
  me.drawAmbient = ({ to = 99, still = false }, t) => {
    R.beginAmbient(); drawWater(pool, t, { flow: still ? [0, 0] : [0, .25], along: 'y', glint: still ? 1.05 : .84 });
    drawWater(run.filter(p => p.y < CHANNEL.y - CHANNEL.half || p.x < to), t, { flow: [2, 0], glint: .8 }); inSeason(season, () => me.stage.drawGrass(t)); me.stage.drawTrees(t); R.endAmbient();
  };
  return me;
}
export const POOL_AT = -LOW;

// The fields behind the last house. The channel comes down from the lane, round one bend, and in under the wall of the house.
// Story logic is in meadow-story.js. open('after') is the same fields when the rice is up, for the end.
import { PALETTE as C, PEOPLE, SEASON, inSeason } from '../config.js';
import { LOOK } from '../look.js';
import * as R from '../renderer.js';
import * as P from '../props.js';
import * as L from '../countryside.js';
import * as FX from '../effects.js';
import * as W from '../waterworks.js';
import * as T from '../terrain.js';
import { newPerson } from '../characters.js';
import { makeStage, visible } from '../stage.js';
import { lay } from '../look/light.js';
import { makeWater, KINDS, BRIM } from '../water.js';
export const ART = ['village', 'cast', 'cast-2']; // what the Illustrated Edition fetches for it
export const SCENERY = [['platform', -9.4, 10.2, 1], ['haystack', -2, 12.4, 1], ['cart', 3.4, 10.8, 1, true], ['neem', -9, -15, 0.9], ['banyan', 12.6, -17, 0.9], ['stones', -12.6, -3, 0.6], ['flat', -13, 1.9, 0.6], ['stones', -0.2, 1.7, 0.6, true], ['green', -6.6, -4, 0.7], ['dry', 0.8, -4.4, 0.7], ['pots', 12.4, 4.4, 0.9], ['bench', 14.2, 4.9, 1]]; // painted things that only it stands about, out of reach: what, where, how large, mirrored, how high up
const { noise, hash, clamp, rgb } = R;
export const RECT = { x: -290, y: -200, w: 920, h: 700 }, STONE = [.9, -1.5], BEND = [11, 3.4], GATE = [-7, 1.4], HERS_AT = [-.4, -.95], MOUTH = [11, .5], HOUSE = { x0: 8.4, y0: -5.4, x1: 14.6, y1: -.2 };
// [x0, y0, x1, y1, when it fills, from 0 to 1]
export const PADDY = [[-14, 2.7, -.6, 9.6, 0], [2.8, 4.9, 15, 11.6, .4], [-14, -9.8, -4, -3.6, .62], [-14, 11, 1.4, 18, .5], [2.8, 13, 15, 20, .7], [-28, 2.7, -15.4, 9.6, .55], [16.4, 4.9, 28, 11.6, .7], [-2.6, -11.4, 6.4, -4.4, .74]];
const PLAN = { channels: { main: { path: [[-20, 0], [2, 0], [2, 3.4], BEND, [11, .3]], width: .8 }, field: { path: [[GATE[0], 0], [GATE[0], 3]], width: .8 }, over: { path: [[BEND[0], BEND[1]], [BEND[0], 5.2]], width: .6 } }, springs: [{ id: 'lane', on: ['main', 0] }], outlets: [['main', 37], ['field', 3], ['over', 1.8]], speed: 4, gates: [{ id: 'field', ways: [['field', GATE[1]]] }] };
export const net = makeWater(PLAN), bed = W.makeBed(net, RECT), ford = null, most = Math.max(...net.cells.map(c => KINDS[c.kind].depth));
export const HERS = { lane: { x: HERS_AT[0], y: HERS_AT[1], yaw: 2.8 } }, sights = [[-7, 2], [11, 3]];
const field = (x, y) => PADDY.find(f => x > f[0] && x < f[2] && y > f[1] && y < f[3]), path = (x, y) => Math.min(y > -2.6 && y < 1 && x < 3.8 ? Math.abs(y + 1.35) : 9, y < 3 && x > 2.6 ? Math.hypot(Math.max(0, x - 12), y - 1.7 - Math.sin(x * .7) * .15) : 9, x > 2.4 && x < 4.4 && y > -2 && y < 2 ? Math.abs(x - 3.4) : 9);
let wetland = null;
const slip = (a, b) => LOOK.art && LOOK.art.beyond ? (hash(a, b) - .5) * .5 : 0; // set by hand, not by a ruler
function paddyGround(stage, x, y, ix, iy, fine) {
  bed.note(ix, iy, x, y, 0); const f = field(x, y), e = bed.off(x, y);
  if (f) { const edge = Math.min(x - f[0], f[2] - x, y - f[1], f[3] - y); if (edge < .32) return T.mix(C.bund[edge < .1 ? 3 : 1], .96 + (fine - .5) * .12, ix, iy); wetland.push({ ix, iy, x, y, at: f[4], edge, fine }); const r = ((y / .62) % 1 + 1) % 1; return T.mix(C.chalka[r < .3 ? 0 : r < .7 ? 1 : 2], .95 + (noise(x, y) - .5) * .2 + (fine - .5) * .1, ix, iy); }
  if (e > .02 && e < .22) return T.mix(C.stone, .92 + (hash(Math.floor((x - y) * 1.1), 2) - .5) * .16 + (fine - .5) * .06, ix, iy);
  if (path(x, y) < .72 + (noise(x * 1.3, y * 1.3) - .5) * .4) return T.mix(C.road[2], .94 + (noise(x * .7, y) - .5) * .16 + (fine - .5) * .06, ix, iy);
  if (fine > .5 && noise(x * .5, y * .5) > (e < 2 ? .34 : .46)) stage.tuft(ix, iy); const lush = noise(x * .4 + 9, y * .4), k = LOOK.art && LOOK.art.things && SEASON.now !== 'green' ? Math.round(clamp((lush - .3) * 2.4, 0, 1) * 5) * .09 : lush > .5 ? 1 : 0; return T.mix(k === 1 ? C.grass[2] : k ? C.earth[2].map((v, i) => v + (C.grass[2][i] - v) * k) : C.earth[2], .94 + (noise(x * .7, y * .7) - .5) * .2 + (fine - .5) * .08, ix, iy);
}
// what never changes about a wet spot, worked out the first time water comes near it
function settle(p, green) {
  const col = Math.round(p.x / .5), row = Math.round(p.y / .5); p.late = noise(p.x * .8, p.y * .8) * 1.1; p.far = Math.abs(p.x - GATE[0]) * .04; p.curl = noise(p.x, p.y) * 4;
  p.plant = p.edge > .4 && Math.hypot(p.x - (col + slip(col, row)) * .5, p.y - (row + slip(row, col + 7)) * .5) < (green ? .19 : .1) && hash(col, row) > .1;
}
export function open(era = 'now') {
  if (era === 'after') { net.restore({ gates: { field: 1 }, springs: { lane: 1 } }); net.settle(); }
  const mine = [], green = era === 'after', season = green ? 'green' : 'dry', here = fn => (...a) => { const was = wetland; wetland = mine; try { return fn(...a); } finally { wetland = was; } };
  bed.fresh();
  const stage = makeStage({ lit: lay({ front: 12, back: -10, pools: [[-6, -1.2, 14, 2.4], [7, 1.6, 6, 2.8], [11, .6, 3, 3], [-7, 5, 9, 5, .6]] }), rect: RECT, season, ground: here(T.carved({ deep: bed.deep, max: most, near: bed.near, top: paddyGround, cut: (px, py, h, steep, onX, ix, iy, fine) => { bed.note(ix, iy, px + h * R.SINK, py + h * R.SINK, h); return T.mix(C.stone, (steep ? onX ? .46 : .64 : .5) + (fine - .5) * .1, ix, iy); } })), place(stage) {
    const h = HOUSE; stage.put(h.x0 - 1, h.y0 - 1, h.x1 + 1, h.y1 + 1, 5, () => { L.house({ ...h, wall: C.limewash, trim: C.doorBlue, seed: 3 }); R.face('y', h.y1 + .03, 10.55, 11.45, 0, .62, (a, z) => z < .56 - Math.abs(a - 11) * .3 ? rgb(24, 22, 36) : null); R.box(10.4, h.y1, .58, 11.6, h.y1 + .24, .76, C.stone, 4); });
    for (const g of net.doors) for (const w of g.ways) stage.near(w.x, w.y, w.half + .5, 1.4, () => W.gateFrame(w));
    stage.near(...STONE, .6, 1.5, () => { const [x, y] = STONE; R.box(x - .3, y - .2, 0, x + .3, y + .2, 1.05, C.granite, 6); R.box(x - .22, y - .16, 1.05, x + .22, y + .16, 1.2, C.capstone, 6); for (const [a, z] of [[-.12, .8], [0, .84], [.12, .8]]) for (let q = -.04; q <= .04; q += .04) R.plot(x + a, y + .22, z + q, rgb(70, 62, 74)); R.boxShadow(x - .3, y - .2, x + .3, y + .2, 1); });
    stage.put(13, .4, 15.6, 1.4, 1, () => { P.pot(13.6, .7, 0, .3, C.clay); P.pot(14.3, .8, 0, .24, C.brass, 'gloss'); }); stage.near(6.4, -1.7, 1.2, 2, () => L.haystack(6.6, -2, 1, 1.8)); stage.near(-18.4, -2.6, 1, 1, () => R.sphere(-18.4, -2.6, .1, .4, C.stone, 'rough'));
    for (const [k, x, y] of [['coconutTall', 7, -5.6], ['coconut', 16.6, -2], ['palmyra', -16.6, -5], ['tamarind', -1, -14], ['palmyra', 3, -13.6], ['bush', -3, -2.8], ['bush', 5.2, -.6], ['coconut', -21, -3.6], ['tamarind', 17.4, -8], ['coconutTall', 22, 2], ['palmyra', -14.8, 10.4], ['palmyra', 26, 13], ['tamarind', 10, -13], ['bush', 16, 1.6], ['palmyra', 27, -4], ['coconut', -24, 12], ['bush', 1.9, 20]]) stage.plant(k, x, y);
  }, clear: (x, y) => path(x, y) < 1 });
  const sky = [[92, 132, 158], [126, 168, 182], [170, 204, 200], [236, 232, 206]], rice = green ? [[60, 122, 58], [104, 164, 66], [156, 200, 88]] : [[92, 132, 62], [128, 160, 72], [150, 178, 84]];
  const glass = sky.map(c => rgb(...c)), crop = rice.map(c => rgb(...c));
  return { stage, drawAmbient: (S, t) => inSeason(season, () => { R.beginAmbient(); const fill = S && S.fill != null ? S.fill : green ? 2 : 0; if (fill > 0) for (const p of mine) {
    const i = R.at(p.ix, p.iy); if (i < 0 || R.zb[i] !== R.groundZ[i]) continue; if (p.late == null) settle(p, green); const k = (fill - p.at) * 3.2 - p.late - p.far; if (k < 0) { if (k > -.2) R.tint(i, .66, .66, .72); continue; } // it creeps out from the gate
    if (p.plant && k > .5) { R.pix[i] = crop[clamp(Math.floor(p.fine * 2 + (Math.sin(t * 1.2 + p.x * .5) + 1) * .5), 0, 2)]; continue; }
    const v = 1 + (noise(p.x * .5 + t * .12, p.y * 1.4) - .5) * 2.2 + (R.bayerAt(p.ix, p.iy) - .5) * .7 + (Math.sin(p.y * 3 + t * .8 + p.curl) > .95 ? 1.4 : 0); R.pix[i] = glass[clamp(Math.floor(v), 0, 3)];
  } bed.draw(t); stage.drawGrass(t); stage.drawTrees(t, []); for (const [x, y, k] of [[-10.6, 5, 1], [6.4, 8.4, 2], [-6, 13.4, 3]]) if (fill > .8 && visible(x, y)) egret(x, y, t, k); if (visible(-12.4, -2.4, 80)) L.buffalo(-12.6, -2.7, t); if (visible(4.8, 1)) { L.goat(5.4, 2.5, t, 1, C.goatPale); L.goat(6.6, 2.4, t, 2, C.goatBrown, -1); } R.endAmbient(); }) };
}
const egret = (x, y, t, k) => { const w = [250, 248, 240], dip = Math.sin(t * .6 + k * 2) > .7 ? 1 : 0; for (const s of [-.05, .05]) for (let z = 0; z < .4; z += .05) R.plot(x + s, y, z, rgb(70, 62, 60)); R.sphere(x, y, .5, .15, w, 'solid'); R.capsule([x + .1, y, .55], [x + .26, y, dip ? .3 : .92], .04, .04, w, 'solid'); R.plot(x + .34, y, dip ? .24 : .94, rgb(230, 170, 60)); };
const at = (look, x, y, yaw, more) => Object.assign(newPerson(PEOPLE[look], x, y, yaw), more);
export const people = () => ({ stranger: Object.assign(newPerson(PEOPLE.stranger, ...HERS_AT, 2.8), { own: true, away: true }), suri: at('suri', -6, -.95, 1.6), lali: at('lali', -10.6, -1.1, 1.4), chinna: at('chinna', -11.6, -1, 1.4) });
export function drawActors(S, t, calm) { for (const g of net.doors) for (const w of g.ways) W.gateBoard(w, g.at); const b = S.boat; if (b && b.seen) P.paperBoat(b.x, b.y, -.1 + (calm ? 0 : Math.sin(t * 3)) * .02, b.yaw, b.stuck ? .25 : calm ? 0 : Math.sin(t * 3) * .1, false); drawRoot(); }
const drawRoot = () => { R.capsule([11.5, 3.9, .1], [10.75, 3.25, -.02], .05, .04, C.bark, 'solid'); R.capsule([11.2, 3.6, .04], [10.95, 3.9, .12], .035, .03, C.bark, 'solid'); };
export function over(S, t, v) {
  const on = { on: bed.wet, light: W.TONES }, b = S.boat; if (S.her && !S.her.p.away) bed.mirror(R.rider(0), S.her.p.x, S.her.p.y, S.her.bond, t); if (v) bed.mirror(R.rider(1), v.x, v.y, 1, t);
  for (const q of S.rings || []) FX.ring(q.x, q.y, -BRIM, S.t - q.t, { ...on, reach: .8 }); for (const m of S.marks || []) FX.ring(m.x, m.y, -BRIM, S.t - m.t, { ...on, reach: 1.6 * (m.size || 1), life: 2.4 }); if (b && b.seen) FX.rings(b.x, b.y, -BRIM, t, b.trip ? .5 : .9, { ...on, reach: .5 });
}
export const light = (S, t) => R.grade([1.08, .97, .84], []);
export const DUST = [180, 150, 112], underfoot = (x, y) => bed.wet(x, y) ? 'wet' : 'earth', wet = bed.wet, footing = (x, y) => W.footing(net, bed, ford, x, y);
const box = (x0, y0, x1, y1, id) => ({ x0, y0, x1, y1, id }), circle = (x, y, r, id) => ({ x, y, r, id });
export const colliders = [box(-20, -.42, 1.6, .42, 'channel'), box(1.6, -.42, 2.42, 3.8, 'channel'), box(2.42, 3, 11.4, 3.8, 'channel'), box(10.6, .1, 11.4, 3.1, 'channel'), circle(...STONE, .4, 'stone'), circle(6.6, -2, 1.1, 'hay'), circle(5.2, -.6, .4, 'bush'), circle(-3, -2.8, .4, 'bush'), box(HOUSE.x0, HOUSE.y0, HOUSE.x1, HOUSE.y1, 'house')];
export const inBounds = (x, y) => x > -15 && x < 4.6 && y > -2.5 && y < -.4 || x > 2.4 && x < 4.6 && y > -2.5 && y < 3 || x >= 4.5 && x < 10.7 && y > .1 && y < 3;
export const turnBack = (x, y) => x < -14.4 ? 'lane' : null;
export const GRID = { x: -15.5, y: -3, nx: 116, ny: 28 }, ENTRIES = { lane: { x: -13.4, y: -1.4, yaw: 0 } };

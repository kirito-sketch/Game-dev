// The last pictures: some weeks later, in the rain, and then a paper boat all the way down. Words and times are in ../data/ending.js.
import * as R from '../renderer.js';
import * as FX from '../effects.js';
import { PALETTE as C, PEOPLE } from '../config.js';
import * as P from '../props.js';
import * as V from '../scenes/velaneri.js';
import * as Fields from '../scenes/meadow.js';
import * as W from '../waterworks.js';
import { slate } from '../scenes/village.js';
import { makeShare } from '../share.js';
import { newPerson } from '../characters.js';
import { cast, span, between, pose, travel, draw } from './cast.js';
import { CUES, LENGTH } from '../data/ending.js';
const { lerp, clamp, hash, rgb } = R, { CH } = V;
for (const k of ['suri', 'chinna', 'kavya', 'teaSeller', 'potWoman']) cast[k] = newPerson(PEOPLE[k], 0, 0, 0);
const share = makeShare(); share.settle(.5); const WET = share.view;
const along = (pts, k) => { const lens = [0]; for (let q = 1; q < pts.length; q++) lens.push(lens[q - 1] + Math.hypot(pts[q][0] - pts[q - 1][0], pts[q][1] - pts[q - 1][1])); const want = clamp(k, 0, 1) * lens.at(-1); let n = 1; while (n < pts.length - 1 && lens[n] < want) n++; const u = (want - lens[n - 1]) / (lens[n] - lens[n - 1] || 1), [ax, ay] = pts[n - 1], [bx, by] = pts[n]; return [lerp(ax, bx, u), lerp(ay, by, u), Math.atan2(by - ay, bx - ax)]; };
function rain(t, k = 1) { const v = R.view; for (let n = 0; n < 150 * k; n++) { const x = v.x + hash(n, 1) * v.w, y = v.y + ((hash(n, 2) + t * (1.5 + hash(n, 3) * .5)) % 1) * v.h; for (let q = 0; q < 5; q++) R.dot(x - q * .3, y + q, rgb(196, 216, 226)); } }
const boat = (at, t, z = -.17) => P.paperBoat(at[0], at[1], z + Math.sin(t * 3) * .02, at[2], Math.sin(t * 2.4) * .1, false);
const ladder = (x, y0, y1, h) => { for (const s of [-.24, .24]) R.capsule([x + s, y0, 0], [x + s, y1, h], .05, .05, C.wood, 'solid'); for (let q = .1; q < .98; q += .12) R.capsule([x - .24, lerp(y0, y1, q), h * q], [x + .24, lerp(y0, y1, q), h * q], .035, .035, C.straw, 'solid'); };
const RUN = [[CH.fork, 4.5], [CH.fork, CH.y], [.6, CH.y + .1], [-1.5, 6.1], [-2, 6.9]], FIELD = [[-9, 0], [2, 0], [2, 3.4], [11, 3.4], [11, 5.4]], OUT = [[11, 5.2], [9.6, 7], [8.2, 8.6], [6.4, 9.4]];
const SHOTS = [
  { id: 'en-rain', at: 0, place: 'green', state: WET, join: ['fade', 1.4], still: 4, eye: () => [7.2, -3.6],
    draw(u, t) { ladder(8, -3.3, -4.5, 2.85); const tap = u > 1.2 && u < 7 ? Math.max(0, Math.sin(t * 6)) : 0; pose('vinay', 8, -3.75, -Math.PI / 2, { z: 1.12, reach: .6 + tap * .4, grip: 0 }); pose('now', 5.9, -4.95, .4, { z: .45, wave: 0, talk: between(u, 2.6, 6.2) ? .6 : 0, face: 0 }); draw(t, 'vinay', 'now'); },
    over(u, t) { rain(t); for (let k = 0; k < 9; k++) FX.ring(3 + hash(k, 8) * 9, -2.9 + hash(k, 9) * 3.6, .01, (t * 1.3 + hash(k, 5)) % 1, { life: 1, reach: .35 }); }, light() { R.grade([.8, .86, .94], []); } },
  { id: 'en-lane', at: 9, place: 'green', state: WET, join: ['dissolve', 1.4], still: 6, eye: u => { const [x, y] = along(RUN, clamp((u - 1) / 12, 0, 1)); return [clamp(x + .9, .4, 3.2), y * .3 + 3.2]; },
    draw(u, t) { V.drawBoard(Math.PI / 4); V.drawReed(t); slate(5); const at = along(RUN, clamp((u - 1) / 12, 0, 1)); boat(at, t);
      pose('kavya', 6.7, 4.35, 2.7, { wave: between(u, 5.2, 8.6) ? 1 : 0, talk: between(u, 5.4, 9) ? .7 : 0 }); pose('potWoman', 8.9, 7.4, -2.2, { hold: 1 }); pose('teaSeller', -7.2, 5.4, .2); travel('kid', v => { const [x] = along(RUN, clamp((v - 1.4) / 12, 0, 1)); return [Math.max(-1.4, x) + 1.4, 4.7]; }, u, 1); travel('chinna', v => { const [x] = along(RUN, clamp((v - 2) / 12, 0, 1)); return [Math.max(-1.6, x) + .4, 4.95]; }, u, 1, { wave: u > 11 ? 1 : 0 }); draw(t, 'kavya', 'potWoman', 'teaSeller', 'kid', 'chinna'); },
    over(u, t) { const [x, y] = along(RUN, clamp((u - 1) / 12, 0, 1)); FX.rings(x, y, -.18, t, .5, { on: V.wet, reach: .6 }); }, light() { R.grade([1.03, 1, .94], []); } },
  { id: 'en-house', at: 25, place: 'paddy', state: { fill: 2 }, join: ['dissolve', 1.6], still: 6, eye: u => { const [x, y] = along(FIELD, u / 12); return [clamp(x, -4, 9.4), lerp(y, 1.4, .6)]; },
    draw(u, t) { for (const g of Fields.net.doors) for (const w of g.ways) W.gateBoard(w, 1); boat(along(FIELD, u / 12), t, -.1); pose('now', 8.7, .75, .9, { sit: .7, z: -.2 }); pose('vinay', 9.7, .8, 1.5, { sit: .7, z: -.2, wave: between(u, 8.4, 10.6) ? .8 : 0 }); pose('suri', -3.4, 6.2, -.9, { crouch: .5, bow: .5, reach: 1 }); draw(t, 'now', 'vinay', 'suri'); },
    over(u, t) { const [x, y] = along(FIELD, u / 12); FX.rings(x, y, -.09, t, .5, { on: Fields.wet, reach: .5, light: W.TONES }); }, light() { Fields.light(); } },
  { id: 'en-out', at: 36.4, place: 'paddy', state: { fill: 2 }, join: ['dissolve', 1.2], still: 5, eye: u => { const [x, y] = along(OUT, u / 13); return [x, y]; },
    draw(u, t) { boat(along(OUT, u / 13), t, .02); }, over(u, t) { const [x, y] = along(OUT, u / 13); FX.rings(x, y, 0, t, 1, { reach: .8 }); for (let k = 0; k < 7; k++) { const at = 3 + k * .62, [a, b, q] = along(OUT, at / 13); if (u > at) FX.ring(a - Math.sin(q) * (1 + (k % 2) * .3), b + Math.cos(q) * (1 + (k % 2) * .3), 0, u - at, { life: 1.8, reach: .7 }); } }, light(u) { const k = span(u, 2, 9); R.grade([1.08, .97 - k * .12, .84 + k * .02], []); } },
];
export const ENDING = { name: 'ending', shots: SHOTS, cues: CUES, length: LENGTH, open: { green: () => V.open('after'), paddy: () => Fields.open('after') } };

// The opening, shot by shot. Words and timing are in ../data/opening.js; film.js plays it.
import * as R from '../renderer.js';
import * as FX from '../effects.js';
import { PEOPLE, PALETTE as C } from '../config.js';
import * as P from '../props.js';
import * as I from '../interior.js';
import * as village from '../scenes/velaneri.js';
import * as house from '../scenes/house.js';
import { openForest, openRoad, forestPath, busInside, wheels, dust, SEAT } from './places.js';
import { cast, span, between, pose, travel, draw } from './cast.js';
import { CUES, LENGTH, KNOCKS } from '../data/opening.js';
import { calm } from '../calm.js';
const { clamp, lerp, shade, rgb } = R, CH = village.CH;

const FULL = { water: { main: { from: 0, to: village.LEN.main, flow: 1 }, basin: { from: 0, to: village.LEN.basin, flow: 1 }, culvert: { from: 0, to: village.LEN.culvert, flow: 1 } }, capSouth: 9, capNorth: 9, trail: 0, brushed: 1 };
const DRY = { water: { main: { from: 9, to: 9, flow: 0 }, basin: { from: 9, to: 9, flow: 0 }, culvert: { from: 9, to: 9, flow: 0 } }, capSouth: 0, capNorth: 0, trail: 0, brushed: 0 };
const boatAt = (x, y, t, yaw = Math.PI) => { P.paperBoat(x, y, -.17 + Math.sin(t * 3) * .025, yaw, Math.sin(t * 3) * .1); };
const staff = p => { const [a, b] = p.hands, d = b.map((v, i) => v - a[i]), l = Math.hypot(...d) || 1, e = d.map(v => v / l * .85); R.capsule(a.map((v, i) => v - e[i]), b.map((v, i) => v + e[i]), .05, .05, C.thatch, 'solid'); };

/* ---------- the shots ----------
   at: when it starts. place: which stage. eye(u): the ground it looks at. still: the moment shown with reduced motion.
   join: how it comes in, a dissolve or a fade through dark, and how long that takes */
const boatPath = u => { const k = span(u, 5.6, 10.6); return k < .55 ? [lerp(4.8, 2.6, k / .55), CH.y] : [lerp(2.6, .4, (k - .55) / .45), CH.y + (k - .55) * .3]; };
const SHOTS = [
  { id: 'lane', at: 0, place: 'green', state: FULL, join: ['fade', 1.4], still: 3.4,
    eye: u => [-9.4 + 2.35 * u, 2.4],
    draw(u, t) {
      const x = -10.6 + 2.35 * u;
      travel('thatha', v => [-10.6 + 2.35 * v, 3], u, 0, { talk: Math.sin(u * 1.1) > .3 ? .5 : 0 });
      travel('boy', v => [-10.6 + 2.35 * v + 1.9 + Math.sin(v * 1.5) * 1.25, 2.1 + Math.cos(v * 1.5) * .95], u, 1);
      pose('amma', 4.6, -3.9, 2.2, { wave: span(u, 2.6, 3.2) }); pose('walker', -2.6, .1, 2.6, { hold: 1 }); pose('farmer', -9.5, 7.6, -1.2, { wave: span(u, .4, .9) * (1 - span(u, 3, 3.6)) });
      draw(t, 'thatha', 'boy', 'amma', 'walker', 'farmer'); P.pot(cast.walker.hands[0][0], cast.walker.hands[0][1], cast.walker.hands[0][2] - .1, .24, C.brass, 'gloss');
      if (x > -99) village.drawReed(t);
    } },
  { id: 'lesson', at: 7.2, place: 'green', state: FULL, join: ['dissolve', .7], still: 4.6,
    eye: u => [lerp(4.6, 2.9, span(u, 6, 10.4)), 5.6],
    draw(u, t) {
      const down = span(u, 2.7, 3.7), away = span(u, 9.8, 10.4);
      pose('thatha', 5.5, 5, 1.75 + (u > 9 ? -span(u, 9, 9.8) * .9 : 0), { crouch: .9, reach: 1 - span(u, 4, 4.6), talk: between(u, 4, 6.1) || between(u, 8.7, 11.4) ? .7 : 0, bow: .1 });
      if (u < 10) pose('boy', 4.3, 7.15, -1.1 - away * 2, { crouch: .55 * (1 - away), talk: between(u, 6.5, 8.3) ? .7 : 0, bow: .12 });
      else travel('boy', v => [4.3 - Math.max(0, v) ** 1.4 * 1.5, 7.15], u - 10, 1);
      draw(t, 'thatha', 'boy'); village.drawReed(t);
      const h = cast.thatha.hands, m = [0, 1, 2].map(i => (h[0][i] + h[1][i]) / 2);
      if (u < 1.9) { const w = lerp(.42, .24, span(u, .4, 1.6)), q = lerp(.3, .16, span(u, .9, 1.8)); R.top(m[0] - w, m[1] - q + .15, m[0] + w, m[1] + q + .15, m[2] + .1, (a, b) => shade(C.paperBoat, a < m[0] ? 4 : 3)); } // a page, folded and folded again
      else if (u < 3.7) P.paperBoat(lerp(m[0], 4.8, down), lerp(m[1] + .15, CH.y, down), lerp(m[2] + .05, -.17, down), Math.PI, 0);
      else { const [x, y] = boatPath(u); boatAt(x, y, t); }
    },
    over(u, t) { if (u > 3.7) { const [x, y] = boatPath(u); FX.rings(x, y, -.18, t, .7, { on: village.wet, reach: .6 }); } } },
  { id: 'stone', at: 19.2, place: 'green', state: FULL, join: ['dissolve', .5], still: 1.6, eye: () => [2.6, -.9],
    draw(u, t) {
      pose('thatha', 3.3, -2.25, 1.9, { crouch: .8, talk: .6 }); pose('boy', 1.05, -.75, 0, { crouch: .7, reach: 1, bow: .1 });
      cast.boy.x += Math.sin(u * 2) * .06; draw(t, 'thatha', 'boy');
    } },
  { id: 'box', at: 22.3, place: 'green', state: FULL, join: ['dissolve', .4], still: 2.2, eye: () => [7.6, -3.1],
    draw(u, t) {
      const open = u > 1.7;
      pose('thatha', 8.75, -3.9, 2.4, { sit: 1, z: .06, talk: open ? .8 : 0, bow: .1 }); pose('boy', 6.55, -3.9, .5, { sit: 1, z: .34, reach: open ? 0 : 1, wave: open ? span(u, 1.7, 2) : 0 });
      draw(t, 'thatha', 'boy'); I.lowTable(7.15, -3.6, 8.15, -2.9, .4); I.puzzleBox(7.65, -3.25, .4, open);
    } },
  { id: 'staff', at: 25, place: 'green', state: FULL, join: ['dissolve', .4], still: 1.25, eye: () => [.2, 1.6],
    draw(u, t) { // he lunges, is turned aside, and is made to try again
      const beat = (u % 1.5) / 1.5, hit = Math.sin(clamp(beat * 1.6, 0, 1) * Math.PI);
      pose('thatha', -1.25 - hit * .25, 2.1, .05, { grip: 1, crouch: .12 + hit * .1 }); pose('boy', 1.35 - hit * 1.05, 2.2, Math.PI, { grip: 1, crouch: .1, move: hit * .6, run: .4, phase: u * 1.4 });
      draw(t, 'thatha', 'boy');
      for (const [p, s] of [[cast.thatha, 1], [cast.boy, -1]]) { p.hands[0][2] += hit * .22 * s; p.hands[1][2] -= hit * .18 * s; staff(p); }
      if (between(beat, .29, .37)) for (let k = 0; k < 6; k++) { const q = R.project(-.35, 2.2, 1.5), a = k * 1.05; R.dot(q.sx + Math.cos(a) * 4, q.sy + Math.sin(a) * 4, rgb(255, 244, 200)); }
    } },
  { id: 'night', at: 28, place: 'room', state: { sun: false }, join: ['dissolve', .6], still: 4.6, eye: () => [9.6, 2.9],
    draw(u, t, now) {
      const tap = (list, k = list.findIndex(s => now >= s - .12 && now < s + .12)) => k >= 0 ? 1 - Math.abs(now - list[k]) / .12 : 0, first = KNOCKS.slice(0, 3), back = KNOCKS.slice(3), a = tap(first), b = tap(back);
      pose('thatha', 8.75, 1.35, -1.35 + (now < 31.3 ? .5 : 0), { reach: span(now, 31.4, 32), bow: .12 }); cast.thatha.y -= b * .06; draw(t, 'thatha');
      // the boy under his blanket, one arm out
      const y = 1.1, sit = span(now, 33.4, 34); R.sphere(11.05, y, .92, .17, PEOPLE.vinayBoy.skin, 'solid'); for (const [dx, dy, dz, r] of [[-.08, 0, .1, .17], [.02, -.12, .1, .1], [-.05, .12, .12, .1]]) R.sphere(11.05 + dx, y + dy, .92 + dz, r, PEOPLE.vinayBoy.hair, 'solid');
      R.capsule([11.45, y, .72], [12.5, y + .02, .68], .22, .17, [70, 108, 138], 'solid');
      const hand = [11.3, lerp(.42, .26, a), lerp(1.04, 1, a)]; if (sit < 1) { R.capsule([11.3, y - .1, .82], hand, .06, .05, PEOPLE.vinayBoy.shirt, 'solid'); R.sphere(...hand, .07, PEOPLE.vinayBoy.skin, 'solid'); }
      for (const s of KNOCKS) { // each knock runs along the pipe to the other room
        const k = (now - s) / .55, from = KNOCKS.indexOf(s) < 3 ? 11.3 : 8.8, to = from > 10 ? 8.8 : 11.3; if (k < 0 || k > 1) continue;
        for (let q = -.16; q <= .16; q += .04) R.plot(lerp(from, to, k) + q, house.PIPE.y + .1, house.PIPE.z + .05, rgb(255, 226, 150));
      }
    },
    light(u, t) { const p = R.project(house.LAMP.x + 2.4, 1.2, .8), q = R.project(11.5, 1.2, .8); R.grade([.36, .38, .62], [{ x: p.sx, y: p.sy, r: 74 * FX.flicker(t), mul: [1.1, .92, .66] }, { x: q.sx, y: q.sy, r: 40, mul: [.66, .68, .92] }]); house.flames(t); } },
  { id: 'rains', at: 34.4, place: 'green', state: FULL, join: ['dissolve', .6], still: .6, eye: u => [3.6 + u * .1, 5], draw(u, t) { village.drawReed(t); boatAt(2.75 + .9 * (1 - span(u, 0, 1.6)), CH.y, t); }, over(u, t) { FX.rings(2.75 + .9 * (1 - span(u, 0, 1.6)), CH.y, -.18, t, .7, { on: village.wet, reach: .6 }); falling(t); } },
  { id: 'drought', at: 35.6, place: 'dry', state: DRY, join: ['dissolve', 1.5], still: 1.7, eye: u => [3.72 + u * .1, 5], draw(u, t) { village.drawReed(t); P.paperBoat(2.75, CH.y, -.36, 2.9, .34); }, over(u, t) { falling(t); } },
  { id: 'map', at: 38.2, place: 'room', state: { sun: false }, join: ['dissolve', .6], still: 2.6, eye: () => [5, 3],
    draw(u, t) {
      const take = span(u, 1.7, 2.4), [x0, y0, x1, y1] = house.TABLE;
      pose('old', 5.1, 2.75, Math.PI / 2, { bow: .22 * (1 - take), reach: u < 1.7 ? .8 : 0, hold: take }); draw(t, 'old');
      R.top(x0 + .12, y0 + .12, x1 - .12, y1 - .15, .48, (a, b) => { const r = Math.abs(b - 3.8 - Math.sin(a * 5) * .16) < .035; return shade(r ? C.water[2] : I.PAPER, r ? 3 : Math.abs((a - x0) % .38) < .03 ? 2 : 4); });
      const [hx, hy, hz] = cast.old.hands[0], cx = lerp(5.45, hx, take), cy = lerp(3.55, hy, take), cz = lerp(.55, hz + .12, take); // his brass compass
      R.sphere(cx, cy, cz, .13, C.brass, 'gloss'); R.plot(cx, cy + .1, cz + .16, rgb(255, 250, 236));
    },
    light(u, t) { const p = R.project(house.LAMP.x, 2.2, .8); R.grade([.42, .4, .58], [{ x: p.sx, y: p.sy, r: 92 * FX.flicker(t), mul: [1.14, .96, .7] }]); house.flames(t); } },
  { id: 'forest', at: 41.2, place: 'forest', state: null, join: ['fade', .9], still: 1.8, eye: u => { const a = -1.4 - span(u, 0, 6) * 2.4; return [a, a]; },
    draw(u, t) { const go = v => forestPath(4.2 - v * 1.62); travel('old', go, u, 0, { hold: 1 }); if (u < 6.2) { draw(t, 'old'); this.lamp = R.project(...P.lantern(...cast.old.hands[0], true)); } },
    light(u, t) { // the light goes in among the trees, is seen twice more, and is not seen again
      const gone = 1 - span(u, 4, 5.3), wink = u > 3.1 && Math.sin(u * 6.5) > .55 ? .45 : 1, r = 46 * gone * wink, q = this.lamp;
      R.grade([.27, .29, .46], q && r > 3 ? [{ x: q.sx, y: q.sy, r, mul: [1.2, .94, .58] }] : []);
      if (q && r > 3) for (const [dx, dy] of [[0, 0], [1, 0], [0, 1]]) R.dot(q.sx + dx, q.sy + dy, rgb(255, 240, 180));
    } },
  { id: 'road', at: 48, place: 'road', state: null, join: ['fade', .8], still: 2.4, eye: u => [21.5 - 8 * u + 3.4 + (R.view.h < R.view.w ? 1.6 : 0), 1.6 + (R.view.h < R.view.w ? 1.6 : 0)],
    draw(u, t) {
      const x = 21.5 - 8 * u, y = 2.05, z = calm.matches ? 0 : Math.abs(Math.sin(t * 13)) * .05;
      R.drawSprite(busInside(), x, y, z); wheels(x, y, t); if (!calm.matches) dust(x, y, t);
      pose('driver', x + .95, y - .45, Math.PI, { z: z + .5, sit: 1, reach: .7 }); pose('rider', x + 5.15, y - .5, 2.8, { z: z + SEAT.z, sit: 1, bow: Math.sin(t * .9) * .06 + .1 });
      const read = span(u, .8, 1.3); // he has his grandmother's message in his hand
      pose('vinay', x + SEAT.x - .62, y + SEAT.y + .12, lerp(2.3, 2.75, read), { z: z + SEAT.z, sit: 1, hold: read, bow: read * .14 }); draw(t, 'driver', 'rider', 'vinay');
      if (read > .3) { const [a, b, c] = cast.vinay.hands[0]; R.box(a - .06, b - .04, c + .02, a + .06, b + .05, c + .24, C.dark, 1); R.plot(a, b + .08, c + .15, rgb(214, 240, 240)); }
      R.boxShadow(x, y - 1, x + 6.6, y + 1, 1.05);
    } },
];
const falling = t => { if (!calm.matches) FX.leaves(-1, 2, 9, 8, 5, 14, t * 2.2); };

const OPEN = { green: () => village.open('then'), room: () => house.open('then'), forest: openForest, road: openRoad };
export const OPENING = { shots: SHOTS, cues: CUES, length: LENGTH, open: OPEN };

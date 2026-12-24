// The opening, shot by shot. Words and timing are in ../data/opening.js; film.js plays it.
import * as R from '../renderer.js';
import * as FX from '../effects.js';
import { PEOPLE, PALETTE as C } from '../config.js';
import * as P from '../props.js';
import * as I from '../interior.js';
import * as village from '../scenes/velaneri.js';
import * as house from '../scenes/house.js';
import { openForest, openRoad, openDeep, sleeper, forestPath, busInside, wheels, dust, SEAT } from './places.js';
import { openOld, openSpring, drawSpring, inSpring, SPRING } from './old-places.js';
import * as title from '../title.js';
import { cast, span, between, pose, travel, draw } from './cast.js';
import { CUES, LENGTH, KNOCKS, ASKING } from '../data/opening.js';
import { calm } from '../calm.js';
const { clamp, lerp, shade, rgb } = R, CH = village.CH;

const FULL = { water: { main: { from: 0, to: village.LEN.main, flow: 1 }, basin: { from: 0, to: village.LEN.basin, flow: 1 }, culvert: { from: 0, to: village.LEN.culvert, flow: 1 } }, capSouth: 9, capNorth: 9, trail: 0, brushed: 1 };
const DRY = { water: { main: { from: 9, to: 9, flow: 0 }, basin: { from: 9, to: 9, flow: 0 }, culvert: { from: 9, to: 9, flow: 0 } }, capSouth: 0, capNorth: 0, trail: 0, brushed: 0 };
const boatAt = (x, y, t, yaw = Math.PI) => { P.paperBoat(x, y, -.17 + Math.sin(t * 3) * .025, yaw, Math.sin(t * 3) * .1); };
const staff = p => { const [a, b] = p.hands, d = b.map((v, i) => v - a[i]), l = Math.hypot(...d) || 1, e = d.map(v => v / l * .85); R.capsule(a.map((v, i) => v - e[i]), b.map((v, i) => v + e[i]), .05, .05, C.thatch, 'solid'); };

/* ---------- the shots ----------
   at: when it starts. place: which stage. eye(u): the ground it looks at. still: the moment shown with reduced motion.
   join: how it comes in, a dissolve or a fade through dark, and how long that takes */
const ROCK = { x: 24, y: -18 }, PALEST = [[120, 160, 190], [150, 190, 210], [190, 220, 230], [220, 240, 240], [244, 252, 250]], busAt = u => 33 - 4.7 * u;
// his story is silver and blue
const moonlit = (day = 0) => { const v = R.view, m = (a, b) => lerp(a, b, day); R.grade([m(.4, .66), m(.42, .62), m(.66, .66)], [{ x: v.x + v.w / 2, y: v.y + v.h / 2, r: Math.hypot(v.w, v.h * 1.5) * lerp(.62, .8, day), mul: [m(.8, 1.06), m(.88, 1.04), m(1.12, .98)] }]); };
const under = () => { const v = R.view, p = R.project(.6, 0, 1.6); R.grade([.42, .5, .66], [{ x: p.sx, y: p.sy, r: v.w * .42, mul: [1.02, 1.1, 1.14] }]); };
const lamplit = t => { const p = R.project(-4.1, .9, -.6); R.grade([.5, .42, .6], [{ x: p.sx, y: p.sy, r: 74 * FX.flicker(t), mul: [1.14, .92, .72] }]); FX.flame(-4, -.2, -1.04, t, 2, .8); FX.fireflies([-12, -13, 13, 10], 20, t, 4); };
const onSteps = (t, nod, boy = false, he = true) => { title.drawActors(t, calm.matches); pose('thatha', -5.35, 1.7, .25 + (nod ? .5 : 0), { z: -1.02, sit: 1, talk: he ? .5 : 0, bow: nod * .1 }); pose('boy', -5.3, 2.75, -.35 - nod * .5, { z: -.72, sit: 1, bow: nod * .5, talk: boy ? .4 : 0 }); draw(t, 'thatha', 'boy'); };
const asleep = (u, t, wake) => sleeper(t, wake, more => { pose('water', 0, 0, .75, { sit: 1, z: -.35, bow: .85 * (1 - wake), ...more }); draw(t, 'water'); });
const onward = u => 1.6 + u * 1.5, goes = u => travel('water', v => [onward(v), 7.75], u, 0);
const trail = (u, t) => { if (calm.matches) return; for (let k = 0; k < 7; k++) { const q = (t * .9 + k / 7) % 1; FX.mote(onward(u) - q * 2.2, 7.75 + (R.hash(k, 3) - .5) * .8, .05 + Math.sin(q * 3.1) * .35, [196, 236, 240], 1 - q); } };
const boatPath = u => { const k = span(u, 5.6, 10.6); return k < .55 ? [lerp(4.8, 2.6, k / .55), CH.y] : [lerp(2.6, .4, (k - .55) / .45), CH.y + (k - .55) * .3]; };
const SHOTS = [
  { id: 'lane', at: 0, place: 'green', state: FULL, join: ['fade', 1.4], still: 3.4, lead: 'thatha',
    eye: u => [-9.4 + 1.72 * u, 2.4],
    draw(u, t) {
      const x = -10.6 + 1.72 * u;
      travel('thatha', v => [-10.6 + 1.72 * v, 3], u, 0, { talk: Math.sin(u * 1.1) > .3 ? .5 : 0 });
      travel('boy', v => [-10.6 + 1.72 * v + 1.9 + Math.sin(v * 1.5) * 1.25, 2.1 + Math.cos(v * 1.5) * .95], u, 1);
      pose('amma', 4.6, -3.9, 2.2, { wave: span(u, 2.6, 3.2) }); pose('walker', -2.6, .1, 2.6, { hold: 1 }); pose('farmer', -9.5, 7.6, -1.2, { wave: span(u, .4, .9) * (1 - span(u, 3, 3.6)) });
      draw(t, 'boy', 'amma', 'walker', 'farmer'); P.pot(cast.walker.hands[0][0], cast.walker.hands[0][1], cast.walker.hands[0][2] - .1, .24, C.brass, 'gloss');
      if (x > -99) village.drawReed(t);
    } },
  { id: 'lesson', at: 11.2, place: 'green', state: FULL, join: ['dissolve', .7], still: 4.6,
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
  { id: 'stone', at: 23.7, place: 'green', state: FULL, join: ['dissolve', .5], still: 1.6, eye: () => [2.6, -.9],
    draw(u, t) {
      pose('thatha', 3.3, -2.25, 1.9, { crouch: .8, talk: .6 }); pose('boy', 1.05, -.75, 0, { crouch: .7, reach: 1, bow: .1 });
      cast.boy.x += Math.sin(u * 2) * .06; draw(t, 'thatha', 'boy');
    } },
  { id: 'box', at: 26.7, place: 'green', state: FULL, join: ['dissolve', .4], still: 2.2, eye: () => [7.6, -3.1],
    draw(u, t) {
      const open = u > 1.7;
      pose('thatha', 8.75, -3.9, 2.4, { sit: 1, z: .06, talk: open ? .8 : 0, bow: .1 }); pose('boy', 6.55, -3.9, .5, { sit: 1, z: .34, reach: open ? 0 : 1, wave: open ? span(u, 1.7, 2) : 0 });
      draw(t, 'thatha', 'boy'); I.lowTable(7.15, -3.6, 8.15, -2.9, .4); I.puzzleBox(7.65, -3.25, .4, open);
    } },
  { id: 'staff', at: 29.4, place: 'green', state: FULL, join: ['dissolve', .4], still: 1.25, eye: () => [.2, 1.6],
    draw(u, t) { // he lunges, is turned aside, and is made to try again
      const beat = (u % 1.5) / 1.5, hit = Math.sin(clamp(beat * 1.6, 0, 1) * Math.PI);
      pose('thatha', -1.25 - hit * .25, 2.1, .05, { grip: 1, crouch: .12 + hit * .1 }); pose('boy', 1.35 - hit * 1.05, 2.2, Math.PI, { grip: 1, crouch: .1, move: hit * .6, run: .4, phase: u * 1.4 });
      draw(t, 'thatha', 'boy');
      for (const [p, s] of [[cast.thatha, 1], [cast.boy, -1]]) { p.hands[0][2] += hit * .22 * s; p.hands[1][2] -= hit * .18 * s; staff(p); }
      if (between(beat, .29, .37)) for (let k = 0; k < 6; k++) { const q = R.project(-.35, 2.2, 1.5), a = k * 1.05; R.dot(q.sx + Math.cos(a) * 4, q.sy + Math.sin(a) * 4, rgb(255, 244, 200)); }
    } },
  // the story he told, seen by moonlight. Amma's own version, later, is told by a lamp and is not quite the same
  { id: 'dusk', at: 32.4, place: 'tank', state: null, join: ['dissolve', .9], still: 3, eye: u => [-3.4 + u * .06, 1.6], draw(u, t) { onSteps(t, 0); }, light(u, t) { lamplit(t); } },
  { id: 'dust', at: 40, place: 'old', state: null, join: ['dissolve', 1.4], still: 3, eye: u => [22.4 + u * .32, -20.6 + u * .3], draw() {},
    over(u, t) { if (!calm.matches) { FX.leaves(12, -30, 34, -8, .4, 0, t); for (let k = 0; k < 26; k++) { const q = (t * .22 + R.hash(k, 2)) % 1, a = 12 + R.hash(k, 4) * 22, b = -30 + R.hash(k, 6) * 22; FX.mote(a - q * 7, b + q * 7, .1 + Math.sin(q * 3.1) * .7, [226, 214, 210], .75 * Math.sin(q * 3.1)); } } }, light() { moonlit(); } },
  { id: 'deep', at: 46, place: 'deep', state: null, join: ['dissolve', 1.5], still: 3, eye: u => [1.6 - u * .12, .2], draw(u, t) { asleep(u, t, 0); }, light() { under(); } },
  { id: 'ask', at: 52.2, place: 'old', state: null, join: ['dissolve', 1], still: 7, eye: () => [ROCK.x + .3, ROCK.y + 1.2],
    draw(u, t, now) { // an ear to the stone; then three knocks, and stillness
      const hit = calm.matches ? 0 : Math.max(0, ...ASKING.map(s => 1 - Math.abs(now - s) / .13)), up = span(u, 3.4, 4.2);
      pose('kid', ROCK.x - .1, ROCK.y + 1.95 - hit * .05, -Math.PI / 2 + .25, { crouch: .55 * (1 - up), bow: .45 * (1 - up), reach: up * (1 - span(u, 7.5, 8)) * (.6 + hit * .4) }); draw(t, 'kid');
    }, over(u, t, now) { for (const s of ASKING) FX.knock('y', ROCK.y + 1.35, ROCK.x + .1, 1.1, (calm.matches ? ASKING[1] + .4 : now) - s, 1.5, [226, 240, 255]); }, light() { moonlit(); } },
  { id: 'stir', at: 59.9, place: 'deep', state: null, join: ['dissolve', .6], still: 2.4, eye: u => [.9, .2 - u * .1], draw(u, t) { asleep(u, t, span(u, .9, 2.4)); }, over(u, t) { for (let k = 0; k < 3; k++) FX.ring(.2, 0, 2.9, u - .1 - k * .42, { life: 1.5, reach: 5, light: PALEST }); }, light() { under(); } },
  { id: 'rise', at: 63.2, place: 'old', state: null, join: ['dissolve', .8], still: 4, eye: () => [SPRING.x + .4, SPRING.y + .3],
    draw(u, t) {
      const grow = span(u, 0, 2), up = span(u, .9, 3.2); drawSpring(t, 1 - grow * .4, grow, 0); pose('kid', SPRING.x - 2.7, SPRING.y + .9, -.3, { bow: -.12 * up, wave: span(u, 3.6, 4.1) });
      pose('water', SPRING.x - .1, SPRING.y, .3, { z: -2.7 * (1 - up) - .12, bow: span(u, 3, 3.8) * .22 }); if (up > .02) draw(t, 'water'); draw(t, 'kid');
    }, over(u, t) { FX.rings(SPRING.x, SPRING.y, .02, t, .9, { reach: 1.3, on: (x, y) => inSpring(x, y, .95) }); FX.splash(SPRING.x, SPRING.y, 0, u - .2, 1.1); }, light() { moonlit(); } },
  { id: 'walk', at: 68.4, place: 'thirsty', state: null, join: ['dissolve', .9], still: 3.4, lead: 'water', eye: u => [onward(u) - .6, 6.4], draw(u) { this.state.u = u; goes(u); }, over(u, t) { trail(u, t); }, light() { moonlit(); } },
  { id: 'doors', at: 75, place: 'spring', state: null, join: ['dissolve', 2.4], still: 4.4, lead: 'water', eye: u => [onward(u + 6.6) - .6, 6.4],
    draw(u, t) { // the land turns green round her as she goes, and doors open
      this.state.u = u + 6.6; goes(u + 6.6);
      pose('amma', 13.2, 5.2, 1.4, { wave: span(u, 1.2, 1.7) }); pose('man', 17.3, 5.1, 1.2, { bow: span(u, 2.4, 3) * .3 }); pose('kid', 19.5, 5.7, 1.9, { wave: span(u, 3.8, 4.2) }); draw(t, 'amma', 'man', 'kid');
    }, over(u, t) { trail(u + 6.6, t); }, light(u) { moonlit(span(u, .4, 4)); } },
  { id: 'dusk2', at: 81.4, place: 'tank', state: null, join: ['dissolve', 1], still: 4, eye: u => [-3 + u * .04, 1.6], draw(u, t) { onSteps(t, span(u, 3.4, 5.2), between(u, 1, 2.3), between(u, 3, 6)); }, light(u, t) { lamplit(t); } },
  { id: 'night', at: 89, place: 'room', state: { sun: false }, join: ['dissolve', .6], still: 4.6, eye: () => [9.6, 2.9],
    draw(u, t, now) {
      const tap = (list, k = list.findIndex(s => now >= s - .12 && now < s + .12)) => k >= 0 ? 1 - Math.abs(now - list[k]) / .12 : 0, first = KNOCKS.slice(0, 3), back = KNOCKS.slice(3), a = tap(first), b = tap(back);
      pose('thatha', 8.75, 1.35, -1.35 + (now < 92.3 ? .5 : 0), { reach: span(now, 92.4, 93), bow: .12 }); cast.thatha.y -= b * .06; draw(t, 'thatha');
      // the boy under his blanket, one arm out
      const y = 1.1, sit = span(now, 94.4, 95); R.sphere(11.05, y, .92, .17, PEOPLE.vinayBoy.skin, 'solid'); for (const [dx, dy, dz, r] of [[-.08, 0, .1, .17], [.02, -.12, .1, .1], [-.05, .12, .12, .1]]) R.sphere(11.05 + dx, y + dy, .92 + dz, r, PEOPLE.vinayBoy.hair, 'solid');
      R.capsule([11.45, y, .72], [12.5, y + .02, .68], .22, .17, [70, 108, 138], 'solid');
      const hand = [11.3, lerp(.42, .26, a), lerp(1.04, 1, a)]; if (sit < 1) { R.capsule([11.3, y - .1, .82], hand, .06, .05, PEOPLE.vinayBoy.shirt, 'solid'); R.sphere(...hand, .07, PEOPLE.vinayBoy.skin, 'solid'); }
      for (const s of KNOCKS) { // each knock runs along the pipe to the other room
        const k = (now - s) / .55, from = KNOCKS.indexOf(s) < 3 ? 11.3 : 8.8, to = from > 10 ? 8.8 : 11.3; if (k < 0 || k > 1) continue;
        for (let q = -.16; q <= .16; q += .04) R.plot(lerp(from, to, k) + q, house.PIPE.y + .1, house.PIPE.z + .05, rgb(255, 226, 150));
      }
    },
    light(u, t) { const p = R.project(house.LAMP.x + 2.4, 1.2, .8), q = R.project(11.5, 1.2, .8); R.grade([.36, .38, .62], [{ x: p.sx, y: p.sy, r: 74 * FX.flicker(t), mul: [1.1, .92, .66] }, { x: q.sx, y: q.sy, r: 40, mul: [.66, .68, .92] }]); house.flames(t); } },
  { id: 'rains', at: 95.4, place: 'green', state: FULL, join: ['dissolve', .6], still: .6, eye: u => [3.6 + u * .1, 5], draw(u, t) { village.drawReed(t); boatAt(2.75 + .9 * (1 - span(u, 0, 1.6)), CH.y, t); }, over(u, t) { FX.rings(2.75 + .9 * (1 - span(u, 0, 1.6)), CH.y, -.18, t, .7, { on: village.wet, reach: .6 }); falling(t); } },
  { id: 'drought', at: 96.8, place: 'dry', state: DRY, join: ['dissolve', 1.5], still: 1.7, eye: u => [3.72 + u * .1, 5], draw(u, t) { village.drawReed(t); P.paperBoat(2.75, CH.y, -.36, 2.9, .34); }, over(u, t) { falling(t); } },
  { id: 'map', at: 100.6, place: 'room', state: { sun: false }, join: ['dissolve', .6], still: 2.6, eye: () => [5, 3],
    draw(u, t) {
      const take = span(u, 1.7, 2.4), [x0, y0, x1, y1] = house.TABLE;
      pose('old', 5.1, 2.75, Math.PI / 2, { bow: .22 * (1 - take), reach: u < 1.7 ? .8 : 0, hold: take }); draw(t, 'old');
      R.top(x0 + .12, y0 + .12, x1 - .12, y1 - .15, .48, (a, b) => { const r = Math.abs(b - 3.8 - Math.sin(a * 5) * .16) < .035; return shade(r ? C.water[2] : I.PAPER, r ? 3 : Math.abs((a - x0) % .38) < .03 ? 2 : 4); });
      const [hx, hy, hz] = cast.old.hands[0], cx = lerp(5.45, hx, take), cy = lerp(3.55, hy, take), cz = lerp(.55, hz + .12, take); // his brass compass
      R.sphere(cx, cy, cz, .13, C.brass, 'gloss'); R.plot(cx, cy + .1, cz + .16, rgb(255, 250, 236));
    },
    light(u, t) { const p = R.project(house.LAMP.x, 2.2, .8); R.grade([.42, .4, .58], [{ x: p.sx, y: p.sy, r: 92 * FX.flicker(t), mul: [1.14, .96, .7] }]); house.flames(t); } },
  { id: 'forest', at: 103.9, place: 'forest', state: null, join: ['fade', .9], still: 1.8, eye: u => { const a = -1.4 - span(u, 0, 6) * 2.4; return [a, a]; },
    draw(u, t) { const go = v => forestPath(4.2 - v * 1.62); travel('old', go, u, 0, { hold: 1 }); if (u < 6.2) { draw(t, 'old'); this.lamp = R.project(...P.lantern(...cast.old.hands[0], true)); } },
    light(u, t) { // the light goes in among the trees, is seen twice more, and is not seen again
      const gone = 1 - span(u, 4, 5.3), wink = u > 3.1 && Math.sin(u * 6.5) > .55 ? .45 : 1, r = 46 * gone * wink, q = this.lamp;
      R.grade([.27, .29, .46], q && r > 3 ? [{ x: q.sx, y: q.sy, r, mul: [1.2, .94, .58] }] : []);
      if (q && r > 3) for (const [dx, dy] of [[0, 0], [1, 0], [0, 1]]) R.dot(q.sx + dx, q.sy + dy, rgb(255, 240, 180));
    } },
  { id: 'black', at: 110, place: 'road', state: null, join: ['fade', .01], still: 1, eye: () => [40, 3], draw() {}, light() { R.fade(1); } },
  { id: 'wake', at: 114.4, place: 'road', state: null, join: ['fade', .01], still: 12, eye: u => [busAt(u) + SEAT.x - .2, 1.5],
    draw(u, t) { if (!calm.matches) dust(busAt(u), 1.82, t); },
    shadow(u) { R.boxShadow(busAt(u), 1.82 - 1.42, busAt(u) + 11.4, 1.82 + 1.42, 1.7); },
    ride(u, t) { // the bus is what stays still; the road goes by under it
      const jolt = calm.matches ? 0 : Math.sin(t * 9) * .03 + Math.max(0, Math.sin(t * 1.7) - .93) * .6, on = R.snapped(busAt(u), 1.82, jolt), x = busAt(u) + on.x, y = 1.82 + on.y, p = R.project(x + 5.7, y, 1.5);
      R.ride(0, [p.sx - 78, p.sy - 62, p.sx + 78, p.sy + 62], on, () => R.asActor(1, () => {
        R.drawSprite(busInside(), x + .01, y + .01, jolt); wheels(x, y, t);
        const up = span(u, 3.3, 3.75), look = span(u, 4.4, 5) * (1 - span(u, 8.2, 8.8)), read = span(u, 8.8, 9.5), nod = Math.sin(t * 1.3) * .05;
        pose('driver', x + 1.15, y - .66, Math.PI, { z: jolt + 1, sit: 1, reach: .7 }); pose('rider', x + 8.85, y - .8, 3, { z: jolt + SEAT.z, sit: 1, bow: nod + .12 }); pose('man', x + 7.3, y + .8, Math.PI, { z: jolt + SEAT.z, sit: 1, bow: .45 + nod });
        pose('conductor', x + 2.5, y - .1, .1, { z: jolt + 1, wave: span(u, 2.6, 2.9) * (1 - span(u, 5, 5.4)), talk: between(u, 2.8, 5.6) ? .7 : 0 });
        // chin on his chest; the shout reaches him; he sits up, looks out at the fields, and finds the message again
        pose('vinay', x + SEAT.x, y + SEAT.y, Math.PI - look * .4 - read * .1, { z: jolt + SEAT.z + Math.sin(Math.PI * span(u, 3.25, 3.7)) * .12, sit: 1, hold: read, bow: (.72 + nod) * (1 - up) - Math.sin(Math.PI * span(u, 3.3, 4.3)) * .1 + read * .2 });
        draw(t, 'driver', 'rider', 'man', 'conductor', 'vinay');
        if (read > .3) { const [a, b, c] = cast.vinay.hands[0]; R.box(a - .06, b - .04, c + .02, a + .06, b + .05, c + .24, C.dark, 1); R.plot(a, b + .08, c + .15, rgb(214, 240, 240)); }
      }));
    },
    light(u) { R.lids(calm.matches ? 1 : u < .9 ? 0 : u < 1.5 ? Math.sin((u - .9) / .6 * Math.PI) * .3 : u < 1.9 ? 0 : u < 2.8 ? Math.sin((u - 1.9) / .9 * Math.PI) * .5 : u < 3.2 ? 0 : span(u, 3.2, 4.2) * 1.3); } },
];
SHOTS.find(s => s.id === 'walk').state = { u: 0, get to() { return onward(this.u) - .9; } }; SHOTS.find(s => s.id === 'doors').state = { u: 0, get to() { return onward(this.u) - .9; } };
const falling = t => { if (!calm.matches) FX.leaves(-1, 2, 9, 8, 5, 14, t * 2.2); };

const OPEN = { green: () => village.open('then'), room: () => house.open('then'), forest: openForest, road: openRoad, tank: title.open, old: openOld, deep: openDeep, thirsty: () => openSpring('dry'), spring: openSpring };
export const OPENING = { name: 'opening', shots: SHOTS, cues: CUES, length: LENGTH, open: OPEN };

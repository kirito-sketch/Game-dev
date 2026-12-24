// Amma's story of the king and the banyan, told by the lamp. Words and timing are in ../data/story.js; film.js plays it.
import * as R from '../renderer.js';
import * as FX from '../effects.js';
import { PALETTE as C } from '../config.js';
import * as P from '../props.js';
import * as house from '../scenes/house.js';
import { openOld, openSpring, drawSpring, inSpring, walkLine, stepAt, SPRING, SAGE, CHANNEL, POOL_AT } from './old-places.js';
import { cast, span, between, pose, travel, draw } from './cast.js';
import { CUES, LENGTH } from '../data/story.js';
const { lerp, shade, clamp } = R;

const ROOM = { sun: false }, dark = t => { house.light({ lamp: true, evening: true }, t); };
// everything in the story is seen as if by the lamp she tells it by: gold in the middle, warm dark at the edges
const told = (mul = [1.04, .93, .78], edge = [.5, .36, .4]) => { const v = R.view; R.grade(edge, [{ x: v.x + v.w / 2, y: v.y + v.h / 2, r: Math.hypot(v.w, v.h * 1.5) * .74, mul }]); };
const byLamp = talk => { pose('now', 6.35, 1.75, 1.1, { sit: 1, z: -.32, talk }); pose('vinay', 4.55, 2.55, -.35, { sit: 1, z: -.3, bow: .06 }); };
const sandals = (x, y, yaw, worn, z = 0) => { for (const s of [-1, 1]) { const a = x - Math.sin(yaw) * .13 * s, b = y + Math.cos(yaw) * .13 * s; for (let q = -.16; q <= .16; q += .05) for (let w = -.06; w <= .06; w += .05) if (!(worn && R.hash(q * 60 + s, w * 60) > .62)) R.plot(a + Math.cos(yaw) * q - Math.sin(yaw) * w, b + Math.sin(yaw) * q + Math.cos(yaw) * w, z + .06, shade(worn ? C.wood : C.brass, worn ? 2 : 3)); } };
const potIn = (who, c = C.clay) => { const [x, y, z] = cast[who].hands[0]; P.pot(x, y, z - .12, .24, c); };
const down = (x, y) => stepAt(x, y);

const SHOTS = [
  { id: 'lamp', at: 0, place: 'home', state: ROOM, join: ['fade', 1], still: 2, eye: () => [5.1, 1.7],
    draw(u, t) { byLamp(between(u, 1.8, 6) ? .7 : 0); draw(t, 'now', 'vinay'); }, light(u, t) { dark(t); } },
  { id: 'wells', at: 4.4, place: 'old', state: null, join: ['dissolve', 1.3], still: 3, eye: u => [.6 - u * .1, .5],
    draw(u, t) { // he looks into the well himself, and there is nothing in the bucket either
      const lean = span(u, .8, 1.8) * (1 - span(u, 3.6, 4.4));
      pose('king', 1.75, .65, Math.PI + .35, { bow: lean * .35, crouch: lean * .3, reach: lean * .7 }); pose('walker', -.4, 2.7, -1.3, { hold: 1 }); pose('man', -3.2, -1, .2, { bow: .16 }); pose('kid', 1.7, 3.3, -1.8);
      draw(t, 'king', 'walker', 'man', 'kid'); potIn('walker');
    }, light() { told(); } },
  { id: 'sandals', at: 9.6, place: 'old', state: null, join: ['dissolve', .7], still: 4.4, lead: 'king', eye: u => walkLine(.12 + u * .098),
    draw(u, t) { // one pair after another is left where it gave out
      const go = v => walkLine(.08 + v * .105); travel('king', go, u, 0, { bow: .1 + u * .02 });
      for (const [k, at] of [[.16, 1], [.36, 3.2], [.58, 5.4]]) if (u > at) { const [x, y] = walkLine(k); sandals(x + .3, y + .5, -.8 + k * 3, true); }
    }, over(u, t) { FX.leaves(5, -16, 16, -4, .5, 0, t); const [x, y] = walkLine(.08 + u * .105); for (let k = 0; k < 4; k++) { const q = (t * 1.1 + k / 4) % 1; FX.mote(x - q * .9, y + q * .9, .08 + q * .35, [232, 200, 158], .8 - q); } }, light() { told([1.1, .96, .76]); } },
  { id: 'sage', at: 17, place: 'old', state: null, join: ['dissolve', .7], still: 4.6, eye: () => [SAGE.x - .5, SAGE.y + 1.1],
    draw(u, t) { // a new pair, held out. Then he points back the way the king has come from
      const give = span(u, .9, 1.7), took = span(u, 2.4, 3.1), point = span(u, 5.2, 5.9);
      pose('sage', SAGE.x, SAGE.y, 2.2 + point * 1.1, { sit: 1, z: -.2, hold: give * (1 - took), wave: 0, reach: point, talk: u > 6 ? .3 : 0 });
      const off = span(u, 7.4, 8.4); pose('king', SAGE.x - 1.35 + off * -.2, SAGE.y + 1.55, -.85 + span(u, 6.6, 7.4) * 3.3, { crouch: .34 * (1 - span(u, 3.6, 4.4)), bow: .24 * (1 - span(u, 6, 7)), hold: took * .8, move: 0 });
      draw(t, 'sage', 'king'); const from = cast.sage.hands[0], to = cast.king.hands[0]; if (u > .9) sandals(lerp(from[0], to[0], took), lerp(from[1], to[1], took), .6, false, lerp(from[2], to[2], took));
    }, light() { told([1.08, .94, .76]); } },
  { id: 'kneel', at: 26.6, place: 'old', state: null, join: ['dissolve', .9], still: 5.6, eye: () => [SPRING.x + .1, SPRING.y + .3],
    draw(u, t) {
      const down = span(u, 1.4, 2.6), shake = u > 4.2 && u < 6.6 ? Math.sin(u * 40) * .025 : 0; pose('king', SPRING.x + 2.5 + shake, SPRING.y - .7, 2.9, { crouch: down, bow: down * .3, reach: down * .8 });
      drawSpring(t, span(u, 3.7, 5.6), 0, 0); draw(t, 'king');
    }, over(u, t) { if (u > 4.2 && u < 6.8) for (let k = 0; k < 16; k++) { const q = ((u - 4.2) * 1.3 + k / 16) % 1, a = k * 2.4, r = .4 + R.hash(k, 3) * 1.8; FX.mote(SPRING.x + Math.cos(a) * r, SPRING.y + Math.sin(a) * r, Math.sin(q * 3.1) * (.5 + R.hash(k, 5)), [190, 130, 92]); } }, light() { told(); } },
  { id: 'rise', at: 33.2, place: 'old', state: null, join: ['dissolve', .3], still: 5.4, eye: () => [SPRING.x + .1, SPRING.y + .3],
    draw(u, t) {
      const grow = span(u, 0, 2.6), up = span(u, 2.2, 5); drawSpring(t, 1 - grow * .4, grow, 0);
      pose('king', SPRING.x + 2.5, SPRING.y - .7, 2.9, { crouch: 1 - up * .4, bow: .3 - up * .3, reach: .4 * (1 - up) });
      pose('water', SPRING.x - .1, SPRING.y, .65, { z: -2.7 * (1 - up) - .12, grip: u > 4.6 ? 1 : 0, bow: u > 4.6 ? .16 : 0 }); if (up > .02) draw(t, 'water'); draw(t, 'king');
    }, over(u, t) { this.water(u, t, 1); FX.splash(SPRING.x, SPRING.y, 0, u - .2, 1.3); if (u > 4.8) { const [x, y, z] = cast.water.hands[1]; for (let k = 0; k < 3; k++) FX.drip(x + k * .05, y + k * .04, z - .1, 0, t + k * .37, .9, { on: () => false }); } },
    water(u, t, g) { FX.rings(SPRING.x, SPRING.y, .02, t, .9, { reach: 1.3, on: (x, y) => inSpring(x, y, g * .95) }); }, light() { told([1.02, .95, .84]); } },
  { id: 'promise', at: 40.8, place: 'old', state: null, join: ['dissolve', .6], still: 8, eye: u => [SPRING.x + .4, SPRING.y + .6 + span(u, 5, 9) * 1.4],
    draw(u, t) { // she points, and the water has already set off
      const point = span(u, 4.6, 5.4); drawSpring(t, .6, 1, span(u, 5.6, 9.6)); pose('water', SPRING.x - .1, SPRING.y, .65 + point * .75, { z: -.12, reach: point, talk: between(u, 4.2, 5) ? .5 : 0 }); pose('king', SPRING.x + 2.5, SPRING.y - .7, 2.9, { crouch: .25, talk: between(u, .6, 3.2) ? .7 : 0, bow: .12 }); draw(t, 'water', 'king');
    }, over(u, t) { FX.rings(SPRING.x, SPRING.y, .02, t, 1.1, { reach: 1.3, on: (x, y) => inSpring(x, y, .95) }); }, light() { told([1.02, .95, .84]); } },
  { id: 'steps', at: 51.4, place: 'spring', state: { to: 99 }, join: ['dissolve', .9], still: 3, eye: u => [1.6 + span(u, 1.8, 6.6) * 11, 2.6 + span(u, 1.8, 6.6) * 2.6],
    draw(u, t) { // the builder at the last of her steps; then along the channel, house by house
      const hit = Math.abs(Math.sin(u * 4.2)); pose('builder', 3.1, 1.3, 2.7, { z: down(3.1, 1.3), crouch: .55 + hit * .1, reach: 1, bow: .1 }); const [x, y, z] = cast.builder.hands[0];
      pose('kid', 7.4, 7.7, -1.5, { crouch: .8, reach: 1 }); pose('walker', 12.2, 7.6, -1.4, { crouch: .5, reach: 1 }); pose('amma', 13.6, 5.2, 2.2, { hold: 1 }); pose('man', 18.4, 7.8, -1.6, { hold: 1 }); pose('rider', 19.8, 5.3, 1.6, { wave: span(u, 4.4, 5) });
      draw(t, 'builder', 'kid', 'walker', 'amma', 'man', 'rider'); R.capsule([x, y, z - .1], [x - .2, y + .1, z + .35], .05, .05, C.wood, 'solid'); R.sphere(x - .2, y + .1, z + .4, .1, C.dark, 'solid'); potIn('amma', C.brass); potIn('man'); P.pot(12.2, 6.95, .02, .24, C.clay);
    }, over(u, t) { FX.rings(0, 0, POOL_AT, t, 1.5, { reach: 1.4, light: C.water }); if (Math.sin(u * 4.2) > .9) for (let k = 0; k < 4; k++) FX.mote(2.5 + R.hash(k, Math.floor(t * 9)) * .4, 1.3, -.7 + R.hash(k, 4) * .4, [244, 226, 196]); }, light() { told([1.08, 1, .84], [.56, .46, .44]); } },
  { id: 'wall', at: 58.6, place: 'spring', state: null, join: ['dissolve', .7], still: 5, eye: u => [CHANNEL.wall + 2 + span(u, 3, 6.4) * 2.4, 6],
    draw(u, t) { // stone on stone, and the far end of the channel goes quiet
      this.state.u = u;
      const n = Math.floor(span(u, .5, 3.6) * 9); for (let k = 0; k < n; k++) { const row = Math.floor(k / 3); R.box(CHANNEL.wall - .22, CHANNEL.y - .66 + (k % 3) * .44, -.38 + row * .34, CHANNEL.wall + .22, CHANNEL.y - .24 + (k % 3) * .44, -.06 + row * .34, C.laterite, k); }
      pose('prince', 2.1, 8.5, -.55, { reach: between(u, .4, 3.4) ? .9 : 0 }); pose('man', CHANNEL.wall + .4, 7.7, -1.75, { crouch: .5 * (1 - span(u, 3.6, 4.2)), reach: 1 - span(u, 3.6, 4.2) }); pose('walker', 8.6, 7.5, -1.5, { hold: 1, bow: span(u, 4, 5) * .3 }); pose('kid', 9.8, 7.6, -2.2);
      draw(t, 'prince', 'man', 'walker', 'kid'); potIn('walker');
    }, light() { told([1.02, .9, .76], [.5, .36, .4]); } },
  { id: 'down', at: 65.4, place: 'spring', state: { to: CHANNEL.wall }, join: ['dissolve', .9], still: 2.4, eye: () => [-.3, .2],
    draw(u, t) { // down the steps and under, without hurrying
      const y = 4.7 - Math.min(u, 6.2) * .78, z = down(0, y), low = clamp((3 - y) * .9, 0, 2.6); if (low < 2.5) { travel('water', v => [0, 4.7 - v * .78], Math.min(u, 6), 0, { z: Math.min(z, 0) - low }); if (u < 5.6) draw(t, 'water'); }
    }, over(u, t) { if (u > 2.2) for (let k = 0; k < 5; k++) FX.ring(0, 4.7 - (2.2 + k * .55) * .78, POOL_AT, u - 2.2 - k * .55, { life: 2.6, reach: 1.7 }); }, light(u) { const k = span(u, 3, 7); told([1 - k * .25, .92 - k * .2, .84], [.44, .34, .44]); } },
  { id: 'last', at: 73.2, place: 'home', state: ROOM, join: ['dissolve', 1.2], still: 1.8, eye: () => [5.1, 1.7], draw(u, t) { byLamp(0); draw(t, 'now', 'vinay'); }, light(u, t) { dark(t); } },
];
SHOTS.find(s => s.id === 'wall').state = { get to() { return lerp(24, CHANNEL.wall, span(this.u || 0, 3, 6)); }, still: false };
const OPEN = { old: openOld, spring: openSpring };
export const FOLKLORE = { name: 'folklore', shots: SHOTS, cues: CUES, length: LENGTH, open: OPEN };

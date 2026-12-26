// Small jointed people. The two-bone limb solver and distance-driven gait follow the approach in Pixel Plays
// Cricket (MIT, see THIRD_PARTY_NOTICES.md); the bodies, clothes and poses are KONERU's.
import { LOOK, own as painted } from './look.js';
import { capsule, sphere, castShadow, snapped, lerp, ease, clamp } from './renderer.js';

const THIGH = .58, SHIN = .58, UPPER = .46, FORE = .48;
function limb(a, t, l1, l2, pole) {
  let d = [t[0] - a[0], t[1] - a[1], t[2] - a[2]], n = Math.hypot(...d) || 1e-6;
  const max = (l1 + l2) * .999;
  if (n > max) { d = d.map(v => v * max / n); n = max; }
  const u = d.map(v => v / n), x = (l1 * l1 - l2 * l2 + n * n) / (2 * n), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  const k = pole[0] * u[0] + pole[1] * u[1] + pole[2] * u[2];
  const p = pole.map((v, i) => v - u[i] * k), pn = Math.hypot(...p) || 1;
  return { mid: a.map((v, i) => v + u[i] * x + p[i] / pn * h), end: a.map((v, i) => v + d[i]) };
}
export const newPerson = (look, x, y, yaw) => ({
  look, x, y, z: 0, yaw, phase: 0, move: 0, run: 0, crouch: 0, reach: 0, talk: 0, bow: 0, wave: 0, point: 0, sit: 0, hold: 0, grip: 0, carry: 0, hands: [[x, y, 1.6], [x, y, 1.6]], breath: Math.abs(x * 3.1 + y) % 6,
});
export const cycleOf = run => lerp(1.55, 2.5, run);
// advance the walk cycle by the distance covered, so planted feet never slide
export function stride(p, dist, dt, moving, running) {
  p.run += (Number(running) - p.run) * Math.min(1, dt * 9);
  p.move += (Number(moving) - p.move) * Math.min(1, dt * (moving ? 14 : 11));
  const was = p.phase;
  p.phase += dist / cycleOf(p.run);
  return Math.floor(was * 2) !== Math.floor(p.phase * 2); // a foot has landed
}
export function turnTo(p, yaw, k) {
  p.yaw += Math.atan2(Math.sin(yaw - p.yaw), Math.cos(yaw - p.yaw)) * Math.min(1, k);
}

// local axes: a forward, b to the side, c up
export function drawPerson(p, time) {
  if (painted('person', p, time)) return;
  const own = LOOK.clear && !LOOK.clear.plain, t = LOOK.clear ? LOOK.clear.dress(p.look) : p.look, k = t.scale, fx = Math.cos(p.yaw), fy = Math.sin(p.yaw);
  const on = snapped(p.x, p.y, p.z), X = p.x + on.x, Y = p.y + on.y; // always on a whole pixel, so a body keeps its shape as it travels
  const P = v => [X + (fx * v[0] - fy * v[1]) * k, Y + (fy * v[0] + fx * v[1]) * k, p.z + v[2] * k];
  const bone = (a, b, r0, r1, c) => { const A = P(a), B = P(b); capsule(A, B, r0 * k, r1 * k, c, 'solid'); castLimb(A, B, r0 * k); };
  const ball = (a, r, c) => { const A = P(a); sphere(A[0], A[1], A[2], r * k, c, 'solid'); castShadow(A[0], A[1], A[2], r * k * .9, 1, 0); };

  const gown = !!t.sari, stance = lerp(.57, .4, p.run), travel = stance * cycleOf(p.run) * (gown ? .7 : 1) * p.move;
  const foot = (ph, b) => {
    const q = ((ph + stance / 2) % 1 + 1) % 1;
    if (q < stance) return [travel * (.5 - q / stance), b, .12];
    const w = (q - stance) / (1 - stance);
    return [travel * (ease(w) - .5), b, .12 + Math.sin(Math.PI * w) * lerp(.13, .34, p.run) * p.move];
  };
  const swing = Math.cos(p.phase * Math.PI * 2) * p.move, breathe = Math.sin(time * 1.7 + p.breath) * (own ? 0 : .012) * (1 - p.move);
  const bob = (Math.cos(p.phase * Math.PI * 4) * lerp(.03, -.07, p.run)) * p.move;
  const lean = p.move * lerp(.05, .24, p.run) + p.crouch * .75 + (t.sari && !t.short ? .1 : 0);
  const hip = [-p.crouch * .22, 0, 1.22 + bob - p.crouch * .52 - p.sit * .52];
  const feet = [foot(p.phase, -.14), foot(p.phase + .5, .14)];
  if (p.sit) feet.forEach(f => { f[0] = lerp(f[0], .62, p.sit); });
  if (p.crouch) { feet[0][0] += p.crouch * .22; feet[1][0] -= p.crouch * .2; }
  feet.forEach((f, n) => {
    const h = [hip[0], (n ? 1 : -1) * .14, hip[2]], leg = limb(h, f, THIGH, SHIN, [1, 0, .1]);
    if (!gown || t.short) {
      bone(h, leg.mid, .17, .135, gown ? t.skin : t.legs);
      bone(leg.mid, [leg.end[0], leg.end[1], leg.end[2] + .1], .13, .1, gown ? t.skin : t.legs);
    }
    bone([leg.end[0], leg.end[1], leg.end[2] + .03], [leg.end[0] + .17, leg.end[1], leg.end[2] - .03], .115, .095, t.shoe);
  });
  if (gown) { // one wrapped shape that follows the knees, with a coloured border at the hem
    const hem = t.short ? .62 : .2, drift = (feet[0][0] + feet[1][0]) / 2;
    bone(hip, [drift * .6, 0, hem + .12], .29, .3, t.sari);
    bone([feet[0][0] * .45, -.1, hem], [feet[1][0] * .45, .1, hem], .24, .24, t.border);
  }
  const chest = [hip[0] + Math.sin(lean) * .86, 0, hip[2] + Math.cos(lean) * .86 + breathe];
  bone(hip, chest, t.scarf ? .29 : .28, .31, t.shirt);
  if (t.scarf) bone([hip[0], 0, hip[2]], [hip[0] * .5, 0, hip[2] - .42], .27, .29, t.shirt); // long kurta
  const bow = lean * .55 + p.bow, neck = [chest[0] + Math.sin(lean) * .2, 0, chest[2] + .2];
  const head = [neck[0] + Math.sin(bow) * .3 + .05, 0, neck[2] + Math.cos(bow) * .3];
  bone(neck, head, .11, .12, t.skin);
  ball(head, .245, t.skin);
  const tc = Math.cos(p.glance || 0), ts = Math.sin(p.glance || 0), hair = (a, b, c, r) => ball([head[0] + a * tc - b * ts, head[1] + b * tc + a * ts, head[2] + c], r, t.hair); // glance: the head turned on its own
  if (t.beard) { ball([head[0] + .14, 0, head[2] - .16], .15, t.beard); ball([head[0] + .2, 0, head[2] - .04], .08, t.beard); }
  if (t.moustache) { ball([head[0] + .2, .06, head[2] - .07], .065, t.moustache); ball([head[0] + .2, -.06, head[2] - .07], .065, t.moustache); }
  if (t.bag || t.curls) { // a soft mop of curls: wide, uneven and lifted off the forehead
    hair(-.1, 0, .12, .23); hair(-.08, .19, .13, .11); hair(-.08, -.19, .15, .11); hair(-.04, .1, .29, .11); hair(-.08, -.09, .31, .12); hair(-.26, .08, .16, .12); hair(-.24, -.12, .05, .12); hair(.06, .1, .22, .07);
  } else hair(-.07, 0, .09, .22);
  if (t.crown) { for (let a = 0; a < 6.2; a += .7) ball([head[0] - .03 + Math.cos(a) * .19, Math.sin(a) * .19, head[2] + .22], .06, t.crown); ball([head[0] + .16, 0, head[2] + .33], .06, t.crown); }
  if (t.knot) hair(-.06, 0, .33, .1);
  if (t.loose) { // long wet hair, down the back
    bone([head[0] - .2 * tc, -.2 * ts, head[2] + .02], [head[0] - .3 - p.move * .06, swing * .06, head[2] - .95], .16, .07, t.hair);
    if (p.sit) for (const side of [1, -1]) { hair(-.06, side * .13, .12, .16); bone([head[0] - .06, side * .24, head[2] + .02], [chest[0] + .1, side * .38, chest[2] - .55], .12, .07, t.hair); } // and forward over the shoulders when she sits
  } else if (gown && !t.short) { // a bun
    hair(-.3, 0, .02, .13);
  } else if (t.scarf) { // a long plait that lags the turn of the body
    bone([head[0] - .22, 0, head[2]], [head[0] - .34 - p.move * .08, swing * .08, head[2] - .75], .1, .06, t.hair);
  }
  if (gown && !t.short) { // the loose end of the sari across the chest and over the shoulder
    bone([chest[0] + .2, -.18, chest[2] - .5], [chest[0] + .08, .24, chest[2] + .08], .14, .13, t.sari);
    bone([chest[0] - .12, .26, chest[2] + .06], [chest[0] - .3, .22, chest[2] - .7], .13, .11, t.border);
  }
  if (t.scarf) {
    bone([chest[0] + .24, -.2, chest[2] + .06], [chest[0] + .22, .16, chest[2] - .1], .08, .08, t.scarf);
    bone([chest[0] - .16, .24, chest[2] + .06], [chest[0] - .3 - p.move * .1, .24, chest[2] - .72], .1, .08, t.scarf);
  }
  if (t.bag) {
    const lag = swing * .05;
    bone([chest[0] + .25, .2, chest[2] + .08], [hip[0] + .26, -.2, hip[2] + .12], .05, .05, t.strap);
    bone([chest[0] - .24, .2, chest[2] + .1], [hip[0] - .22, -.22, hip[2] + .12], .05, .05, t.strap);
    bone([hip[0] - .16 + lag, -.36, hip[2] - .02], [hip[0] + .14 + lag, -.36, hip[2] - .02], .19, .19, t.bag);
    bone([hip[0] - .12 + lag, -.42, hip[2] + .08], [hip[0] + .12 + lag, -.42, hip[2] + .08], .14, .14, t.strap);
  }
  for (const side of [-1, 1]) {
    const sh = [chest[0], side * .35, chest[2]], arm = side * -swing * lerp(.42, .62, p.run);
    let hand = [sh[0] + Math.sin(arm) * .85 + p.run * p.move * .2, side * .4, sh[2] - Math.cos(arm) * .85 + p.run * p.move * .28];
    const work = side > 0 ? p.reach : p.reach * .8;
    if (work) hand = hand.map((v, i) => lerp(v, [chest[0] + .6, side * .16, chest[2] - .3 - p.crouch * .3 + Math.sin(time * 11 + side) * .07 * p.crouch][i], ease(clamp(work, 0, 1))));
    if (p.talk) { // small open-handed gestures, one hand at a time
      const g = p.talk * clamp(Math.sin(time * 2.3 + side * 1.4), 0, 1);
      hand = hand.map((v, i) => lerp(v, [chest[0] + .5, side * .34, chest[2] - .16 + Math.sin(time * 6) * .05][i], g));
    }
    const to = (k, at) => { if (k) hand = hand.map((v, i) => lerp(v, at[i], ease(clamp(k, 0, 1)))); };
    if (side > 0) to(p.wave, [chest[0] + .12, .5 + Math.sin(time * 9) * .16, chest[2] + .78]);
    if (side > 0) to(p.hold, [chest[0] + .52, .22, chest[2] - .34]); // carrying something in front
    if (side > 0 ? !p.hold : p.hold) to(p.point, [chest[0] + .86, side * .2, chest[2] + .1]); // showing somebody where
    to(p.carry, [chest[0] + .52, side * .24, chest[2] - .5]); // something heavy, in both arms
    to(p.grip, [chest[0] + .5, side * .26, chest[2] - .28 + side * .2]); // both hands on a staff
    if (p.sit && !p.reach && !p.hold && !p.talk && !p.carry) to(p.sit, [chest[0] + .42, side * .24, chest[2] - .62]);
    const a = limb(sh, hand, UPPER, FORE, [-1, side * .3, -.3]);
    bone(sh, a.mid, .125, .105, t.shirt);
    bone(a.mid, a.end, .09, .085, t.skin);
    if (t.watch && side < 0) ball([lerp(a.mid[0], a.end[0], .75), lerp(a.mid[1], a.end[1], .75), lerp(a.mid[2], a.end[2], .75)], .1, t.watch);
    p.hands[side > 0 ? 0 : 1] = P(a.end); // where the hands are, so a scene can put things in them
  }
  castShadow(X, Y, 0, (own ? .4 : .3) * k, 2, 0);
}
function castLimb(a, b, r) {
  const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / .25));
  for (let j = 0; j <= n; j++) castShadow(lerp(a[0], b[0], j / n), lerp(a[1], b[1], j / n), lerp(a[2], b[2], j / n), r * .9, 1, 0);
}

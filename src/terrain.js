// Ground that is not flat: stepped banks, pools and rivers cut below it, rock standing above it, and water lying in it.
import { PALETTE as C } from './config.js';
import { LOOK } from './look.js';
import * as R from './renderer.js';
const { hash, noise, rgb, shade, bayerAt, clamp } = R;

export const mix = (c, v, ix, iy) => { if (LOOK.art) return LOOK.art.mix(c, v, ix, iy); const k = v + (bayerAt(ix, iy) - .5) * .1; return rgb(c[0] * k, c[1] * k, c[2] * k); };
// joints between laid slabs, in rows h deep and w long: how much darker a spot is for lying in one, and which slab it is on.
// Play has them as whole soft lines that come and go. Thin ones broke up into dots
export function slab(x, y, h, w, thin = .035, dark = .22) {
  const v = y / h, row = Math.floor(v), u = x / w + (row % 2) * .5, a = Math.abs(v - Math.round(v)) * h, b = Math.abs(u - Math.round(u)) * w;
  return { row, col: Math.floor(u + .5), dark: LOOK.art ? (a < .1 || b < .1) && noise(x * .55 + 3, y * .55) > .42 ? dark * .5 : 0 : a < thin * h || b < thin * .69 * w ? dark : 0 };
}
// a ground painter for makeStage. Everything is asked about a place (x, y):
//   deep     how far below the ground it is, 0 on the level. max: the deepest anything goes
//   near     could the view ray meet a hole here? Keeps the search off open ground
//   surface  how far down the water lies (or a rule, where it differs from place to place), wet(x, y) whether there is any there; pixels of it are added to `water`
//   top      the colour of level ground; cut(x, y, h, steep, onX) the colour of whatever is below it
export function carved({ deep, max, near, surface = 0, wet = null, water = null, top, cut }) {
  return (stage, x0, y0, x1, y1) => {
    for (let iy = y0; iy < y1; iy++) for (let ix = x0; ix < x1; ix++) {
      const g = R.unproject(ix + .5, iy + .5), { x, y } = g, fine = LOOK.art ? .51 : hash(ix, iy); let h = 0, c;
      if (near(x, y)) {
        while (h < max && deep(x - h * R.SINK, y - h * R.SINK) > h + .001) h += .035;
        h = Math.min(h, max);
      }
      if (h < .03) { h = 0; c = top(stage, x, y, ix, iy, fine); }
      else {
        const px = x - h * R.SINK, py = y - h * R.SINK, d = deep(px, py), steep = h - d > .045;
        c = cut(px, py, h, steep, steep && Math.abs(deep(px - .12, py) - d) > Math.abs(deep(px, py - .12) - d), ix, iy, fine);
        const lies = typeof surface === 'function' ? surface(px, py) : surface, wx = x - lies * R.SINK, wy = y - lies * R.SINK;
        if (water && h > lies - .02 && wet(wx, wy)) { water.push({ ix, iy, x: wx, y: wy, low: clamp((h - lies) / .5, 0, 1) }); h = lies; }
      }
      R.putGround(ix, iy, (x + y - 2 * h * R.SINK) / R.R2 * (Math.sqrt(3) / 2) - h * .5, c);
    }
  };
}
export const plain = top => carved({ deep: () => 0, max: 0, near: () => false, top });
// moving water. flow: [x, y] units a second. tones run dark to light; glint: how readily it catches the light
export function drawWater(list, t, { flow = [0, 0], tones = C.water, glint = .8, along = 'x', focus = null } = {}) {
  if (LOOK.art) return LOOK.art.water(list, t, { flow, tones, along, focus });
  const lit = tones.map(c => rgb(...c));
  for (const p of list) {
    const i = R.at(p.ix, p.iy); if (i < 0 || R.zb[i] !== R.groundZ[i]) continue; // something stands over it here
    const a = p.x - flow[0] * t, b = p.y - flow[1] * t, u = along === 'x' ? a * .55 : a * 2.4, v = along === 'x' ? b * 2.4 : b * .55;
    const wave = noise(u + noise(p.y * .7, t * .3) * .7, v), fleck = noise(u * 2.3 + 9, v * 1.7 + t * .5);
    let k = .7 + wave * 2.1 + (1 - p.low) * .7 + (bayerAt(p.ix, p.iy) - .5) * .7;
    if (fleck * .6 + wave * .5 > glint) k = 4;
    R.pix[i] = lit[clamp(Math.floor(k), 0, 4)];
  }
}
// a rock face standing on the ground, bulging and cracked, with a flat top running back from it.
// side 'y' faces down-left and is lit, side 'x' faces down-right. hole(a, z) says where there is no rock
const lump = (a, z, seed) => noise(a * .5 + seed, z * .7) * .7 + noise(a * 1.3 + seed, z * 1.8 + 7) * .3;
export function rockFace(side, at, a0, a1, high, seed, { c = C.boulder, back = 5, hole = null, moss = 0 } = {}) {
  if (LOOK.art && LOOK.art.ridge) back = Math.min(back, LOOK.art.ridge); // what lies behind it can be seen
  const own = LOOK.art && LOOK.art.cliff;
  const swell = (a, z) => lump(a, z, seed) * 1.1 - z * .12, tall = a => high * (.86 + noise(a * .45, seed) * .28);
  const step = .05 / (R.FINE > 1 ? 1.8 : 1); for (let a = a0; a <= a1; a += step) {
    const h = tall(a);
    for (let z = 0; z <= h; z += step) {
      if (hole && hole(a, z)) continue;
      const out = swell(a, z), slope = (swell(a - .12, z) - swell(a + .12, z)) * (side === 'y' ? 1 : -1), under = swell(a, z + .15) - swell(a, z - .15);
      const crack = Math.abs(noise(a * .8 + seed * 3, z * .5) - .5) < .022 || Math.abs(noise(a * .35, z * 1.4 + seed) - .5) < .014;
      let v = (side === 'y' ? 2.5 : 1.55) + slope * 2.6 - under * 2.1 + (hash(Math.floor(a * 9), Math.floor(z * 9)) - .5) * .7 - (z < .35 ? .7 : 0);
      if (crack) v = .6; const green = moss && noise(a * .9 + 4, z * .9) + (h - z < .5 ? .25 : 0) > 1 - moss, col = own ? own(side, a, z, h, slope, under, seed, c, moss) : shade(green ? C.leafDeep : c, clamp(Math.floor(v + .5), 0, 4));
      if (side === 'y') R.plot(a, at + out, z, col); else R.plot(at + out, a, z, col);
    }
    const edge = at + swell(a, h);
    for (let q = 0; q < back; q += step) { // the top, going back into the hill
      const m = at + swell(a, h) - q, x = side === 'y' ? a : m, y = side === 'y' ? m : a, n = noise(x * .8, y * .8) * .62 + noise(x * 2.6, y * 2.6) * .38, col = moss && n > .5 - moss * .4 ? shade(n > .62 ? C.leafMid : C.leafDeep, hash(Math.floor(x * 9), Math.floor(y * 9)) > .5 ? 3 : 2) : shade(c, q < .15 ? 4 : n > .5 ? 3 : 2);
      R.plot(x, y, h - Math.min(.3, q * .06), own ? own('top', x, y, q, 0, 0, seed, c, moss) : col);
    }
    if (a % .4 < .05) for (let z = .2; z < h; z += .4) R.castShadow(side === 'y' ? a : edge, side === 'y' ? edge : a, z, .4);
  }
}
// roots or creepers hanging down a face, swaying a little. part: 0 closed, 1 pulled aside to left and right
export function hanging(a0, a1, at, z0, z1, t, part = 0, c = C.bark) {
  const mid = (a0 + a1) / 2, n = Math.round((a1 - a0) * 6);
  for (let k = 0; k < n; k++) {
    const u = (k + .5) / n, a = a0 + u * (a1 - a0), side = a < mid ? -1 : 1, len = (z1 - z0) * (.72 + hash(k, 3) * .3), thick = hash(k, 4) > .6;
    for (let z = z1; z > z1 - len; z -= .06) {
      const down = (z1 - z) / (z1 - z0), x = a + side * part * down * (1.1 - Math.abs(a - mid) / (a1 - a0)) + Math.sin(t * .9 + k * 1.7 + down * 2) * .05 * down + Math.sin(down * 7 + k) * .04;
      const col = shade(k % 5 === 0 ? C.leafDeep : c, (thick ? 3 : 2) - (hash(k, Math.floor(z * 5)) > .8 ? 1 : 0)); R.plot(x, at + (k % 3) * .07, z, col); if (thick) R.plot(x + .08, at + (k % 3) * .07, z, shade(c, 1));
    }
  }
}

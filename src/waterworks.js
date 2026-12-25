// How a network from water.js looks: wet stone, water rising and running off, ripples that point the way it goes, foam, gates,
// iron wheels, and what is mirrored in it. The stone is baked dry once; everything the water does is laid over that.
import { PALETTE as C } from './config.js';
import * as R from './renderer.js';
import * as FX from './effects.js';
import { DEPTH, BRIM, WET } from './water.js';
const { noise, hash, rgb, clamp, shade, bayerAt } = R;

export const TONES = [[16, 50, 68], [24, 82, 98], [46, 128, 136], [120, 204, 198], [222, 250, 240]];
const HELD = [[22, 74, 92], [34, 112, 124], [70, 166, 166], [156, 228, 214], [236, 255, 246]], STEP = .1, RIM = .42, FALL = 2 * R.SINK / R.R2 * (Math.sqrt(3) / 2) + .5;

export function makeBed(net, rect) {
  // how far any place is from the nearest channel's edge (below 0 inside it), worked out once on a fine grid
  const xs = net.cells.map(c => c.x), ys = net.cells.map(c => c.y), X = Math.min(...xs) - 2.4, Y = Math.min(...ys) - 2.4, nx = Math.ceil((Math.max(...xs) + 2.4 - X) / STEP), ny = Math.ceil((Math.max(...ys) + 2.4 - Y) / STEP), edge = new Float32Array(nx * ny).fill(9), who = new Int16Array(nx * ny).fill(-1);
  for (const c of net.cells) { const r = c.half + 1.2; for (let b = Math.max(0, Math.floor((c.y - r - Y) / STEP)); b < Math.min(ny, (c.y + r - Y) / STEP); b++) for (let a = Math.max(0, Math.floor((c.x - r - X) / STEP)); a < Math.min(nx, (c.x + r - X) / STEP); a++) {
    const px = X + a * STEP - c.x, py = Y + b * STEP - c.y, d = Math.hypot(px, py) - c.half, i = b * nx + a; if (d < edge[i]) { edge[i] = d; who[i] = c.i; } } }
  const spot = (x, y) => { const a = Math.round((x - X) / STEP), b = Math.round((y - Y) / STEP); return a < 0 || b < 0 || a >= nx || b >= ny ? -1 : b * nx + a; };
  const off = (x, y) => { // the same, smoothed between the points of the grid
    const u = (x - X) / STEP, v = (y - Y) / STEP, a = Math.floor(u), b = Math.floor(v); if (a < 0 || b < 0 || a >= nx - 1 || b >= ny - 1) return 9; const i = b * nx + a, p = u - a, q = v - b; return (edge[i] * (1 - p) + edge[i + 1] * p) * (1 - q) + (edge[i + nx] * (1 - p) + edge[i + nx + 1] * p) * q; };
  const px = [], sheet = new Uint8Array(rect.w * rect.h); let lit = null, glow = null; // px: every pixel of the channels and their rims. sheet: how much water shows at each pixel of the place
  const bed = {
    off, deep: (x, y) => { const e = off(x, y); return e < 0 ? Math.min(DEPTH, .1 - e * 4) : 0; }, near: (x, y) => { const i = spot(x, y); return i >= 0 && edge[i] < .7; },
    // called while the ground is baked, for a pixel at depth h whose ray meets the level at (x, y)
    note(ix, iy, x, y, h) {
      const s = h > .03 ? BRIM : 0, wx = x - s * R.SINK, wy = y - s * R.SINK, i = spot(wx, wy); if (i < 0 || who[i] < 0) return; const e = off(wx, wy); if (h <= .03 && e > RIM) return;
      const c = net.cells[who[i]], ox = wx - c.x, oy = wy - c.y; px.push({ ix, iy, h, c: c.i, base: (x + y) / R.R2 * (Math.sqrt(3) / 2), u: c.s + ox * c.dx + oy * c.dy, v: -ox * c.dy + oy * c.dx, e, grain: hash(ix, iy) });
    },
    wet: (x, y) => { const i = spot(x, y); return i >= 0 && edge[i] < 0 && net.level[who[i]] > .2; }, cell: (x, y) => { const i = spot(x, y); return i < 0 || edge[i] > 0 ? -1 : who[i]; },
    draw(t) {
      lit = lit || TONES.map(c => rgb(...c)); glow = glow || HELD.map(c => rgb(...c));
      for (const p of px) {
        const at = (p.iy - rect.y) * rect.w + p.ix - rect.x; sheet[at] = 0; const i = R.at(p.ix, p.iy); if (i < 0) continue; const k = p.c, L = net.level[k]; if (!L && !net.damp[k]) continue; if (R.zb[i] !== R.groundZ[i]) continue; // something stands over it here
        const s = DEPTH - L * (DEPTH - BRIM), b = bayerAt(p.ix, p.iy);
        if (p.h <= s + .012 || L < .03) { const wet = net.damp[k] * (p.h > .03 ? 1 : clamp(1 - p.e / RIM, 0, 1)) * (.75 + p.grain * .4); if (wet > b * .9 + .05) { const m = p.h > .03 ? .62 : .72; R.tint(i, m * .92, m, m * 1.08); if (p.h > .03 && L < .3 && p.grain > .985 && net.damp[k] > .5) R.pix[i] = lit[3]; } continue; } // wet stone, with a puddle left here and there
        const f = net.flow[k], held = net.held[k] && net.up[k] === -2, dir = net.sign[k], far = p.u * dir - t * 2.1 + Math.abs(p.v) * .9; // ripples bend back from the middle, so that each is an arrow
        const run = f > .04 ? noise(far * 1.15, p.v * 2.4 + p.c * 0) : .5, line = f > .04 ? noise(far * 2.6 + 9, p.v * 4.6) : 0, rest = noise(p.u * 1.1 + Math.sin(t * .5) * .3, p.v * 1.3 + t * .22);
        let v = 1 + (run * f + rest * (1 - f)) * 1.9 - .4 + (p.h - s < .1 ? .8 : 0) + (b - .5) * .7; if (f > .3 && line > .7) v = 3 + (line > .78); else if (f <= .3 && Math.abs(rest - .66) < .02) v = 3 + (p.grain > .6);
        if (held) { const q = Math.sin(p.u * 5.2) * Math.sin(t * 1.5 + p.v * .6); v = 1.5 + rest * 1.1 + (q > .72 ? 1.7 : 0) + (b - .5) * .6; }
        const fm = net.foam[k]; if (fm && noise(p.u * 5 + t * (f > .1 ? 1.4 : .3) * -dir, p.v * 6 + t * .7) < fm * .62) v = p.grain > .35 ? 4 : 3;
        R.pix[i] = (held ? glow : lit)[clamp(Math.floor(v), 0, 4)]; const d = p.base - s * FALL; R.zb[i] = d; R.groundZ[i] = d; sheet[at] = 40 + L * 215;
      }
    },
    // somebody mirrored in it, from the picture of them already drawn (R.ride). k: how much of a reflection there is
    mirror(rider, x, y, k, t) {
      if (!rider || !rider.on || k <= 0) return; const foot = Math.round(R.project(x, y, -BRIM).sy - .5);
      for (let j = 1; j < 34; j++) { const iy = foot + j, sy = foot - j - rider.y0; if (sy < 0 || sy >= rider.h) continue; const shift = Math.round(Math.sin(iy * .8 + t * 2.6) * Math.min(1.4, j * .09)); for (let q = 0; q < rider.w; q++) {
        const m = rider.mask[sy * rider.w + q]; if (m !== 1 && m !== 2) continue; const ix = rider.x0 + q + shift, a = ix - rect.x, b = iy - rect.y; if (a < 0 || b < 0 || a >= rect.w || b >= rect.h || !sheet[b * rect.w + a]) continue; const i = R.at(ix, iy); if (i < 0 || R.zb[i] !== R.groundZ[i] || k * (1.15 - j * .012) < bayerAt(ix, iy)) continue;
        const c = rider.pix[sy * rider.w + q], w = R.pix[i]; R.pix[i] = rgb((c & 255) * .62 + (w & 255) * .3, (c >> 8 & 255) * .66 + (w >> 8 & 255) * .36, (c >> 16 & 255) * .68 + (w >> 16 & 255) * .4); } }
    },
    showing: () => sheet.reduce((n, v) => n + (v > 0), 0), pixels: px,
  };
  return bed;
}

/* ---------- gates ---------- */
const side = w => Math.abs(w.dx) > Math.abs(w.dy); // true: the channel runs along x, so the gate stands across y
export function gateFrame(w) { // two stone posts and the beam the board slides in: baked
  const r = w.half + .16, on = side(w); for (const s of [-1, 1]) { const x = on ? w.x : w.x + s * r, y = on ? w.y + s * r : w.y; R.box(x - .15, y - .15, 0, x + .15, y + .15, 1.12, C.granite, x + s); R.boxShadow(x - .15, y - .15, x + .15, y + .15, 1.1); }
  if (on) R.box(w.x - .09, w.y - r, 1.08, w.x + .09, w.y + r, 1.24, C.darkWood, 3); else R.box(w.x - r, w.y - .09, 1.08, w.x + r, w.y + .09, 1.24, C.darkWood, 3);
}
export function gateBoard(w, lift) { // up: water goes by under it
  const r = w.half + .04, z = -DEPTH + .02 + lift * .82, on = side(w), top = z + DEPTH + .34; if (on) R.box(w.x - .06, w.y - r, z, w.x + .06, w.y + r, top, C.wood, 5); else R.box(w.x - r, w.y - .06, z, w.x + r, w.y + .06, top, C.wood, 5);
  for (const s of [-.5, .5]) for (let q = z; q < top; q += .045) R.plot(on ? w.x + .07 : w.x + s * r, on ? w.y + s * r : w.y + .07, q, shade(C.steel, 1));
  for (let q = top; q < 1.1; q += .05) R.plot(w.x, w.y + (on ? 0 : .02), q, shade(C.steel, 2));
}
export function wheelPost(x, y) { R.box(x - .13, y - .13, 0, x + .13, y + .13, .8, C.granite, 7); R.boxShadow(x - .13, y - .13, x + .13, y + .13, .8); }
export function ironWheel(x, y, turn, red) { // faces down-left. A painted spoke shows how far it has gone round
  const z = .95, r = .34, a0 = turn * 4.7; for (let a = 0; a < 6.283; a += .11) for (const q of [r, r - .05]) R.plot(x + Math.cos(a) * q, y + .2, z + Math.sin(a) * q, shade(red ? C.red : C.steel, Math.sin(a) > .2 ? 3 : 1));
  for (let n = 0; n < 4; n++) { const a = a0 + n * Math.PI / 2; for (let q = 0; q < r; q += .045) R.plot(x + Math.cos(a) * q, y + .2, z + Math.sin(a) * q, n ? shade(C.steel, 2) : shade(C.brass, 4)); } R.sphere(x, y + .2, z, .08, C.brass, 'solid');
}
export function spring(x, y, z, on, t, seed = 0) { if (on) FX.fall(q => [x - .22 + q * .44, y], .44, -BRIM, z, t + seed, { tones: TONES.map(c => rgb(...c)) }); }
export const mouth = (x, y, z) => { R.box(x - .48, y - .3, z - .1, x + .48, y + .1, z + .52, C.granite, x); for (let a = -.26; a <= .26; a += .045) for (let q = .02; q < .36 - a * a * 2; q += .045) R.plot(x + a, y + .12, z + q, rgb(18, 16, 28)); };
// light off the water, moving on a wall beside it
const beside = new WeakMap(); // the water nearest each stretch of the wall. It never changes, so it is looked for once
export function shimmer(net, at, a0, a1, reach, t) {
  const n = (a1 - a0) * 4 | 0; let by = beside.get(net); if (!by) beside.set(net, by = Array.from({ length: n }, (_, k) => net.near(a0 + k * .25, at, reach)));
  for (let k = 0; k < (a1 - a0) * 14; k++) { const c = by[k % n]; if (c < 0 || net.level[c] < WET) continue; const a = a0 + k % n * .25, z = .4 + Math.floor(k / n) * .4, w = noise(a * 1.9 + t * .3, z * 2.2 - t * .26); if (Math.abs(w - .5) < .045) FX.mote(a, at + .1, z, TONES[3], .5); }
}

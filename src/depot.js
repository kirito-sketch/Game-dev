// What the water company puts in a place: tankers with their numbers, a filling pipe, gauges, drums, pipes, sheds of tin, wire, and light.
import { own } from './look.js';
import { PALETTE as C } from './config.js';
import * as R from './renderer.js';
import * as P from './props.js';
const { shade, noise, hash, clamp } = R;
export const BLUE = [58, 108, 168], TIN = [142, 150, 158], RUST = [146, 92, 66], DUSTY = [186, 160, 132];
/* ---------- numbers and a few letters, stencilled ---------- */
const GLYPH = { 0: '7,5,5,5,7', 1: '2,6,2,2,7', 2: '7,1,7,4,7', 3: '7,1,3,1,7', 4: '5,5,7,1,1', 5: '7,4,7,1,7', 6: '7,4,7,5,7', 7: '7,1,2,2,2', 8: '7,5,7,5,7', 9: '7,5,7,1,7', '-': '0,0,7,0,0', ' ': '0,0,0,0,0', V: '5,5,5,5,2', P: '7,5,7,4,4', O: '7,5,5,5,7', U: '5,5,5,5,7', T: '7,2,2,2,2', E: '7,4,6,4,7', L: '4,4,4,4,7', R: '7,5,6,5,5', K: '5,5,6,5,5', S: '7,4,7,1,7', I: '7,2,2,2,7', A: '2,5,7,5,5', F: '7,4,6,4,4', D: '6,5,5,5,6', N: '7,5,5,5,5', W: '5,5,5,7,5', H: '5,5,7,5,5', G: '7,4,5,5,7', M: '5,7,5,5,5', Y: '5,5,2,2,2', B: '6,5,6,5,6', C: '7,4,4,4,7' };
export function stencil(x, y, z, text, colour, k = .1, dirt = 0) { // on a face that looks down-left
  [...text].forEach((ch, n) => (GLYPH[ch] || GLYPH[' ']).split(',').forEach((row, j) => { for (let i = 0; i < 3; i++) if (row >> (2 - i) & 1) for (const q of [.25, .75]) for (const w of [.25, .75]) { const a = x + (n * 4 + i + q - text.length * 2) * k, b = z - (j + w) * k * 1.1; if (dirt && noise(a * 4, b * 4) < dirt) continue; R.plot(a, y, b, colour); } }));
}
/* ---------- a tanker, standing along x with its cab at the far end. low: how far its tyres are pressed down when full ---------- */
export function tanker(x, y, number, { full = 0, mud = 0, seed = 1 } = {}) {
  const s = -full * .05; if (own('tanker', x, y, s, mud)) { P.vardhanaMark(x - 1.75, y + 1.06, 3.3 + s); return stencil(x + .2, y + 1.05, 3.8 + s, number, R.rgb(...(mud ? [168, 150, 134] : [52, 84, 132])), .125, mud); } const wheel = (a, b) => { for (let q = 0; q < .26; q += .045) for (let u = -.46; u <= .46; u += .045) for (let v = -.46; v <= .46; v += .045) { const d = Math.hypot(u, v); if (d < .46) R.plot(x + a + u, y + b + q, .46 + v, d < .2 ? shade(C.steel, d < .07 ? 0 : 3) : shade([54, 48, 56], v > .2 ? 3 : d > .4 ? 2 : 1)); } R.castShadow(x + a, y + b, 0, .5); };
  R.boxShadow(x - 2.7, y - .9, x + 2.8, y + .9, 2); for (const a of [-1.9, -.9, 2]) for (const b of [-.95, .7]) wheel(a, b);
  R.box(x - 2.6, y - .7, .62 + s, x + 2.6, y + .75, .84 + s, [70, 66, 78], 3);
  const z = 1.72 + s, r = .86; // the tank, lying down
  for (let a = x - 2.55; a <= x + 1.15; a += .045) for (let q = -.5; q <= 2.4; q += .03) { const cy = Math.cos(q), cz = Math.sin(q), band = Math.abs(((a - x + 2.55) / 3.7) - .5) < .5 && cz > -.12 && cz < .22, hoop = Math.abs((a - x + 2.55) % 1.22 - .04) < .04, v = 2 + cz * 2 - (hoop ? 1 : 0) + (noise(a * 3, q * 2 + seed) - .5) * .8; const base = band ? BLUE : cz < -.1 && noise(a * 2, q * 4) < .5 ? DUSTY : [214, 216, 214]; R.plot(a, y + cy * r, z + cz * r, shade(base, clamp(Math.floor(v), 0, 4))); }
  for (let b = -r; b <= r; b += .045) for (let c = -r; c <= r; c += .045) if (Math.hypot(b, c) < r) R.plot(x + 1.17, y + b, z + c, shade([206, 208, 208], c > .3 ? 3 : 2)); R.box(x - 1.2, y - .25, z + r - .04, x - .4, y + .25, z + r + .14, C.steel, 2);
  R.box(x + 1.35, y - .85, .7 + s, x + 2.75, y + .85, 2.35 + s, BLUE, 5); R.box(x + 1.42, y - .8, 2.35 + s, x + 2.7, y + .8, 2.46 + s, [232, 230, 222], 5);
  for (let a = x + 1.62; a < x + 2.45; a += .045) for (let c = 1.62; c < 2.16; c += .045) R.plot(a, y + .87, c + s, shade([74, 98, 122], a - x + c > 4 ? 3 : 1)); for (let b = -.66; b < .68; b += .045) for (let c = 1.62; c < 2.16; c += .045) R.plot(x + 2.77, y + b, c + s, shade([74, 98, 122], b + c > 2 ? 3 : 1));
  for (const b of [-.6, .6]) R.sphere(x + 2.76, y + b, 1.05 + s, .11, [246, 230, 170], 'solid'); P.vardhanaMark(x - 2, y + r + .06, z - .1);
  stencil(x + .1, y + r + .04, z + .12, number, R.rgb(...(mud ? [150, 142, 134] : [246, 240, 222])), .125, mud);
}
/* ---------- things that stand about ---------- */
export const drums = (x, y, n = 3) => { if (own('drums', x, y, n)) return; for (let k = 0; k < n; k++) { const a = x + (k % 2) * .72, b = y + (k >> 1) * .7, c = k % 3 === 1 ? RUST : BLUE; R.drum(a, b, .32, 0, .92, c, (q, z, lv) => shade(c, clamp(lv - (Math.abs(z - .3) < .03 || Math.abs(z - .62) < .03 ? 1 : 0), 0, 4)), false); } R.shadowBox(x - .3, y - .3, x + 1, y + (n > 2 ? 1 : .3), .9); };
export function pipes(x0, x1, y, rows = 3) { for (let j = 0; j < rows; j++) for (let k = 0; k < rows - j; k++) R.capsule([x0, y + (k + j / 2) * .62, .32 + j * .54], [x1, y + (k + j / 2) * .62, .32 + j * .54], .3, .3, TIN, 'solid'); for (const x of [x0 + .5, x1 - .5]) R.box(x - .06, y - .4, 0, x + .06, y - .3, 1, C.wood, 2); R.shadowBox(x0, y - .3, x1, y + rows * .62 - .3, 1); }
export function crates(x, y, n = 2) { for (let k = 0; k < n; k++) R.box(x + (k % 2) * .1, y, k * .78, x + 1.1 + (k % 2) * .1, y + .95, k * .78 + .76, C.wood, k * 3 + x); R.shadowBox(x, y, x + 1.2, y + .95, n * .78); }
// a shed of corrugated tin. open: its near side has no wall
export function tinShed(x0, y0, x1, y1, h, { door = null, open = false, sign = '', mark = true, colour = TIN } = {}) {
  const wave = (a, z) => shade(colour, Math.floor(1.5 + Math.sin(a * 24) * .9 + (z > h - .2 ? -.6 : 0) + (z < .4 && noise(a * 3, z * 4) > .5 ? -.6 : 0)));
  if (!open) R.face('y', y1, x0, x1, 0, h, (a, z) => door && a > door[0] && a < door[1] && z < door[2] ? null : wave(a, z)); else { R.face('y', y0 + .1, x0, x1, 0, h, (a, z) => shade(colour, Math.sin(a * 24) > 0 ? 1 : 0)); for (const x of [x0 + .08, x1 - .08]) R.box(x - .08, y1 - .16, 0, x + .08, y1, h, C.steel, 3); }
  R.face('x', x1, y0, y1, 0, h, (a, z) => shade(colour, Math.floor(1 + Math.sin(a * 24) * .9))); const slope = .5;
  for (let a = x0 - .3; a <= x1 + .3; a += .045) for (let b = y0 - .1; b <= y1 + .45; b += .045) R.plot(a, b, h + slope * (1 - (b - y0) / (y1 - y0 + .4)) + .06, shade(colour, 2 + (Math.sin(a * 24) > .2 ? 1 : 0) + (noise(a * 2, b * 2) > .74 ? -1 : 0))); for (let a = x0 - .3; a <= x1 + .3; a += .045) R.plot(a, y1 + .46, h + .02, shade(colour, 0));
  R.face('x', x1 + .02, y0, y1, h, h + slope, (a, z) => z - h < slope * (1 - (a - y0) / (y1 - y0)) ? shade(colour, 1) : null); if (sign) { const m = (x0 + x1) / 2, w = sign.length * .22; R.box(m - w - .1, y1 - .02, h - .78, m + w + .1, y1 + .06, h - .16, BLUE, 2); stencil(m, y1 + .08, h - .26, sign, R.rgb(246, 240, 222), .1); } else if (mark) P.vardhanaMark((x0 + x1) / 2, y1 + .08, h - .5);
  R.shadowBox(x0, y0, x1, y1, h);
}
export function wire(x0, y0, x1, y1, h = 1.9) { // posts and diamond mesh
  const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 2)), on = Math.abs(x1 - x0) > Math.abs(y1 - y0), long = Math.hypot(x1 - x0, y1 - y0); for (let k = 0; k <= n; k++) { const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n; R.box(x - .06, y - .06, 0, x + .06, y + .06, h + .1, C.concrete, k); }
  for (let u = 0; u < long; u += .05) for (let z = .12; z < h; z += .05) { const a = (u + z) * 1.5 % 1, b = (u - z + 40) * 1.5 % 1; if (a > .1 && b > .1 && Math.abs(z - h + .05) > .04) continue; const x = x0 + (x1 - x0) * u / long, y = y0 + (y1 - y0) * u / long; R.plot(on ? x : x, y, z, shade(TIN, z > h - .1 ? 4 : 2)); }
}
export function lampPost(x, y, h = 4.2, on = true) { if (own('lampPost', x, y, h, on)) return; R.box(x - .07, y - .07, 0, x + .07, y + .07, h, C.concrete, 3); R.capsule([x, y, h], [x + .6, y + .4, h + .1], .05, .05, C.steel, 'solid'); R.sphere(x + .68, y + .45, h, .16, on ? [255, 244, 206] : C.steel, 'solid'); R.castShadow(x, y, 0, .3); }
function dial(x, y) {
  R.box(x - .09, y - .09, 0, x + .09, y + .09, 1.1, C.steel, 2); const z = 1.6, r = .56; for (let q = 0; q < .16; q += .045) for (let a = -r; a <= r; a += .045) for (let b = -r; b <= r; b += .045) { const d = Math.hypot(a, b); if (d > r || q < .1 && d < r - .06) continue; const t = Math.atan2(b, -a); R.plot(x + a, y + q, z + b, d > r - .07 ? shade(C.steel, b > 0 ? 4 : 1) : d > r - .17 && b > -.12 ? shade(t < .95 ? C.red : t < 1.6 ? C.brass : [78, 158, 92], 3) : shade([240, 236, 222], 4)); }
}
// a dial on a stand: value 0..1. name: a letter or two under it
export function gauge(x, y, value, name) {
  R.still(`gauge ${x} ${y}`, 0, () => dial(x, y)); const z = 1.6;
  const a = Math.PI * (1 - value), n = 12; for (let k = 0; k < n; k++) for (const w of [0, .03]) R.plot(x + Math.cos(a) * k * .036, y + .2, z - .06 + Math.sin(a) * k * .036 + w, R.rgb(44, 32, 48)); R.sphere(x, y + .2, z - .06, .06, C.dark, 'solid'); if (name) stencil(x, y + .2, z - .2, name, R.rgb(60, 70, 96), .07);
}
export const hatch = (x, y, turn) => R.still(`hatch ${x} ${y}`, turn, () => wheelBox(x, y, turn));
function wheelBox(x, y, turn) { // an inspection gate over a pipe in the ground: an iron box with a red wheel on it
  R.box(x - .55, y - .4, 0, x + .55, y + .4, .7, BLUE, 4); R.box(x - .06, y - .06, .7, x + .06, y + .06, .98, C.steel, 1); for (let a = 0; a < 6.283; a += .09) for (const r of [.38, .43]) R.plot(x + Math.cos(a) * r, y + Math.sin(a) * r, 1, shade(C.red, a > 3 ? 4 : 2)); for (let k = 0; k < 4; k++) { const a = turn * 5 + k * Math.PI / 2; for (let r = 0; r < .4; r += .045) R.plot(x + Math.cos(a) * r, y + Math.sin(a) * r, 1, shade(C.red, k ? 3 : 4)); }
}

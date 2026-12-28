// Reusable South Indian village props, drawn straight into the pixel buffer. Nothing here knows about the story.
import { LOOK, own } from './look.js';
import * as R from './renderer.js';
import { PALETTE as C } from './config.js';
import { plot, stamp, face, top, box, drum, sphere, capsule, castShadow, shadowBox, captured, rampOf, shade, hash, noise, lerp, clamp, rgb } from './renderer.js';

const line = (a, b, c, thick = 0) => {
  const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 24);
  for (let k = 0; k <= n; k++) {
    const t = k / n, x = lerp(a[0], b[0], t), y = lerp(a[1], b[1], t), z = lerp(a[2], b[2], t);
    plot(x, y, z, c);
    if (thick) plot(x, y, z + thick, c);
  }
};
// lime plaster with weathering, and the red-ochre skirting painted round village houses
export function plaster(color, seed, base, skirt = .5) {
  return (a, z) => {
    if (z < skirt) return shade(C.ochre, base - (z > skirt - .06 ? 1 : 0) - (noise(a * 2 + seed, z * 3) > .74 ? 1 : 0));
    let v = base;
    if (noise(a * .7 + seed, z * 1.1) > .76) v--;
    if (z < skirt + .1 + noise(a * 1.8, seed) * .25) v--;
    return shade(color, v);
  };
}
// rows of curved country tiles. u runs along the ridge, q is 0 at the ridge and 1 at the eave
function tileColor(u, q, len, base, tile = C.tile) {
  if (LOOK.art) return LOOK.art.tile(u, q, len, base, tile);
  const row = Math.floor(q * len / .3), f = q * len / .3 - row, col = Math.floor(u / .24 + (row % 2) * .5), g = u / .24 + (row % 2) * .5 - col;
  const patch = hash(col * 3, row * 7);
  let v = base + (g < .35 ? -1 : 0) + (f > .78 ? -1 : 0) + (patch > .88 ? 1 : 0) - (patch < .07 ? 1 : 0);
  return shade(patch > .5 && patch < .56 ? C.clay : tile, clamp(v, 0, 4));
}
// gable roof; ridge 'x' or 'y'. Overhangs the walls by `over`
export function roof(x0, y0, x1, y1, z, rise, ridge, wall, over = .45, tile) {
  const alongX = ridge === 'x', u0 = (alongX ? x0 : y0) - over, u1 = (alongX ? x1 : y1) + over;
  const v0 = alongX ? y0 : x0, v1 = alongX ? y1 : x1, mid = (v0 + v1) / 2, half = (v1 - v0) / 2, slope = rise / half, reach = half + over * 1.5;
  const len = Math.hypot(reach, reach * slope), at = (u, v, h, c) => alongX ? plot(u, v, h, c) : plot(v, u, h, c);
  const fine = LOOK.dot, dab = fine > 1 ? R.fleck : plot, tiled = (u, v, h, c) => alongX ? dab(u, v, h, c) : dab(v, u, h, c);
  for (let u = u0; u <= u1; u += .04 / fine) for (let q = 0; q <= 1; q += .035 / reach / fine) for (const s of [-1, 1]) {
    if (s < 0 && q * reach > half * .9) continue; // the far eave would show edge-on as a stray line
    tiled(u, mid + s * q * reach, z + rise - q * reach * slope, tileColor(u, q, len, s > 0 ? (alongX ? 3 : 2) : 1, tile));
  }
  for (let u = u0; u <= u1; u += .03) { // ridge capping
    const knob = (u - u0) % .5 < .1;
    for (let h = 0; h < .14; h += .04) at(u, mid + .05, z + rise + h, shade(C.clay, knob ? 2 : h > .08 ? 4 : 3));
  }
  // the plastered gable end, with a small vent, and its wooden barge edge
  for (let v = v0; v <= v1; v += .04) for (let h = 0; h <= rise * (1 - Math.abs(v - mid) / half); h += .04) {
    const vent = Math.abs(v - mid) < .2 && h > rise * .32 && h < rise * .32 + .4;
    at(alongX ? x1 : y1, v, z + h, vent ? shade(C.dark, 1) : wall(v, z + h));
  }
  for (let q = 0; q <= 1; q += .01) for (const s of [-1, 1]) if (s > 0 || q * reach < half * .9) at(u1, mid + s * q * reach, z + rise - q * reach * slope - .07, shade(C.wood, s > 0 ? 3 : 2));
}
export function door(side, at, c, color, z0 = 0) {
  const b = side === 'y' ? 3 : 2, hw = .55, h = z0 + 2.05;
  face(side, at + .03, c - hw - .14, c + hw + .14, z0, h + .14, (a, z) => shade(C.wood, b - 1 + (z > h ? 1 : 0)));
  face(side, at + .06, c - hw, c + hw, z0, h, (a, z) => shade(color, b - (Math.abs(a - c) < .04 || Math.abs(z - z0 - 1.1) < .05 ? 2 : (a - c + 9) % .28 < .05 ? 1 : 0)));
  // turmeric and vermilion on the threshold, mango leaves strung over the lintel
  face(side, at + .1, c - hw, c + hw, z0, z0 + .13, a => shade(Math.floor(a * 5) % 2 ? C.red : [240, 190, 60], b));
  for (let a = -hw - .1; a <= hw + .1; a += .16) for (let d = 0; d < .22; d += .04) {
    const z = h + .08 - d - Math.sin((a + hw) / hw * 1.57) * .08;
    side === 'y' ? plot(c + a, at + .1, z, shade(C.leafMid, 3)) : plot(at + .1, c + a, z, shade(C.leafMid, 2));
  }
}
export function windowBars(side, at, c, z0, color) {
  const b = side === 'y' ? 3 : 2, hw = .42, z1 = z0 + .9;
  face(side, at + .03, c - hw - .12, c + hw + .12, z0 - .12, z1 + .12, () => shade(color, b));
  face(side, at + .06, c - hw, c + hw, z0, z1, a => shade(C.dark, (a - c + 9) % .27 < .08 ? 3 : 1));
}
// round-bellied pot: clay or brass
export function pot(x, y, z, r, c, mode) { if (own('pot', x, y, z, r, c)) return;
  sphere(x, y, z + r * .85, r, c, mode);
  drum(x, y, r * .5, z + r * 1.5, z + r * 1.95, c);
  sphere(x, y, z + r * 2, r * .42, C.dark, 'solid');
  castShadow(x, y, z + r, r);
  castShadow(x, y, 0, r * .8, z ? 1 : 2);
}
export function well(x, y, r, h) { if (own('well', x, y, r, h)) return;
  const course = (a, z, lv) => {
    const row = Math.floor(z / .28), f = a * r / .55 + (row % 2) * .5, b = Math.floor(f);
    const gap = z / .28 - row < .2 || f - b < .1;
    return shade(C.stone, clamp(lv + (hash(b, row) > .7 ? 1 : 0) - (gap ? 1 : 0), 0, 4));
  };
  drum(x, y, r, 0, h, C.stone, course, true);
  const inner = r * .72;
  for (let a = 0; a < 6.283; a += .02) for (let q = 0; q <= r; q += .04) {
    const px = x + Math.cos(a) * q, py = y + Math.sin(a) * q;
    if (q > inner) plot(px, py, h, shade(C.stone, hash(Math.floor(a * 3), 5) > .6 ? 4 : 3));
  }
  // inside: the far wall catches a little light, then nothing
  for (let a = -2.5; a < 1; a += .02) for (let d = 0; d < 1.5; d += .04) {
    const px = x + Math.cos(a - Math.PI / 4 * 0 - .8) * inner, py = y + Math.sin(a - .8) * inner;
    plot(px, py, h - d, d < .5 ? shade(C.stone, d < .25 ? 1 : 0) : rgb(28, 22, 36));
  }
  // two stone posts, a timber beam, a pulley and a rope that stops too soon
  const px = r * .92;
  for (const s of [-1, 1]) box(x + s * px - .11, y - .11, 0, x + s * px + .11, y + .11, h + 1.75, C.granite, s);
  capsule([x - px - .2, y, h + 1.8], [x + px + .2, y, h + 1.8], .09, .09, C.wood, 'solid');
  sphere(x, y, h + 1.55, .17, C.dark, 'solid');
  line([x + .12, y, h + 1.5], [x + .12, y, h + .15], shade(C.rope, 4));
  drum(x - r - .55, y + .5, .2, 0, .36, C.steel);
  castShadow(x - r - .55, y + .5, .1, .2);
  for (let z = 0; z <= h; z += .2) castShadow(x, y, z, r);
  for (const s of [-1, 1]) for (let z = h; z < h + 1.8; z += .2) castShadow(x + s * px, y, z, .12);
  for (let t = -px; t <= px; t += .2) castShadow(x + t, y, h + 1.8, .1);
}
// the platform where people sit, a white-banded trunk, and a feathery crown returned as swaying sprites
export function neem(x, y, scale) {
  drum(x, y, 1.75, 0, .42, C.stone, (a, z, lv) => shade(C.stone, lv - ((a * 3.2 + 20) % 1 < .1 || z > .34 ? 1 : 0)));
  castShadow(x, y, .2, 1.8);
  const k = scale, trunk = [x, y, .4], fork = [x + .25 * k, y + .1, 2.7 * k];
  capsule(trunk, fork, .46 * k, .3 * k, C.bark, 'rough');
  capsule([x + .02, y, .62], [x + .09, y + .02, 1.05], .5 * k, .47 * k, C.limewash, 'rough');
  capsule([x + .1, y + .02, 1.12], [x + .12, y + .03, 1.2], .47 * k, .46 * k, C.ochre, 'rough');
  const arms = [[-2.1, -.2, 4.3], [1.9, .6, 4.3], [.1, -1.7, 4.6], [-.3, 1.6, 4.2], [.3, 0, 5.2]];
  for (const a of arms) capsule(fork, [x + a[0] * k * .8, y + a[1] * k * .8, a[2] * k], .22 * k, .1 * k, C.bark, 'rough');
  const clumps = [[0, 0, 5.7, 1.75], [-2, -.4, 4.7, 1.45], [2.1, .6, 4.7, 1.45], [0, -1.9, 5, 1.35], [-.6, 1.9, 4.5, 1.25], [1.2, -1, 5.5, 1.3], [-1.2, .8, 5.5, 1.3]];
  if (LOOK.art) return LOOK.art.neem(x, y, k, clumps);
  const leaves = [];
  for (let n = 0; n < 980; n++) {
    const [cx, cy, cz, r] = clumps[n % clumps.length], a = hash(n, 7) * 6.283, t = hash(n, 8) * 2 - 1, d = Math.cbrt(hash(n, 9)) * r, f = Math.sqrt(1 - t * t);
    const lx = x + (cx + Math.cos(a) * f * d) * k, ly = y + (cy + Math.sin(a) * f * d) * k, lz = (cz + t * d * .72) * k;
    const tone = hash(n, 10) * .8 + (t * d / r) * .42 + (lz / k - 5) * .12;
    const c = tone > .66 ? C.leafLight : tone > .2 ? C.leafMid : C.leafDeep;
    leaves.push({ x: lx, y: ly, z: lz, k: n, r: .4 * k, px: captured(() => sphere(lx, ly, lz, (.1 + hash(n, 11) * .13) * k, c, 'rough')) });
  }
  return leaves;
}
export function shrub(x, y, r, seed, dry) {
  const leaves = [];
  for (let n = 0; n < 26; n++) {
    const a = hash(n, seed) * 6.283, d = Math.sqrt(hash(n, seed + 1)) * r, z = hash(n, seed + 2) * r * 1.3 * (1 - d / r * .5) + .1;
    const lx = x + Math.cos(a) * d, ly = y + Math.sin(a) * d;
    const c = dry ? (n % 3 ? C.dryGrass[2] : C.dryGrass[1]) : n % 4 ? C.leafMid : C.leafDeep;
    leaves.push({ x: lx, y: ly, z: 1.2 + z, k: n * 2 + 1, r: .2, px: captured(() => sphere(lx, ly, z, .15 + hash(n, 3) * .1, c, 'rough')) });
    castShadow(lx, ly, z, .22);
  }
  return leaves;
}
export function bicycle(x, y, lean) { if (own('bicycle', x, y)) return;
  const steel = shade([60, 92, 78], 3), tyre = rgb(42, 38, 46), X = z => x - z * lean;
  for (const cy of [y - .62, y + .62]) for (let a = 0; a < 6.283; a += .03) {
    const z = .42 + Math.sin(a) * .4;
    plot(X(z), cy + Math.cos(a) * .4, z, tyre);
    if (Math.floor(a * 100) % 52 === 0) for (let q = 0; q < .38; q += .05) plot(X(.42 + Math.sin(a) * q), cy + Math.cos(a) * q, .42 + Math.sin(a) * q, shade(C.steel, 2));
  }
  const bar = (y0, z0, y1, z1) => line([X(z0), y + y0, z0], [X(z1), y + y1, z1], steel, .05);
  bar(-.62, .42, -.08, .42); bar(-.08, .42, .34, 1); bar(.34, 1, -.28, 1); bar(-.28, 1, -.08, .42); bar(-.28, 1, -.62, .42); bar(.34, 1, .62, .42); bar(.34, 1, .36, 1.25);
  line([X(1.25) - .2, y + .3, 1.27], [X(1.25) + .22, y + .3, 1.27], shade(C.steel, 4), .04);
  line([X(1.1), y - .44, 1.12], [X(1.1), y - .16, 1.12], shade(C.darkWood, 2), .05);
  line([X(.8), y - .95, .85], [X(.8), y - .45, .85], shade(C.steel, 3));
  for (let k = -.9; k <= .9; k += .25) castShadow(x, y + k, .45, .28);
}
export function bench(x, y0, y1) { if (own('bench', x, y0, y1)) return;
  for (const y of [y0 + .15, y1 - .3]) for (const s of [-.2, .12]) box(x + s, y, 0, x + s + .1, y + .12, .5, C.darkWood, y);
  for (const s of [-.27, -.07, .13]) box(x + s, y0, .5, x + s + .15, y1, .58, C.wood, s * 9);
  for (let y = y0; y <= y1; y += .2) castShadow(x, y, .5, .24);
}
// four posts, a planked counter and a blue tarpaulin roof with a scalloped edge
export function teaStall(x0, y0, x1, y1) { if (own('teaStall', x0, y0, x1, y1)) return;
  const h = 3;
  for (const [x, y] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) box(x - .07, y - .07, 0, x + .07, y + .07, h, C.darkWood, x + y);
  face('y', y0 + .02, x0, x1, 0, h, (a, z) => shade(C.wood, (a * 2.6 + 40) % 1 < .12 ? 0 : 1 + (hash(Math.floor(a * 2.6), 4) > .6 ? 1 : 0)));
  face('x', x0 + .02, y0, y1, 0, h, (a, z) => shade(C.wood, (a * 2.6 + 40) % 1 < .12 ? 0 : 1));
  box(x1 - .5, y0 + .5, 0, x1, y1, 1, C.wood, 3);
  box(x0 + .7, y1 - .4, 0, x1, y1, 1, C.wood, 5);
  box(x1 - .58, y0 + .45, 1, x1 + .1, y1 + .1, 1.08, C.thatch, 8);
  box(x0 + .6, y1 - .5, 1, x1 + .1, y1 + .1, 1.08, C.thatch, 9);
  // three painted cups on the front, the only signboard it needs
  for (const k of [.9, 1.45, 2]) face('y', y1 + .03, x0 + k, x0 + k + .26, .42, .7, (a, z) => shade(z > .62 ? C.wood : C.cream, z > .62 ? 1 : 3));
  // glasses, sweet jars and a stove with a kettle
  for (let k = 0; k < 4; k++) sphere(x1 - .1, y0 + .8 + k * .2, 1.18, .075, [236, 176, 96], 'gloss');
  for (let k = 0; k < 3; k++) { const jx = x0 + 1 + k * .34; drum(jx, y1 - .15, .12, 1.08, 1.4, [[238, 178, 74], [214, 96, 78], [222, 214, 190]][k]); drum(jx, y1 - .15, .13, 1.4, 1.46, C.red); }
  drum(x1 - .22, y1 - .2, .2, 1.08, 1.24, C.dark);
  sphere(x1 - .22, y1 - .2, 1.42, .2, C.steel, 'gloss');
  for (let x = x0 - .3; x <= x1 + .45; x += .04) for (let y = y0 - .3; y <= y1 + .45; y += .04) {
    const sag = Math.sin((x - x0) / (x1 - x0) * 3.14) * .1, z = h + .5 - (y - y0) * .16 - sag, s = Math.floor((x - x0 + 3) / .42) % 2;
    plot(x, y, z, shade(s ? C.tarp : C.cream, 3 + (noise(x * 2, y * 2) > .7 ? 1 : 0)));
    if (y > y1 + .41) for (let d = 0; d < .22 + .08 * Math.sin(x * 15); d += .04) plot(x, y, z - d, shade(s ? C.tarp : C.cream, 2));
    if (x > x1 + .41) for (let d = 0; d < .2 + .08 * Math.sin(y * 15); d += .04) plot(x, y, z - d, shade(s ? C.tarp : C.cream, 1));
  }
  shadowBox(x0, y0, x1, y1, 1); 
  for (let x = x0; x <= x1; x += .4) for (let y = y0; y <= y1; y += .4) castShadow(x, y, h + .3, .45);
}
// the delivery tank: a steel drum on a stone plinth, one blue band, a valve wheel and a leaking trough
export function tank(x, y) { if (own('tank', x, y)) return;
  box(x - .95, y - .95, 0, x + .95, y + .95, .7, C.granite, 6);
  drum(x, y, .85, .7, 2.55, C.steel, (a, z, lv) => shade(z > 1.75 && z < 2.12 ? C.band : C.steel, lv - ((z * 2 + .1) % 1 < .08 ? 1 : 0)));
  drum(x, y, .2, 2.55, 2.68, C.steel);
  capsule([x - .8, y + .35, .95], [x - 1.35, y + .5, .95], .08, .08, C.band, 'solid');
  capsule([x - 1.35, y + .5, .95], [x - 1.35, y + .5, .6], .08, .08, C.band, 'solid');
  shadowBox(x - .8, y - .8, x + .8, y + .8, 2.5);
}
// Vardhana Waterworks: a drop held in a V. The same mark goes on every pipe, lorry and letterhead later on
export const VARDHANA = ['.ccccccccc.', 'cc...b...cc', 'cb..bbb..bc', 'cbb.bbb.bbc', 'c.bb.b.bb.c', 'c..bb.bb..c', 'c...bbb...c', 'cc...b...cc', '.ccccccccc.'].map((r, j) => [...r].map((c, i) => c === '.' && !(!i && (!j || j === 8) || i === 10 && (!j || j === 8)) ? 'c' : c).join(''));
export const vardhanaMark = (x, y, z) => own('mark', x, y, z, VARDHANA) || stamp(x, y, z, VARDHANA, { b: shade(C.band, 3), c: shade(C.cream, 4) });
export function cloth(x, y, z, w, h, color, accent, t, phase, kind) {
  for (let u = -w / 2; u <= w / 2; u += .05) for (let v = 0; v <= h; v += .05) {
    const a = Math.abs(u);
    if (kind === 'shirt' && a > w * .3 && v > h * .34) continue;
    if (kind === 'trousers' && v > h * .3 && a < .06) continue;
    const s = u * 3 + v * 1.3 + t * 2.4 + phase, wave = Math.sin(s) * .13 * (v / h + .1);
    const c = accent && (kind === 'sari' ? v > h - .22 || v < .1 : Math.floor(v * 4.5) % 2) ? accent : color;
    plot(x + wave, y + u, z - v, shade(c, 3 + Math.round(Math.cos(s))));
  }
  for (const s of w > .7 ? [-.35, 0, .35] : [0]) castShadow(x, y + s * w, z - h / 2, Math.max(.25, h * .32));
}
// a storm lantern in someone's hand, or hung up. Its light is laid on afterwards; this gives the place where it burns
export function lantern(x, y, z, lit) {
  drum(x, y, .1, z - .42, z - .36, C.dark); sphere(x, y, z - .26, .11, lit ? [255, 214, 110] : C.steel, 'solid'); drum(x, y, .08, z - .16, z - .1, C.dark); line([x, y, z - .1], [x, y, z], shade(C.dark, 2));
  return [x, y, z - .26];
}
// Kavya's is folded from a pale blue receipt: her star on one side of the peak, a trace of the Vardhana mark, and Vinay's crooked last fold
export function paperBoat(x, y, z, yaw, roll, kavyas = false, k = 1) { // k: its size, smaller in someone's hands
  const cx = Math.cos(yaw) * k, sy = Math.sin(yaw) * k, at = (u, w, h, lv) => plot(x + cx * u - sy * w, y + sy * u + cx * w, z + (h + w * roll) * k, lv);
  const lit = rampOf(kavyas ? k < 1 ? C.receiptLamp : C.receipt : C.paperBoat), lean = kavyas ? .2 : 0;
  for (let u = -.62; u <= .62; u += .035) {
    const half = .3 * (1 - (u / .66) ** 2), rim = .22 + u * u * .42;
    for (const s of [-1, 1]) for (let h = 0; h <= rim; h += .035) {
      const w = s * half * (.45 + .55 * h / rim); // how much this side faces the camera
      at(u, w, h, h > rim - .07 ? lit[4] : lit[(cx - sy) * w > 0 ? (sy * s < 0 ? 2 : 3) : 1]);
    }
    if (Math.abs(u) < .34) for (let h = .16; h <= .98 * (1 - Math.abs(u) / .34); h += .035) at(u + lean * h * h, 0, h, lit[h < .3 ? 1 : u < 0 ? 4 : 2]); // the folded peak
  }
  if (kavyas) { const red = shade(C.star, 3), faint = shade(C.band, 3); for (const s of [-.03, .03, ...(k < 1 ? [.12] : [])]) { for (const [u, h] of [[-.06, .5], [.04, .5], [-.01, .6], [-.01, .4], [-.01, .5]]) for (const q of k < 1 ? [0, .07] : [0]) at(u + q, s, h, red); for (const [u, h] of [[-.42, .16], [-.36, .1], [-.3, .16]]) if (Math.abs(s) < .1) at(u, s * 9, h, faint); } }
}
// a cup stitched from three green leaves with red thread. crooked: Vinay's own, with the one stitch that wanders. k: its size, smaller in someone's hands
export function leafCup(x, y, z, yaw, roll = 0, crooked = true, k = 1) {
  const leaf = rampOf([104, 156, 62]), dark = rampOf([66, 112, 52]), red = shade([196, 44, 46], 3);
  for (let a = 0; a < 6.283; a += .035) {
    const petal = Math.abs(Math.sin((a + yaw) * 1.5)), rim = .3 + petal * .12, front = Math.cos(a - Math.PI / 4);
    for (let h = 0; h <= rim; h += .03) { const r = (.2 + h * .85) * k; plot(x + Math.cos(a) * r, y + Math.sin(a) * r, z + (h + Math.cos(a) * roll) * k, h > rim - .05 ? leaf[4] : (petal < .12 ? dark : leaf)[front > 0 ? front > .7 ? 3 : 2 : 1]); }
    for (let r = 0; r < .22; r += .05) plot(x + Math.cos(a) * r * k, y + Math.sin(a) * r * k, z + .03 * k, dark[1]);
  }
  for (let n = -4; n <= 4; n++) for (const q of [0, .03]) { const a = Math.PI / 4 + n * .17, h = .2 + (crooked && n === 2 ? .1 : 0) + (n & 1 ? .04 : 0) + q, r = (.23 + h * .85) * k; plot(x + Math.cos(a) * r, y + Math.sin(a) * r, z + h * k, red); }
}
// the village bus, its nose at x = 0 and pointing towards -x. The door is a real opening on the near side
// Built round the people in it: the floor is a metre up, there is headroom inside, and the front door has two steps down
export const BUS = { length: 11.4, half: 1.42, doorX: 2.41, doorW: 1.6, floor: 1, height: 4.75, steps: [[.4, .42], [.8, .72]], wheels: [.95, 8.7] }; // steps: how far in from the side, and how high
const WINDOWS = { low: 2.55, high: 3.75, from: 3.3, wide: 1.28 }, GLASS = [88, 118, 134], RIM_H = .62;
const wheelAt = a => Math.min(...BUS.wheels.map(w => Math.abs(a - w)));
const panel = (z, lv) => shade(z < 1.35 ? C.busRed : z < 1.52 ? C.cream : z < 2.3 ? C.busRed : z < 2.42 ? [226, 172, 74] : C.cream, lv);
const wheelsOn = half => { for (const wx of BUS.wheels) { capsule([wx, half - .2, RIM_H], [wx, half - .02, RIM_H], .6, .6, [58, 52, 60], 'solid'); sphere(wx, half + .42, RIM_H, .24, C.steel, 'solid'); sphere(wx, half + .62, RIM_H, .09, C.dark, 'solid'); } };
export function busSprite(open) {
  const { length: L, half, doorX, doorW, floor, height: h, steps } = BUS, d0 = doorX - doorW / 2, d1 = doorX + doorW / 2, top0 = h - .12;
  return R.thin(captured(() => {
    face('y', half, 0, L, .42, top0, (a, z) => {
      if (a > d0 && a < d1 && z < 4.1) { // folding doors, or the way in
        if (open) return null; const f = (a - d0) / doorW * 2 % 1; return f < .09 || f > .93 ? shade(C.cream, 3) : z > 2 && z < 3.8 ? shade(GLASS, f + z > 3.4 ? 2 : 1) : shade(C.busRed, z < .6 ? 1 : 2);
      }
      const w = wheelAt(a); if (Math.hypot(w, z - RIM_H) < .78) return shade(C.dark, 0);
      const w0 = a < d0 ? .3 : WINDOWS.from, along = a - w0; // the driver's window, then the long row with its bars
      if (z > WINDOWS.low && z < WINDOWS.high && along > 0 && (a < d0 - .2 || a > w0 && a < L - .25)) {
        const f = along % WINDOWS.wide; if (f < .13) return shade(C.cream, 3);
        if (Math.min(Math.abs(z - 2.92), Math.abs(z - 3.26)) < .04) return shade(C.steel, 3);
        const seat = Math.floor(along / WINDOWS.wide), who = [1, 3, 4].includes(seat) && a > d1; // a few people going further
        if (who && Math.hypot(f - .72, (z - 3.1) * .9) < .25) return shade(Math.hypot(f - .72, (z - 3.02) * .9) < .17 ? [158, 104, 74] : [44, 34, 38], 2);
        if (who && z < 2.86 && Math.abs(f - .72) < .36) return shade([[214, 112, 88], [92, 158, 160], [226, 178, 58]][seat % 3], 2);
        return shade(GLASS, f + z > 4.1 ? 2 : 1);
      }
      return panel(z, z < .55 ? 2 : Math.abs(z - 4.3) < .03 ? 2 : 3);
    });
    if (open) { // the inside of the front, lit by its far windows, and the steps cut into the floor
      const back = -half + .1;
      top(d0 - 1, back, d1 + 1.6, half - steps[1][0], floor, (x, y) => shade(C.wood, Math.floor(y * 5 + 20) % 2 ? 2 : 1));
      face('y', back, d0 - 1, d1 + 1.6, floor, 4.4, (a, z) => z > 2.4 && z < 3.7 ? (a * .8) % 1 < .1 ? shade(C.cream, 2) : shade([170, 196, 190], 3) : shade(C.cream, z < 2.4 ? 1 : 2));
      box(d1 + .35, back, floor, d1 + 1.1, back + 1, floor + .5, [66, 104, 118], 3); box(d1 + 1, back, floor + .5, d1 + 1.15, back + 1, floor + 1.4, [66, 104, 118], 4);
      let hi = floor; for (let k = 1; k >= 0; k--) { const [d, z] = steps[k], out = k ? steps[k - 1][0] : 0; face('y', half - d, d0, d1, z, hi, () => shade(C.busRed, 1)); top(d0, half - d, d1, half - out, z, (x, y) => shade(C.steel, y > half - out - .1 ? 4 : 2)); hi = z; }
      face('x', d0, half - .8, half, .42, 4.1, (a, z) => shade(C.busRed, z < floor ? 1 : 2));
      for (const x of [d0 + .1, d1 - .06]) capsule([x, half - .12, 1.3], [x, half - .12, 3.3], .05, .05, [236, 196, 92], 'solid'); // the rail he holds
      for (const x of [d0 - .06, d0 + .06]) face('x', x, half, half + .5, .55, 4.05, (a, z) => z > 2 && z < 3.8 && a > half + .08 && a < half + .42 ? shade(GLASS, 1) : shade(C.busRed, 2)); // both leaves folded to the front
    }
    face('x', L, -half, half, .42, top0, (a, z) => { // the back: window, lamps, number plate, ladder to the rack
      if (Math.abs(a - .85) < .3 && z > 1 && ((z * 2.4) % 1 < .16 || Math.abs(Math.abs(a - .85) - .27) < .05)) return shade(C.steel, 3);
      if (a > -1.15 && a < .4 && z > 2.6 && z < 3.7) return shade(GLASS, a + z > 3.2 ? 2 : 1);
      if (Math.abs(Math.abs(a) - 1.24) < .1 && z > 1 && z < 1.32) return shade([244, 120, 60], 4);
      if (Math.abs(a + .4) < .36 && z > .72 && z < .98) return shade([244, 206, 92], Math.sin(a * 30) > .2 ? 1 : 4);
      return panel(z, 2);
    });
    top(0, -half, L, half, h, (x, y) => shade(C.cream, Math.abs(y) > half - .12 ? 4 : (x * 1.1) % 1 < .08 ? 2 : 3));
    face('y', half, 0, L, top0, h, () => shade(C.cream, 4)); face('x', L, -half, half, top0, h, () => shade(C.cream, 2));
    const a = 4, b = 9.8, w = 1.05; for (const [x0, y0, x1, y1] of [[a, -w, a + .06, w], [b, -w, b + .06, w], [a, w - .06, b, w], [a, -w, b, -w + .06]]) { box(x0, y0, h + .28, x1, y1, h + .34, C.steel, 1); }
    for (let x = a; x <= b; x += 1.16) box(x, w - .06, h, x + .06, w, h + .3, C.steel, 1);
    box(5, -.7, h, 6.5, .5, h + .6, [150, 104, 70], 4); box(6.9, -.6, h, 7.9, .7, h + .42, [74, 118, 96], 5); capsule([8.5, -.4, h + .3], [8.5, .5, h + .3], .3, .3, [226, 210, 176], 'rough'); // luggage under the sky
    wheelsOn(half);
  }));
}
export function sleepingDog(x, y, t) { if (own('sleepingDog', x, y, t)) return;
  const b = Math.sin(t * 1.6) * .025, tail = Math.sin(t * .7) > .93 ? Math.sin(t * 14) * .1 : 0;
  capsule([x - .42, y, .25], [x + .28, y + .06, .24 + b], .25 + b, .22 + b, C.dog, 'solid');
  sphere(x + .52, y + .18, .2, .17, C.dog, 'solid');
  sphere(x + .46, y + .08, .33, .08, C.darkWood, 'solid');
  capsule([x + .6, y + .28, .17], [x + .72, y + .33, .14], .08, .06, C.wood, 'solid');
  capsule([x + .2, y + .3, .08], [x + .45, y + .42, .07], .07, .06, C.dog, 'solid');
  capsule([x - .6, y + .08, .14], [x - .45, y + .42 + tail, .08 + Math.abs(tail)], .06, .05, C.dog, 'solid');
  for (let k = -.5; k <= .5; k += .25) castShadow(x + k, y, .22, .27);
}
export { line };

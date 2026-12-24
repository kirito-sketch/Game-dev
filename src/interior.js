// The inside of an old Deccan house: furniture and small belongings, each drawn where it is told. No story here.
import { PALETTE as C } from './config.js';
import { plot, stamp, face, top, box, drum, sphere, capsule, castShadow, shade, hash, noise, rgb } from './renderer.js';
import { line } from './props.js';

const BOOKS = [[150, 60, 52], [58, 96, 112], [196, 152, 74], [92, 108, 70], [120, 74, 88], [214, 196, 160], [70, 62, 74], [172, 96, 56]];
export const PAPER = [240, 226, 192];
const OILCLOTH = [74, 86, 66], TIN = [96, 122, 134];
const legs = (x0, y0, x1, y1, h, c, w = .1) => { for (const x of [x0, x1 - w]) for (const y of [y0, y1 - w]) box(x, y, 0, x + w, y + w, h, c, x + y); };
const under = (x0, y0, x1, y1, h, r = .3) => { for (let x = x0; x <= x1; x += .3) for (let y = y0; y <= y1; y += .3) castShadow(x, y, h * .4, r); };

export function desk(x0, y0, x1, y1) { // a heavy writing desk with drawers, papers held down by whatever was to hand
  box(x0, y0, .15, x1, y0 + .75, .95, C.darkWood, 2); box(x0, y1 - .75, .15, x1, y1, .95, C.darkWood, 3);
  for (const y of [y0, y1 - .75]) for (const z of [.3, .56, .8]) { face('x', x1 + .02, y + .08, y + .67, z - .1, z + .1, (a, q) => shade(C.wood, q > z + .06 ? 3 : 1)); plot(x1 + .05, y + .37, z, shade(C.brass, 4)); plot(x1 + .05, y + .42, z, shade(C.brass, 4)); }
  box(x0 - .02, y0 - .08, .95, x1 + .1, y1 + .08, 1.06, C.wood, 5);
  const z = 1.08;
  const sheet = (x, y, w, h, c = PAPER, lines) => top(x, y, x + w, y + h, z, (a, b) => lines && Math.floor((b - y) * 9) % 2 && a > x + .08 && a < x + w - .1 && hash(Math.floor(a * 9), Math.floor(b * 9)) > .3 ? shade([120, 104, 120], 2) : shade(c, a > x + w - .05 ? 2 : 3));
  sheet(x0 + .1, y0 + .1, .55, .7, PAPER, 1); sheet(x0 + .5, y0 + .3, .5, .6, [226, 208, 168]); sheet(x0 + .2, y1 - .75, .8, .55, [206, 214, 200], 1);
  for (let k = 0; k < 3; k++) box(x0 + .08, y1 - 1.25 + k * .02, z + k * .1, x0 + .5, y1 - .85, z + .09 + k * .1, BOOKS[k + 1], k);
  drum(x0 + .3, y0 + 1.1, .09, z, z + .16, C.dark); capsule([x0 + .3, y0 + 1.1, z + .14], [x0 + .16, y0 + 1.02, z + .5], .03, .02, PAPER, 'solid'); // ink and a pen
  for (let a = 0; a < 6.283; a += .2) plot(x1 - .25 + Math.cos(a) * .13, y1 - .3 + Math.sin(a) * .13, z + .03, shade(C.brass, 3)); // the magnifying glass
  line([x1 - .25, y1 - .44, z + .03], [x1 - .32, y1 - .66, z + .03], shade(C.darkWood, 2), .03);
  under(x0, y0, x1, y1, 1.1, .34);
}
export function chair(x, y) { // a cane seat, pushed back as if he had just got up
  legs(x - .3, y - .3, x + .3, y + .3, .5, C.wood, .08);
  top(x - .32, y - .32, x + .32, y + .32, .54, (a, b) => shade(C.thatch, (Math.floor(a * 14) + Math.floor(b * 14)) % 2 ? 4 : 3));
  for (const b of [-.3, .24]) box(x + .24, y + b, .5, x + .3, y + b + .06, 1.25, C.wood, b);
  for (const z of [.85, 1.18]) box(x + .24, y - .3, z, x + .29, y + .3, z + .1, C.wood, z);
  under(x - .3, y - .3, x + .3, y + .3, .5, .22);
}
export function bookshelf(x0, x1, y0) { // against the far wall: registers, rolled surveys, a radio nobody has replaced
  const d = .55, h = 2.35;
  box(x0, y0, 0, x0 + .08, y0 + d, h, C.wood, 1); box(x1 - .08, y0, 0, x1, y0 + d, h, C.wood, 2);
  face('y', y0 + .03, x0, x1, 0, h, () => shade(C.darkWood, 1));
  for (const z of [.12, .72, 1.3, 1.88]) box(x0, y0, z, x1, y0 + d, z + .07, C.wood, z * 7);
  for (let s = 0; s < 3; s++) { // three shelves of spines
    let x = x0 + .14; const z = [.19, .79, 1.37][s];
    for (let n = 0; x < x1 - .3; n++) {
      const w = .09 + hash(n, s) * .09, q = .3 + hash(n, s + 5) * .17, lean = hash(n, s + 9) > .86;
      if (hash(n, s + 3) > .9) { x += .16; continue; }
      if (s === 1 && n > 6) { for (let k = 0; k < 4; k++) capsule([x + .1 + k * .17, y0 + .3, z + .1 + (k % 2) * .13], [x + .1 + k * .17, y0 + d - .02, z + .1 + (k % 2) * .13], .08, .08, k % 2 ? PAPER : [222, 200, 156], 'solid'); break; }
      box(x, y0 + .1, z, x + w, y0 + d - (lean ? .14 : .05), z + q, BOOKS[Math.floor(hash(n, s + 1) * 8)], n); x += w + .015;
    }
  }
  box(x0 + .25, y0 + .1, h - .4, x0 + 1, y0 + d - .02, h + .02, C.wood, 9); face('y', y0 + d, x0 + .32, x0 + .7, h - .32, h - .06, (a, z) => shade(C.thatch, Math.floor(z * 20) % 2 ? 2 : 3)); sphere(x0 + .85, y0 + d, h - .18, .06, C.brass, 'solid');
  drum(x1 - .4, y0 + .3, .14, h - .4, h - .1, C.brass);
  under(x0, y0, x1, y0 + d, 1, .3);
}
export function photographs(x, y) { // black frames, one hung a little crooked
  const frame = (a0, z0, w, h, draw) => face('y', y + .04, a0, a0 + w, z0, z0 + h, (a, z) => { const u = (a - a0) / w, v = (z - z0) / h; return u < .12 || u > .88 || v < .12 || v > .88 ? shade(C.darkWood, 1) : draw(u, v); });
  const sepia = l => shade([206, 176, 132], l);
  frame(x, 1.55, .8, .66, (u, v) => v < .35 ? sepia(2) : Math.hypot(u - .36, (v - .62) * .8) < .1 || Math.abs(u - .36) < .07 && v < .6 || Math.hypot(u - .62, (v - .5) * .8) < .07 || Math.abs(u - .62) < .05 && v < .48 ? sepia(0) : sepia(4)); // a tall one and a small one
  frame(x + 1.05, 1.7, .62, .5, (u, v) => Math.abs(u - .25) < .07 && v < .7 || Math.abs(u - .75) < .07 && v < .7 ? sepia(0) : Math.abs(v - .45) < .06 ? sepia(4) : sepia(3)); // two men and a tape
  frame(x + 1.9, 1.5, .55, .72, (u, v) => Math.hypot(u - .5, (v - .66) * .9) < .15 ? sepia(1) : v < .5 && Math.abs(u - .5) < .16 + (.5 - v) * .3 ? sepia(4) : sepia(2));
}
export function oilLamp(x, y) { // a tall brass lamp that stands on the floor
  drum(x, y, .3, 0, .08, C.brass); drum(x, y, .19, .08, .16, C.brass);
  for (let z = .16; z < 1.12; z += .05) sphere(x, y, z, .055 + .035 * Math.abs(Math.sin(z * 7)), C.brass, 'solid');
  sphere(x, y, 1.12, .2, C.brass, 'gloss'); drum(x, y, .25, 1.13, 1.2, C.brass); sphere(x, y, 1.38, .08, C.brass, 'gloss'); sphere(x, y, 1.28, .05, C.brass, 'solid');
  castShadow(x, y, .1, .32); castShadow(x, y, 1, .2);
}
export function flame(x, y, z, t, k = 0) {
  const f = Math.sin(t * 9 + k * 2) * .02 + Math.sin(t * 23 + k) * .012;
  sphere(x, y, z + .05, .075, [255, 150, 48], 'solid'); sphere(x + f, y, z + .13, .06, [255, 214, 96], 'solid'); plot(x + f * 2, y, z + .22, rgb(255, 246, 200));
}
export function mat(x0, y0, x1, y1, a = [178, 72, 60], b = [232, 200, 140]) { // a flat-woven cotton rug
  top(x0, y0, x1, y1, .02, (x, y) => { const e = Math.min(x - x0, x1 - x), s = Math.floor((x - x0) * 4); if (Math.min(y - y0, y1 - y) < .06) return Math.floor(x * 12) % 2 ? shade(b, 3) : null; return shade(e < .5 && s % 2 ? b : e < .28 ? C.doorBlue : a, 2 + (noise(x * 9, y * 9) > .6 ? 1 : 0)); });
}
export function lowTable(x0, y0, x1, y1, h) { legs(x0 + .05, y0 + .05, x1 - .05, y1 - .05, h, C.darkWood, .1); box(x0, y0, h - .1, x1, y1, h, C.wood, 4); under(x0, y0, x1, y1, h); }
export function puzzleBox(x, y, z, open) { // teak, with three carved discs let into the lid
  const w = .42, d = .28, h = .34;
  box(x - w, y - d, z, x + w, y + d, z + h, C.wood, 8);
  for (const s of [-1, 1]) for (const q of [.04, h - .05]) plot(x + s * (w - .04), y + d + .02, z + q, shade(C.brass, 4));
  if (open) {
    top(x - w + .06, y - d + .06, x + w - .06, y + d - .06, z + h + .01, () => shade(C.dark, 0));
    face('y', y - d, x - w, x + w, z + h, z + h + .5, (a, q) => shade(C.wood, Math.abs((a - x) % .28) < .1 && Math.abs(q - z - h - .25) < .1 ? 2 : 3));
  } else for (const k of [-.27, 0, .27]) for (let a = 0; a < 6.283; a += .3) for (const q of [.04, .1]) plot(x + k + Math.cos(a) * q, y + Math.sin(a) * q, z + h + .02, shade(q > .05 ? C.darkWood : C.brass, q > .05 ? 1 : 4));
}
export function parcel(x, y, z, open) { // the diary: in its oilcloth, then lying open
  if (!open) { box(x - .26, y - .2, z, x + .26, y + .2, z + .14, OILCLOTH, 3); for (let q = -.2; q <= .2; q += .04) plot(x, y + q, z + .16, shade(C.rope, 4)); for (let q = -.26; q <= .26; q += .04) plot(x + q, y, z + .16, shade(C.rope, 4)); return; }
  top(x - .34, y - .24, x + .34, y + .24, z, () => shade(OILCLOTH, 2));
}
export function trunk(x0, y0, x1, y1) { // his tin field trunk, lid down, a rolled groundsheet on top
  box(x0, y0, .06, x1, y1, .72, TIN, 6); box(x0 - .03, y0 - .03, .72, x1 + .03, y1 + .03, .84, TIN, 7);
  for (const y of [y0 + .3, y1 - .36]) { face('x', x1 + .04, y, y + .1, .1, .84, () => shade(C.dark, 2)); }
  capsule([x0 + .45, y0 + .3, .98], [x0 + .45, y1 - .3, .98], .15, .15, [150, 138, 92], 'rough');
  under(x0, y0, x1, y1, .8);
}
export function staffs(x, y) { // two bamboo staffs and the red and white survey pole, leaning in the corner
  capsule([x, y + .5, 0], [x - .12, y, 2.3], .05, .045, C.thatch, 'solid'); capsule([x + .18, y + .6, 0], [x + .02, y, 2.15], .05, .045, C.thatch, 'solid');
  for (let k = 0; k < 6; k++) capsule([x + .4, y + .5 - k * .08, k * .42], [x + .4, y + .5 - (k + 1) * .08, (k + 1) * .42 - .04], .045, .045, k % 2 ? [246, 240, 226] : C.red, 'solid');
}
export function cot(x0, y0, x1, y1) { // a rope cot, still made up, for someone shorter
  for (const x of [x0, x1 - .1]) for (const y of [y0, y1 - .1]) box(x, y, 0, x + .1, y + .1, x === x0 ? .85 : .6, C.darkWood, x);
  box(x0, y0, .38, x1, y1, .48, C.wood, 4);
  box(x0 + .06, y0 + .06, .48, x1 - .06, y1 - .02, .6, [226, 214, 190], 2);
  top(x0 + .75, y0 + .03, x1 - .04, y1, .62, (a, b) => shade(Math.floor(a * 3.4) % 3 ? [70, 108, 138] : [232, 212, 170], 3)); face('y', y1, x0 + .75, x1 - .04, .34, .62, a => shade(Math.floor(a * 3.4) % 3 ? [70, 108, 138] : [232, 212, 170], 2));
  box(x0 + .14, y0 + .2, .6, x0 + .58, y1 - .2, .72, [246, 238, 222], 1);
  under(x0, y0, x1, y1, .5);
}
export function rubble(x, y) { // what is left of three roof tiles, and a bucket under the hole
  for (let k = 0; k < 9; k++) { const a = hash(k, 3) * 6.283, q = .2 + hash(k, 4) * .5; box(x + Math.cos(a) * q, y + Math.sin(a) * q, 0, x + Math.cos(a) * q + .2, y + Math.sin(a) * q + .12, .08, C.tile, k); }
  drum(x + .1, y - .55, .24, 0, .42, C.steel); castShadow(x + .1, y - .55, .2, .26);
}
export function tileStack(x, y) { for (let k = 0; k < 5; k++) box(x + (k % 2) * .03, y, k * .09, x + .45, y + .55, k * .09 + .07, C.tileNew, k); under(x, y, x + .4, y + .5, .4, .24); }
export function pipeRun(x0, x1, y, z) { // the old iron water pipe, clipped to the wall
  capsule([x0, y, z], [x1, y, z], .065, .065, [128, 116, 112], 'solid');
  for (let x = x0 + .6; x < x1; x += 1.7) box(x, y - .06, z - .1, x + .08, y + .09, z + .1, C.dark, 1);
}
export function calendar(x, y) { stamp(x, y, 1.8, ['rrrrr', 'wwwww', 'wkwkw', 'wwwww', 'wkwkw', 'wwwww'], { r: shade(C.red, 3), w: shade(PAPER, 4), k: shade(C.dark, 2) }, .06); }

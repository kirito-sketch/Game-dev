// Dressed granite, for every place cut to carry water under the hill: walls, arches, pillars, roots, and the flower on them.
import { PALETTE as C } from './config.js';
import * as R from './renderer.js';
import { LOOK, own } from './look.js';
const { noise, hash, shade, clamp } = R;
export const GRANITE = [146, 138, 138], DARK = [50, 43, 60], MOSS = [48, 98, 66], LIME = [196, 190, 178], ROCK = [122, 114, 126], HILL = [84, 76, 94];

const LOTUS = ['..........a..........', '.........aba.........', '....aa..aabaa..aa....', '....aba.abbba.aba....', '.aa.abbaabbbaabba.aa.', '.abaabbaabbbaabbaaba.', '.abbaabbabbbabbaabba.', '..abbabbabbbabbabba..', '...aabbaabbbaabbaa...', '.....aaabbbbbaaa.....', '........aaaaa........'];
export const lotus = (x, y, z, k = .1, ramp = C.granite) => LOTUS.forEach((row, j) => [...row].forEach((c, i) => { if (c !== '.') for (const q of [.25, .75]) for (const w of [.25, .75]) R.plot(x + (i + q - 10.5) * k, y, z + (5.5 - j - w) * k, shade(ramp, c === 'a' ? 4 : 0)); }));
// courses of dressed stone. hole(a, z): nothing there
export function wall(side, at, a0, a1, high, { hole = () => false, seed = 0 } = {}) {
  R.face(side, at, a0, a1, 0, high, (a, z) => {
    if (hole(a, z)) return null; const row = Math.floor(z / .62), u = a / 1.35 + (row % 2) * .5 + seed, soft = LOOK.art, seam = soft ? (z / .62 - row < .19 || u - Math.floor(u) < .1) && noise(a * .7 + 5, z * .9) > .4 : z / .62 - row < .07 || u - Math.floor(u) < .035, edge = z > high - .12 - noise(a * 2, seed) * .4;
    if (edge && noise(a * 3, z * 3 + seed) > .62) return null; const block = hash(Math.floor(u) + row * 7, seed + 3), v = (side === 'y' ? 2.7 : 1.7) + (block - .5) * .8 + (noise(a * 3, z * 3) - .5) * (soft ? .3 : 1.1) - (seam ? soft ? .8 : 1.5 : 0) - (z < .3 ? .5 : 0);
    if (z < .95 && z > .82 && noise(a * 1.4, seed) > .3) return R.rgb(...LIME.map(c => c * (side === 'y' ? .8 : .56))); // the height it used to stand at
    return shade(ROCK, clamp(Math.floor(v), 0, 4));
  });
}
export const archway = (a0, a1, h) => (a, z) => { const m = (a0 + a1) / 2, r = (a1 - a0) / 2; return a > a0 && a < a1 && (z < h - r || Math.hypot(a - m, z - h + r) < r); };
export function surround(side, at, a0, a1, h) { // dressed stones round an opening, with the dark behind them
  const put = (a, q, z, c) => side === 'y' ? R.plot(a, at + q, z, c) : R.plot(at + q, a, z, c), hole = archway(a0, a1, h), m = (a0 + a1) / 2, r = (a1 - a0) / 2;
  for (let a = a0; a < a1; a += .045) for (let z = 0; z < h; z += .045) if (hole(a, z)) put(a, -.9, z, R.rgb(20, 17, 30));
  for (let a = a0 - .34; a <= a1 + .34; a += .045) for (let z = 0; z < h + .34; z += .045) { if (hole(a, z)) continue; const d = z < h - r ? Math.abs(a - m) - r : Math.hypot(a - m, z - h + r) - r; if (d > .32) continue; const t = z < h - r ? z / .5 : Math.atan2(z - h + r, a - m) * 3; put(a, .1, z, shade(C.granite, d < .06 ? 4 : t - Math.floor(t) < .1 ? 0 : side === 'y' ? 3 : 2)); }
  for (let q = -.9; q < .1; q += .045) for (let z = 0; z < h - r; z += .045) put(a0, q, z, shade(C.granite, side === 'y' ? 1 : 2)); // the reveal
}
export function pillar(x, y, h, r) { if (own('pillar', x, y, h, r)) return; // round, on a square foot, with a flower cut into the base. Broken off at h
  R.box(x - .5, y - .5, 0, x + .5, y + .5, .34, C.granite, x * 3); lotus(x, y + .52, .18, .03); R.drum(x, y, r, .34, h, C.granite, (a, z, lv) => { const band = Math.abs(z - .85) < .05 || Math.abs(z - 1.02) < .03 || Math.abs(z - 2.1) < .06; return shade(C.granite, clamp(lv + (band ? 1 : 0) - (Math.floor(a * 6) % 2 && z < .8 ? 1 : 0) - (z > h - .12 && noise(a * 3, h) > .5 ? 2 : 0), 0, 4)); }, false); for (let z = 0; z < h; z += .3) R.castShadow(x, y, z, r + .04);
}
// banyan roots: down the wall, and out over the floor. list: [[x, thickness, seed], ...]
export function roots(list, Y0, high = 4.3) {
  for (const [x, r, n] of list) { let a = [x, Y0 + .2, high]; for (let k = 1; k <= 9; k++) { const u = k / 9, b = [x + (noise(k * .7, n) - .5) * 1.1, Y0 + .24 + (k > 7 ? (k - 7) * .22 : 0), high * (1 - u) + .06]; R.capsule(a, b, r * (.55 - u * .2), r * (.55 - (u + .11) * .2), C.bark, 'solid'); a = b; }
    for (const s of [-1, 1]) { let p = [a[0], a[1], .06]; for (let k = 1; k < 7; k++) { const q = [p[0] + s * (.16 + noise(k, n) * .24), p[1] + .2 + noise(k * 2, n + 4) * .16, .05]; R.capsule(p, q, r * .26 * (1 - k * .1), r * .24 * (1 - k * .12), C.bark, 'solid'); p = q; } } }
}

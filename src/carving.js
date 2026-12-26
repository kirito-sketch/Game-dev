// Temple stone: four signs, a yali, elephants in a row, pillars that turn, and the machines somebody bolted on much later.
import { own } from './look.js';
import { PALETTE as C } from './config.js';
import * as R from './renderer.js';
import * as P from './props.js';
import * as D from './depot.js';
const { shade, clamp, noise } = R;
export const SIGNS = {
  river: ['...........', '..aa.....aa', '.a..a...a..', 'a....aaa...', '...........', '..aa.....aa', '.a..a...a..', 'a....aaa...', '...........', '..aa.....aa', '.a..aaaa..a'],
  lotus: ['.....a.....', '....aaa....', '.a..aaa..a.', '.aa.aaa.aa.', '.aaaa.aaaa.', 'a.aa.a.aa.a', 'aa.aa.aa.aa', '.aa.a.a.aa.', '..aaaaaaa..', '....aaa....', '..a.....a..'],
  yali: ['.a.......a.', 'aaa.aaa.aaa', 'aaaaaaaaaaa', '.a.aa.aa.a.', '.aa..a..aa.', 'aaaaaaaaaaa', 'a.aa...aa.a', '..a.a.a.a..', '..aa.a.aa..', '...aaaaa...', '....a.a....'],
  sun: ['.....a.....', '.a...a...a.', '..a.aaa.a..', '...a...a...', '..a.a.a.a..', 'aaa.....aaa', '..a.a.a.a..', '...a.a.a...', '..a.aaa.a..', '.a...a...a.', '.....a.....'],
};
const ELEPHANT = ['.....aaaaaa....', '..aaaaaaaaaa...', '.aaabaaaaaaaa..', '.aabbaaaaaaaaa.', 'aaabbaaaaaaaaa.', 'aa.aaaaaaaaaa.a', 'a..aaaaaaaaaa.a', 'a..aa.aaa.aa...', 'aa.aa.aa..aa...', '...aa.aa..aa...'];
export const elephants = (x0, x1, y, z) => { if (own('elephants', x0, x1, y, z)) return; for (let n = 0, x = x0; x + 1.4 < x1; x += 1.75, n++) ELEPHANT.forEach((row, j) => [...row].forEach((c, i) => { if (c !== '.') for (const q of [.25, .75]) for (const w of [.25, .75]) R.plot(x + (i + q) * .1, y, z - (j + w) * .1, shade(C.granite, c === 'b' ? 0 : j < 2 || row[i - 1] === '.' ? 4 : 3)); })); };
// flat on a wall that faces down-left
export const sign = (id, x, y, z, k = .1, tone = 0, ramp = C.granite) => SIGNS[id].forEach((row, j) => [...row].forEach((c, i) => { if (c !== '.') for (const q of [.25, .75]) for (const w of [.25, .75]) R.plot(x + (i + q - 5.5) * k, y, z - (j + w - 5.5) * k, shade(ramp, tone)); }));
// a round pillar that turns. faces: the four signs on it; turn: how many quarters it has gone; shine: the face in front lit up
const TAU = Math.PI * 2;
export function turning(x, y, faces, turn, { shine = 0, shake = 0 } = {}) { R.still(`turning ${x} ${y}`, `${turn} ${shine} ${shake} ${faces}`, () => pillar(x, y, faces, turn, shine, shake)); }
function pillar(x, y, faces, turn, shine, shake) {
  const r = .78, k = .128, a0 = Math.PI / 4 - turn * Math.PI / 2; R.drum(x, y, r + .2, 0, .22, C.granite, null, false); R.box(x - .1, y + r, .3, x + .1, y + r + .5, .44, C.wood, 3);
  R.drum(x + shake, y, r, .22, 2.3, C.granite, (a, z, lv) => {
    const u = (((a - a0) / (TAU / 4)) % 4 + 4 + .5) % 4, f = Math.floor(u), off = (u - f - .5) * (TAU / 4) * r, i = Math.floor(off / k + 5.5), j = Math.floor((1.95 - z) / k), c = SIGNS[faces[f]][j]; let v = lv;
    if (z > 2.14 || z < .4) v += 1; else if (Math.abs(u - Math.round(u)) < .045) v -= 1; else if (c && c[i] === 'a') return shine > .05 && Math.abs(Math.atan2(Math.sin(a - Math.PI / 4), Math.cos(a - Math.PI / 4))) < .8 ? R.rgb(120 + 100 * shine, 190 + 50 * shine, 190 + 40 * shine) : shade(C.granite, 0); else if (faces[f] === 'sun') v += .6; return shade(C.granite, clamp(Math.floor(v), 0, 4));
  }, false);
  R.drum(x, y, r + .14, 2.3, 2.52, C.capstone); R.drum(x, y, r - .1, 2.52, 2.7, C.granite); R.castShadow(x, y, 0, r);
}
// a lion with an elephant's trunk, up on its back legs, in front of a square pillar
const YALI = ['....aaaa......', '...aabaaaa....', '..aaaaaaaaa...', '.aabbbaaaaaa..', '.ab..aaaaaaaa.', 'ab..aaaaaaaaa.', 'a...aaaaaaaaa.', 'aa.aaaaaaaaaa.', '.aaa.aaaaaaaa.', '..a..aaaaaaaa.', '.aaaaaaaaaaaa.', 'aa...aaaaaaaa.', '.....aaaaaaaa.', '..aaaaaaaaaaa.', '.aa...aaaaaaa.', '......aaa.aaa.', '.....aaa..aaa.', '....aaa..aaa..', '...aaaa.aaaa..'];
export function yali(x, y, flip = 1, h = 3.3, aside = 0) { if (own('yali', x, y, flip, h, aside)) return; // aside: how far a painted one makes room for what is beside it
  R.box(x - .42, y - .42, 0, x + .42, y + .3, .3, C.granite, 3); R.box(x - .3, y - .36, .3, x + .3, y + .06, h, C.granite, 5); R.box(x - .46, y - .5, h, x + .46, y + .3, h + .24, C.capstone, 2);
  YALI.forEach((row, j) => [...row].forEach((c, i) => { if (c !== '.') for (let q = 0; q < 1; q += .4) for (let w = 0; w < 1; w += .4) for (const d of [.1, .22, .34]) R.plot(x + flip * (i + q - 7) * .085, y + d - .04 * Math.abs(i - 7) * .2, 2.15 - (j + w) * .1, shade(C.granite, c === 'b' ? 0 : d < .3 ? 1 : row[i - 1] === '.' ? 4 : 3)); })); R.boxShadow(x - .42, y - .42, x + .42, y + .3, h);
}
// a small stone shrine with a lamp in it
export function shrine(x, y) { if (own('shrine', x, y)) return; R.box(x - .8, y - .5, 0, x + .8, y + .5, .3, C.granite, 1); for (const s of [-1, 1]) R.box(x + s * .62 - .12, y - .4, .3, x + s * .62 + .12, y + .4, 1.7, C.granite, 6 + s); R.face('y', y - .36, x - .55, x + .55, .3, 1.7, () => shade(C.granite, 0)); R.box(x - .9, y - .55, 1.7, x + .9, y + .55, 1.95, C.capstone, 2); for (let k = 0; k < 3; k++) R.box(x - .7 + k * .2, y - .45 + k * .12, 1.95 + k * .24, x + .7 - k * .2, y + .45 - k * .12, 2.19 + k * .24, C.granite, 8 + k); R.sphere(x, y, 2.8, .13, C.brass, 'solid'); R.drum(x, y + .1, .16, .3, .44, C.brass); }
// blue machines on old stone
export function motor(x, y) { if (own('motor', x, y)) return; R.box(x - .9, y - .5, 0, x + .9, y + .5, .2, C.steel, 1); R.capsule([x - .6, y, .68], [x + .5, y, .68], .44, .44, D.BLUE, 'solid'); for (let q = x - .5; q < x + .4; q += .2) R.capsule([q, y, .68], [q + .05, y, .68], .48, .48, D.BLUE, 'solid'); R.capsule([x + .5, y, .68], [x + .8, y, .68], .2, .2, C.steel, 'solid'); P.vardhanaMark(x - .1, y + .52, .7); R.boxShadow(x - .9, y - .5, x + .9, y + .5, 1); }
export function pipe(points, r = .24, band = null) { points.slice(1).forEach((b, k) => { const a = points[k]; R.capsule(a, b, r, r, C.steel, 'solid'); R.sphere(...b, r + .03, C.steel, 'solid'); }); if (band) { const [a, b] = band; R.capsule(a, b, r + .015, r + .015, C.band, 'solid'); } }
export const brassLever = (x, y, down) => R.still(`lever ${x} ${y}`, down, () => lever(x, y, down));
function lever(x, y, down) { R.drum(x, y, .34, 0, .34, C.granite, null, false); R.box(x - .09, y - .2, .34, x + .09, y + .2, .74, C.brass, 2); const a = -.75 + down * 1.5, tip = [x + Math.sin(a) * 1.15, y + .02, .62 + Math.cos(a) * 1.15]; R.capsule([x, y, .62], tip, .055, .05, C.brass, 'solid'); R.sphere(...tip, .13, C.brass, 'solid'); R.castShadow(x, y, 0, .35); }
export { noise };

// The painted things people live and work with, each in the place and at the size of the one Classic draws. A name here is the name of
// the function that would have drawn it: see own() in look.js. Anything not listed is drawn as before, in the colours of country.js.
import { PALETTE as C } from '../../config.js';
import * as R from '../../renderer.js';
import { stand, sized, mirror, each, onBox, onWall } from './sprites.js';
import { step, ink } from './paint.js';
const { clamp, noise, hash, rgb } = R, ROW = Math.sqrt(3) / 2;
const part = c => [c & 255, c >> 8 & 255, c >> 16 & 255], bright = c => ((c & 255) * .3 + (c >> 8 & 255) * .59 + (c >> 16 & 255) * .11) / 255;

export function makeThings(p, { once, parched, wet, rampOf }) {
  const T = {}, fit = (name, k, flip = false, ky = k) => once(`${name} ${k.toFixed(2)} ${ky.toFixed(2)} ${flip}`, () => sized(flip ? mirror(p[name]) : p[name], k, ky));
  const shade = (x, y, z, r, k = 1) => R.castShadow(x, y, z, r, k, .1), stood = (s, x, y, r, high, more) => { stand(s, x, y, more); for (let z = 0; z <= high; z += .4) shade(x, y, z, r); }, has = (name, f) => { if (p[name]) T[f.name || name] = f; };
  const add = (name, needs, f) => { if (p[needs]) T[name] = f; };
  // a wall in another wash, a roof with older tiles: the painter's own light and dark, in another colour
  const washed = (name, k, flip, ky, wall) => once(`${name} ${k.toFixed(2)} ${ky.toFixed(2)} ${flip} ${wall}`, () => { const s = fit(name, k, flip, ky), m = wall.map((v, i) => v / C.limewash[i]); return each(s, (x, y) => { const c = s.px[y * s.w + x], [r, g, b] = part(c); return c && r > 128 && g > 100 && r - b < 104 && r - b > 8 && r >= g ? rgb(r * m[0], g * m[1], b * m[2]) : c; }); });
  const housed = (name, [x0, y0, x1, y1], high, span, tall, long, wall) => { // long: which way its long side runs. span and tall: how the painted one was measured
    const k = Math.round(((x1 - x0 + y1 - y0) / R.R2 * R.S) / span * 25) / 25, ky = Math.round(clamp(((x1 - x0 + y1 - y0) / R.R2 * R.S * .5 + high * R.S * ROW) / tall, k * .82, k * 1.12) * 25) / 25;
    onBox(wall ? washed(name, k, long === 'x', ky, wall) : fit(name, k, long === 'x', ky), x1, y1); R.shadowBox(x0, y0, x1, y1, high * .72);
  };
  add('house', 'house', o => housed('house', [o.x0, o.y0, o.x1, o.y1], o.h + o.rise, 152, 178, o.ridge, o.wall));
  add('grand', 'grand', (x0, y0, x1, y1, holed) => { housed('grand', [x0, y0, x1, y1], 4.9, 180, 182, 'x'); if (holed) for (const [u, q] of [[8.1, .5], [8.5, .55], [8.3, .7]]) for (let a = 0; a < .3; a += .02) for (let b = 0; b < .26; b += .02) R.fleck(u + a, -5.6 + q + b, 4 - (q + b) * .6, C.dark[0] ? rgb(38, 26, 34) : 0); });
  add('shed', 'shed', o => housed('shed', [o.x0, o.y0, o.x1, o.y1], o.h + o.rise * .6, 104, 112, 'y'));
  add('teaStall', 'stall', (x0, y0, x1, y1) => { housed('stall', [x0, y0, x1, y1], 3.3, 92, 124, 'y'); });
  add('tanker', 'tanker', (x, y, s) => { onBox(fit('tanker', .98, true, .94), x + 2.75, y + .9, { z: s }); R.boxShadow(x - 2.7, y - .9, x + 2.8, y + .9, 2); });
  add('well', 'well', (x, y, r) => stood(fit('well', r / 1.2 * .92), x, y, r, .8, { deep: r * .55 }));
  add('tank', 'tank', (x, y) => stood(fit('tank', .92), x, y, .95, 3, { deep: .5 }));
  add('haystack', 'haystack', (x, y, r, h) => { stand(fit('haystack', r * 2 * R.S * 1.06 / p.haystack.w), x, y, { deep: r * .5 }); for (let z = 0; z < h; z += .25) shade(x, y, z, r * Math.sqrt(1 - z / h)); });
  add('bicycle', 'cycle', (x, y) => stood(p.cycle, x, y, .3, .8)); add('cart', 'cart', (x, y) => stood(fit('cart', 1.04, true), x, y, 1.2, 1.4, { deep: .5 }));
  add('bench', 'bench', (x, y0, y1) => { stand(fit('bench', ((y1 - y0) / R.R2 * R.S + 12) / p.bench.w), x, (y0 + y1) / 2, { deep: .15 }); for (let y = y0; y <= y1; y += .2) shade(x, y, .5, .24); });
  add('bambooGate', 'gate', (x0, x1, y) => { stand(fit('gate', ((x1 - x0) / R.R2 * R.S + 4) / p.gate.w, true), (x0 + x1) / 2, y + .1); for (let x = x0; x < x1; x += .3) shade(x, y, .75, .14); });
  add('drums', 'drums', (x, y, n) => { stand(fit('drums', n > 2 ? 1 : .8), x + .36, y + .35, { deep: .3 }); R.shadowBox(x - .3, y - .3, x + 1, y + (n > 2 ? 1 : .3), .9); });
  add('pot', 'clay', (x, y, z, r, c) => { const s = fit(c === C.brass ? 'brass' : 'clay', Math.round(r * 2.5 * R.S) / (c === C.brass ? p.brass : p.clay).w); stand(s, x, y, { z, lift: .12, deep: r * .6 }); shade(x, y, z + r, r); shade(x, y, 0, r * .8, z ? 1 : 2); });
  add('lampPost', 'lamp', (x, y, h) => stood(fit('lamp', h * R.S * ROW / p.lamp.h), x, y, .14, 1));
  // the company's mark, laid on whatever wall it is on: only the drop and the V, and a pale line that holds them together
  T.mark = (x, y, z, rows) => { const s = once('mark', () => { const w = rows[0].length, h = rows.length, k = 2, px = new Uint32Array(w * k * h * k), b = rgb(46, 92, 150), c = rgb(232, 226, 208); for (let j = 0; j < h * k; j++) for (let i = 0; i < w * k; i++) { const q = rows[j / k | 0][i / k | 0]; px[j * w * k + i] = q === 'b' ? b : q === 'c' ? c : 0; } return { w: w * k, h: h * k, ax: w, ay: h * k - 1, px }; }); onWall(s, x, y, z - .55, { lift: .5 }); return true; };
  // indoors
  add('desk', 'desk', (x0, y0, x1, y1) => { onBox(p.desk, x1, y1); R.boxShadow(x0, y0, x1, y1, .9); });
  add('bookshelf', 'shelf', (x0, x1, y0) => { onBox(fit('shelf', ((x1 - x0 + .55) / R.R2 * R.S) / 44, true, 1), x1, y0 + .55); R.boxShadow(x0, y0, x1, y0 + .55, 2); });
  add('cot', 'cot', (x0, y0, x1, y1) => { stand(fit('cot', 1, true), (x0 + x1) / 2, (y0 + y1) / 2, { deep: .2 }); R.boxShadow(x0, y0, x1, y1, .6); });
  add('trunk', 'trunk', (x0, y0, x1, y1) => { stand(fit('trunk', 1.04), (x0 + x1) / 2, (y0 + y1) / 2, { deep: .3 }); R.boxShadow(x0, y0, x1, y1, .7); });
  add('oilLamp', 'lamp', p.desk ? (x, y) => stood(p.lamp, x, y, .16, .8) : () => false); if (p.desk) delete T.lampPost;
  add('puzzleBox', 'box', (x, y, z, open) => { if (open) return false; stand(p.box, x, y, { z, lift: .3 }); });
  // under the hill
  add('shrine', 'shrine', (x, y) => stood(p.shrine, x, y, .8, 2, { deep: .4 })); add('motor', 'motor', (x, y) => { stand(p.motor, x, y, { deep: .4 }); R.boxShadow(x - .9, y - .5, x + .9, y + .5, 1); });
  add('pillar', 'pillar', (x, y, h, r) => { if (h < 2.6) return false; stood(fit('pillar', 1.12, false, h * R.S * ROW / p.pillar.h), x, y, r + .1, h, { deep: .4 }); });
  add('fallen', 'fallen', (x, y) => stand(fit('fallen', .96, true), x, y, { deep: .3 }));
  add('yali', 'yali', (x, y, flip, h, aside) => { x += aside || 0; stand(fit('yali', aside ? .68 : 1.05, flip < 0), x, y, { z: .2, deep: .3 }); R.box(x - .42, y - .42, 0, x + .42, y + .3, .3, C.granite, 3); R.boxShadow(x - .42, y - .42, x + .42, y + .3, h); });
  add('elephants', 'frieze', (x0, x1, y, z) => { const s = p.frieze, w = s.w / (R.S / Math.SQRT2); for (let x = x0; x + w * .8 < x1; x += w) onWall(s, x, y, z - 1.1, { mid: 0, foot: s.h - 1, lift: .05 }); });
  add('seated', 'seated', (x, y) => onWall(p.seated, x, y + .26, .52, { mid: p.seated.w >> 1, foot: p.seated.h - 1 }));
  beasts(p, T, add, fit, shade); return T;
}

/* ---------- animals ---------- */
// One picture each, that breathes and moves its head: the part named is laid over the rest a pixel or two away, and nothing else stirs
function moved(s, x, y, [a, b, c, d], dx, dy, more) { stand(s, x, y, more); if (dx || dy) { const px = new Uint32Array(s.w * s.h); for (let j = Math.floor(b * s.h); j < d * s.h; j++) for (let i = Math.floor(a * s.w); i < c * s.w; i++) { const k = s.px[j * s.w + i], u = i + dx, v = j + dy; if (k && u >= 0 && v >= 0 && u < s.w && v < s.h) px[v * s.w + u] = k; } stand({ ...s, px }, x, y, { ...more, lift: (more && more.lift || .1) + .05 }); } }
function beasts(p, T, add, fit, shade) {
  const slow = (t, every, k) => Math.sin(t * every + k) > .35 ? 1 : 0;
  add('buffalo', 'buffalo', (x, y, t) => { moved(p.buffalo, x, y, [0, .1, .42, .62], 0, slow(t, 1.1, 0), { lift: .1, deep: .3 }); for (let k = -.9; k <= 1.2; k += .3) shade(x + k * .4, y - k * .7, .4, .5); });
  add('goat', 'goat', (x, y, t, k, c, flip) => { const s = fit('goat', .96, flip > 0), left = flip <= 0; moved(s, x, y, left ? [0, 0, .42, .5] : [.58, 0, 1, .5], 0, slow(t, .9, k * 2) * 2, { lift: .1 }); for (let q = -.4; q <= .4; q += .2) shade(x + q, y, .5, .2); });
  add('sleepingDog', 'dog', (x, y, t) => { moved(p.dog, x, y, [.3, 0, 1, .4], 0, -slow(t, 1.4, 0), { lift: .1 }); shade(x, y, .1, .55, 2); });
  add('hen', 'hen', (x, y, t, k) => { const peck = Math.sin(t * 1.7 + k * 2.1) > .4 && Math.sin(t * 8) > 0; moved(fit('hen', .9, k % 2 === 0), x, y, k % 2 ? [0, 0, .5, .6] : [.5, 0, 1, .6], 0, peck ? 3 : 0, { lift: .1 }); shade(x, y, .1, .2); });
  add('crow', 'crow', (x, y, z, t, k) => stand(fit('crow', .86, k % 2 === 0), x, y, { z: z - (Math.sin(t * 1.3 + k * 3) > .8 ? .05 : 0), lift: .1 }));
  // a boar walks: its legs are the lowest third of it, taken in two pairs that swing past each other
  add('boar', 'boar-se', (b, t) => {
    const right = Math.cos(b.yaw) - Math.sin(b.yaw), down = Math.cos(b.yaw) + Math.sin(b.yaw), front = b.front = Math.abs(down) > .25 ? down > 0 : b.front !== false, flip = (Math.abs(right) > .25 ? right > 0 : !!b.right) !== front; b.right = Math.abs(right) > .25 ? right > 0 : !!b.right;
    const s = fit(front ? 'boar-se' : 'boar-nw', Math.round(b.size * 20) / 20, flip), go = Math.min(1, b.go), leg = Math.round(s.h * .66), px = new Uint32Array(s.w * s.h), a = Math.sin(b.phase * 6.283) * 3 * go, root = b.go > .2 ? 0 : slow(t, 1.3, b.seed) * 2, hop = b.go > .2 ? Math.abs(Math.sin(b.phase * 6.283)) > .6 ? 1 : 0 : 0;
    for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) { const c = s.px[j * s.w + i]; if (!c) continue; const low = Math.max(0, (j - leg) / (s.h - leg)), n = Math.floor(i / s.w * 4) & 1 ? 1 : -1, u = i + Math.round(a * n * low), v = j - (low ? 0 : hop); if (u >= 0 && u < s.w && v >= 0) px[v * s.w + u] = c; }
    moved({ ...s, px }, b.x, b.y, front !== flip ? [.55, .2, 1, .8] : [0, .2, .45, .8], 0, root, { lift: .1, deep: .2 }); for (let f = -.6; f <= .9; f += .3) shade(b.x + Math.cos(b.yaw) * f * b.size, b.y + Math.sin(b.yaw) * f * b.size, .4, .34 * b.size);
  });
  add('millet', 'millet', (x0, x1, y, seed, trodden) => { for (let x = x0; x < x1; x += .52) { const a = x + (hash(x * 10, seed) - .5) * .3, b = y + (hash(x * 10, seed + 1) - .5) * .4; if (trodden(a, b)) { if (hash(x * 10, seed + 5) > .3) stand(fit('millet', .8, false, .26), a, b); continue; } stand(fit('millet', .74 + Math.floor(hash(x * 10, seed + 2) * 3) * .08, hash(x * 10, seed + 3) > .5), a, b); shade(a, b, .6, .26); } });
}

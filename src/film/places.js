// Two places that only the opening visits: the edge of the forest at nightfall, and the dry road home.
import { PALETTE as C } from '../config.js';
import * as R from '../renderer.js';
import * as L from '../countryside.js';
import { makeStage } from '../stage.js';
import { BUS } from '../props.js';
const { hash, noise, rgb, shade, bayerAt, clamp, captured, face, top, box, capsule, sphere } = R;
const mix = (c, v, ix, iy) => { const k = v + (bayerAt(ix, iy) - .5) * .1; return rgb(c[0] * k, c[1] * k, c[2] * k); };
const painter = tone => (stage, x0, y0, x1, y1) => { for (let iy = y0; iy < y1; iy++) for (let ix = x0; ix < x1; ix++) { const g = R.unproject(ix + .5, iy + .5); R.putGround(ix, iy, (g.x + g.y) / R.R2 * (Math.sqrt(3) / 2), tone(stage, g.x, g.y, ix, iy, hash(ix, iy))); } };
const simple = (rect, tone, place) => { const me = { stage: makeStage({ rect, ground: painter(tone), place }) }; me.drawAmbient = t => { R.beginAmbient(); me.stage.drawGrass(t); me.stage.drawTrees(t); R.endAmbient(); }; return me; };

/* ---------- the forest edge ---------- */
const bend = y => Math.sin(y * .35) * .9; // the path climbs away from us, straight up the picture
export const openForest = () => simple({ x: -115, y: -120, w: 590, h: 520 }, (stage, x, y, ix, iy, fine) => {
  const s = (x - y) / 2, along = (x + y) / 2, d = Math.abs(s - bend(along)), rough = (noise(x * .9, y * .9) - .5) * .8;
  if (d + rough < .85) return mix([176, 128, 92], .74 + (noise(x, y) - .5) * .3 + (fine - .5) * .08, ix, iy);
  if (fine > .6 && noise(x * .5, y * .5) > .35) stage.tuft(ix, iy);
  return noise(x * .5 + 4, y * .5) > .5 ? mix([116, 118, 66], .72 + (fine - .5) * .3, ix, iy) : mix([142, 100, 72], .7 + (fine - .5) * .22, ix, iy);
}, stage => {
  const spots = [];
  for (let n = 0; n < 420 && spots.length < 62; n++) {
    const along = 12 - hash(n, 41) * 34, s = (hash(n, 42) - .5) * 34, d = Math.abs(s - bend(along)), x = along + s, y = along - s;
    const need = along > 1 ? 4.4 : along > -5 ? 2.7 : 1.5; // the trees close in as the path climbs
    if (d < need || Math.abs(along) < 5 && d < 5 || spots.some(q => Math.hypot(q[0] - x, q[1] - y) < 2.5)) continue;
    spots.push([x, y, n]);
  }
  for (const [x, y, n] of spots) stage.plant(along(x, y) > 6 ? ['scrub', 'bush', 'thorn'][n % 3] : ['tamarind', 'tamarind', 'palmyra', 'bush', 'tamarind', 'coconutTall', 'scrub'][n % 7], x, y);
  for (const [a, s] of [[1.3, 2.3], [.4, -1.9], [-2.6, 2.1], [-3.4, -2.6]]) { const [x, y] = forestPath(a); stage.plant('tamarind', x + s, y - s); } // they close over the path, and over whoever walks it
  for (const [a, s] of [[-14, .3], [-16, -2], [-16.5, 2.4], [-19, 0]]) stage.plant('tamarind', a + s, a - s);
});
const along = (x, y) => (x + y) / 2;
export const forestPath = a => [a + bend(a), a - bend(a)];

/* ---------- the road ---------- */
const FIELDS = 12;
export const openRoad = () => simple({ x: -300, y: -150, w: 960, h: 620 }, (stage, x, y, ix, iy, fine) => {
  const wob = (noise(x * .5, 2) - .5) * .7, e = Math.max(.1 - y, y - 4) + wob;
  if (e < 0) { const rut = Math.min(Math.abs(y - 1.25 - noise(x * .4, 1) * .25), Math.abs(y - 2.85 - noise(x * .4, 1) * .25)); return mix(C.road[2], .97 + (noise(x * .6, y * 1.6) - .5) * .16 + (fine - .5) * .05 - (rut < .16 ? .1 : 0), ix, iy); }
  if (e < 1.5) { if (fine > .72) stage.tuft(ix, iy); return mix(C.earth[2], .95 + (noise(x, y) - .5) * .2, ix, iy); }
  const far = y < 0 ? -y : y - 3, cell = Math.floor((x + (y < 0 ? 5 : 0)) / FIELDS), band = Math.floor(far / 9), fx = (x + (y < 0 ? 5 : 0)) / FIELDS - cell, fy = far / 9 - band, bund = Math.min(fx, 1 - fx) * FIELDS, k = hash(cell, band + (y < 0 ? 20 : 0));
  if (bund < .4 || Math.min(fy, 1 - fy) * 9 < .4) { if (fine > .8) stage.tuft(ix, iy); return mix(C.bund[2], .92 + (fine - .5) * .14, ix, iy); }
  const row = ((k > .5 ? y : x) + (noise(x * .5, y * .5) - .5) * .3) / .7, f = row - Math.floor(row), patch = (noise(x * .35, y * .35) - .5) * .24;
  if (k < .34) { const u = x * 1.1 + noise(x * 2, y * 2) * .7, v = y * 1.1 + noise(x * 2 + 9, y * 2) * .7, crack = Math.min(u - Math.floor(u), v - Math.floor(v)) < .09; return crack ? rgb(56, 46, 54) : mix(C.regur[2], .95 + patch, ix, iy); }
  if (k < .68) { if (f < .3 && fine > .86) stage.tuft(ix, iy); return mix(f < .34 && fine > .5 ? C.dryGrass[3] : C.stubble[2], .95 + patch, ix, iy); }
  return mix(C.chalka[2], (f < .32 ? .76 : 1) + patch, ix, iy);
}, stage => {
  for (let x = -46, n = 0; x < 48; x += 7.5 + hash(n, 3) * 3, n++) { stage.plant(['tamarind', 'palmyra', 'tamarindDry', 'coconut', 'palmyraShort'][n % 5], x, -4.6 - hash(n, 5) * 5); if (n % 2) stage.plant(['scrub', 'thorn', 'palmyra'][n % 3], x + 3, 8.5 + hash(n, 6) * 6); stage.plant('scrub', x + 2, -1.6); }
  for (let x = -40; x < 44; x += 12.8) stage.near(x, -1.1, .8, 7.6, () => L.pole(x, -1.1));
  for (let x = -40; x < 34; x += 12.8) stage.put(x, -1.9, x + 12.8, -.3, 7.6, () => L.wires(x, x + 12.8, -1.1));
  stage.near(8, -12, 2, 3, () => L.haystack(8, -12, 1.3, 2.6)); stage.near(-22, 11, 2, 3, () => L.haystack(-22, 11, 1.3, 2.6)); stage.near(-12, 4.7, .4, 1, () => L.milestone(-12, 4.75));
});

/* ---------- deep under the rock ---------- */
const BLUES = [[18, 30, 58], [24, 46, 80], [34, 68, 104], [58, 108, 136], [132, 186, 196]];
export function openDeep() {
  const me = simple({ x: -120, y: -110, w: 620, h: 540 }, (stage, x, y, ix, iy) => mix(BLUES[1], 1, ix, iy), stage => {
    for (const [x, y, k, n] of [[-7.5, -3, 1.4, 3], [6.5, -8, 1.6, 5], [-3, 8.5, 1.2, 8], [11, 1.5, 1.3, 11], [3.4, 10.5, .9, 14], [-12, 4, 1.5, 17], [-1.5, -10, 1.3, 20], [14, -5, 1.4, 23], [-9, 12, 1.4, 26], [12, 10, 1.4, 29]]) stage.near(x, y, 3 * k, 4 * k, () => L.boulders(x, y, k, n));
  });
  me.drawAmbient = t => { // slow water, everywhere
    R.beginAmbient(); const { pix, zb, groundZ, W, H, X0, Y0 } = R, tones = BLUES.map(c => rgb(...c));
    for (let iy = 0, i = 0; iy < H; iy++) for (let ix = 0; ix < W; ix++, i++) { if (zb[i] !== groundZ[i]) continue; const g = ix + X0, h = iy + Y0, wave = noise(g * .028 + t * .22 + noise(h * .05, t * .1), h * .13 - t * .06); pix[i] = tones[wave > .87 ? 3 : clamp(Math.floor(wave * 2.6 + bayerAt(g, h) * .7), 0, 2)]; }
    R.endAmbient();
  };
  return me;
}
// she sits asleep, and her hair is the river: it goes out from her into the dark in long strands
export function sleeper(t, wake, body) {
  const tones = [[30, 52, 88], [44, 92, 124], [84, 148, 168], [160, 212, 214]].map(c => rgb(...c));
  for (let k = 0; k < 26; k++) {
    const a = -.9 + k / 25 * 2.6, seed = hash(k, 7), far = 8 + seed * 7, tone = tones[k % 7 === 0 ? 3 : k % 3 === 0 ? 2 : k % 2];
    for (let q = 0; q < 1; q += .006) { const r = q * far, w = Math.sin(q * 7 - t * (.8 + wake * 1.4) + seed * 6) * q * 1.1, x = -.25 + Math.cos(a) * r - Math.sin(a) * w, y = Math.sin(a) * r + Math.cos(a) * w; if (q > .8 && bayerAt(Math.floor(x * 9), Math.floor(y * 9)) < (q - .8) * 5) continue; R.plot(x, y, Math.max(.06, (1.75 + wake * .3) * (1 - q * 6)), tone); }
  }
  body({}); for (let k = 0; k < 14; k++) { const q = (t * .16 + hash(k, 3)) % 1; R.sphere(-5 + hash(k, 5) * 11, -4 + hash(k, 8) * 8, q * 5, .05 + hash(k, 2) * .06, [168, 214, 220], 'solid'); }
}

/* ---------- the bus with its roof and near side lifted away ---------- */
export const SEAT = { x: 5.62, y: .86, z: BUS.floor + .02 };
const SEATS = [3.6, 5.2, 6.8, 8.4, 10], RED = C.busRed;
let sprite = null;
export const busInside = () => sprite || (sprite = R.thin(captured(() => {
  const n = BUS.length, h = BUS.half, fl = BUS.floor, seat = [66, 104, 118];
  top(0, -h, n, h, fl, (x, y) => Math.abs(y) < .3 ? shade(C.steel, Math.floor(x * 5) % 2 ? 2 : 1) : shade(C.wood, Math.floor(y * 5 + 20) % 2 ? 2 : 1));
  face('y', -h + .03, 0, n, fl, 4.3, (a, z) => { // you see straight through the far windows
    const f = (a - .2) % 1.6; if (z < 2.35 || z > 3.9 || f < .15) return shade(z > 3.9 ? C.cream : z > 2.2 && z < 2.35 ? [226, 172, 74] : f < .15 && z > 2.35 ? C.cream : RED, z < 1.6 ? 2 : 3);
    return Math.min(Math.abs(z - 2.8), Math.abs(z - 3.2)) < .045 ? shade(C.steel, 3) : null;
  });
  for (let x = 1.4; x < n; x += 2.4) { capsule([x, -.36, fl], [x, -.36, 3.9], .045, .045, [236, 196, 92], 'solid'); }
  face('y', h, 0, n, .42, 1.62, (a, z) => Math.hypot(Math.min(...BUS.wheels.map(w => Math.abs(a - w))), z - .62) < .78 ? shade(C.dark, 0) : shade(z < 1.35 ? RED : C.cream, z < .55 ? 2 : 3));
  top(0, h - .1, n, h, 1.63, () => shade(C.cream, 4));
  face('x', n, -h, h, .42, 1.7, (a, z) => shade(z > 1.5 ? C.cream : RED, 2)); face('x', n, -h, -h + .15, 1.7, 4.3, () => shade(RED, 2));
  box(0, -h, fl, .15, h, 2.1, RED, 2); box(.3, -1.2, fl, .75, -.1, 1.9, C.dark, 6);
  for (const x of SEATS) for (const y of [-1.3, .32]) { box(x, y, fl, x + .8, y + 1, fl + .5, seat, x); box(x + .74, y, fl + .5, x + .9, y + 1, fl + 1.35, seat, y); R.top(x + .72, y, x + .92, y + 1, fl + 1.37, () => shade(C.steel, 4)); }
  box(9.2, -1.2, fl, 9.8, -.3, fl + .7, [150, 104, 70], 4); box(4.55, .45, fl, 5, 1, fl + .55, [146, 88, 48], 5); // his bag is by his feet
})));
export function wheels(x, y, t) { for (const wx of BUS.wheels) { capsule([x + wx, y + BUS.half - .2, .62], [x + wx, y + BUS.half - .02, .62], .6, .6, [58, 52, 60], 'solid'); sphere(x + wx, y + BUS.half + .42, .62, .24, C.steel, 'solid'); const a = -t * 9; for (const q of [0, 2.1, 4.2]) R.plot(x + wx + Math.cos(a + q) * .36, y + BUS.half + .75, .62 + Math.sin(a + q) * .36, shade(C.steel, 2)); } }
export function dust(x, y, t) { for (let k = 0; k < 9; k++) { const u = (t * 1.5 + k / 9) % 1; if (u < .85) sphere(x + BUS.length + .2 + u * 3.6, y + (hash(k, 3) - .5) * 2.2, .2 + u * .9, .14 + u * .36, [226, 190, 150], 'solid'); } }

// Two places that only the opening visits: the edge of the forest at nightfall, and the dry road home.
import { PALETTE as C } from '../config.js';
import * as R from '../renderer.js';
import * as L from '../countryside.js';
import { makeStage } from '../stage.js';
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

/* ---------- the bus with its roof and near side lifted away ---------- */
export const SEAT = { x: 3.45, y: .35, z: .52 };
let sprite = null;
export const busInside = () => sprite || (sprite = captured(() => {
  const n = 6.6, h = 1.05, red = C.busRed, seat = [66, 104, 118];
  top(0, -h, n, h, .55, (x, y) => shade(C.wood, Math.floor(y * 5 + 20) % 2 ? 2 : 1));
  face('y', -h + .03, 0, n, .55, 2.5, (a, z) => z < 1.3 || z > 2.3 || (a % .82) < .1 ? shade(z > 2.3 || z < 1.3 && z > 1.18 ? C.cream : red, z < 1.3 ? 2 : 3) : Math.abs(z - 1.62) < .04 ? shade(C.steel, 3) : null); // you see straight through the far windows
  face('y', h, 0, n, .32, 1.02, (a, z) => Math.min(Math.hypot(a - .75, z - .36), Math.hypot(a - 5.1, z - .36)) < .5 ? shade(C.dark, 0) : shade(z > .94 ? C.cream : red, z < .42 ? 2 : 3));
  top(0, h - .08, n, h, 1.03, () => shade(C.cream, 4));
  face('x', n, -h, h, .32, 1.1, (a, z) => shade(z > 1.02 ? C.cream : red, 2)); face('x', n, -h, -h + .12, 1.1, 2.5, () => shade(red, 2));
  box(0, -h, .55, .12, h, 1.25, red, 2);
  for (const x of [1.6, 2.75, 3.9, 5.05]) for (const y of [-.88, .14]) { box(x, y, .55, x + .55, y + .74, .95, seat, x); box(x + .5, y, .95, x + .62, y + .74, 1.6, seat, y); }
  box(5.95, -.8, .55, 6.4, .1, 1.05, [150, 104, 70], 4); box(6, .2, .55, 6.4, .8, .95, [74, 118, 96], 5);
}));
export function wheels(x, y, t) { for (const wx of [.75, 5.1]) { capsule([x + wx, y + .93, .38], [x + wx, y + 1.07, .38], .37, .37, [58, 52, 60], 'solid'); sphere(x + wx, y + 1.35, .38, .12, C.steel, 'solid'); const a = -t * 14; R.plot(x + wx + Math.cos(a) * .22, y + 1.5, .38 + Math.sin(a) * .22, shade(C.steel, 1)); } }
export function dust(x, y, t) { for (let k = 0; k < 9; k++) { const u = (t * 1.5 + k / 9) % 1; if (u < .85) sphere(x + 6.7 + u * 3.4, y + (hash(k, 3) - .5) * 1.8, .15 + u * .7, .1 + u * .3, [226, 190, 150], 'solid'); } }

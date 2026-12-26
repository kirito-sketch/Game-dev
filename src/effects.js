// Small living things over the picture: water rings, drips, splashes, flames, fireflies, mist, dust, leaves, bats and falling water.
// How these move is adapted from PixelFX, Copyright (c) 2026 Patch, and Sprite Fusion VFX, Copyright (c) 2026 Hugo Duprez,
// both MIT (see THIRD_PARTY_NOTICES.md). They are rewritten for this renderer: world units, its depth buffer, its dither and
// its colours, and every one is a function of the time it is given, so pausing and reduced motion need nothing special.
import { LOOK } from './look.js';
import * as R from './renderer.js';
import { PALETTE as C } from './config.js';
const { clamp, lerp, hash, noise, rgb, bayerAt } = R;
const TAU = Math.PI * 2, out3 = u => 1 - (1 - clamp(u, 0, 1)) ** 3, frac = v => v - Math.floor(v);
const tone = c => typeof c === 'number' ? c : rgb(...c);

// one pixel at a place in the world, hidden by whatever stands in front. It leaves the depth alone, so it is never outlined.
// a: how much of it there is; less than one is dithered, the same way everything else here fades
export function mote(x, y, z, c, a = 1) {
  const p = R.project(x, y, z), ix = Math.floor(p.sx), iy = Math.floor(p.sy), i = R.at(ix, iy);
  if (i >= 0 && R.zb[i] <= p.d + .16 && a > bayerAt(ix, iy)) { R.pix[i] = tone(c); if (R.FINE > 1 && R.zb[i + 1] <= p.d + .16) R.pix[i + 1] = tone(c); if (LOOK.dot > 1) for (const j of [i + R.W, i + R.W + 1]) if (R.zb[j] <= p.d + .16) R.pix[j] = tone(c); } // in a finer picture a speck is two pixels wide
}
const spark = (sx, sy, c, a = 1) => { const ix = Math.floor(sx), iy = Math.floor(sy), i = R.at(ix, iy); if (i >= 0 && a > bayerAt(ix, iy)) R.pix[i] = tone(c); };
const speck = (sx, sy, c, a = 1) => { for (let y = 0; y < R.FINE; y++) for (let x = 0; x < R.FINE; x++) spark(sx + x, sy + y, c, a); };
// brightens what is already there, in two dithered rings
function glow(sx, sy, r, m, a = 1) {
  for (let iy = Math.floor(sy - r); iy <= sy + r; iy++) for (let ix = Math.floor(sx - r); ix <= sx + r; ix++) {
    const q = (1 - Math.hypot(ix + .5 - sx, iy + .5 - sy) / r) * a, i = q > 0 ? R.at(ix, iy) : -1; if (i < 0) continue;
    const v = Math.min(1, Math.floor(q * 4 + bayerAt(ix, iy)) / 3); if (v) R.tint(i, 1 + (m[0] - 1) * v, 1 + (m[1] - 1) * v, 1 + (m[2] - 1) * v);
  }
}

/* ---------- water ---------- */
// a ring spreading over water: quick, then slowing, the near side brighter, breaking into dashes as it goes.
// on(x, y) says where there is water
export function ring(x, y, z, age, { life = 1.6, reach = .7, force = 1, seed = 0, on = null, light = null } = {}) {
  if (age < 0 || age >= life) return;
  const k = age / life, power = (1 - k) ** 1.5 * Math.min(1, age / .08) * force;
  for (let j = 0; j < 2; j++) {
    const r = .06 + (reach - .06) * out3(k) - j * .16, need = 1.1 - 2.4 * power * (1 - j * .4); if (r < .05) break;
    for (let a = 0, d = .085 / r / R.FINE; a < TAU; a += d) {
      if (noise(a * 2.4 + seed * 7, seed + j) < need) continue;
      const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; if (on && !on(px, py)) continue;
      const near = Math.sin(a + .785) > -.2; mote(px, py, z, (light || C.water)[near && power > .3 && !j ? 4 : 3]);
    }
  }
}
// rings that keep coming, for a leak or a boat riding on the current
export function rings(x, y, z, t, every, opts) { for (let n = Math.floor(t / every), k = 0; k < 3; k++) ring(x, y, z, t - (n - k) * every, { seed: n - k, ...opts }); }
// something meets the water: a crown of drops, each landing with a ring of its own
export function splash(x, y, z, age, size = 1, opts = {}) {
  if (age < 0 || age > 2) return;
  ring(x, y, z, age, { life: 1.8, reach: 1.1 * size, force: 1.3, ...opts });
  for (let k = 0; k < 14 * size; k++) {
    const a = hash(k, 3) * TAU, v = (.3 + hash(k, 5) * .9) * size, up = (2 + hash(k, 7) * 2.6) * Math.sqrt(size), g = 11, land = 2 * up / g, u = Math.min(age, land);
    const px = x + Math.cos(a) * v * u, py = y + Math.sin(a) * v * u;
    if (age < land) { const h = up * u - g * u * u / 2; mote(px, py, z + h, C.water[4]); if (k % 3 === 0) mote(px, py, z + h - .1, C.water[3]); }
    else if (k % 3 === 0) ring(px, py, z, age - land, { life: .5, reach: .22, force: .8, seed: k, ...opts });
  }
}
// a bead swells, lets go, falls and lands. u: seconds through a drip `every` seconds long
export function drip(x, y, z0, z1, t, every = 2.4, opts = {}) {
  const u = t - Math.floor(t / every) * every, let_ = every * .45, fall = Math.sqrt(2 * Math.max(.05, z0 - z1) / 9.5), lit = opts.light || C.water;
  if (u < let_) { mote(x, y, z0, lit[u > let_ * .5 ? 4 : 3]); if (u > let_ * .7) mote(x, y, z0 - .1, lit[3]); }
  else if (u < let_ + fall) { const s = u - let_, z = z0 - 4.75 * s * s; mote(x, y, z, lit[4]); if (s > .12) mote(x, y, z + .1, lit[3]); }
  else {
    const s = u - let_ - fall;
    ring(x, y, z1, s, { life: every * .5, reach: .5, force: .9, seed: Math.floor(t / every), ...opts });
    if (s < .28) for (const [a, v] of [[.4, 1], [2.6, .9], [4.4, 1.2]]) { const h = 1.7 * v * s - 6 * s * s; if (h > 0) mote(x + Math.cos(a) * s * .8, y + Math.sin(a) * s * .8, z1 + h, lit[4]); }
  }
}
// a sheet of falling water in lanes, glassy at the lip and tearing into strands. at(a) -> [x, y] along its top edge, a in 0..1
export function fall(at, wide, z0, z1, t, { tones = C.water } = {}) {
  const lanes = Math.ceil(wide * 9), H = z1 - z0;
  for (let n = 0; n < lanes; n++) {
    const q = (n + .5) / lanes, [x, y] = at(q), lane = hash(n, 17), edge = Math.min(q, 1 - q) * wide;
    for (let z = z0; z < z1; z += .1) {
      const d = z1 - z, v = d / H, s = Math.sqrt(d + .3) * 5;
      if (v > .5 && noise(n * .55 + Math.sin(t * .4) * .3, s * .6 - t * 2) < (v - .5) * .7 || edge < .1 + noise(s - t * 5, 4) * .25 * v) continue;
      const dash = LOOK.art ? noise((n >> 1) * .8, s * .5 - t * 2.6) - .06 : noise(n * 1.618, s - t * 6);
      mote(x + (hash(n, 6) - .5) * v * .3, y + v * .25, z, tones[dash > .74 - v * .14 ? 4 : dash > .5 || v > .85 ? 3 : lane > .55 ? 2 : 1]);
    }
  }
  for (let k = 0; k < wide * 9; k++) { // spray where it lands
    const u = frac(t * (.8 + hash(k, 2) * .6) + hash(k, 4)), [x, y] = at(hash(k, 8 + Math.floor(t * .9))); mote(x + (hash(k, 5) - .5) * .8, y + .3 + u * 1, z0 + Math.sin(u * Math.PI) * (.35 + hash(k, 9) * .7), tones[4], 1 - u * .6);
  }
}

/* ---------- fire ---------- */
export const flicker = (t, k = 0) => .92 + (noise(t * 2, k) - .5) * .12 + (noise(t * 7.3, k + 5) - .5) * .12;
const HOT = [[214, 84, 34], [255, 150, 48], [255, 206, 84], [255, 244, 186]];
// a calm lamp flame: orange round gold round a pale heart, leaning a little, now and then stretching tall. Drawn over the lamplight
export function flame(x, y, z, t, k = 0, size = 1) {
  const p = R.project(x, y, z), i = R.at(Math.floor(p.sx), Math.floor(p.sy)), f = R.FINE; if (i < 0 || R.zb[i] > p.d + .5) return;
  const tall = (4.6 + Math.max(0, noise(t * .75, k + 3) - .55) * 5 + (noise(t * 6, k) - .5) * .9) * size * f, sway = (noise(t * .9, k + 9) - .5) * 2.2 * f, wide = 1.45 * Math.sqrt(size) * f;
  for (let j = 0; j < tall; j++) {
    const v = j / tall, w = wide * Math.sin(Math.PI * (.24 + v * .76) ** .8) + .25, lean = sway * v * v;
    for (let q = -3 * f; q <= 3 * f; q++) { const e = Math.abs(q - lean) / w; if (e > 1) continue; const heat = (1 - e * .75) * (1.1 - v); spark(p.sx + q, p.sy - j, HOT[heat > .72 ? 3 : heat > .42 ? 2 : heat > .18 ? 1 : 0]); }
  }
  for (let m = 0; m < 2; m++) { const u = frac(t * .28 + m * .5 + k * .31); if (u > .1 && u < .8) spark(p.sx + sway * 2 * u + Math.sin(t * 1.7 + m * 3) * 2 * f, p.sy - tall - u * 11 * f, HOT[2], .75 - u * .8); } // specks of light going up
}
// moths and specks that hang round a lantern
export function moths(x, y, z, t) { for (let k = 0; k < 3; k++) { const a = t * (1.7 + k * .5) + k * 2.1, r = .5 + .25 * Math.sin(t * 1.3 + k); mote(x + Math.cos(a) * r, y + Math.sin(a) * r, z + Math.sin(t * 2.3 + k * 2) * .35, [255, 236, 190], Math.sin(t * 17 + k) > -.3 ? 1 : 0); } }

/* ---------- night ---------- */
// each firefly wanders and keeps its own time: a quick rise, a hold, a slow fade, then dark. Some flash twice.
// area: [x0, y0, x1, y1]. Drawn after the night has been laid over the picture
const pulse = v => v < 0 ? 0 : v < .06 ? v / .06 : v < .14 ? 1 : v < .4 ? 1 - (v - .14) / .26 : 0;
export function fireflies(area, n, t, seed = 0) {
  const [x0, y0, x1, y1] = area;
  for (let i = 0; i < n; i++) {
    const h = k => hash(i + seed * 31, k), per = 2.6 + h(9) * 2.4, u = frac(t / per + h(10)), g = Math.max(pulse(u), h(11) < .35 ? pulse(u - .22) * .8 : 0); if (g < .08) continue;
    const pos = s => [x0 + h(1) * (x1 - x0) + Math.sin(s * (.3 + h(3) * .3) + h(7) * TAU) * 1.5, y0 + h(2) * (y1 - y0) + Math.cos(s * (.26 + h(4) * .3) + h(8) * TAU) * 1.5, .5 + h(5) * 2.2 + Math.sin(s * .6 + h(6) * 6) * .4];
    const [x, y, z] = pos(t), p = R.project(x, y, z); if (!R.inView(p.sx - 7, p.sy - 7, p.sx + 7, p.sy + 7)) continue;
    const j = R.at(Math.floor(p.sx), Math.floor(p.sy)); if (j < 0 || R.zb[j] > p.d + .2) continue;
    if (g > .5) glow(p.sx + .5, p.sy + .5, 6 * R.FINE, [1.9, 2.1, 1.3], g);
    if (g > .3) for (let k = 1; k < 4; k++) mote(...pos(t - k * .09), [154, 190, 70], (g - .3) * (1 - k / 4) * 1.4);
    speck(p.sx, p.sy, g > .55 ? [250, 255, 196] : g > .25 ? [208, 236, 96] : [122, 150, 58]);
  }
}
// low mist in drifting banks, thin over open ground and gone by knee height. Laid over the ambient layer, once it is finished
let field = null; const FW = 192, FH = 96;
function fogField() {
  field = new Float32Array(FW * FH);
  const wrapped = (x, y, w, h) => { const ix = Math.floor(x), iy = Math.floor(y), fx = R.ease(x - ix), fy = R.ease(y - iy), c = (a, b) => hash((a % w + w) % w + w * 3, (b % h + h) % h + 11); return lerp(lerp(c(ix, iy), c(ix + 1, iy), fx), lerp(c(ix, iy + 1), c(ix + 1, iy + 1), fx), fy); };
  for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) field[y * FW + x] = wrapped(x / 32, y / 24, 6, 4) * .55 + wrapped(x / 16, y / 12, 12, 8) * .3 + wrapped(x / 8, y / 6, 24, 16) * .15;
}
export function mist(t, { colour = [150, 160, 196], amount = .5, top = 1.1, where = null } = {}) {
  if (!field) fogField();
  const { pix, zb, groundZ, W, H, X0, Y0 } = R, k0 = LOOK.dot, [r, g, b] = colour, drift = t * 5, low = 1 - amount;
  for (let iy = 0, i = 0; iy < H; iy++) {
    const wy = iy + Y0, wz = k0 > 1 ? Math.floor(wy / k0) : wy, a = ((wz % FH) + FH) % FH * FW, b2 = (((wz * 2 + 40) % FH) + FH) % FH * FW;
    for (let ix = 0; ix < W; ix++, i++) {
      const wx = ix + X0, rise = (zb[i] - groundZ[i]) * .5; if (rise > top) continue; const here = where ? where(wx, wy) : 1; if (here <= 0) continue; // how far off the ground this pixel is
      const u = Math.floor(wx / k0 - drift), v = Math.floor(wx / k0 + drift * .6 + 70);
      let f = field[a + ((u % FW) + FW) % FW] * .65 + field[b2 + ((v % FW) + FW) % FW] * .35;
      f = (f - low * .62 - .14) * 3 * (1 - Math.max(0, rise) / top); f *= here; if (f <= 0) continue;
      const k = Math.min(3, Math.floor(f * 3.4 + bayerAt(wx, wy))) * .15; if (!k) continue;
      const c = pix[i], cr = c & 255, cg = c >> 8 & 255, cb = c >> 16 & 255;
      pix[i] = (255 << 24 | (cb + (b - cb) * k) << 16 | (cg + (g - cg) * k) << 8 | (cr + (r - cr) * k)) >>> 0;
    }
  }
}
// a bat against the evening, in four frames of its wings
const BAT = [['#.....#', '##...##', '.#####.', '...#...'], ['.......', '##.#.##', '#######', '...#...'], ['...#...', '..###..', '.#####.', '##...##'], ['.......', '.#.#.#.', '..###..', '...#...']];
export function bat(x, y, z, t, k = 0) {
  const p = R.project(x, y, z), f = BAT[Math.floor(t * 9 + k) & 3]; if (!R.inView(p.sx - 5, p.sy - 4, p.sx + 5, p.sy + 4)) return;
  f.forEach((row, j) => [...row].forEach((c, i) => { if (c === '#') speck(p.sx + (i - 3) * R.FINE, p.sy + (j - 2) * R.FINE, [46, 32, 54]); }));
}
export function bats(x, y, t, n = 5) { for (let k = 0; k < n; k++) { const a = t * (.55 + hash(k, 1) * .3) + k * 1.9, w = 5 + hash(k, 2) * 4; bat(x + Math.sin(a) * w, y + Math.sin(a * 2) * w * .4 - k, 4.6 + hash(k, 3) * 2 + Math.sin(t * 2 + k) * .4, t, k); } }

/* ---------- dust, leaves and light ---------- */
const puffs = [];
// a little dust from a running foot, a landing, or a stone set down
export function puff(x, y, yaw = 0, n = 1, colour = [226, 192, 152]) { for (let k = 0; k < n && puffs.length < 40; k++) { const a = n > 2 ? k / n * TAU : yaw + Math.PI + (Math.random() - .5); puffs.push({ x, y, vx: Math.cos(a) * (n > 2 ? 1.5 : .7), vy: Math.sin(a) * (n > 2 ? 1.5 : .7), t: 0, life: .4 + Math.random() * .22, r: .6 + Math.random() * .8, colour }); } }
export const clearPuffs = () => { puffs.length = 0; };
export function drawPuffs(dt) {
  for (let k = puffs.length - 1; k >= 0; k--) {
    const p = puffs[k]; p.t += dt; const u = p.t / p.life; if (u >= 1) { puffs.splice(k, 1); continue; }
    p.x += p.vx * dt * (1 - u); p.y += p.vy * dt * (1 - u);
    const s = R.project(p.x, p.y, .08 + u * .28), r = (p.r + u * 2) * R.FINE, c = p.colour;
    for (let iy = Math.floor(s.sy - r); iy <= s.sy + r * .6; iy++) for (let ix = Math.floor(s.sx - r * 1.3); ix <= s.sx + r * 1.3; ix++) {
      const e = Math.hypot((ix + .5 - s.sx) / 1.3, iy + .5 - s.sy) / r, i = R.at(ix, iy);
      if (e < 1 && i >= 0 && R.zb[i] <= s.d + .3 && (1 - u) * (1.15 - e * .5) > bayerAt(ix, iy)) R.pix[i] = rgb(...c.map(v => v * (iy < s.sy - r * .3 ? 1.06 : .93)));
    }
  }
}
// leaves that swing down like a card let go of, and lie a moment where they land
export function leaves(x0, y0, x1, y1, high, n, t, seed = 0) {
  for (let k = 0; k < n; k++) {
    const life = 7 + hash(k, seed + 1) * 5, run = t / life + hash(k, seed + 2), turn = Math.floor(run), u = run - turn, air = .8, a = Math.min(1, u / air), h = q => hash(k + turn * 13, seed + q);
    const swing = a * life * 1.5 + h(5) * 6, x = lerp(x0, x1, h(3)) + a * 1.2 + Math.sin(swing) * .45 * (a < 1), y = lerp(y0, y1, h(4)) + Math.cos(swing) * .2, z = high * (1 - a) + (a < 1 ? Math.abs(Math.cos(swing)) * .18 : .03);
    const c = [C.dryGrass[3], C.leafLight, C.dryGrass[2]][k % 3], flat = Math.abs(Math.cos(swing)) > .5, fade = u > .92 ? (1 - u) / .08 : 1;
    mote(x, y, z, c, fade); if (flat) mote(x + .1, y - .1, z, c, fade); else mote(x, y, z + .1, c, fade);
  }
}
// a shaft of light, the sun's unless told otherwise, from a hole in a roof, made of slow bands with dust turning in them. from and to: [x, y, z]
export function shaft(from, to, wide, t, warm = [1.25, 1, .5], dust = [255, 240, 200]) {
  wide *= LOOK.dot; const a = R.project(...from), b = R.project(...to), n = Math.ceil(Math.abs(b.sy - a.sy));
  for (let k = 0; k <= n; k++) {
    const u = k / n, sx = lerp(a.sx, b.sx, u), sy = lerp(a.sy, b.sy, u), w = wide * (1 + u * .5);
    for (let q = -w; q <= w; q++) {
      const ix = Math.floor(sx + q), iy = Math.floor(sy), i = R.at(ix, iy); if (i < 0) continue;
      const band = noise(q / w * 2.6 + 5, t * .22) * .8 + .35 - Math.abs(q / w) * .5, v = Math.floor(band * (.35 + u * .65) * 3 + bayerAt(ix, iy)) * .07; if (v > 0) R.tint(i, 1 + v * warm[0], 1 + v * warm[1], 1 + v * warm[2]);
    }
  }
  for (let k = 0; k < 9; k++) { const u = frac(t * .06 + hash(k, 1)), q = (hash(k, 2) - .5) * wide * 1.6 + Math.sin(t * .7 + k) * 1.5; if (Math.sin(t * .9 + k * 2) > -.1) speck(lerp(a.sx, b.sx, u) + q, lerp(a.sy, b.sy, u), dust); }
}
// a knock heard in stone: rings along a rock face, centred on where it comes from. side as in R.face
export function knock(side, at, a, z, age, reach = 1.1, colour = [255, 232, 178]) {
  if (age < 0 || age > .9) return; const u = age / .9, r = .1 + reach * out3(u);
  for (let q = 0; q < TAU; q += .09 / r) { const p = a + Math.cos(q) * r, h = z + Math.sin(q) * r; if (h > 0) mote(...(side === 'y' ? [p, at] : [at, p]), h, colour, 1.05 - u); }
}

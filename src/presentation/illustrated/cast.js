// Everybody but Vinay, as they were painted: two pictures each, seen from the front and from behind, and the same two in a mirror.
// One set of joints serves them all. A picture is cut at the hips, the elbows and the feet: feet stay where they are put down, a skirt
// follows the knees, arms swing or do what the story asks. The jointed figure in characters.js still says where each is in a stride.
import { cycleOf } from '../../characters.js';
import * as R from '../../renderer.js';
import { sized, each } from './sprites.js';
const { clamp, lerp, ease, rgb } = R, W = 112, H = 124, LEFT = 24, TOP = 24, LIFT = 17.3, COS = Math.sqrt(3) / 2;
// hip: where the legs hang from. hem: where cloth ends and feet begin, for whoever wears a skirt or a panche; ankle for whoever wears trousers.
// split: the column between the feet. arms: the last column of one, the first of the other. at: the rows of the shoulder, the elbow and the fingertips
const tall = (hip, end, split, arms, gown = true) => ({ hip, end, split, arms, gown, at: [42, 47, 61] }), small = (hip, end, split, arms, gown) => ({ hip, end, split, arms, gown, at: [36, 40, 50] });
const CUTS = {
  stranger: tall(55, 75, 32, [23, 43]), amma: tall(55, 75, 32, [23, 40]), 'pot-woman': tall(55, 76, 33, [23, 40]), neighbour: tall(55, 75, 33, [23, 42]),
  suri: tall(56, 72, 32, [24, 41]), raghava: tall(56, 72, 32, [25, 42]), 'tea-seller': tall(56, 73, 32, [25, 41]), farmer: tall(54, 71, 32, [23, 41]),
  kavya: tall(63, 76, 33, [23, 41], false), dev: tall(55, 76, 32, [24, 41], false), watchman: tall(56, 75, 32, [24, 41], false), drivers: tall(55, 75, 32, [24, 41], false), 'drivers-2': tall(56, 75, 34, [22, 44], false),
  lali: small(42, 53, 24, [19, 29], true), chinna: small(45, 54, 25, [20, 29], false), 'vinay-small': small(46, 54, 25, [20, 30], false),
};
const WHO = { teaSeller: 'tea-seller', potWoman: 'pot-woman', raghavaOld: 'raghava', ammaYoung: 'amma', vinayBoy: 'vinay-small', driver: 'drivers', workman: 'drivers-2', builder: 'farmer' };
const SITS = { stranger: 'stranger-kneel', amma: 'amma-sit' };
const grey = c => { const r = c & 255, g = c >> 8 & 255, b = c >> 16 & 255; return Math.max(r, g, b) - Math.min(r, g, b) < 44; };
// the same person in other years, or in somebody's memory: only the colour of the hair, or all of it, moves
const CHANGED = {
  ammaYoung: s => each(s, (x, y) => { const c = s.px[y * s.w + x]; return c && y < 38 && grey(c) ? rgb((c & 255) * .4, (c >> 8 & 255) * .36, (c >> 16 & 255) * .42) : c; }),
  devYoung: s => each(s, (x, y) => { const c = s.px[y * s.w + x], r = c & 255; return c && y > 34 && y < 54 && grey(c) && r > 110 ? rgb(r * .92, (c >> 8 & 255) * .78, (c >> 16 & 255) * .52) : c && y < 34 && grey(c) && r > 70 ? rgb(r * .5, r * .42, r * .5) : c; }),
};
const faint = s => each(s, (x, y) => { const c = s.px[y * s.w + x]; return c && rgb((c & 255) * .58 + 63, (c >> 8 & 255) * .58 + 82, (c >> 16 & 255) * .58 + 95); }); // as kept() in tale.js makes them
const facing = p => { const right = Math.cos(p.yaw) - Math.sin(p.yaw), down = Math.cos(p.yaw) + Math.sin(p.yaw), was = p.shown || 'se'; return p.shown = (Math.abs(down) > .25 ? down > 0 ? 's' : 'n' : was[0]) + (Math.abs(right) > .25 ? right > 0 ? 'e' : 'w' : was[1]); };

export function makeCast(p) {
  const made = new Map(), poses = new Map();
  const picture = (name, as, pale) => { const key = `${name} ${as} ${pale}`; if (!made.has(key)) { let s = p[name]; if (s && CHANGED[as]) s = CHANGED[as](s); if (s && pale) s = faint(s); made.set(key, s); } return made.get(key); };
  // one pose, put together once and kept while it is wanted. q: everything about it, already rounded, so that he moves in whole steps
  function pose(s, cut, front, q) {
    const ink = new Uint32Array(W * H), put = (x, y, c) => { x = Math.round(x) + LEFT; y = Math.round(y) + TOP; if (c && x >= 0 && y >= 0 && x < W && y < H) ink[y * W + x] = c; }, at = (x, y) => x < 0 || y < 0 || x >= s.w || y >= s.h ? 0 : s.px[y * s.w + x];
    const [L, Q] = cut.arms, [top, elbow, tip] = cut.at, arm = (x, y) => y >= top && y <= tip && (x <= L ? 1 : x >= Q ? 2 : 0), ahead = front ? 1 : -1, small = s.h < 70 ? .66 : 1;
    const drop = Math.round((q.crouch * 9 + q.sit * 8) * small), bob = q.go ? Math.round((.5 - .5 * Math.cos(q.phase * Math.PI * 4)) * (1 + q.run)) : 0, hip = cut.hip + drop - bob, stance = lerp(.57, .4, q.run), reach = Math.min(stance * cycleOf(q.run), .86) * small * (cut.gown ? .62 : 1), swing = Math.cos(q.phase * Math.PI * 2) * q.go;
    const lean = (q.run * 2 + q.crouch * 4) * small, over = y => Math.round(lean * clamp((cut.hip - y) / 34, 0, 1) * ahead);
    const arms = () => { for (const n of [1, 2]) {
      const work = Math.max(q.reach, q.carry, q.grip, n === 2 ? q.hold : 0), chat = q.talk ? q.talk === n ? .8 : 0 : 0, high = n === 2 ? Math.max(q.point * 1.35, q.wave * 2.5) : 0, turn = -(high || work * (n === 2 ? 1.2 : 1.45) + chat) * ahead, pivot = [n === 1 ? L - 1 : Q + 1, high ? top + 1 : elbow], c = Math.cos(turn), z = Math.sin(turn), move = swing * (n === 1 ? 1 : -1) * lerp(1.7, 3, q.run) * ahead * (work ? .3 : 1), ox = over(top), oy = drop - bob;
      if (Math.abs(turn) < .05) { for (let y = top; y <= tip; y++) { const d = Math.round(move * clamp((y - top) / (tip - top) * 1.4, 0, 1)); for (let x = 0; x < s.w; x++) if (arm(x, y) === n) put(x + ox + d, y + oy, at(x, y)); if (d) { const e = n === 1 ? L : Q, away = n === 1 ? d < 0 : d > 0; if (away) for (let k = 0; k < Math.abs(d); k++) put(e + ox + (n === 1 ? -k : k), y + oy, at(e, y) && at(n === 1 ? e + 1 : e - 1, y)); } } continue; }
      if (!high) for (let y = top; y < elbow; y++) for (let x = 0; x < s.w; x++) if (arm(x, y) === n) put(x + ox, y + oy, at(x, y));
      const r = tip - top + 4; for (let Y = -r; Y <= r; Y++) for (let X = -r; X <= r; X++) { const x = Math.round(pivot[0] + X * c + Y * z), y = Math.round(pivot[1] - X * z + Y * c); if (y >= pivot[1] - 1 && arm(x, y) === n) put(pivot[0] + X + ox, pivot[1] + Y + oy, at(x, y)); }
    } };
    if (!front) arms();
    // feet, and trouser legs above them
    for (const n of front ? [1, 0] : [0, 1]) {
      const u = ((q.phase + n * .5 + stance / 2) % 1 + 1) % 1, on = u < stance, w = (u - stance) / (1 - stance), f = q.go ? (on ? .5 - u / stance : ease(w) - .5) * reach * q.go : 0, up = q.go && !on ? Math.sin(Math.PI * w) * lerp(.13, .3, q.run) * small : 0;
      const dx = clamp(f * q.ahead[0], -9, 9), dy = f * q.ahead[1] - up * LIFT, end = Math.round(cut.end + dy), mine = x => n ? x > cut.split : x <= cut.split, row = (y, Y, sx) => { for (let x = 0; x < s.w; x++) if (mine(x) && !arm(x, y)) put(x + Math.round(sx), Y, at(x, y)); };
      if (!cut.gown) for (let Y = hip + 1; Y < end; Y++) { const k = (Y - hip) / Math.max(1, end - hip); row(Math.round(cut.hip + k * (cut.end - cut.hip)), Y, dx * k + Math.sin(Math.PI * k) * (up * 8 + drop * .25) * ahead); }
      for (let y = cut.end; y < s.h; y++) row(y, end + y - cut.end, dx);
    }
    if (cut.gown) { // the cloth: wider at the hem as the feet part, and a little behind them
      const wide = 1 + .1 * Math.abs(Math.cos(q.phase * Math.PI * 2)) * q.go, foot = cut.end + (q.go ? 1 : 0); for (let Y = hip + 1; Y <= foot; Y++) { const k = (Y - hip) / Math.max(1, cut.end - hip), y = Math.min(cut.end, Math.round(cut.hip + k * (cut.end - cut.hip))), g = 1 + (wide - 1) * k, sway = Math.round(-swing * 1.1 * k); for (let X = 0; X < s.w; X++) { const x = Math.round(cut.split + (X - cut.split) / g); if (!arm(x, y)) put(X + sway, Y, at(x, y)); } }
    }
    const nod = Math.round(q.bow * 3); for (let y = 0; y <= cut.hip; y++) for (let x = 0; x < s.w; x++) if (!arm(x, y)) { const head = y < top - 6; put(x + over(y) + (head ? Math.round(q.bow * 3) * ahead : 0), y + drop - bob + (head ? nod : 0), at(x, y)); }
    if (front) arms(); return ink;
  }
  function draw(q, t) {
    const as = q.look.as, name = WHO[as] || (as === 'devYoung' ? 'dev' : as), cut = CUTS[name]; if (!cut) return false;
    const way = facing(q), front = way[0] === 's', back = front ? way[1] === 'w' : way[1] === 'e', side = back ? -1 : 1, seated = q.sit > .5 && SITS[name], file = (seated || name) + (front ? '-se' : '-nw'), s = picture(file, as, !!q.look.pale); if (!s) return false;
    const near = R.snapped(q.x, q.y, q.z), x = q.x + near.x, y = q.y + near.y, foot = R.project(x, y, q.z), ix = Math.floor(foot.sx), iy = Math.floor(foot.sy), k = q.look.scale, fx = Math.cos(q.yaw), fy = Math.sin(q.yaw);
    const step = (v, n = 6) => Math.round(clamp(v || 0, 0, 1) * n) / n, go = q.move < .05 ? 0 : step(q.move, 3) || .33, talk = q.talk > .3 ? [0, 1, 0, 2][Math.floor(t * .9 + q.breath) % 4] : 0, wave = step(q.wave, 4) * (1 + (q.wave > .5 ? (Math.floor(t * 5) % 2) * .12 : 0));
    const P = { phase: go ? Math.floor(((q.phase % 1) + 1) % 1 * 16) / 16 : 0, go, run: step(q.run, 3), crouch: step(q.crouch), sit: seated ? 0 : step(q.sit), reach: step(q.reach), carry: step(q.carry), grip: step(q.grip), hold: step(q.hold), point: step(q.point), wave, talk, bow: step(q.bow, 3), ahead: go ? [Math.round((fx - fy) / R.R2 * 4) * 5 * side, Math.round((fx + fy) / R.R2 * 4) * 2.5] : [0, 0] };
    let ink = null; if (!seated) { const key = `${file} ${as} ${q.look.pale ? 1 : 0} ${Object.values(P)}`; ink = poses.get(key); if (!ink) { if (poses.size > 700) poses.clear(); poses.set(key, ink = pose(s, cut, front, P)); } }
    const up = .5 / (R.S * COS), down = Math.sqrt(3) / R.S, body = foot.d + .3, high = seated ? 2 : 3.2 * k - q.crouch * .5 - q.sit * .4;
    for (let z = .1; z < high; z += .5) R.castShadow(q.x, q.y, q.z + z, seated ? .5 : .3, 1, 0); R.castShadow(q.x, q.y, Math.max(0, q.z), .36 * k, 2, 0);
    R.unlined(() => { const w = ink ? W : s.w, h = ink ? H : s.h, l = ink ? LEFT : 0, o = ink ? TOP : 0, px = ink || s.px; for (let j = 0; j < h; j++) { const above = s.ay - (j - o), d = above > 0 ? body + above * up : body - above * down; for (let i = 0; i < w; i++) { const c = px[j * w + i]; if (c) R.put(back ? ix + s.ax + l - i : ix + i - l - s.ax, iy - above, d, c, x); } } });
    // what is carried is drawn by the scene, between these
    const work = clamp(Math.max(q.reach, q.carry, q.grip), 0, 1), low = q.crouch * .5 + (seated ? 1.05 : q.sit * .5); q.hands = [1, -1].map(n => { const g = clamp(n > 0 ? Math.max(work, q.hold) : work, 0, 1), f = lerp(.04, .54, g) * k, w = lerp(.42, .24, g) * n * k; return [x + fx * f - fy * w, y + fy * f + fx * w, q.z + (lerp(1.1, 1.72, g) - low) * k]; });
    return true;
  }
  return draw;
}

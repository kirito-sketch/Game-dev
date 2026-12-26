// Vinay as he was painted. Standing, he is the supplied picture, pixel for pixel, at its own height. Walking, he is the same
// picture cut at the hips, elbows and ankles: his legs step, his feet stay where they are put down, and no colour is added.
// The jointed figure in characters.js still says where he is in his stride; this only draws it.
// Walking on level ground with nothing in his arms he is painted, eight frames each way: see painted(). For all else he is taken apart.
import { cycleOf } from '../../characters.js';
import * as R from '../../renderer.js';
import { sized } from './sprites.js';
const { clamp, lerp, ease } = R, W = 72, H = 96, LEFT = 24, TOP = 16, SHEET = 25, LIFT = 17.3;
// where the pictures that look to the right are cut. The two that look to the left are cut the same way, seen in a mirror.
// legs: the column between them, the row they hang from, each ankle. near: the leg closer to us. arms: which pixels, and the elbow
const CUTS = {
  se: { split: 12, hip: 42, ankles: [53, 51], near: 0, foot: [8, 18], arms: [{ is: (x, y) => y >= 26 && y <= 43 && x <= (y < 31 ? 5 : 4), elbow: [3, 31] }, { is: (x, y) => y >= 26 && y <= 41 && x >= 20, elbow: [21, 31] }], hand: [22, 40], belt: [17, 35] },
  ne: { split: 11, hip: 43, ankles: [53, 55], near: 1, foot: [7, 17], arms: [null, { is: (x, y) => y >= 26 && y <= 42 && x >= 19, elbow: [20, 32] }], hand: [22, 41], belt: [15, 35] },
};
const ink = new Uint32Array(W * H), set = (x, y, c) => { x = Math.round(x) + LEFT; y = Math.round(y) + TOP; if (c && x >= 0 && y >= 0 && x < W && y < H) ink[y * W + x] = c; };
let way = 'ne'; // which of the four he shows. Between two of them he keeps the one he has
function facing(yaw) {
  const right = Math.cos(yaw) - Math.sin(yaw), down = Math.cos(yaw) + Math.sin(yaw); let [v, h] = way;
  if (Math.abs(right) > .3) h = right > 0 ? 'e' : 'w'; if (Math.abs(down) > .3) v = down > 0 ? 's' : 'n'; return way = v + h;
}
// a painted walk: eight frames, the first as the near foot lands and the fifth as the other does, so each landing is where the step is
// heard. Which frame it is depends on the ground covered and on nothing else. hand: where his lantern hangs; behind him in the fifth and sixth
const HANDS = { se: [[46, 56], [45, 56], [44, 56], [43, 55], [41, 56], [40, 56], [43, 56], [44, 51]], nw: [[22, 58], [23, 56], [25, 61], [25, 59], [24, 54], [23, 57], [25, 60], [23, 56]] };
const TURNED = { sw: 'se', ne: 'nw' }; // shown in a mirror, as the approved standing pictures are of each other
export function makeHero(p, trial = null) {
  const sheets = { se: p['vinay-se'], sw: p['vinay-sw'], ne: p['vinay-ne'], nw: p['vinay-nw'] }, lamp = sized(p.lantern, .72);
  // draws him into the small sheet, and gives back where his hand is on it
  function compose(q, t) {
    ink.fill(0); const dir = facing(q.yaw), s = sheets[dir], back = dir[1] === 'w', cut = CUTS[dir[0] + 'e'], at = (x, y) => x < 0 || y < 0 || x >= SHEET || y >= s.h ? 0 : s.px[y * SHEET + (back ? SHEET - 1 - x : x)], side = back ? -1 : 1;
    const out = (x, y, c) => set(back ? SHEET - 1 - x : x, y, c), go = q.move < .04 ? 0 : q.move, run = q.run * go, phase = Math.floor(q.phase * 16) / 16;
    const fx = Math.cos(q.yaw), fy = Math.sin(q.yaw), ahead = [(fx - fy) / R.R2 * R.S * side, (fx + fy) / R.R2 * R.S * .5], drop = Math.round(Math.max(q.crouch, 0) * 9), bob = go ? Math.round((.5 - .5 * Math.cos(phase * Math.PI * 4)) * (1 + run) * go) : 0;
    const stance = lerp(.57, .4, q.run), reach = Math.min(stance * cycleOf(q.run), .86), hipY = cut.hip + drop - bob, wide = (cut.foot[0] + cut.foot[1]) / 2;
    // legs: each foot is on the ground while it goes back, and lifted while it comes forward
    for (const n of cut.near ? [0, 1] : [1, 0]) {
      const u = ((phase + n * .5 + stance / 2) % 1 + 1) % 1, on = u < stance, w = (u - stance) / (1 - stance), f = go ? (on ? .5 - u / stance : ease(w) - .5) * reach * go : 0, up = go && !on ? Math.sin(Math.PI * w) * lerp(.15, .34, q.run) * go : 0;
      const dx = clamp(f * ahead[0], -9, 9) + (wide - cut.foot[n]) * .34 * go, dy = f * ahead[1] - up * LIFT, ankle = cut.ankles[n], end = Math.round(ankle + dy), mine = x => n ? x > cut.split : x <= cut.split, knee = up * 9 + drop * .28;
      const row = (y, Y, sx) => { for (let x = 0; x < SHEET; x++) if (mine(x) && !cut.arms.some(a => a && a.is(x, y))) out(x + Math.round(sx), Y, at(x, y)); };
      for (let Y = hipY + 1; Y < end; Y++) { const k = (Y - hipY) / Math.max(1, end - hipY); row(Math.round(cut.hip + k * (ankle - cut.hip)), Y, dx * k + Math.sin(Math.PI * k) * knee * Math.sign(ahead[0] || 1)); }
      for (let y = ankle; y < s.h; y++) row(y, end + y - ankle, dx);
    }
    // body and head in one piece, leaning a little into a run or over something on the ground
    const lean = run * 2.4 + q.crouch * 3, over = y => Math.round(lean * clamp((cut.hip - y) / 34, 0, 1) * Math.sign(ahead[0] || 1));
    for (let y = 0; y <= cut.hip; y++) for (let x = 0; x < SHEET; x++) if (!cut.arms.some(a => a && a.is(x, y))) out(x + over(y), y + drop - bob, at(x, y));
    // arms: they swing against the legs, or go out in front of him to work, to carry, or as he talks
    let hand = null; cut.arms.forEach((a, n) => {
      if (!a) return; const lit = n === 1, work = Math.max(q.reach, q.carry, q.grip), chat = q.talk * clamp(Math.sin(t * 2.3 + n * 1.4), 0, 1) * (lit && q.hold ? 0 : 1), turn = -(work * (n ? 1.15 : 1.45) + chat * 1.1) * Math.sign(ahead[0] || 1) * (back ? 1 : 1);
      const swing = Math.cos(phase * Math.PI * 2) * (n ? 1 : -1) * go * lerp(2.2, 4, q.run) * (lit && q.hold ? .35 : 1), [ex, ey] = a.elbow, c = Math.cos(turn), z = Math.sin(turn), ox = over(28), oy = drop - bob;
      const spin = (x, y) => [ex + (x - ex) * c - (y - ey) * z, ey + (x - ex) * z + (y - ey) * c];
      if (Math.abs(turn) < .05) { for (let y = 26; y < 44; y++) for (let x = 0; x < SHEET; x++) if (a.is(x, y)) out(x + ox + Math.round(swing * clamp((y - 27) / 13, 0, 1)), y + oy, at(x, y)); }
      else { for (let y = 26; y < ey; y++) for (let x = 0; x < SHEET; x++) if (a.is(x, y)) out(x + ox, y + oy, at(x, y)); // the sleeve stays; the forearm goes round the elbow
        for (let Y = ey - 16; Y < ey + 16; Y++) for (let X = ex - 16; X < ex + 16; X++) { const x = Math.round(ex + (X - ex) * c + (Y - ey) * z), y = Math.round(ey - (X - ex) * z + (Y - ey) * c); if (y >= ey && a.is(x, y)) out(X + ox, Y + oy, at(x, y)); } }
      if (n) { const [x, y] = Math.abs(turn) < .05 ? [cut.hand[0] + swing, cut.hand[1]] : spin(cut.hand[0], cut.hand[1]); hand = [x + ox, y + oy]; }
    });
    const belt = [cut.belt[0] + over(cut.belt[1]), cut.belt[1] + drop - bob], flip = ([x, y]) => [back ? SHEET - 1 - x : x, y]; return { hand: flip(hand), belt: flip(belt), s };
  }
  const strips = { se: p['walk-se'], nw: p['walk-nw'] };
  function painted(q) { // the frame he is in, or null where there is none
    if (trial && !trial.on || q.move < .5 || q.run > .5 || q.crouch > .05 || Math.max(q.reach, q.carry, q.grip) > .05) return null;
    const dir = facing(q.yaw), as = TURNED[dir] || dir, strip = (trial && trial.strips || strips)[as], s = sheets[dir], flip = x => as === dir ? x : SHEET - 1 - x; if (!strip) return null;
    const n = trial && trial.hold != null ? trial.hold : (Math.floor(q.phase * 8) % 8 + 8) % 8, dx = 20, dy = 20; ink.fill(0);
    for (let y = 0; y < strip.h; y++) for (let x = 0; x < 64; x++) { const c = strip.px[y * strip.w + n * 64 + x]; if (c) set(flip(x - dx), y - dy, c); }
    const [hx, hy] = HANDS[as][n], b = CUTS[dir[0] + 'e'].belt; return { hand: [flip(hx - dx), hy - dy], belt: [dir[1] === 'w' ? SHEET - 1 - b[0] : b[0], b[1]], s, behind: as === 'se' && (n === 4 || n === 5) };
  }
  return function draw(S, q, t) {
    const near = R.snapped(q.x, q.y, q.z), x = q.x + near.x, y = q.y + near.y, foot = R.project(x, y, q.z), ix = Math.floor(foot.sx), iy = Math.floor(foot.sy);
    for (const [z, r] of [[.1, .3], [.5, .26], [1, .28], [1.5, .3], [2, .3], [2.6, .28], [3.1, .26]]) R.castShadow(q.x, q.y, q.z + z * (1 - q.crouch * .25), r, 1, 0);
    const { hand, belt, s, behind } = painted(q) || compose(q, t), up = .5 / (R.S * Math.sqrt(3) / 2), down = Math.sqrt(3) / R.S, body = foot.d + .3;
    const world = ([px, py], fwd = 0) => { const u = (px - s.ax) / R.S / R.R2; return [x + u + Math.cos(q.yaw) * fwd, y - u + Math.sin(q.yaw) * fwd, q.z + (s.ay - py) / (R.S * Math.sqrt(3) / 2)]; };
    for (let j = 0; j < H; j++) { const above = s.ay - (j - TOP), d = above > 0 ? body + above * up : body - above * down; for (let i = 0; i < W; i++) { const c = ink[j * W + i]; if (c) R.put(ix + i - LEFT - s.ax, iy - above, d, c, x); } }
    if (S.lantern) { // from his hand, or on his belt when he needs both
      const [hx, hy] = S.belt ? belt : hand, a = lamp.ay; for (let j = 0; j < lamp.h; j++) for (let i = 0; i < lamp.w; i++) { const c = lamp.px[j * lamp.w + i]; if (c) R.put(ix + Math.round(hx) - s.ax + i - lamp.ax, iy - s.ay + Math.round(hy) + j - a, body + (behind && !S.belt ? -1.2 : 1.4) + (way[0] === 'n' && S.belt ? -4 : 0), c, x); }
      S.flame = world([hx, hy + lamp.h * .6], .1);
    }
    const f = .52, w = .24, z = q.z + 1.78 - q.crouch * .5; q.hands = [1, -1].map(k => [x + Math.cos(q.yaw) * f - Math.sin(q.yaw) * w * k, y + Math.sin(q.yaw) * f + Math.cos(q.yaw) * w * k, z]); // what he carries is held between these
  };
}

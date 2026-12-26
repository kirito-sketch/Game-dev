// Ways to follow him. steady() is the one play uses; the others can be compared in #visualreview. None of them turns, zooms, shakes or bobs.
// They share two rules. The picture moves only because he does, and it stops when he does. It moves for a conversation or
// something to look at only when that would otherwise be out of sight, once, slowly, and it does not hurry back.
const smooth = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u), jerkless = u => u * u * u * (10 + u * (6 * u - 15)), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const PACE = 54, LEAST = 1.1; // how fast a planned move may go, in game pixels a second, and the shortest it may take

// a planned move from one framing to another. With reduced motion there is no movement at all: one picture melts into the next
function mover(melt) {
  let go = null;
  return {
    get on() { return !!go; }, stop() { go = null; },
    start(c, tx, ty) {
      const from = [c.x, c.y], to = c.bound(tx, ty), far = Math.hypot(to[0] - from[0], to[1] - from[1]); c.bound(...from); if (far < 3) return false;
      if (c.calm) { melt(); go = null; return to; }
      go = { from, to, t: 0, secs: Math.max(LEAST, far / PACE) }; return true;
    },
    step(dt) { go.t += dt; const k = jerkless(Math.min(1, go.t / go.secs)), at = [go.from[0] + (go.to[0] - go.from[0]) * k, go.from[1] + (go.to[1] - go.from[1]) * k]; if (go.t >= go.secs) go = null; return at; },
  };
}
// must the framing change for what is being said or shown? Only if somebody would otherwise be out of the picture
function needed(c) {
  let tx = c.x, ty = c.y; const { focus: f, w, h, covered } = c;
  if (f && (Math.abs(f.sx - c.x) > w * .4 || f.sy < c.y - h * .34 || f.sy > c.y + h * .4)) { tx = clamp((f.sx + c.px) / 2, c.px - w * .36, c.px + w * .36); ty = clamp((f.sy + c.py) / 2, c.py - h * .3, c.py + h * .3); }
  if (covered) for (const y of [c.py, f ? f.sy : -1e9]) if (y + 16 > ty + h / 2 - covered && y - c.y < h * .6) ty = Math.min(y + 16 - h / 2 + covered, c.py + h * .3); // neither of them may be behind the words
  return tx === c.x && ty === c.y ? null : [tx, ty];
}
const settle = (c, move, to) => to === true ? null : to || null;

// A. The view stands still. When he nears the edge of it, it moves once, to show what is ahead of him
export function stable(melt) {
  const move = mover(melt); let asked = '';
  return { snap() { move.stop(); asked = ''; }, move(dt, c) {
    if (move.on) return c.bound(...move.step(dt));
    const why = needed(c), key = why ? why.map(Math.round).join() : ''; if (why && key !== asked) { asked = key; const to = settle(c, move, move.start(c, ...why)); if (to) return c.bound(...to); if (move.on) return [c.x, c.y]; }
    const ox = c.px - c.x, oy = c.py - c.y, out = Math.abs(ox) > c.w * .29, over = Math.abs(oy) > c.h * .24; if (!out && !over) return c.bound(c.x, c.y);
    if (c.focus || c.covered) return c.bound(c.x, c.y);
    const to = settle(c, move, move.start(c, out ? c.px + Math.sign(ox) * c.w * .19 : c.x, over ? c.py + Math.sign(oy) * c.h * .13 : c.y)); return to ? c.bound(...to) : [c.x, c.y];
  } };
}
// B and C. He walks freely in the middle. Towards the rim of that room the view begins to go with him, at his own pace.
// Turning back moves nothing until he has crossed it again. inner, outer: parts of the picture. rate: how soon it is up to speed
function going(melt, inner, outer, rate) {
  const move = mover(melt); let lx = null, ly = 0, vx = 0, vy = 0, asked = '';
  return { snap() { lx = null; vx = vy = 0; move.stop(); asked = ''; }, move(dt, c) {
    const dx = lx == null ? 0 : c.px - lx, dy = lx == null ? 0 : c.py - ly; lx = c.px; ly = c.py; if (!dt) return c.bound(c.x, c.y);
    if (move.on) { vx = vy = 0; return c.bound(...move.step(dt)); }
    const lost = Math.abs(c.px - c.x) > c.w * .42 || Math.abs(c.py - c.y) > c.h * .38, why = needed(c) || (lost ? [clamp(c.x, c.px - c.w * outer[0], c.px + c.w * outer[0]), clamp(c.y, c.py - c.h * outer[1], c.py + c.h * outer[1])] : null), key = why ? why.map(Math.round).join() : '';
    if (why && key !== asked) { asked = key; const to = settle(c, move, move.start(c, ...why)); if (to) return c.bound(...to); if (move.on) return [c.x, c.y]; }
    const part = (o, d, size, k) => o * d > 0 ? smooth((Math.abs(o) - size * inner[k]) / (size * (outer[k] - inner[k]))) : 0, ease = 1 - Math.exp(-dt * rate);
    vx += (dx / dt * part(c.px - c.x, dx, c.w, 0) - vx) * ease; vy += (dy / dt * part(c.py - c.y, dy, c.h, 1) - vy) * ease; if (Math.hypot(vx, vy) < .4) vx = vy = 0;
    return c.bound(c.x + vx * dt, c.y + vy * dt);
  } };
}
export const wide = melt => going(melt, [.13, .1], [.24, .19], 16);
export const follow = melt => going(melt, [.01, .01], [.09, .08], 12);
// what the game uses: he walks freely in the middle. With reduced motion the view stands still, and one framing melts into the next
export function steady(melt) {
  const free = wide(melt), still = stable(melt); let calm = null; const snap = () => { free.snap(); still.snap(); };
  return { snap, move(dt, c) { if (calm !== c.calm) { calm = c.calm; snap(); } return (calm ? still : free).move(dt, c); } };
}

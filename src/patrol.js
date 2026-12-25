// Somebody with a torch, walking a round. What he can see is where his light falls, and it stops at anything he could not see through.
import { stride, turnTo } from './characters.js';
import { cue } from './audio.js';
export function makePatrol(p, { cover, route, pace = 1.35, reach = 5.2, half = .46, foot = () => 'earth' }) {
  const G = { p, torch: true, yaw: p.yaw, reach, half, pace, seen: 0, k: 0, rest: 0, sure: .85, halt: 1.3, route, still: false,
    clear(x, y) { const n = Math.ceil(Math.hypot(x - p.x, y - p.y) / .2); for (let i = 1; i < n; i++) { const a = p.x + (x - p.x) * i / n, b = p.y + (y - p.y) * i / n; for (const c of cover) if (a > c[0] && a < c[2] && b > c[1] && b < c[3]) return false; } return true; },
    sees(q) { const d = Math.hypot(q.x - p.x, q.y - p.y); if (d < 1.1) return true; if (d > G.reach) return false; const a = Math.atan2(q.y - p.y, q.x - p.x) - G.yaw; return Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < G.half && G.clear(q.x, q.y); },
    set(r, k = 0) { G.route = r; G.k = (k + 1) % r.length; [p.x, p.y] = r[k]; G.seen = 0; G.rest = 0; },
    // true once he is sure
    update(dt, him) {
      const spotted = G.sees(him); G.seen = Math.max(0, Math.min(1, G.seen + dt * (spotted ? 1 / G.sure : -.7))); let gone = 0;
      if (G.seen > .3 && spotted) turnTo(p, Math.atan2(him.y - p.y, him.x - p.x), dt * 3);
      else if (G.rest > 0) { G.rest -= dt; p.yaw += Math.sin(G.rest * 2.2) * dt * .5; }
      else if (!G.still) { const [x, y] = G.route[G.k], d = Math.hypot(x - p.x, y - p.y), want = Math.atan2(y - p.y, x - p.x); if (d < .08) { G.k = (G.k + 1) % G.route.length; G.rest = G.halt; } else { turnTo(p, want, dt * 3.2); const off = Math.abs(Math.atan2(Math.sin(want - p.yaw), Math.cos(want - p.yaw))); if (off < .5) { gone = Math.min(d, G.pace * dt); p.x += (x - p.x) / d * gone; p.y += (y - p.y) / d * gone; } } }
      if (stride(p, gone, dt, gone > 0, false)) cue('footstep', { surface: foot(p.x, p.y), at: [p.x, p.y], loud: .6 }); G.yaw = p.yaw; p.home = p.face = p.yaw; p.hold = 1; return G.seen >= 1;
    } };
  return G;
}

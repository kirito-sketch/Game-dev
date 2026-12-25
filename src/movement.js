// Ground-plane collision and click-to-walk routing. Knows nothing about drawing.
import { MOVE } from './config.js';

export function makeWorld({ colliders, inBounds, GRID }) {
  const r = MOVE.radius;
  let extra = []; // moving solids: the bus, people
  // fixed solids are filed by the ground squares they could touch, so a check only looks at its neighbours
  const Q = 2, grid = new Map(), none = [], key = (a, b) => a * 1000 + b;
  for (const c of colliders) {
    const [x0, y0, x1, y1] = c.r != null ? [c.x - c.r, c.y - c.r, c.x + c.r, c.y + c.r] : [c.x0, c.y0, c.x1, c.y1];
    for (let a = Math.floor((x0 - 1) / Q); a <= Math.floor((x1 + 1) / Q); a++) for (let b = Math.floor((y0 - 1) / Q); b <= Math.floor((y1 + 1) / Q); b++) { const k = key(a, b); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(c); }
  }
  const hits = (x, y, pad) => {
    for (const list of [grid.get(key(Math.floor(x / Q), Math.floor(y / Q))) || none, extra]) for (const c of list) {
      if (c.r != null) { if (Math.hypot(x - c.x, y - c.y) < c.r + pad) return c; }
      else {
        const dx = x - Math.max(c.x0, Math.min(c.x1, x)), dy = y - Math.max(c.y0, Math.min(c.y1, y));
        if (dx * dx + dy * dy < pad * pad) return c;
      }
    }
    return null;
  };
  const free = (x, y, pad = r) => inBounds(x, y) && !hits(x, y, pad);
  // move in small steps and slide along whatever is in the way
  function move(p, dx, dy) {
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / .08)), x0 = p.x, y0 = p.y;
    for (let k = 0; k < n; k++) {
      const sx = dx / n, sy = dy / n;
      if (free(p.x + sx, p.y + sy)) { p.x += sx; p.y += sy; continue; }
      if (Math.abs(sx) > .002 && free(p.x + sx, p.y)) { p.x += sx; continue; }
      if (Math.abs(sy) > .002 && free(p.x, p.y + sy)) { p.y += sy; continue; }
      // walking straight into a person or a post: step round it instead of stopping dead
      const c = hits(p.x + sx, p.y + sy, r);
      if (c && c.r <= .6) {
        const ex = p.x - c.x, ey = p.y - c.y, d = Math.hypot(ex, ey) || 1, l = Math.hypot(sx, sy), side = ex * sy - ey * sx <= 0 ? 1 : -1, qx = ey / d * side * l * .8, qy = -ex / d * side * l * .8;
        if (free(p.x + qx, p.y + qy)) { p.x += qx; p.y += qy; continue; }
      }
      // round corners: try sliding a little to either side
      const l = Math.hypot(sx, sy) || 1; let slid = false;
      for (const a of [.7, -.7, 1.2, -1.2]) {
        const c = Math.cos(a), s = Math.sin(a), qx = (sx * c - sy * s) * c, qy = (sx * s + sy * c) * c;
        if (l && free(p.x + qx, p.y + qy)) { p.x += qx; p.y += qy; slid = true; break; }
      }
      if (!slid) break;
    }
    return Math.hypot(p.x - x0, p.y - y0);
  }

  /* ---------- routes ---------- */
  const G = .25, X0 = GRID.x, Y0 = GRID.y, NX = GRID.nx, NY = GRID.ny;
  const cellOf = (x, y) => [Math.round((x - X0) / G), Math.round((y - Y0) / G)];
  const at = (cx, cy) => [X0 + cx * G, Y0 + cy * G];
  const clear = (ax, ay, bx, by) => {
    const n = Math.ceil(Math.hypot(bx - ax, by - ay) / .1);
    for (let k = 1; k <= n; k++) if (!free(ax + (bx - ax) * k / n, ay + (by - ay) * k / n, r + .02)) return false;
    return true;
  };
  function nearestFree(x, y) {
    if (free(x, y, r + .03)) return [x, y];
    for (let q = .15; q < 6; q += .15) {
      let best = null, bd = 9;
      for (let k = 0; k < 24; k++) {
        const a = k / 24 * 6.283, px = x + Math.cos(a) * q, py = y + Math.sin(a) * q;
        if (free(px, py, r + .03)) { const d = -Math.cos(a) - Math.sin(a); if (d < bd) { bd = d; best = [px, py]; } }
      }
      if (best) return best;
    }
    return null;
  }
  function route(x, y, tx, ty) {
    const goal = nearestFree(tx, ty);
    if (!goal) return null;
    if (clear(x, y, ...goal)) return [goal];
    const [gx, gy] = cellOf(...goal), cost = new Float32Array(NX * NY).fill(1e9), from = new Int32Array(NX * NY).fill(-1), open = [];
    // begin from every nearby cell that can be reached in a straight line
    const [sx, sy] = cellOf(x, y);
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
      const cx = sx + i, cy = sy + j, [px, py] = at(cx, cy);
      if (cx < 0 || cy < 0 || cx >= NX || cy >= NY || !free(px, py) || !clear(x, y, px, py)) continue;
      cost[cy * NX + cx] = Math.hypot(px - x, py - y) / G; open.push(cy * NX + cx);
    }
    const est = k => Math.hypot(k % NX - gx, (k / NX | 0) - gy);
    let end = -1, best = -1, bestD = 1e9;
    while (open.length) {
      let m = 0;
      for (let k = 1; k < open.length; k++) if (cost[open[k]] + est(open[k]) < cost[open[m]] + est(open[m])) m = k;
      const k = open[m]; open[m] = open[open.length - 1]; open.pop();
      const cx = k % NX, cy = k / NX | 0, e = est(k);
      if (e < bestD) { bestD = e; best = k; }
      if (e < 1.5 && clear(...at(cx, cy), ...goal)) { end = k; break; }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
        if (!i && !j) continue;
        const nx = cx + i, ny = cy + j;
        if (nx < 0 || ny < 0 || nx >= NX || ny >= NY) continue;
        const q = ny * NX + nx, c = cost[k] + Math.hypot(i, j);
        if (c >= cost[q] - 1e-6 || !free(...at(nx, ny), r + .02)) continue;
        if (cost[q] > 1e8) open.push(q);
        cost[q] = c; from[q] = k;
      }
    }
    const path = end >= 0 ? [goal] : [];
    for (let k = end >= 0 ? end : best; k >= 0; k = from[k]) path.unshift(at(k % NX, k / NX | 0));
    // pull the route tight
    const out = [];
    let px = x, py = y;
    for (let k = 0; k < path.length;) {
      let j = path.length - 1;
      while (j > k && !clear(px, py, ...path[j])) j--;
      out.push(path[j]); [px, py] = path[j]; k = j + 1;
    }
    return out;
  }
  // something moved into the player's space (a person walking past): step aside, never jump
  function unstick(p, dt) {
    const to = nearestFree(p.x, p.y);
    if (!to) return;
    const d = Math.hypot(to[0] - p.x, to[1] - p.y) || 1, k = Math.min(1, 4 * dt / d);
    p.x += (to[0] - p.x) * k; p.y += (to[1] - p.y) * k;
  }
  return { move, route, unstick, free, hits, clear, nearest: nearestFree, get extra() { return extra; }, set extra(list) { extra = list; } };
}

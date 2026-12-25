// The village channel once water comes down from the hill for good: which way the board sends it, and a paper boat to go with it.
import { CH, LEN } from './scenes/velaneri.js';
import { lerp, clamp } from './renderer.js';
// where the board can be: 1 gives it all to the village, 0 shuts it out, .5 lets both have it
export const PLACES = [1, 0, .5];
export const makeShare = () => {
  const at = { culvert: 0, main: 0, basin: 0 }, water = { main: {}, basin: {}, culvert: {} }, view = { water, capSouth: 0, capNorth: 0, trail: 0, brushed: 1 };
  const draw = goes => { water.culvert = { from: LEN.culvert * (1 - at.culvert), to: LEN.culvert, flow: goes.main || goes.basin ? -1.2 : 0, damp: at.culvert > 0 }; water.main = { from: LEN.main * (1 - at.main), to: LEN.main, flow: goes.main ? -1.1 : 0, damp: true }; water.basin = { from: 0, to: LEN.basin * at.basin, flow: goes.basin ? 1.1 : 0, damp: true }; };
  const share = { view, at,
    goes: board => ({ main: board > .3, basin: board === .5 }),
    update(dt, board, on) { const goes = on ? share.goes(board) : { main: false, basin: false }, to = (k, v, up, down) => { at[k] = clamp(at[k] + (v ? dt / up : -dt / down), 0, 1); }; to('culvert', on, 1, 2); to('main', goes.main && at.culvert > .8, 3, 7); to('basin', goes.basin && at.culvert > .8, 2.6, 5); view.capNorth = on ? 9 : 0; draw(goes); },
    settle(board, on = true) { for (let k = 0; k < 200; k++) share.update(.1, board, on); },
  }; draw({}); return share;
};
// carries a boat along a line of points. b: { x, y, yaw, seen }
export function sail(b, path, secs, then) { const pts = [[b.x, b.y], ...path], lens = [0]; for (let k = 1; k < pts.length; k++) lens.push(lens[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1])); b.seen = true; b.trip = { pts, lens, secs, t: 0, then }; }
export function sailing(b, dt) {
  const tr = b.trip; if (!tr) return; tr.t = Math.min(1, tr.t + dt / tr.secs); const want = tr.t * tr.lens.at(-1); let k = 1; while (k < tr.lens.length - 1 && tr.lens[k] < want) k++;
  const u = clamp((want - tr.lens[k - 1]) / (tr.lens[k] - tr.lens[k - 1] || 1), 0, 1), p = tr.pts[k - 1], q = tr.pts[k], yaw = Math.atan2(q[1] - p[1], q[0] - p[0]); b.x = lerp(p[0], q[0], u); b.y = lerp(p[1], q[1], u); b.yaw += Math.atan2(Math.sin(yaw - b.yaw), Math.cos(yaw - b.yaw)) * Math.min(1, dt * 7); if (tr.t === 1) { b.trip = null; if (tr.then) tr.then(); }
}
export const LOOP = Array.from({ length: 8 }, (_, k) => { const a = -.2 - k / 12 * 6.283; return [CH.basin.x + Math.cos(a) * .8, CH.basin.y + Math.sin(a) * .8]; });

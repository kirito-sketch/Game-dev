// The light each place stands in, worked out once when it is built. at(x, y, z) says what everything standing at that spot is
// multiplied by, tree() the same for one whole tree, because its leaves move. Light falls in a few flat steps with leafy edges:
// brightest on the way and on what matters, falling off to the rims, darkest close in front.
import * as R from '../renderer.js';
const { noise } = R, torn = (ix, iy) => (noise(ix * .55, iy * .24) - .5) * .62 + (noise(ix * .17 + 9, iy * .2) - .5) * .5;
const steps = (list, v) => { for (const [from, m] of list) if (v > from) return m; return list[list.length - 1][1]; };
const NIGHT = [[.56, [1.56, 1.48, 1.16]], [.3, [1.36, 1.33, 1.13]], [.04, [1.12, 1.14, 1.08]], [-.4, [.86, .92, .98]], [-1, [.68, .76, .88]], [-9, [.54, .63, .8]]];
const spot = (x, y, a, b, rx, ry) => 1 - Math.hypot((x - a) / rx, (y - b) / ry);
const moon = (x, y) => Math.max(spot(x, y, .6, 6.2, 6.2, 4), spot(x, y, 0, -.2, 2.6, 7), spot(x, y, -.6, -7.8, 4.2, 3.2), spot(x, y, -4.6, -6.6, 3, 2.2) * .8);
const DAY = [[.5, [1.12, 1.09, 1]], [.0, [1.06, 1.04, 1]], [-.6, [1, .98, .98]], [-9, [.93, .91, .95]]];
const sun = (x, y) => Math.max(spot(x, y, 2, 2.2, 30, 2.7), spot(x, y, 6.4, -5, 6.4, 5.2), spot(x, y, 3, 5.6, 9, 4.4) * .8, spot(x, y, -8.6, 5, 5, 4) * .7);
// under the hill: the way and the water are lit, the corners are left to themselves
const HALL = [[.55, [1.4, 1.37, 1.27]], [.25, [1.24, 1.23, 1.18]], [-.05, [1.08, 1.09, 1.1]], [-.5, [.95, .97, 1.03]], [-9, [.82, .86, .97]]];
// steps: which of the tables above. pools: [x, y, how far along x, along y, how strong]. front: where the near dark begins. up: how
// much darker things get with height. trees: [in front, at the back, between]. blades: the colours of the grass
export const STEPS = { NIGHT, DAY, HALL };
export function lay({ steps: table = DAY, pools, front = 1e9, back = -1e9, up = .1, ragged = .24, trees = [[.8, .8, .86], [.96, .97, 1.02], [1.05, 1.04, 1]], blades = null, grade = null }) {
  return { grade, blades,
    at(x, y, z, ix, iy) { let best = -9; for (const [a, b, rx, ry, k = 1] of pools) { const v = spot(x, y, a, b, rx, ry) * k; if (v > best) best = v; } return steps(table, best + torn(ix, iy) * ragged - Math.max(0, z - .8) * up - Math.max(0, y - front) * .16); },
    tree: (kind, x, y) => trees[y > front ? 0 : y < back ? 1 : 2] };
}
export const LIGHT = {
  valley: { grade: [.7, .8, .95],
    at(x, y, z, ix, iy) { if (y < -9.6 && Math.abs(x) < 2.4 && z > .1) return z > 3.4 ? NIGHT[2][1] : NIGHT[1][1]; const front = Math.max(0, y - 9) * .2, up = Math.max(0, z - .8) * .13; return steps(NIGHT, moon(x + z * .4, y) + torn(ix, iy) * .34 - front - up); },
    tree(kind, x, y) { const front = y > 7.5; return front ? [.36, .42, .54] : y < -12 ? [.42, .52, .7] : /coco/.test(kind) ? [.62, .7, .8] : [.72, .8, .86]; } },
  get green() { return { ...LIGHT.velaneri, blades: [[84, 126, 60], [98, 142, 66], [114, 158, 72], [134, 174, 82], [154, 190, 92]], tree: (kind, x, y) => (y > 9 ? [.86, .88, .9] : [1, 1, 1]).map((v, k) => v * (/tamarind|bush|scrub|thorn/.test(kind) ? [1.45, 1.5, 1.15][k] : 1)) }; },
  velaneri: {
    at(x, y, z, ix, iy) { const home = x > 2 && x < 11.4 && y > -10 && y < -4; return steps(DAY, sun(x, y) + torn(ix, iy) * .22 - (home ? 0 : Math.min(.3, z * .1)) - Math.max(0, y - 11) * .1); },
    tree(kind, x, y) { return y > 9 ? [.8, .8, .86] : y < -12 ? [.96, .97, 1.02] : [1.05, 1.04, 1]; } },
};

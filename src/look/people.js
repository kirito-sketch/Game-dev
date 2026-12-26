// People who can be told from the ground they stand on, whatever that is. Same clothes, further apart in light and dark.
import { PEOPLE } from '../config.js';
import * as R from '../renderer.js';
const COAT = { legs: [92, 64, 58], hair: [34, 26, 32], skin: [214, 148, 102], shoe: [44, 34, 40], bag: [196, 98, 44], strap: [226, 158, 82] };
// the olive shirt is lifted at night and deepened in the sun, where the road behind him is the lightest thing there is
const SUN = { shirt: [76, 100, 40], legs: [70, 48, 52], bag: [170, 78, 40], strap: [150, 84, 44] }, DARK = { ...COAT, shirt: [172, 184, 72] };
const OWN = night => new Map([ // night: 0 by day, 1 in the dark, and between them while the evening comes on
  [PEOPLE.vinay, { ...COAT, ...Object.fromEntries(Object.keys(SUN).map(k => [k, SUN[k].map((v, j) => Math.round(R.lerp(v, DARK[k][j], +night)))])) }],
  [PEOPLE.stranger, { shirt: [40, 122, 124], sari: [52, 150, 146], border: [206, 226, 200], hair: [40, 36, 62], skin: [176, 118, 86] }], // a pale border carries her outline. No glow
]);
const MAIN = [PEOPLE.kavya, PEOPLE.amma, PEOPLE.dev, PEOPLE.suri, PEOPLE.raghava, PEOPLE.ammaYoung, PEOPLE.vinayBoy], ground = [150, 128, 112];
export function clear({ scale = 1, plain = false, night = false } = {}) {
  const mine = OWN(night), known = new WeakMap();
  let dark = 0; if (plain) return { plain, dress: look => look === PEOPLE.vinay && scale !== 1 ? { ...look, scale: look.scale * scale } : look }; // only a little larger
  return {
    dress(look) { // everybody else steps back a little, so that the eye goes to whoever matters
      let own = known.get(look); if (!own) { const m = mine.get(look), k = look.lead || MAIN.includes(look) ? .06 : .3; own = m ? { ...look, ...m } : Object.fromEntries(Object.entries(look).map(([n, v]) => [n, Array.isArray(v) ? v.map((q, j) => Math.round((q + (ground[j] - q) * k) * (1 - k * .16))) : v])); known.set(look, own); }
      own.scale = look.scale * (look === PEOPLE.vinay ? scale : 1); return own;
    },
    begin(drawn) { // how dark is it behind him? Taken slowly, so that the edge never flickers as he walks
      let sum = 0, n = 0; for (let i = 0; i < drawn.length; i += 7) if (!drawn[i] && R.pix[i]) { const c = R.pix[i]; sum += (c & 255) * .3 + (c >> 8 & 255) * .59 + (c >> 16 & 255) * .11; n++; }
      const to = n ? R.clamp((118 - sum / n) / 60, 0, 1) : 0; dark += (to - dark) * .06;
    },
    rim(i, drawn) {
      const { pix, zb, W } = R, d = zb[i];
      for (const j of [i - W, i + W, i - 1, i + 1]) if (!drawn[j] && zb[j] <= d + .1) { const c = pix[j]; drawn[j] = 4; pix[j] = R.rgb((c & 255) * .3 + 8, (c >> 8 & 255) * .26 + 4, (c >> 16 & 255) * .34 + 12); } // one dark line round the outside
      const up = drawn[i - W] !== 2, side = drawn[i - 1] !== 2; if (!(up || side)) { if (zb[i + 1] - d > .5) R.tint(i, .82, .8, .88); return; }
      const k = (up ? .1 : .04) + dark * (up ? .42 : .28), c = pix[i]; pix[i] = R.rgb(R.lerp(c & 255, 255, k), R.lerp(c >> 8 & 255, 240, k), R.lerp(c >> 16 & 255, 206, k)); // and a little light along the top, more of it in the dark
    },
  };
}

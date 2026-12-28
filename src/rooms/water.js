// Painted water that comes and goes. The pictures are ChatGPT's; what is done here is only which part of them is seen: it arrives from
// upstream and leaves from upstream, in small blocks that thin out over a stretch of it, and small glints are carried along on it.
import { calm } from '../calm.js';
const Q = 8, W = 1280, H = 720, hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const known = new WeakMap();
// where a picture has any water: its blocks, and for each row or column the middle of it
export function sheet(img) {
  if (known.has(img)) return known.get(img); const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0); const px = g.getImageData(0, 0, W, H).data;
  const at = (x, y) => x >= 0 && y >= 0 && x < W && y < H && px[(Math.floor(y) * W + Math.floor(x)) * 4 + 3] > 90, tiles = []; for (let y = 0; y < H; y += Q) for (let x = 0; x < W; x += Q) { let any = false; for (let j = 1; j < Q && !any; j += 5) for (let i = 1; i < Q; i += 5) if (at(x + i, y + j)) { any = true; break; } if (any) tiles.push([x, y]); }
  const s = { at, tiles, spots: tiles.filter((_, k) => k % 20 === 0) }; known.set(img, s); return s;
}
// along: how far down the stream a spot is, 0 at the top. from, to: the stretch that has water in it
export function flow(g, img, along, from, to, soft = .09) {
  if (to <= from) return; const { tiles } = sheet(img); if (from <= 0 && to >= 1) return g.drawImage(img, 0, 0);
  for (const [x, y] of tiles) { const s = along(x + Q / 2, y + Q / 2) + (hash(x, y) - .5) * .03, a = Math.min(1, (to - s) / soft, from > 0 ? (s - from) / soft : 1); if (a <= 0) continue; g.globalAlpha = Math.ceil(a * 8) / 8; g.drawImage(img, x, y, Q, Q, x, y, Q, Q); }
  g.globalAlpha = 1;
}
// way: [across, down] in pixels a second, or a function that gives it for a spot
export function glints(g, img, t, way, shown = () => 1) {
  const s = sheet(img), time = calm.matches ? 0 : t; for (let k = 0; k < s.spots.length; k++) {
    const [x0, y0] = s.spots[k], life = 2.2 + hash(k, 1) * 2, u = (time / life + hash(k, 2)) % 1, [vx, vy] = typeof way === 'function' ? way(x0, y0) : way, x = Math.round(x0 + hash(k, 3) * Q + vx * u * life), y = Math.round(y0 + hash(k, 4) * Q + vy * u * life), a = Math.sin(u * Math.PI) * shown(x, y); if (a < .15) continue;
    const w = 2 + Math.floor(hash(k, 5) * 5); if (!s.at(x - 2, y) || !s.at(x + w + 2, y)) continue; g.fillStyle = `rgba(206,240,222,${(Math.ceil(a * 4) / 4 * .5).toFixed(2)})`; g.fillRect(x, y, w, 1); if (w > 4) g.fillRect(x + 1, y + 1, w - 3, 1);
  }
}

// The four painted places of Chapter I: how one leads to the next, who is there, and what moves in them. All numbers are pixels of the
// pictures. The pictures, the pieces in front and the maps of where he may walk come from tools/rooms.py.
import { makeRoom } from './room.js';
import { flow, glints, sheet } from './water.js';
import { PEOPLE } from '../config.js';
import { newPerson } from '../characters.js';
import { pin } from './room.js';
import { calm } from '../calm.js';

const beat = (t, n, fps = 9) => calm.matches ? 0 : Math.floor(t * fps) % n;
const place = d => { const r = makeRoom(d); r.people = () => Object.fromEntries(Object.entries(d.people).map(([id, [look, x, y]]) => [id, newPerson(PEOPLE[look], ...pin(x, y), 0)])); return r; };
const mirror = (g, img, x, y) => { g.save(); g.translate(x + img.width, y); g.scale(-1, 1); g.drawImage(img, 0, 0); g.restore(); };
const put = (g, img, x, y, k = 1) => { if (k <= 0) return; g.globalAlpha = Math.min(1, k); g.drawImage(img, Math.round(x), Math.round(y)); g.globalAlpha = 1; };

export const busstop = place({
  id: 'bus-stop', entries: { bus: [478, 520, 'right'], lane: [1212, 520, 'left'] }, people: { teaSeller: ['teaSeller', 1010, 470, 'tea-seller-stand', true] },
  ways: [{ on: x => x > 1238, to: 'lane', entry: 'stop', mark: [1240, 520] }], more: ['water', 'people/tea-seller-stand', 'things/bus'],
  solids: S => S.bus ? [[280, 462, 166, 50, 1]] : [], turnBack: (x, y) => x < 40 ? 'road' : y > 600 ? 'front' : null, stone: () => false,
  paint(g, S, t, m) { g.drawImage(m.water, 0, 0); glints(g, m.water, t, [-9, 17]); },
  things: (g, S, t, m, shadow) => S.bus ? [[508, () => { shadow(g, 278, 500, .6, 6.6); g.drawImage(m.bus, 120, 345); }]] : [],
});
export const lane = place({
  id: 'lane', entries: { stop: [58, 482, 'right'], court: [1218, 446, 'left'] }, people: { kavya: ['kavya', 826, 476, 'kavya-stand', true] },
  ways: [{ on: x => x < 40, to: 'busstop', entry: 'lane', mark: [30, 480] }, { on: x => x > 1238, to: 'courtyard', entry: 'lane', mark: [1245, 432] }], more: ['people/kavya-stand'],
  stone: (x, y) => y < 440, turnBack: () => null,
});
// the pool, and what falls into it. S.fall: how much of it there is, from 0 to 1
export const courtyard = place({
  id: 'house', entries: { lane: [76, 552, 'right'], channel: [995, 131, 'down'], door: [385, 412, 'right'] }, people: { amma: ['amma', 318, 402, 'amma-sit', false] },
  ways: [{ on: x => x < 40, to: 'lane', entry: 'court', mark: [30, 550] }, { on: (x, y) => y < 122, to: 'channel', entry: 'house', mark: [1005, 104] }], more: ['water-low', 'wet-line', 'people/amma-sit', 'people/amma-look', 'things/fall-trickle', 'things/splash'],
  stone: (x, y) => y < 440 && x < 640 && x > 200, turnBack: () => null,
  paint(g, S, t, m) { g.drawImage(m['wet-line'], 0, 0); g.drawImage(m['water-low'], 0, 0); glints(g, m['water-low'], t, [3, 1], () => .5 + (S.fall || 0) * .5); },
  things: (g, S, t, m) => S.fall > 0 ? [[460, () => { const n = beat(t, 6), k = Math.ceil(S.fall * 5) / 5; g.globalAlpha = k; g.drawImage(m['fall-trickle'], n * 72, 0, 72, 160, 976, 316, 72, 160); g.drawImage(m.splash, n * 96, 0, 96, 40, 964, 440, 96, 40); g.globalAlpha = 1; }]] : [],
});
// down the channel from the top right to the bottom left. The pool in the bend fills with the stretch beside it
export const along = (x, y) => Math.max(0, Math.min(1, ((1075 - Math.max(0, x)) * .9 + (y - 155) * .42) / 1165));
// where a cup goes: down the middle of the channel, from where he sets it
const middle = new Map();
export const course = x => { const img = channel.art.more['water-full'], s = sheet(img), k = Math.round(x / 8) * 8; if (!middle.has(k)) { let a = null, b = 0; for (let y = 160; y < 700; y += 2) if (s.at(Math.max(1, k), y)) { if (a === null) a = y; b = y; } middle.set(k, a === null ? null : (a + b) / 2); } return middle.get(k); };
const DAM = .575; // how far down the leaves are
export const channel = place({
  id: 'channel', entries: { house: [70, 694, 'right'] }, people: {}, ways: [{ on: x => x < 42, to: 'courtyard', entry: 'channel', mark: [34, 698] }],
  more: ['water-low', 'water-full', 'water-held', 'water-run', 'wet-line', 'things/leaves-packed', 'things/leaves-half', 'things/leaves-bank', 'things/leaf-cup'], stone: () => false, turnBack: (x, y) => x > 960 ? 'bank' : null,
  // S.reach: how far down from the leaves the water has come. S.top: how far from the top it has sunk again. S.thin: what is left on the stone.
  // S.block: 2 packed, 1 half, 0 clear. The leaves lie across the bed, in the slot by the path, and hold the water above them
  paint(g, S, t, m) {
    g.drawImage(m['wet-line'], 0, 0); if (S.thin > 0) { g.globalAlpha = S.thin; g.drawImage(m['water-low'], 0, 0); g.globalAlpha = 1; }
    if (S.top < 1) {
      if (S.top > 0) flow(g, m['water-full'], along, S.top * 1.6 - .6, 9, .6); else { g.drawImage(m['water-held'], 0, 0); if (S.reach > 0) flow(g, m['water-run'], along, 0, DAM - .04 + S.reach * (1.1 - DAM + .04)); }
      const open = !S.block; glints(g, m['water-full'], t, (x, y) => x > 750 && y > 380 ? [-3, 1] : open ? [-26, 12] : [-4, 2], (x, y) => { const s = along(x, y); return (s < DAM || S.reach >= 1 || s < DAM + S.reach * .4) ? 1 - S.top : 0; });
    }
    if (S.cup) { const bob = calm.matches ? 0 : Math.round(Math.sin(t * 3.1)); put(g, m['leaf-cup'], S.cup[0] - 10, S.cup[1] - 9 + bob); g.fillStyle = 'rgba(206,240,222,.45)'; g.fillRect(Math.round(S.cup[0]) - 9, Math.round(S.cup[1]) + 5, 18, 1); }
  },
  things: (g, S, t, m) => [...(S.block ? [[516, () => { const p = m['leaves-packed'], h = m['leaves-half'];
    put(g, p, 420, 434); if (S.block === 2) { mirror(g, p, 456, 450); put(g, h, 446, 466); put(g, p, 488, 464); mirror(g, h, 516, 488); } else mirror(g, h, 474, 460); }]] : []), ...(S.heap ? [[510, () => put(g, m['leaves-bank'], 686, 496)]] : [])],
});

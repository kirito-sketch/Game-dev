// Small pictures for the interface: clues, memories and carved signs. Every one is drawn here in whole pixels.
const n = (x, y) => { const s = Math.sin(x * 12.9 + y * 78.2) * 43758.5; return s - Math.floor(s); };
// carved signs, eleven pixels square
const SIGNS = {
  boat: ['...........', '.#..###..#.', '###########', '#.........#', '##.#.#.#.##', '.#########.', '.#########.', '..#######..', '...#####...', '...........', '...........'],
  leaf: ['.........#.', '......####.', '....###.##.', '...##.#.##.', '..##.#.##..', '..#.#..##..', '.##.#.##...', '.##..##....', '..####.....', '.#.........', '#..........'],
  sun: ['.....#.....', '.#...#...#.', '..#.....#..', '....###....', '...#####...', '##.#####.##', '...#####...', '....###....', '..#.....#..', '.#...#...#.', '.....#.....'],
  fork: ['....##.....', '....##.....', '....##.....', '....##.....', '...####....', '..##..##...', '.##....##..', '.##....##..', '##......##.', '##......##.', '##......##.'],
  well: ['.#########.', '.#...#...#.', '.#...#...#.', '.#...#...#.', '.#..###..#.', '###########', '##.......##', '##.......##', '###########', '.#########.', '...........'],
  cuts: ['...........', '....#...#.#', '...##..##.#', '...#...#.##', '..##..##.#.', '..#...#.##.', '.##..##.#..', '.#...#.##..', '##..##.#...', '#...#.##...', '...........'],
};
export function drawSymbol(g, name, x, y, ink, glow, k = 1) {
  const rows = SIGNS[name];
  for (const [dx, dy, c] of [[1, 1, glow], [0, 0, ink]]) { g.fillStyle = c; rows.forEach((r, j) => [...r].forEach((q, i) => { if (q === '#') g.fillRect(x + i * k + dx, y + j * k + dy, k, k); })); }
}
// pictures that belong to a later chapter come with it: name -> (g) => …
export const MORE = {};
export function drawPicture(c, kind) {
  const W = c.width = 56, H = c.height = 36, g = c.getContext('2d');
  const px = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); }, ink = '#4a3a5c';
  const paper = (a = '#efe2c2', b = '#e4d3ac') => { px(0, 0, W, H, a); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (n(x, y) > .93) px(x, y, 1, 1, b); };
  const path = (pts, col = ink, w = 1) => { for (let k = 1; k < pts.length; k++) { const [x0, y0] = pts[k - 1], [x1, y1] = pts[k], m = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let q = 0; q <= m; q++) px(Math.round(x0 + (x1 - x0) * q / m), Math.round(y0 + (y1 - y0) * q / m), w, w, col); } };
  const boat = (x, y, whole) => { if (!whole) { for (const [a, b, w] of [[0, 1, 13], [1, 2, 11], [2, 3, 9], [3, 4, 7], [4, 5, 5], [1, 0, 3], [6, 0, 3], [10, 0, 2]]) px(x + a, y + b, w, 1, ink); for (let k = 0; k < 4; k++) px(x + 3 + k * 2, y + 2 + (k & 1), 1, 1, '#a83c2a'); return; } // the leaf cup: in pencil, or as it is
    for (const [a, b, w, c] of [[2, -3, 4, 3], [8, -3, 4, 3], [0, -2, 15, 1], [-1, -1, 17, 0], [-1, 0, 17, 3], [0, 1, 15, 2], [0, 2, 15, 2], [1, 3, 13, 2], [2, 4, 11, 1], [3, 5, 9, 1], [4, 6, 7, 0]]) px(x + a, y + b, w, 1, ['#3a5a2c', '#4f7d34', '#6b9c3e', '#9cc655'][c]); for (let k = 0; k < 6; k++) px(x + 2 + k * 2, y + (k === 4 ? 4 : 2) - (k & 1), 1, 2, '#c23a34'); };
  const cuts = (x, y, col = '#a83c2a', h = 8, s = 4) => { for (let k = 0; k < 3; k++) for (let j = 0; j < h; j++) px(x + k * s + Math.round((h - j) * .3), y + j, 2, 1, col); };
  if (kind === 'cuts') { // the brushed stone
    px(0, 0, W, H, '#b6ac9e');
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const e = Math.min(x, y, W - 1 - x, H - 1 - y) + n(x >> 1, y >> 1) * 5; if (e < 5) px(x, y, 1, 1, n(x, y) > .7 ? '#a9634a' : '#8f4d3a'); else if (n(x, y) > .9) px(x, y, 1, 1, n(y, x) > .5 ? '#cbc1b0' : '#988d86'); }
    for (let k = 0; k < 3; k++) for (let y = 0; y < 18; y++) { const x = 17 + k * 10 + Math.round((18 - y) * .4); px(x, 9 + y, 3, 1, '#3a2c44'); px(x + 3, 9 + y, 1, 1, '#d9cfba'); }
  } else if (kind === 'diary') { // the last page, and the one torn out beside it
    px(0, 0, W, H, '#8a5a3c'); px(2, 2, 25, 32, '#cfc0a0'); px(29, 2, 25, 32, '#efe2c2');
    for (let y = 2; y < 34; y++) { const t = 7 + (n(1, y) * 5 | 0); px(2 + t, y, 25 - t, 1, '#6d452f'); }
    boat(35, 6); path([[41, 13], [41, 18], [35, 25]], ink, 2); path([[42, 18], [48, 25]], ink, 2); for (let k = 0; k < 3; k++) px(33, 28 + k * 2, 17 - k * 3 - (k % 2) * 2, 1, '#8b7a90');
  } else if (kind === 'photo') { // a tall man, a small boy, and a stone with three cuts
    px(0, 0, W, H, '#f6ecd4'); px(3, 3, 50, 27, '#cda878'); px(3, 20, 50, 10, '#a98558'); px(3, 19, 50, 1, '#b99566');
    px(17, 9, 5, 5, '#6e4e3a'); px(17, 12, 5, 2, '#e8dcc4'); px(16, 14, 7, 8, '#8f7048'); px(16, 22, 7, 6, '#eee2cc'); px(23, 15, 5, 2, '#8f7048');
    px(30, 15, 5, 4, '#4c3628'); px(30, 17, 5, 3, '#8a6044'); px(30, 20, 5, 5, '#b98a50'); px(30, 25, 2, 3, '#5a4636'); px(33, 25, 2, 3, '#5a4636'); px(35, 21, 4, 1, '#8a6044');
    px(39, 21, 11, 7, '#d8c8a8'); cuts(40, 22, '#3f3040', 5, 3);
  } else if (kind === 'map') { // half a survey: the lane, the last house, the well ringed and marked
    px(0, 0, W, H, '#6d452f'); for (let y = 2; y < 34; y++) { const t = 40 + Math.round(n(3, y) * 5 + Math.sin(y) * 1.5); px(2, y, t, 1, y % 11 === 0 ? '#dfcda4' : '#efe2c2'); }
    path([[5, 29], [14, 24], [24, 25], [33, 20], [41, 21]], '#b09a70', 1); path([[8, 5], [10, 12], [17, 17], [20, 25]], '#2f7f8c', 1); path([[17, 17], [28, 14], [41, 12]], '#2f7f8c', 1);
    px(23, 28, 5, 4, '#a83c2a'); px(22, 27, 7, 1, '#7a2c22'); path([[8, 14], [6, 16], [6, 19], [8, 21], [11, 21], [13, 19], [13, 16], [11, 14], [8, 14]], '#a83c2a', 1); px(8, 16, 4, 4, ink); cuts(26, 4, '#a83c2a', 7, 3);
  } else if (kind === 'page') { // a ragged stub in the binding
    px(0, 0, W, H, '#8a5a3c'); px(28, 2, 26, 32, '#efe2c2'); for (let y = 2; y < 34; y++) px(28 - 5 - (n(2, y) * 6 | 0), y, 5 + (n(2, y) * 6 | 0), 1, '#cfc0a0'); px(27, 1, 2, 34, '#5c3626'); for (let k = 0; k < 6; k++) px(33, 7 + k * 4, 16 - (k * 5) % 7, 1, '#8b7a90');
  } else {
    paper(); if (MORE[kind]) return MORE[kind]({ px, path, boat, cuts, paper, n, W, H, ink, blue: '#2f7f8c', red: '#a83c2a' });
    if (kind === 'boat') { boat(8, 12, true); path([[4, 20], [22, 20]], '#2f7f8c', 1); path([[30, 16], [48, 16], [43, 12]], '#a83c2a', 1); path([[48, 16], [43, 20]], '#a83c2a', 1); path([[48, 24], [30, 24], [35, 20]], ink, 1); path([[30, 24], [35, 28]], ink, 1); }
    if (kind === 'tracks') for (const [x, y] of [[8, 27], [16, 20], [25, 24], [33, 16], [42, 19], [48, 9]]) { px(x, y, 2, 4, ink); px(x + 3, y - 1, 2, 4, ink); px(x, y + 2, 2, 1, '#2f7f8c'); px(x + 3, y + 1, 2, 1, '#2f7f8c'); }
    if (kind === 'knock') { path([[4, 26], [18, 26]], ink, 2); path([[4, 30], [18, 30]], ink, 2); px(18, 24, 3, 9, ink); for (const [k, r] of [[0, 5], [1, 10], [2, 15]]) for (let a = -.75; a < .75; a += .06) px(Math.round(23 + k * 2 + Math.cos(a) * r), Math.round(24 + Math.sin(a) * r - r * .35), 1, 1, k ? '#a83c2a' : ink); for (let k = 0; k < 3; k++) px(5 + k * 5, 19, 2, 3, '#a83c2a'); }
    if (kind === 'story') { for (const [x, y, r] of [[27, 9, 7], [17, 11, 5], [38, 11, 5]]) for (let a = 0; a < 6.283; a += .08) px(Math.round(x + Math.cos(a) * r * 1.3), Math.round(y + Math.sin(a) * r * .7), 1, 1, ink); path([[26, 14], [26, 24]], ink, 3); for (const x of [15, 20, 35, 40]) path([[x, 14], [x, 23]], ink, 1); for (let k = 0; k < 3; k++) path([[10 + k * 4, 27 + k * 3], [44 - k * 4, 27 + k * 3]], '#2f7f8c', 1); }
    if (kind === 'passage') { px(0, 0, W, H, '#a9a2a4'); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (n(x >> 1, y >> 1) > .86) px(x, y, 1, 1, '#97909a'); for (let a = 0; a < 3.15; a += .03) { px(Math.round(24 - Math.cos(a) * 13), Math.round(21 - Math.sin(a) * 14), 2, 2, ink); px(Math.round(24 - Math.cos(a) * 13) + 1, Math.round(21 - Math.sin(a) * 14) + 1, 1, 1, '#d8d2cc'); } px(11, 21, 2, 6, ink); px(37, 21, 2, 6, ink); for (let a = 0; a < 6.3; a += .12) px(Math.round(47 + Math.cos(a) * 4), Math.round(14 + Math.sin(a) * 4), 1, 1, ink); px(47, 11, 1, 7, ink); px(44, 14, 7, 1, ink); px(47, 18, 1, 8, ink); for (let j = 0; j < 3; j++) for (let x = 2; x < 54; x++) px(x, 26 + j * 3 + Math.round(Math.sin(x * .55 + j * 2) * 1), 1, 1, j === 1 ? '#5fa6a8' : '#2f7f8c'); }
    if (kind === 'nerali') { path([[6, 28], [50, 28]], '#2f7f8c', 1); path([[10, 31], [46, 31]], '#5fa6a8', 1); px(26, 7, 6, 6, '#8a5a42'); px(25, 5, 8, 4, '#2c2840'); px(24, 7, 3, 14, '#2c2840'); px(25, 13, 8, 8, '#1d6f76'); px(24, 21, 10, 6, '#186a70'); px(23, 26, 12, 1, '#0f4c54'); px(33, 15, 3, 2, '#8a5a42'); boat(36, 21); }
    if (kind === 'river') { for (const y of [20, 25, 30]) for (let x = 4; x < 52; x++) px(x, y + Math.round(Math.sin(x * .5 + y) * 1), 1, 1, '#2f7f8c'); px(12, 15, 32, 3, ink); for (const x of [15, 27, 39]) px(x, 18, 3, 8, ink); }
    if (kind === 'lotus') { const lobe = (cx, w, h, lean) => { for (let q = 0; q <= 1; q += .03) { const s = Math.sin(q * 3.1416) * w, x = cx + lean * q, y = 26 - q * h; px(Math.round(x - s), Math.round(y), 1, 1, ink); px(Math.round(x + s), Math.round(y), 1, 1, ink); } }; lobe(28, 5, 20, 0); lobe(24, 5, 17, -8); lobe(32, 5, 17, 8); lobe(21, 4, 11, -14); lobe(35, 4, 11, 14); for (let x = 10; x < 46; x++) px(x, 30 + Math.round(Math.sin(x * .7)), 1, 1, '#2f7f8c'); }
    if (kind === 'fork') { boat(21, 3); path([[27, 10], [27, 18], [17, 30]], ink, 2); path([[28, 18], [38, 30]], ink, 2); }
    if (kind === 'drop') { path([[6, 12], [50, 12]], ink, 1); path([[6, 18], [50, 18]], ink, 1); for (const [x, y] of [[14, 15], [24, 15], [33, 15]]) px(x, y, 4, 2, '#2f7f8c'); path([[40, 24], [37, 29], [39, 32], [42, 32], [43, 29], [40, 24]], '#2f7f8c', 1); }
    if (kind === 'hose') { for (const r of [13, 10, 7]) for (let a = 0; a < 6.283; a += .06) px(Math.round(27 + Math.cos(a) * r), Math.round(18 + Math.sin(a) * r * .8), 1, 1, ink); px(24, 5, 6, 26, '#2f6ca8'); px(25, 5, 1, 26, '#7db0d8'); }
    if (kind === 'compass') { for (let y = -13; y <= 13; y++) for (let x = -13; x <= 13; x++) { const q = Math.hypot(x, y); if (q < 13.4) px(24 + x, 18 + y, 1, 1, q > 12.3 ? '#6e4a22' : q > 9.6 ? x + y < -3 ? '#f0c868' : x + y > 6 ? '#a5742f' : '#d2a044' : q > 8.8 ? '#8a6a3a' : '#f6ecd4'); } for (let q = -7; q <= 7; q++) px(24 + q * .8, 18 - q * .6, 2, 1, q > 0 ? '#a83c2a' : ink); px(24, 18, 2, 2, '#6e4a22'); px(36, 12, 5, 12, '#a5742f'); px(37, 12, 1, 12, '#f0c868'); for (const [x, y, w] of [[37, 13, 5], [36, 14, 7], [39, 18, 5], [38, 19, 7], [36, 22, 5], [40, 23, 5]]) px(x, y, w, 1, '#c3cad6'); px(38, 13, 2, 1, '#ffffff'); }
    if (kind === 'torn') { px(0, 0, W, H, '#8a5a3c'); px(2, 2, 52, 32, '#efe2c2'); for (let y = 2; y < 34; y++) px(27 + Math.round((n(4, y >> 1) - .5) * 6), y, 1, 1, '#a08a64'); path([[5, 13], [9, 6], [13, 12], [17, 5], [22, 13]], ink, 1); cuts(8, 16, '#a83c2a', 5, 3); path([[16, 18], [24, 20], [33, 22], [43, 26]], ink, 2); path([[16, 20], [24, 22], [33, 24], [43, 28]], '#2f7f8c', 1); path([[25, 21], [24, 32]], ink, 1); px(42, 22, 8, 1, ink); px(42, 26, 9, 5, '#b6ac9e'); px(42, 25, 9, 1, ink); px(42, 21, 1, 5, ink); px(50, 21, 1, 5, ink); px(46, 22, 1, 4, '#a83c2a'); }
    if (kind === 'survey') { px(0, 0, W, H, '#6d452f'); for (let y = 2; y < 34; y++) px(2, y, 48 + Math.round(n(6, y) * 4), 1, y % 8 === 0 ? '#d3dccb' : '#e8ecd9'); for (let y = 4; y < 27; y++) for (let x = 4; x < 27; x++) if ((x + y) % 4 === 0) px(x, y, 1, 1, '#8c8086'); path([[27, 4], [28, 14], [27, 27], [4, 27]], '#6b4a50', 1); path([[28, 17], [36, 20], [44, 24]], '#2f7f8c', 2); path([[44, 19], [40, 22], [40, 26], [44, 29], [48, 26], [48, 22], [44, 19]], '#a83c2a', 1); px(43, 23, 3, 3, ink); path([[5, 11], [13, 14], [21, 16], [27, 17]], '#a83c2a', 1); }
    if (kind === 'receipt') { px(0, 0, W, H, '#c99a68'); px(12, 3, 32, 30, '#b6d3ec'); px(12, 3, 32, 1, '#eaf4fc'); for (let k = 0; k < 5; k++) px(16, 14 + k * 3, 20 - (k * 7) % 9, 1, '#86a7cd'); path([[15, 6], [18, 11], [21, 6]], '#4f7cb4', 1); px(18, 6, 1, 3, '#4f7cb4'); px(24, 7, 14, 1, '#86a7cd'); path([[12, 32], [27, 18], [43, 4]], '#8fb2d6', 1); for (const [x, y, w] of [[38, 24, 1], [36, 25, 5], [37, 26, 3], [36, 27, 2], [39, 27, 2]]) px(x, y, w, 1, '#b92c3a'); }
    if (kind === 'blueboat') { px(0, 0, W, H, '#1c3440'); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (n(x, y) > .95) px(x, y, 1, 1, '#24424e'); for (const [y, a, b] of [[27, 6, 50], [30, 14, 42], [33, 22, 36]]) path([[a, y], [b, y]], '#3f8a94', 1); boat(20, 16, true); }
    if (kind === 'well') { px(16, 18, 24, 10, ink); px(18, 20, 20, 6, '#b6ac9e'); px(18, 6, 2, 13, ink); px(36, 6, 2, 13, ink); px(15, 5, 26, 2, ink); px(27, 7, 1, 13, '#a83c2a'); for (const r of [4, 7]) for (let a = -.7; a < .8; a += .1) px(Math.round(43 + Math.cos(a) * r), Math.round(23 + Math.sin(a) * r), 1, 1, '#2f7f8c'); }
  }
}

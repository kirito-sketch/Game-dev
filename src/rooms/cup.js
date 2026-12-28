// The leaf cup held close, as ChatGPT painted it. other: what to show if the picture did not come
import { closeup } from '../closeup.js';
import { picture } from './pictures.js';
let art = null; const get = () => art = art || picture('assets/illustrated/chapter-one/things/leaf-cup-closeup.webp').catch(() => { art = null; return null; });
export const showLeafCup = (on = true, other = null) => { if (!on) return closeup(null); get().then(i => { if (!i) return other && other(); closeup(g => { g.imageSmoothingEnabled = false; g.fillStyle = '#5a3a2a'; g.fillRect(0, 0, 320, 180); for (let y = 0; y < 180; y += 3) for (let x = y % 6; x < 320; x += 6) { g.fillStyle = '#634131'; g.fillRect(x, y, 3, 1); } g.drawImage(i, 40, 0); }, 320, 180); }); };
export const fetchLeafCup = () => get();

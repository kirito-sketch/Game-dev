// The later chapters are fetched when they are needed and not before: the game starts sooner, and nobody comes across how it ends by
// looking at what an earlier place has loaded. need(scene) brings that chapter and every one before it, once.
import { GUIDE, RECAP } from '../data/guidance.js';
import { CLUES, ITEMS } from '../data/journal.js';
import { SPOKEN } from '../sound/voices.js';
import { PLACES } from '../data/interface.js';
import { MORE } from '../pictures.js';
import { SPEAKERS } from '../data/velaneri-dialogue.js';

const PARTS = [
  { scenes: ['gallery', 'divide', 'pool'], load: () => import('./three.js') },
  { scenes: ['stand', 'yard', 'lesson'], load: () => import('./four.js') },
  { scenes: ['court', 'gate'], load: () => import('./five.js') },
  { scenes: ['village', 'meadow', 'home', 'restored'], load: () => import('./six.js') },
];
export const later = PARTS.flatMap(p => p.scenes);
const got = []; let ending = null;
export const theEnd = () => ending; // the last pictures and the names, once that chapter has been fetched
export function need(scenes, id) {
  const last = PARTS.findIndex(p => p.scenes.includes(id)); if (last < 0) return Promise.resolve();
  return Promise.all(PARTS.slice(0, last + 1).map((p, k) => got[k] || (got[k] = p.load().catch(e => { got[k] = null; throw e; })))).then(all => all.forEach(m => {
    if (m.ENDING) ending = m; if (scenes[Object.keys(m.SCENES)[0]]) return; Object.assign(scenes, m.SCENES); Object.assign(CLUES, m.NAMES.CLUES); Object.assign(ITEMS, m.NAMES.ITEMS); Object.assign(PLACES, m.NAMES.PLACES); Object.assign(SPEAKERS, m.NAMES.SPEAKERS); Object.assign(SPOKEN, m.NAMES.SPOKEN || {}); Object.assign(MORE, m.PICTURES || {});
    for (const id in m.SCENES) { const w = m.SCENES[id].words; if (w) { GUIDE[id] = w.GUIDE; RECAP[id] = w.RECAP; } }
  }));
}

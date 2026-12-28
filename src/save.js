// The journey so far, kept in this browser. Losing it is never fatal, so storage errors are ignored.
// { v, scene, x, y, scenes: { velaneri: {...}, house: {...} }, clues: [], items: [], journal, learned: {}, guide: {}, opening, company }
// company: whoever goes along with him, and where: { scene, x, y, yaw, mode, late }
// One journey for each browser. Where the browser keeps nothing at all, it is remembered until the tab is closed.
const KEY = 'koneru:save:v2', FIRST = 'koneru:velaneri:v1', SETTINGS = 'koneru:settings:v1';
const kept = {}; // what could not be put away
let shelf = ''; // #playtest and the labs keep their journeys and settings on shelves of their own
const read = name => { const key = shelf + name; try { return JSON.parse(key in kept ? kept[key] : localStorage.getItem(key)); } catch { return null; } };
const write = (name, v) => { const key = shelf + name, text = JSON.stringify(v); try { localStorage.setItem(key, text); delete kept[key]; } catch { kept[key] = text; } };
export const keeps = () => { try { localStorage.setItem('koneru:try', '1'); localStorage.removeItem('koneru:try'); return true; } catch { return false; } };
const isMap = v => !!v && typeof v === 'object' && !Array.isArray(v), words = v => Array.isArray(v) ? v.filter(q => typeof q === 'string') : [];
export const START = { scene: 'busstop', first: false }; // where a journey begins. first: Chapter I as it was released, for the tests
export const blank = () => ({ v: 2, scene: START.scene, x: null, y: null, scenes: {}, clues: [], items: [], journal: false, learned: {}, guide: {}, opening: false, company: null });

const LATER = { boat: 0, slab: 1, amma: 2, trail: 2, done: 2 };
// a save from the village-only build becomes a journey; the old one is left where it is
function carryOver(s) {
  const j = blank(), { x, y, ...velaneri } = s, far = LATER[s.step] || 0;
  Object.assign(j, { x, y, opening: true, learned: { move: true, talk: true, look: true, use: true, run: true }, clues: [...(far > 0 ? ['boat'] : []), ...(far > 1 ? ['cuts'] : [])] });
  j.scenes.velaneri = { ...velaneri, step: s.step === 'trail' || s.step === 'done' ? 'amma' : s.step };
  return j;
}
// Chapter I was made again. Somebody who was still in the middle of the old one begins the new one at the bus stop, and what they had is
// kept beside it, untouched. Anybody further on, in Chapter II or later, carries on where they were
const outgrown = s => !START.first && ['velaneri', 'house'].includes(s.scene) && !s.scenes.field && !s.scenes.courtyard;
function again(s) { if (!read(KEY + ':before')) write(KEY + ':before', s); return { ...blank(), opening: true, learned: isMap(s.learned) ? s.learned : {} }; }
export function load() {
  const s = read(KEY);
  if (isMap(s) && s.v === 2 && isMap(s.scenes) && !s.done && outgrown(s)) return again(s);
  if (isMap(s) && s.v === 2 && isMap(s.scenes)) {
    for (const id of Object.keys(s.scenes)) if (!isMap(s.scenes[id])) delete s.scenes[id]; else if (!isMap(s.scenes[id].met)) delete s.scenes[id].met;
    // journeys that stopped at the well, when the story went no further, go on from there: it is evening, and Amma is waiting
    const { velaneri, house } = s.scenes; if (velaneri && velaneri.step === 'done' && house && house.step === 'well') s.scenes.house = { ...house, step: 'lamp' };
    return { ...blank(), ...s, company: isMap(s.company) && typeof s.company.scene === 'string' ? s.company : null, clues: words(s.clues), items: words(s.items), learned: isMap(s.learned) ? s.learned : {}, guide: isMap(s.guide) ? Object.fromEntries(Object.entries(s.guide).filter(([, v]) => isMap(v))) : {} };
  }
  const first = read(FIRST);
  return first && typeof first.step === 'string' ? START.first ? carryOver(first) : again(first) : null;
}
export const save = s => write(KEY, s);
export const clear = () => { delete kept[shelf + KEY]; delete kept[shelf + FIRST]; try { localStorage.removeItem(shelf + KEY); localStorage.removeItem(shelf + FIRST); } catch { /* private mode */ } };
const FRESH = { hints: true, calm: false, large: false, gentle: false, sound: true, music: .7, effects: .8, voices: .9 };
export const settings = { ...FRESH, ...(isMap(read(SETTINGS)) ? read(SETTINGS) : {}) };
export const saveSettings = () => write(SETTINGS, settings);
export const setApart = (name = 'koneru:playtest:') => { shelf = name; Object.assign(settings, FRESH, isMap(read(SETTINGS)) ? read(SETTINGS) : {}); };
export const renew = () => { clear(); Object.assign(settings, FRESH); saveSettings(); }; // for the next first-time player: no journey, and everything as it comes

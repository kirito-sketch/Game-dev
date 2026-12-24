// The journey so far, kept in this browser. Losing it is never fatal, so storage errors are ignored.
// { v, scene, x, y, scenes: { velaneri: {...}, house: {...} }, clues: [], journal, learned: {}, opening }
const KEY = 'koneru:save:v2', FIRST = 'koneru:velaneri:v1', SETTINGS = 'koneru:settings:v1';
const read = key => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
const write = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* private mode */ } };
export const blank = () => ({ v: 2, scene: 'velaneri', x: null, y: null, scenes: {}, clues: [], journal: false, learned: {}, opening: false });

const LATER = { boat: 0, slab: 1, amma: 2, trail: 2, done: 2 };
// a save from the village-only build becomes a journey; the old one is left where it is
function carryOver(s) {
  const j = blank(), { x, y, ...velaneri } = s, far = LATER[s.step] || 0;
  Object.assign(j, { x, y, opening: true, learned: { move: true, talk: true, look: true, use: true, run: true }, clues: [...(far > 0 ? ['boat'] : []), ...(far > 1 ? ['cuts'] : [])] });
  j.scenes.velaneri = { ...velaneri, step: s.step === 'trail' || s.step === 'done' ? 'amma' : s.step };
  return j;
}
export function load() {
  const s = read(KEY);
  if (s && s.v === 2 && s.scenes && typeof s.scenes === 'object') {
    // journeys that stopped at the well, when the story went no further, go on from there: it is evening, and Amma is waiting
    const { velaneri, house } = s.scenes; if (velaneri && velaneri.step === 'done' && house && house.step === 'well') s.scenes.house = { ...house, step: 'lamp' };
    return { ...blank(), ...s, clues: Array.isArray(s.clues) ? s.clues : [], learned: s.learned || {} };
  }
  const first = read(FIRST);
  return first && typeof first.step === 'string' ? carryOver(first) : null;
}
export const save = s => write(KEY, s);
export const clear = () => { try { localStorage.removeItem(KEY); localStorage.removeItem(FIRST); } catch { /* private mode */ } };
export const settings = { hints: true, calm: false, large: false, sound: true, music: .7, effects: .8, voices: .9, ...(read(SETTINGS) || {}) };
export const saveSettings = () => write(SETTINGS, settings);

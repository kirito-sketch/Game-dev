// The game can be drawn in two ways: Classic, made wholly in code, and Illustrated, painted. One world, one journey, two sets of
// clothes. This file knows which one the player wants, which places have been painted, and what has been fetched for them. It holds
// nothing of the journey: the choice is kept by itself, and a save never mentions it. See docs/illustrated/ARCHITECTURE.md
import { release, unload } from './asset-loader.js';

export const CLASSIC = 'classic', ILLUSTRATED = 'illustrated', STYLES = [CLASSIC, ILLUSTRATED], FIRST = ILLUSTRATED; // FIRST: what somebody gets who has not chosen
// Each place is fetched, with its pictures, only when it is wanted. One has a painting of its own; the others share a set. `where`
// gives the place itself, or nothing if there is none by that name (yet), and is told to this file by main.js
let where = () => null;
export const know = f => { where = f; };
const FACES = { valley: () => import('./illustrated/valley.js').then(m => m.dress(trial)) }, shared = place => import('./illustrated/places.js').then(m => m.dress(place, trial));
export const isPainted = id => id in FACES || !!where(id);

// something painted that is being judged, handed to the places. See steps.js
let trial = null;
export const tryOut = t => { trial = t; };
const KEY = 'koneru:art-style:v1'; let unkept = null, shelf = '';
const read = () => { try { return localStorage.getItem(shelf + KEY) || unkept; } catch { return unkept; } };
let want = STYLES.includes(read()) ? read() : FIRST;
export const wanted = () => want;
export function choose(style) { want = STYLES.includes(style) ? style : FIRST; unkept = want; try { localStorage.setItem(shelf + KEY, want); } catch { /* it is remembered until the tab is closed */ } for (const f of listeners) f(); }
export const apart = name => { shelf = name; unkept = null; want = STYLES.includes(read()) ? read() : FIRST; };
export const plain = () => { want = CLASSIC; }; // the rooms for trying things are only in Classic. Nothing is remembered
const listeners = [];
export const onChange = f => { listeners.push(f); };

// what is known about each painted place: { state: 'loading' | 'ready' | 'failed', face, promise, at }
const known = new Map(), AGAIN = 20000; // after a failure it is tried again by itself, but not at once
export const stateOf = id => !isPainted(id) ? 'unpainted' : known.has(id) ? known.get(id).state : 'idle';
export const faceOf = id => { const k = known.get(id); return k && k.state === 'ready' ? k.face : null; };
// fetches a place. Always comes to an end, and never throws: look at stateOf afterwards. `again` tries at once after a failure
export function fetchPlace(id, again = false) {
  if (!isPainted(id)) return Promise.resolve(); const was = known.get(id);
  if (was && (was.state !== 'failed' || !again && performance.now() - was.at < AGAIN)) return was.promise;
  const k = { state: 'loading', face: null, at: performance.now() }; known.set(id, k);
  k.promise = (FACES[id] ? FACES[id]() : shared(where(id))).then(face => { if (known.get(id) !== k) { release(face.pack); return; } k.face = face; k.state = 'ready'; }).catch(e => { if (known.get(id) === k) { k.state = 'failed'; k.why = String(e && e.message || e); k.at = performance.now(); } });
  return k.promise;
}
// how a place is to be drawn: as asked, unless it has not been painted or its pictures could not be had
export const styleFor = id => want === ILLUSTRATED && isPainted(id) && stateOf(id) !== 'failed' ? ILLUSTRATED : CLASSIC;
// what is not needed any more goes: the pictures of every place but these
export function keepOnly(ids) { for (const [id, k] of known) if (!ids.includes(id) && k.state !== 'loading') { if (k.face) release(k.face.pack); known.delete(id); } }
export const forget = () => { known.clear(); unload(); };

// Help for the player. Two kinds, never both at once: small first-time notes about the controls, and, for whoever is
// looking for the way on, four steps from something in the place itself to a mark over it.
// Time is counted since he last got any further. Walking about does not count as getting further.
import { HINTS } from './data/interface.js';
import { GUIDE, WAITS } from './data/guidance.js';
import { settings } from './save.js';
const el = document.getElementById('hint'), button = document.getElementById('ask');
let touch = matchMedia('(hover: none) and (pointer: coarse)').matches, shown = null;
addEventListener('pointerdown', e => { touch = e.pointerType === 'touch'; }, true);
addEventListener('keydown', () => { touch = false; }, true);

// Four steps and a clock. The puzzle box and the diary use one of their own while they are open
export function ladder(at = WAITS, from = {}) {
  const l = {
    level: Math.max(0, Math.min(4, Math.floor(from.level) || 0)), t: Math.max(0, Number(from.t) || 0), tries: Math.max(0, Math.floor(from.tries) || 0),
    tick(dt, speak = true) { l.t += dt; if (!speak || (l.level < 4 ? l.t < at[l.level] : l.t < at[3] + 40)) return 0; if (l.level === 4) l.t = at[3]; return l.level = Math.min(4, l.level + 1); },
    ask() { l.level = Math.min(4, l.level + 1); l.t = Math.max(l.t, at[l.level - 1]); return l.level; }, // help that was asked for: one step on, never straight to the end
    tried(secs = 10) { l.tries++; if (l.level < 4) l.t += secs; },
    reset() { l.t = 0; l.level = 0; l.tries = 0; },
  };
  return l;
}

// book: { 'scene/key': { t, level, tries } }, kept with the journey, so a hint is not given twice over
export function makeGuide(learned, persist, book = {}) {
  let walked = 0, waited = 0, journalWait = 0, putWait = 0, key = null, now = null, calmFor = 0, last = null, same = 0, askWait = 0;
  const did = k => { if (k && !learned[k]) { learned[k] = true; persist(); } };
  const plan = () => { const [scene, id] = (key || '/').split('/'); return (GUIDE[scene] || {})[id] || null; };
  const keep = () => { if (now) book[key] = { t: Math.round(now.t), level: now.level, tries: now.tries }; };
  const g = {
    did, plan, get key() { return key; }, get level() { return now ? now.level : 0; }, get tries() { return now ? now.tries : 0; }, get t() { return now ? now.t : 0; },
    keep, // before a save
    tried(secs) { if (now) now.tried(secs); },
    progress() { if (now) { now.t = 0; now.level = 0; } }, // something found out, though the aim is the same
    touched(id) { same = id === last ? same + 1 : 0; last = id; if (same > 1 && now) now.tried(6); }, // the same thing over and over
    // where he is in the story: 'scene/key', or null while there is nothing to look for
    at(k) { if (k === key) return false; keep(); key = k; last = null; same = 0; now = plan() ? ladder(plan().at || WAITS, book[k]) : null; return true; },
    // state: { control, busy, speaking, moved, running, near, journal, carrying }. Returns a step to give, or 0
    update(dt, s) {
      let want = null, step = 0;
      const free = s.control && !s.busy;
      calmFor = !free || s.speaking ? 0 : calmFor + dt;
      if (now && settings.hints && free && !s.speaking) step = now.tick(dt, calmFor > 2.5);
      if (free) {
        waited += dt; walked += s.moved;
        if (walked > 1.6) did('move');
        if (s.running) did('run');
        if (!learned.move) want = waited > .7 ? 'move' : null;
        else if (s.near && !learned[s.near]) want = s.near;
        else if (s.carrying && !learned.put) want = (putWait += dt) > 5 ? 'put' : null;
        else if (s.journal && !learned.journal) want = (journalWait += dt) > 1.2 && journalWait < 14 ? 'journal' : null;
        else if (now && now.level && !learned.ask && !s.speaking) want = (askWait += dt) > 5 && askWait < 16 ? 'ask' : null;
        else if (!learned.run && learned.talk && walked > 14 && walked < 40) want = 'run';
      }
      show(settings.hints && !step && !s.helping ? want : null); button.hidden = !settings.hints || !now;
      return step;
    },
    ask() { if (!now || !settings.hints) return 0; did('ask'); calmFor = 0; return now.ask(); },
    hide() { show(null); button.hidden = true; },
  };
  return g;
}
function show(k) {
  const text = k ? HINTS[k][touch ? 1 : 0] : '';
  if (shown === text) return;
  shown = text; el.hidden = !text; if (text) el.textContent = text;
}

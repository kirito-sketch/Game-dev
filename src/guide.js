// First-time hints: one small line, only when it would help, gone for good once the thing has been done.
// Touch or keyboard wording follows whatever the player last used.
import { HINTS } from './data/interface.js';
import { settings } from './save.js';
const el = document.getElementById('hint');
let touch = matchMedia('(hover: none) and (pointer: coarse)').matches, shown = null;
addEventListener('pointerdown', e => { touch = e.pointerType === 'touch'; }, true);
addEventListener('keydown', () => { touch = false; }, true);

export function makeGuide(learned, persist) {
  let walked = 0, waited = 0, journalWait = 0;
  const did = k => { if (k && !learned[k]) { learned[k] = true; persist(); } };
  return {
    did,
    // state: { control, busy, moved, running, near, journal }
    update(dt, s) {
      let want = null;
      if (s.control && !s.busy) {
        waited += dt; walked += s.moved;
        if (walked > 1.6) did('move');
        if (s.running) did('run');
        if (!learned.move) want = waited > .7 ? 'move' : null;
        else if (s.near && !learned[s.near]) want = s.near;
        else if (s.journal && !learned.journal) want = (journalWait += dt) > 1.2 && journalWait < 14 ? 'journal' : null;
        else if (!learned.run && learned.talk && walked > 14 && walked < 40) want = 'run';
      }
      show(settings.hints ? want : null);
    },
    hide: () => show(null),
  };
}
function show(k) {
  const text = k ? HINTS[k][touch ? 1 : 0] : '';
  if (shown === text) return;
  shown = text; el.hidden = !text; if (text) el.textContent = text;
}

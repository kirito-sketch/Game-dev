// What the game wears, approved in December 2026: quieter painting, light that leads, people who stand out, Vinay a tenth larger, no
// dither, a camera that leaves him room, and the place heard before the music. The films keep to AS_FILMED.
import { AS_FILMED } from '../look.js';
import { ART } from './paint.js';
import { clear } from './people.js';
import { steady } from './cameras.js';
import { ambience } from './mixes.js';

// what a place is built in
export const PAINTED = { id: 'play ', fine: 1, grain: .22, dither: false, art: ART, light: true };
const people = Array.from({ length: 9 }, (_, k) => clear({ scale: 1.1, night: k / 8 })), drive = steady(() => melt()), mix = ambience();
// night: from 0, by day, to 1, in the dark
export const lookFor = (mode, night) => mode === 'film' ? AS_FILMED : { ...AS_FILMED, ...PAINTED, ...(mode === 'play' && { clear: people[Math.round(night * 8)], drive, mix }) };

// one picture melts into the next: what is on the page now is laid over it and let go
export function melt(ms = 0) {
  const stage = document.getElementById('stage'), over = document.createElement('div'); over.className = 'melt'; if (ms) over.style.transitionDuration = ms + 'ms';
  for (const c of stage.querySelectorAll('canvas')) { if (c.closest('.melt') || c.style.visibility === 'hidden') continue; const d = document.createElement('canvas'); d.width = c.width; d.height = c.height; d.style.cssText = c.style.cssText + ';position:absolute;image-rendering:pixelated'; if (!c.style.top) d.style.top = 0; d.getContext('2d').drawImage(c, 0, 0); over.append(d); }
  stage.append(over); requestAnimationFrame(() => requestAnimationFrame(() => over.classList.add('gone'))); setTimeout(() => over.remove(), ms ? ms + 60 : 520);
}

// Where the art style is chosen: two pictures of one place, side by side, and a short word on the screen when it changes.
// The pictures are real screenshots (tools/thumbnails.mjs), fetched the first time a menu that shows them is opened.
import { ART_STYLE as T, NOTICES } from '../data/presentation.js';
import { STYLES, wanted, onChange } from './art-style.js';
const make = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

// choose(style): what a click or an arrow key does. state(): a key in ART_STYLE for the line underneath, or null
export function makeSelector(host, { choose, state }) {
  const inputs = {}, note = make('p', { className: 'style-note' }), row = make('div', { className: 'styles' }); note.setAttribute('aria-live', 'polite');
  for (const s of STYLES) {
    const input = inputs[s] = make('input', { type: 'radio', name: 'style-' + host.id, value: s }), [name, about] = T[s];
    input.addEventListener('click', () => choose(s)); // the arrow keys count as a click, and so does choosing it again to have another try
    const mark = make('i'); mark.setAttribute('aria-hidden', 'true');
    row.append(make('label', { className: 'style-card' }, input, make('img', { alt: '', width: 256, height: 160 }), make('span', { className: 'style-words' }, make('b', {}, mark, name), make('small', { textContent: about }))));
  }
  row.setAttribute('role', 'radiogroup'); row.setAttribute('aria-label', T.title); host.append(row, note);
  const sync = () => { const said = state(); for (const s of STYLES) inputs[s].checked = s === wanted(); note.textContent = said ? T[said] : T.anytime; };
  onChange(sync); return {
    sync, first: () => inputs[wanted()],
    open() { for (const img of row.querySelectorAll('img')) if (!img.src) { const s = img.previousSibling.value, el = document.getElementById('art'), url = `assets/illustrated/ui/${s}.png`; img.src = el ? JSON.parse(el.textContent)[url] || url : url; } sync(); },
  };
}

// one short line at the top of the screen, for about two seconds, or a little longer if there is more to read
let timer = 0, clock = 0;
export function notice(key) {
  const el = document.getElementById('edition'), text = NOTICES[key]; clearTimeout(timer); clearTimeout(clock); el.hidden = true; el.textContent = text; el.dataset.key = key;
  clock = setTimeout(() => { el.hidden = false; }, 0); timer = setTimeout(() => { el.hidden = true; }, text.length > 30 ? 4200 : 2000);
}

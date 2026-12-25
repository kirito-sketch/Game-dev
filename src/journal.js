// Raghava's diary, with what Vinay has found written in the back. It appears once Vinay has been given it.
import { CLUES, ITEMS, TITLE, EMPTY } from './data/journal.js';
import { drawPicture } from './pictures.js';
const $ = id => document.getElementById(id), button = $('journal'), view = $('journal-view');
$('journal-title').textContent = TITLE;
export function showJournalButton(on, fresh) { button.hidden = !on; button.classList.toggle('fresh', !!(on && fresh)); }
export function openJournal(clues, items = []) {
  const bag = $('journal-bag'), kept = items.filter(id => ITEMS[id]); bag.replaceChildren(); bag.hidden = !kept.length; // what he carries for good
  for (const id of kept) { const s = document.createElement('span'), c = document.createElement('canvas'), b = document.createElement('b'); c.setAttribute('aria-hidden', 'true'); drawPicture(c, ITEMS[id][0]); b.textContent = ITEMS[id][1]; s.append(c, b); bag.append(s); }
  const list = $('journal-list'); list.replaceChildren();
  const mine = Object.keys(CLUES).filter(id => clues.includes(id));
  if (!mine.length) { const p = document.createElement('p'); p.textContent = EMPTY; list.append(p); }
  for (const id of mine) {
    const [kind, title, text] = CLUES[id], li = document.createElement('li'), c = document.createElement('canvas'), h = document.createElement('h3'), p = document.createElement('p');
    c.setAttribute('aria-hidden', 'true'); drawPicture(c, kind); h.textContent = title; p.textContent = text; li.append(c, h, p); list.append(li);
  }
  button.classList.remove('fresh'); view.showModal(); view.scrollTop = 0;
}

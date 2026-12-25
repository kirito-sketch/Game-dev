// After the last picture: the name, the end, who made it, and where to go from there. Built here so that the page itself gives nothing away.
import { TITLE, CREDITS, BUTTONS } from './data/ending.js';
import { calm } from './calm.js';
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
let box = null, off = [];
export const closeFinale = () => { off.forEach(clearTimeout); off = []; if (box) box.remove(); box = null; };
// act: { restored, again, menu }. credits: true starts at the names; still, for Reduced Motion, shows them as a page to scroll
export function openFinale(act, { credits = false } = {}) {
  closeFinale(); const still = calm.matches; box = el('section', still ? 'still' : ''); box.id = 'finale'; box.setAttribute('aria-label', TITLE.join(', '));
  const name = el('div', 'name'), roll = el('div', 'roll'), list = el('div', 'list'), nav = el('nav'); name.append(el('h2', '', TITLE[0]), el('p', '', TITLE[1]), el('strong', '', TITLE[2])); roll.tabIndex = still ? 0 : -1;
  for (const [role, who] of CREDITS) { const part = el('section'); if (role) part.append(el('h3', '', role)); for (const w of who) part.append(el('p', '', w)); list.append(part); } roll.append(list);
  const button = (id, fn) => { const b = el('button', '', BUTTONS[id]); b.type = 'button'; b.id = 'finale-' + id; b.addEventListener('click', fn); return b; };
  const skip = button('skip', () => stage(at === 'name' ? 'roll' : 'done')); skip.classList.add('frame');
  nav.append(button('restored', () => { closeFinale(); act.restored(); }), button('again', () => { closeFinale(); act.again(); }), button('credits', () => stage('roll')), button('menu', () => { closeFinale(); act.menu(); }));
  let at = ''; function stage(to) { at = to; off.forEach(clearTimeout); off = []; box.dataset.at = to; skip.hidden = to === 'done'; nav.hidden = !(to === 'done' || still && to === 'roll'); if (to === 'name') off.push(setTimeout(() => stage('roll'), 7000)); if (to === 'roll' && !still) off.push(setTimeout(() => stage('done'), 48000)); if (to === 'done' || still && to === 'roll') nav.querySelector('button').focus({ preventScroll: true }); else skip.focus({ preventScroll: true }); }
  box.append(name, roll, nav, skip); box.addEventListener('keydown', e => { if (e.code === 'Escape' && !skip.hidden) { e.preventDefault(); skip.click(); } const step = { ArrowDown: 1, KeyS: 1, ArrowUp: -1, KeyW: -1 }[e.code], b = [...nav.querySelectorAll('button')], k = b.indexOf(document.activeElement); if (step && k >= 0) { e.preventDefault(); b[(k + step + b.length) % b.length].focus(); } });
  document.body.append(box); stage(credits ? 'roll' : 'name'); return box;
}

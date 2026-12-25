// The panel at the side of a lab. Only the labs load it, so it brings its own style.
import { PANEL, NAMES } from '../data/lab.js';
const CSS = `#lab { position: fixed; top: 84px; right: var(--side); width: 262px; max-height: calc(100vh - 120px); overflow: auto; padding: 12px 14px 14px; font-size: 16px; z-index: 4; }
#lab nav { flex-wrap: wrap; } #lab.shut { width: auto; padding: 4px 8px; } #lab.shut > :not(nav), #lab.shut nav > :not(#lab-fold) { display: none; } #lab nav > :last-child { margin-left: auto; } #lab button { font: inherit; color: var(--ink); background: var(--light); border: 0; padding: 4px 8px 5px; margin: 0 0 5px; cursor: pointer; text-align: left; box-shadow: inset 0 0 0 2px var(--shade); }
#lab .all { display: block; width: 100%; } #lab button:hover, #lab button:focus-visible { background: var(--gold); } #lab button[aria-current=page] { background: var(--ink); color: var(--light); } #lab p { margin: 0 0 9px; color: var(--soft); line-height: 1.15; } #lab nav { display: flex; gap: 5px; margin-bottom: 6px; clear: both; }
#lab h2 { font-size: 17px; margin: 9px 0 5px; font-weight: 400; color: var(--rust); } #lab ol, #lab dl { margin: 0; padding: 0; list-style: none; line-height: 1.2; } #lab li { padding-left: 20px; position: relative; margin-bottom: 1px; } #lab li::before { content: ""; position: absolute; left: 2px; top: 5px; width: 8px; height: 8px; box-shadow: inset 0 0 0 2px var(--soft); } #lab li.yes::before { background: var(--rust); box-shadow: none; }
#lab dl { display: grid; grid-template-columns: auto auto; justify-content: space-between; gap: 1px 12px; } #lab dd { margin: 0; color: var(--rust); }`;
export function makePanel({ here, story, go, reset, leave, back }) {
  const style = document.createElement('style'); style.textContent = CSS; document.head.append(style); const el = document.createElement('aside'); el.id = 'lab'; el.className = 'frame'; el.setAttribute('aria-label', PANEL.unfold); document.body.append(el);
  const make = (tag, text, more = {}) => Object.assign(document.createElement(tag), { textContent: text, ...more }), button = (text, act, cls = 'all') => make('button', text, { type: 'button', className: cls, onclick: () => { act(); back(); draw(); } });
  let was = ''; const fold = button(PANEL.fold, () => { fold.textContent = el.classList.toggle('shut') ? PANEL.unfold : PANEL.fold; }, ''); fold.id = 'lab-fold';
  function draw() {
    const s = story(); if (!s || !s.panel) return; const p = s.panel(), key = JSON.stringify([here(), p.buttons.map(b => b.text), p.steps, p.read]); if (key === was) return; was = key;
    const nav = document.createElement('nav'); for (const id in NAMES) { const b = button(NAMES[id], () => go(id), ''); if (id === here()) b.setAttribute('aria-current', 'page'); nav.append(b); } nav.append(fold);
    const list = document.createElement('dl'); for (const [a, b] of p.read) list.append(make('dt', a), make('dd', b)); const steps = document.createElement('ol'); for (const [text, yes] of p.steps || []) steps.append(make('li', text, { className: yes ? 'yes' : '' }));
    const at = document.activeElement && el.contains(document.activeElement) ? document.activeElement.textContent : null;
    el.replaceChildren(nav, make('p', PANEL.note), ...p.buttons.map(b => button(b.text, b.act)), ...(p.steps ? [make('h2', PANEL.tries), steps] : []), make('h2', PANEL.now), list, make('h2', ''), button(PANEL.reset, reset), button(PANEL.leave, leave));
    if (at) { const b = [...el.querySelectorAll('button')].find(q => q.textContent === at); if (b) b.focus(); }
  }
  setInterval(draw, 250); draw(); return { draw, el };
}

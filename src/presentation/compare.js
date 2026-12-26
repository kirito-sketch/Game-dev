// #compare: one game, drawn twice in every frame, with a line to drag between the two. There is one Vinay, one camera, one clock
// and one puzzle; only the drawing is done again. It has a save of its own and is fetched only when asked for.
// See docs/illustrated/COMPARE.md
import { COMPARE as T } from '../data/presentation.js';
const make = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
export const STATE = { step: 'cross', met: { came: 1 } }, SPOTS = { bank: [-.4, 5.2, -1.2], bridge: [0, -.4, -1.57], door: [-.6, -7.6, -1.4] };

// a second sheet, laid over the game's own and cut off at the line
export function secondSheet() {
  const canvas = make('canvas'), riders = [0, 1].map(() => make('canvas', { className: 'rider' })), hold = make('div', { id: 'compare-left' }, canvas, ...riders);
  document.getElementById('stage').append(hold); return { canvas, ctx: canvas.getContext('2d'), riders, hold };
}
export function startCompare({ sheet, player, moveTo, back, leave }) {
  let at = 50, hidden = false;
  const line = make('button', { id: 'compare-line', type: 'button' }, make('i')), bar = make('div', { id: 'compare-bar' }), left = make('b', { className: 'compare-name', textContent: T.left }), right = make('b', { className: 'compare-name', textContent: T.right }), said = make('p', { id: 'compare-said' });
  line.setAttribute('role', 'slider'); line.setAttribute('aria-label', T.divider); line.setAttribute('aria-valuemin', 0); line.setAttribute('aria-valuemax', 100); left.id = 'compare-a'; right.id = 'compare-b'; said.setAttribute('role', 'status'); said.hidden = true;
  function set(v) { at = Math.max(0, Math.min(100, v)); sheet.hold.style.clipPath = `inset(0 ${100 - at}% 0 0)`; line.style.left = at + '%'; line.setAttribute('aria-valuenow', Math.round(at)); left.style.opacity = at < 12 ? 0 : 1; right.style.opacity = at > 88 ? 0 : 1; }
  const button = (text, act) => { const b = make('button', { type: 'button', textContent: text }); b.addEventListener('click', () => { act(); back(); }); bar.append(b); return b; };
  for (const [id, spot] of Object.entries(SPOTS)) button(T.spots[id], () => moveTo(...spot)); button(T.turn, () => { player().yaw += Math.PI / 2; }); button(T.hide, () => hide(true)); button(T.leave, leave);
  let timer = 0; function hide(on) { hidden = on; document.body.classList.toggle('bare', on); clearTimeout(timer); said.hidden = !on; if (on) { said.textContent = T.back; timer = setTimeout(() => { said.hidden = true; }, 1600); } }
  line.addEventListener('pointerdown', e => { line.setPointerCapture(e.pointerId); e.preventDefault(); line.focus({ preventScroll: true }); });
  line.addEventListener('pointermove', e => { if (line.hasPointerCapture(e.pointerId)) set(e.clientX / innerWidth * 100); });
  line.addEventListener('keydown', e => { const v = { ArrowLeft: at - (e.shiftKey ? 10 : 2), ArrowRight: at + (e.shiftKey ? 10 : 2), Home: 0, End: 100 }[e.key]; if (v === undefined) return; e.preventDefault(); e.stopPropagation(); set(v); });
  addEventListener('keydown', e => { if (e.code === 'KeyC' && !e.repeat && !e.ctrlKey && !e.metaKey) { hide(!hidden); back(); } });
  document.body.dataset.compare = '1'; document.body.append(left, right, line, bar, said); set(50);
  return { set, hide, get at() { return at; }, get hidden() { return hidden; } };
}
// while the paintings are on their way, and if they never come
export function waiting(failed, again) {
  let el = document.getElementById('compare-wait'); if (el) el.remove(); if (failed === null) return;
  el = make('div', { id: 'compare-wait' }, make('p', { textContent: failed ? T.failed : T.waiting })); el.setAttribute('role', 'status');
  if (failed) { const b = make('button', { type: 'button', className: 'frame', textContent: T.again }); b.addEventListener('click', again); el.append(b); } document.body.append(el);
}

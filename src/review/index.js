// #visualreview: two places, and every change on its own switch. Fetched only when asked for, with settings and a journey of its own.
import { LOOK } from '../look.js';
import * as R from '../renderer.js';
import { settings, saveSettings } from '../save.js';
import { ART, LIGHT } from './paint.js';
import { clear } from './clear.js';
import { stable, wide, follow } from './cameras.js';
import { ambience, minimal } from './mixes.js';
import { REVIEW as W } from '../data/review.js';

const STARTS = {
  velaneri: { state: { step: 'basin', met: { came: 1, kavya: 1 } }, at: [1.2, 2.4] },
  valley: { state: { step: 'compass', met: { came: 1 } }, at: [.2, 7.2] },
};
const BEFORE = { art: 'old', camera: 'old', audio: 'full', light: false, clear: false, larger: false, dither: true, moving: true };
const AFTER = { art: 'new', camera: 'wide', audio: 'ambience', light: true, clear: true, larger: true, dither: false, moving: true };
const CSS = `#review { position: fixed; top: 78px; right: var(--side); width: 268px; max-height: calc(100vh - 100px); overflow: auto; padding: 11px 13px 12px; font-size: 16px; z-index: 4; }
#review.shut { width: auto; padding: 4px 8px; } #review.shut > :not(#review-fold) { display: none; } #review-fold { float: right; } #review button { font: inherit; color: var(--ink); background: var(--light); border: 0; padding: 3px 8px 4px; margin: 0 4px 4px 0; cursor: pointer; text-align: left; box-shadow: inset 0 0 0 2px var(--shade); }
#review button:hover, #review button:focus-visible { background: var(--gold); } #review button[aria-pressed=true] { background: var(--ink); color: var(--light); } #review h2 { font-size: 16px; font-weight: 400; margin: 7px 0 4px; color: var(--rust); } #review p { margin: 0 0 4px; color: var(--soft); line-height: 1.15; }
#stage.grey { filter: grayscale(1); } .melt { position: absolute; inset: 0; pointer-events: none; opacity: 1; transition: opacity .38s linear; z-index: 2; } .melt.gone { opacity: 0; } .melt canvas { visibility: inherit; }`;

export function startReview(game) {
  const now = { ...AFTER }, built = {}; let place = 'valley', mixes = null;
  const style = document.createElement('style'); style.textContent = CSS; document.head.append(style); const stage = document.getElementById('stage');
  // one picture melts into the next: what is on the page now is laid over it and let go
  function melt() {
    const over = document.createElement('div'); over.className = 'melt'; for (const c of stage.querySelectorAll('canvas')) { if (c.closest('.melt') || c.style.visibility === 'hidden') continue; const d = document.createElement('canvas'); d.width = c.width; d.height = c.height; d.style.cssText = c.style.cssText + ';position:absolute;image-rendering:pixelated'; if (!c.style.top) d.style.top = 0; d.getContext('2d').drawImage(c, 0, 0); over.append(d); }
    stage.append(over); requestAnimationFrame(() => requestAnimationFrame(() => over.classList.add('gone'))); setTimeout(() => over.remove(), 520);
  }
  const CAMERAS = { old: null, stable, wide, follow }, MIXES = { full: null, ambience, minimal };
  const looks = () => [now.art, now.light, now.dither].join('-'), key = () => place + ' ' + looks();
  let drove = '', heard = '';
  function set() { // everything the game reads, from the switches as they stand
    LOOK.id = looks() + ' '; LOOK.art = now.art === 'new' ? ART : null; LOOK.grain = LOOK.art ? .22 : 1; LOOK.light = now.light ? LIGHT : null; LOOK.hold = !now.moving; R.setDither(now.dither);
    LOOK.clear = now.clear || now.larger ? withScale() : null; if (drove !== now.camera) { drove = now.camera; LOOK.drive = CAMERAS[drove] ? CAMERAS[drove](melt) : null; } if (heard !== now.audio) { heard = now.audio; mixes = LOOK.mix = MIXES[heard] ? MIXES[heard]() : null; }
  }
  let people = '', kept = null; function withScale() { const night = place === 'valley', id = `${now.clear} ${now.larger} ${night}`; if (id !== people) { people = id; kept = clear({ scale: now.larger ? 1.1 : 1, plain: !now.clear, night }); } return kept; }
  function build() { for (const k in game.opened) delete game.opened[k]; if (built[key()]) game.opened[place] = built[key()]; }
  const keep = () => { built[key()] = game.opened[place]; const all = Object.keys(built); if (all.length > 6) delete built[all.find(k => k !== key())]; };
  function change(what) {
    const was = looks(); Object.assign(now, what); set(); if (looks() !== was) { build(); game.swap(); keep(); } draw(); game.back();
  }
  function go(id) { place = id; set(); build(); game.go(id, structuredClone(STARTS[id].state), STARTS[id].at); keep(); draw(); game.back(); }

  /* the panel */
  const el = document.createElement('aside'); el.id = 'review'; el.className = 'frame'; el.setAttribute('aria-label', W.title); document.body.append(el);
  const button = (text, act, on = null) => { const b = Object.assign(document.createElement('button'), { type: 'button', textContent: text, onclick: act }); if (on != null) b.setAttribute('aria-pressed', on); return b; }, head = t => Object.assign(document.createElement('h2'), { textContent: t });
  const row = (...all) => { const d = document.createElement('div'); d.append(...all); return d; }, music = Object.assign(document.createElement('p'), { id: 'review-music' });
  const fold = button(W.fold, () => { fold.textContent = el.classList.toggle('shut') ? W.unfold : W.fold; game.back(); }); fold.id = 'review-fold';
  const same = set => Object.keys(set).every(k => now[k] === set[k]), choice = name => row(...Object.entries(W[name]).map(([id, text]) => button(text, () => change({ [name]: id }), now[name] === id)));
  const flip = { calm: () => { settings.calm = !settings.calm; saveSettings(); game.dress(); draw(); game.back(); }, grey: () => { stage.classList.toggle('grey'); draw(); game.back(); } }, state = k => k === 'calm' ? settings.calm : k === 'grey' ? stage.classList.contains('grey') : now[k];
  function draw() {
    const at = el.contains(document.activeElement) ? document.activeElement.textContent : null;
    el.replaceChildren(fold, Object.assign(document.createElement('p'), { textContent: W.note }), head(W.groups.place), row(...Object.entries(W.places).map(([id, text]) => button(text, () => go(id), id === place))),
      head(W.groups.all), row(button(W.sets.before, () => change(BEFORE), same(BEFORE)), button(W.sets.after, () => change(AFTER), same(AFTER))), head(W.groups.art), choice('art'), head(W.groups.camera), choice('camera'), head(W.groups.audio), choice('audio'), music,
      head(W.groups.switches), row(...Object.entries(W.switches).map(([k, text]) => button(text, flip[k] || (() => change({ [k]: !now[k] })), state(k)))), row(button(W.again, () => go(place)), ...(self.onlyReview ? [] : [button(W.leave, game.leave)]))); tell();
    if (at) { const b = [...el.querySelectorAll('button')].find(q => q.textContent === at); if (b) b.focus({ preventScroll: true }); }
  }
  const tell = () => { const t = !mixes ? W.sound.always : mixes.playing ? W.sound.playing : mixes.wait === Infinity ? W.sound.none : W.sound.waiting; if (music.textContent !== t) music.textContent = t; }; setInterval(tell, 400);
  const asked = new URLSearchParams(location.search), wanted = asked.get('place'); if (W.places[wanted]) place = wanted; if (asked.get('set') === 'before') Object.assign(now, BEFORE); set(); go(place); // ?place=velaneri&set=before#visualreview
  return { again: () => go(place), change, go, now, get place() { return place; }, draw };
}

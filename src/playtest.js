// #playtest: counts what a first-time player does, for whoever is watching. Loaded only when that is in the address.
// Everything stays in this browser until it is deleted. No name, no typing, no place on the screen, nothing sent.
import { observer } from './playtest-count.js';
import { listenWith } from './notes.js';
import { renew } from './save.js';
import { INTRO, HOW, BUTTONS, DELETE, NONE, FULL, ROWS, TABLES, COLUMNS, SURI, FILMS, HOWS } from './data/playtest.js';

const KEY = 'koneru:playtest:sessions', RUNNING = 'koneru:playtest:running';
const make = (tag, text, more = {}) => Object.assign(document.createElement(tag), text == null ? {} : { textContent: text }, more);
const clock = s => { s = Math.round(s); return s < 60 ? s + ' s' : Math.floor(s / 60) + ' min ' + String(s % 60).padStart(2, '0'); };
const round = v => typeof v === 'number' ? Math.round(v * 10) / 10 : v && typeof v === 'object' ? Array.isArray(v) ? v.map(round) : Object.fromEntries(Object.entries(v).map(([k, q]) => [k, round(q)])) : v;

export function startPlaytest(game) { // game: { state(), show(dialog), title(), fresh(), ask(title, text) }
  let all = [], watch = null, kept = true, since = 0;
  try { const v = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(v)) all = v.filter(s => s && s.v === 1 && Number.isFinite(s.id)); } catch { /* begin again */ }
  const keep = () => { since = 0; try { localStorage.setItem(KEY, JSON.stringify(round(all))); kept = true; } catch { kept = false; } };
  const mark = id => { try { if (id) sessionStorage.setItem(RUNNING, id); else sessionStorage.removeItem(RUNNING); } catch { /* it will not go on after a reload */ } };

  const style = make('style', '#playtest { width: min(760px, calc(100vw - 24px)); } #playtest h3 { font-weight: 400; margin: 18px 0 4px; } #playtest table { width: 100%; border-collapse: collapse; } #playtest th { font-weight: 400; text-align: left; color: var(--soft); } #playtest td, #playtest th { padding: 3px 10px 3px 0; vertical-align: top; } #playtest td + td, #playtest th + th { text-align: right; } #playtest select { font: inherit; color: inherit; background: var(--paper); min-height: 40px; max-width: 100%; }');
  const view = make('dialog', null, { id: 'playtest', className: 'frame' }), end = make('button', BUTTONS.end, { id: 'playtest-end', type: 'button', hidden: true });
  view.setAttribute('aria-labelledby', 'playtest-title'); document.head.append(style); document.body.append(view); document.getElementById('title-menu').append(end);
  const button = (id, fn, off) => { const b = make('button', BUTTONS[id], { type: 'button', id: 'playtest-' + id, disabled: !!off }); b.addEventListener('click', fn); return b; };
  const fill = (...parts) => { view.replaceChildren(...parts.filter(Boolean)); if (!view.open) game.show(view); view.scrollTop = 0; };
  const table = (rows, head) => { const t = make('table'); if (head) { const r = t.insertRow(); head.forEach(h => r.append(make('th', h))); } for (const q of rows) { const r = t.insertRow(); q.forEach(c => { r.insertCell().textContent = c; }); } return t; };
  const row = (...b) => { const r = make('div', null, { className: 'row' }); r.append(...b.filter(Boolean)); return r; };

  const go = s => { watch = observer(s); mark(s.id); listenWith(watch.event); end.hidden = false; };
  function begin() {
    renew(); const s = observer.blank(all.reduce((n, q) => Math.max(n, q.id), 0) + 1); all.push(s); go(s); keep(); view.close(); game.fresh();
  }
  function finish() {
    if (!watch) return; const s = watch.s; watch.event('ended'); s.ended = new Date().toISOString(); keep(); mark(null); listenWith(null); watch = null; end.hidden = true; game.title(); results(s.id);
  }
  function intro() { fill(make('h2', INTRO[0], { id: 'playtest-title' }), make('p', INTRO[1]), make('p', HOW, { className: 'keys' }), row(button('start', begin), button('results', () => results(), !all.length), button('leave', leave))); }
  const leave = () => { mark(null); location.hash = ''; }; // the page then opens again as the ordinary game

  function results(id) {
    const s = all.find(q => q.id === id) || all[all.length - 1]; if (!s) return intro();
    const pick = make('select', null, { id: 'playtest-pick' }); pick.setAttribute('aria-label', BUTTONS.results); for (const q of all) pick.append(new Option(`${q.id}. ${new Date(q.started).toLocaleString()}`, q.id, false, q === s)); pick.addEventListener('change', () => results(+pick.value));
    const sum = [['active', clock(s.active)], ['idle', clock(s.idle)], ['stuck', clock(s.stuck)], ['longest', clock(s.longest.secs) + (s.longest.objective ? ', ' + s.longest.objective : '')], ['films', clock(s.films)], ['menus', clock(s.menus)], ['tries', s.tries], ['auto', s.auto], ['asked', s.asked], ['talks', Object.values(s.talks).reduce((n, v) => n + v, 0)], ['journal', s.journal], ['suri', SURI[s.suri]], ['last', s.last || '-'], ['reached', s.reached ? 'Yes' : 'No'], ['begun', s.begun], ['again', s.again]];
    const cols = ['secs', 'stuck', 'tries', 'auto', 'asked'], lines = m => Object.entries(m).map(([k, v]) => [k, ...cols.map(c => c === 'secs' || c === 'stuck' ? clock(v[c]) : v[c])]), many = k => table(lines(s[k]), [TABLES[k], ...cols.map(c => COLUMNS[c])]);
    fill(make('h2', INTRO[0], { id: 'playtest-title' }), kept ? null : make('p', FULL), pick, table(sum.map(([k, v]) => [ROWS[k], v])),
      make('h3', TABLES.objectives), many('objectives'), make('h3', TABLES.scenes), many('scenes'), make('h3', TABLES.steps), many('steps'),
      make('h3', TABLES.talks), table(Object.entries(s.talks)), make('h3', TABLES.films), table(s.cinematics.map(f => [FILMS[f.film], `${HOWS[f.how]}, ${clock(f.secs)} of ${clock(f.of)}`])),
      row(button('json', () => file(s, 'json')), button('csv', () => file(s, 'csv')), button('remove', () => remove(s), watch && watch.s === s)), row(button('start', begin), button('leave', leave)));
  }
  async function remove(s) {
    const yes = document.getElementById('confirm-yes'), was = yes.textContent; yes.textContent = DELETE[2]; view.close(); const sure = await game.ask(...DELETE); yes.textContent = was; if (sure) { all = all.filter(q => q !== s); keep(); } if (all.length) results(s.id); else intro(); }
  function file(s, kind) {
    const text = kind === 'json' ? JSON.stringify(round(s), null, 2) : asCsv(round(s)), url = URL.createObjectURL(new Blob([text], { type: kind === 'json' ? 'application/json' : 'text/csv' }));
    make('a', '', { href: url, download: `koneru-playtest-${s.id}.${kind}` }).click(); setTimeout(() => URL.revokeObjectURL(url), 5000);
  }

  view.addEventListener('cancel', e => e.preventDefault()); // Escape would leave the title with no way to start
  end.addEventListener('click', finish);
  addEventListener('keydown', e => { if (e.code !== 'F9' || e.repeat) return; e.preventDefault(); if (watch) { for (const d of document.querySelectorAll('dialog[open]')) d.close(); finish(); } else if (!view.open) results(); });
  for (const k of ['keydown', 'pointerdown', 'pointermove']) addEventListener(k, () => { if (watch) watch.awake(); }, true);
  addEventListener('pagehide', keep); document.addEventListener('visibilitychange', () => { if (document.hidden) keep(); });

  let running = 0; try { running = +sessionStorage.getItem(RUNNING); } catch { /* none */ }
  const on = all.find(q => q.id === running && !q.ended);
  if (on) { go(on); watch.event('reopened'); } else intro();
  return { tick(dt) { if (!watch || document.hidden) return; watch.tick(Math.min(1, dt), game.state()); if ((since += dt) > 3) keep(); }, get session() { return watch && watch.s; } };
}

// one line for every number, so any spreadsheet can sort it: session, group, item, measure, value
export function asCsv(s) {
  const q = v => { const t = String(v ?? ''); return /[",\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; }, out = [['session', 'group', 'item', 'measure', 'value']], add = (...r) => out.push([s.id, ...r]);
  for (const [k, v] of Object.entries(s)) {
    if (k === 'id' || k === 'v') continue;
    if (k === 'longest') { add('session', '', 'longest', v.secs); add('session', '', 'longest objective', v.objective); }
    else if (k === 'talks') for (const [who, n] of Object.entries(v)) add('talks', who, 'times', n);
    else if (k === 'cinematics') v.forEach((f, n) => { for (const m of ['how', 'secs', 'of']) add('cinematics', `${n + 1} ${f.film}`, m, f[m]); });
    else if (v && typeof v === 'object') for (const [item, m] of Object.entries(v)) for (const [n, w] of Object.entries(m)) add(k, item, n, w);
    else add('session', '', k, v);
  }
  return out.map(r => r.map(q).join(',')).join('\r\n') + '\r\n';
}

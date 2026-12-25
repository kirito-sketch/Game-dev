// The dispatch desk: tonight's sheet, three papers on a spike, and who signed them. The board is desk.js; the words are in data.
import { openDesk, write, sheetOf } from './desk.js';
import { px } from './closeup.js';
import { cue } from './audio.js';
import { PERMIT as D } from './data/yard-dialogue.js';
const HAND = [[0, 9], [3, 1], [8, 1], [11, 5], [7, 10], [1, 10], [-2, 6], [4, 3], [13, 8], [16, 5], [19, 9], [23, 5], [26, 10], [31, 7], [40, 8]];
function signature(g, x, y, c) { for (let k = 1; k < HAND.length; k++) { const [a, b] = HAND[k - 1], [p, q] = HAND[k], n = Math.max(Math.abs(p - a), Math.abs(q - b), 1); for (let i = 0; i <= n; i++) px(g, Math.round(x + a + (p - a) * i / n), Math.round(y + b + (q - b) * i / n), 1, 1, c); } }
export function openPermit({ matched, book, booked, onMatch, solved, left }) {
  let open = matched ? 1 : -1, done = false, U = null, dated = false; const found = () => open === 1;
  const help = { at: D.help.at, get say() { return found() ? D.helpSign : D.help.say; } };
  const pick = k => { cue('paper-turn'); open = k; U.say(D.spike[k][2]); if (k === 1) { cue('pencil'); onMatch(); } else U.tried(5); }, sign = () => { done = true; cue('align'); U.say(D.sign); solved(); };
  openDesk({ title: D.title, note: matched ? D.both : D.note, leave: D.leave, help, book, booked, open(ui) { U = ui; }, left: () => left(done),
    draw(g, t, ui) {
      px(g, 0, 0, 240, 136, '#5d6a72'); for (let k = 0; k < 9; k++) px(g, 0, k * 17 + 4, 240, 1, '#525e66'); px(g, 0, 0, 240, 34, '#76858c'); // a steel counter, with the lamp behind it
      sheetOf(g, 8, 8, 88, 120, '#efe2c2'); write(g, D.sheet, 13, 11, '#2c5c94'); px(g, 12, 23, 80, 1, '#4a3a5c'); D.rows.forEach((r, k) => write(g, r, 13, 27 + k * 12, '#4a3a5c')); px(g, 12, 65, 80, 1, '#c8b48c'); write(g, D.permit, 13, 68, '#7a6a80'); if (found() || ui.glow) px(g, 11, 80, 48, 12, '#f4dfa0'); write(g, D.number, 13, 80, '#a83c2a'); write(g, D.signed, 13, 95, '#7a6a80'); signature(g, 24, 110, '#2a3a7c');
      if (open < 0) D.spike.forEach((s, k) => { const x = 116 + k * 7, y = 14 + k * 34; sheetOf(g, x, y, 92, 30, ['#dfe8ea', '#f0dfe2', '#e4eed8'][k], ['#c4d2d8', '#dcc4ca', '#ccdcbc'][k]); write(g, s[0], x + 6, y + 4, '#a83c2a'); write(g, s[1], x + 6, y + 16, '#4a3a5c'); if (ui.glow > 3 && k === 1) px(g, x, y, 2, 30, '#deac46'); });
      else { const s = D.spike[open]; sheetOf(g, 116, 8, 108, 120, ['#dfe8ea', '#f0dfe2', '#e4eed8'][open], ['#c4d2d8', '#dcc4ca', '#ccdcbc'][open]); px(g, 121, 14, 10, 8, '#2c5c94'); px(g, 124, 16, 4, 4, '#f4e2ba'); if (found()) px(g, 134, 12, 48, 12, '#f4dfa0'); write(g, s[0], 136, 12, '#a83c2a'); write(g, s[1], 121, 27, '#4a3a5c'); if (found()) { D.terms.forEach((q, k) => write(g, q, 121, 43 + k * 12, k === 1 && dated ? '#a83c2a' : '#4a3a5c')); write(g, D.signed, 121, 86, '#7a6a80'); signature(g, 136, 102, '#2a3a7c'); } else for (let k = 0; k < 5; k++) px(g, 121, 47 + k * 9, 92 - k * 13, 1, '#8a7a90'); }
      if (done) for (const [x, y] of [[20, 107], [132, 99]]) { px(g, x, y, 50, 1, '#a83c2a'); px(g, x, y + 17, 50, 1, '#a83c2a'); px(g, x, y, 1, 17, '#a83c2a'); px(g, x + 50, y, 1, 18, '#a83c2a'); }
    },
    spots: () => done ? [] : open < 0 ? D.spike.map((s, k) => ({ id: 'p' + k, x: 116 + k * 7, y: 14 + k * 34, w: 92, h: 30, label: s.slice(0, 2).join(' '), act: () => pick(k) })) : found() ? [{ id: 'mine', x: 20, y: 107, w: 50, h: 17, label: D.signed, act: sign }, { id: 'term', x: 120, y: 42, w: 98, h: 36, label: D.terms.join(' '), act: () => { dated = true; cue('ui-move'); U.say(D.term); } }, { id: 'theirs', x: 132, y: 99, w: 50, h: 17, label: D.signed, act: sign }] : [{ id: 'back', x: 116, y: 8, w: 108, h: 120, label: D.spike[open][1], act: () => { cue('paper-turn'); open = -1; U.say(D.note); } }],
  });
}

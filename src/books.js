// Kavya's register beside the stand's own list: which loads never came, and what they have in common. The board is desk.js; the words are in data.
import { openDesk, write, sheetOf } from './desk.js';
import { px } from './closeup.js';
import { cue } from './audio.js';
import { LOADS as D } from './data/stand-dialogue.js';
const ROW = 12, TOP = 24, LX = 5, RX = 124, COL = [5, 38, 64];
export function openBooks({ found = [], book, booked, marked, solved, left }) {
  const got = new Set(found), missing = D.pairs.map((p, k) => p < 0 ? k : -1).filter(k => k >= 0); let show = -1, wait = 0, done = false; const asking = () => got.size === missing.length && !done;
  const claim = (k, ui) => { if (got.has(k)) return; const p = D.pairs[k]; if (p < 0) { got.add(k); cue('pencil'); show = -1; marked([...got]); ui.say(asking() ? D.ask : D.gone); } else { show = p; wait = 2.5; cue('ui-move'); const r = D.right[p]; ui.say(k === 3 ? D.late : D.here.replace('{0}', r[0]).replace('{1}', r[2])); ui.tried(4); } };
  const same = (what, ui) => { ui.say(D.same[what]); if (what === 'truck') { done = true; cue('align'); solved(); } else { cue('ui-move'); ui.tried(5); } };
  const help = { at: D.help.at, get say() { return asking() ? [D.ask, D.same.where, D.helpSame] : D.help.say; } }; let U = null;
  openDesk({ title: D.title, note: D.note, leave: D.leave, help, book, booked, open(ui) { U = ui; if (asking()) ui.say(D.ask); }, left: () => left(done),
    draw(g, t, ui) {
      px(g, 0, 0, 240, 136, '#7d5236'); for (let k = 0; k < 6; k++) px(g, 0, k * 24 + 3, 240, 1, '#6a4430'); sheetOf(g, LX, 6, 112, 124); sheetOf(g, RX, 6, 112, 124, '#e6eef0', '#c8d6de');
      write(g, D.out, LX + 5, 9, '#a83c2a'); write(g, D.came, RX + 5, 9, '#2f7f8c'); px(g, LX + 4, 21, 104, 1, '#4a3a5c'); px(g, RX + 4, 21, 104, 1, '#4a3a5c');
      D.left.forEach((r, k) => { const y = TOP + k * ROW, x = LX; if (got.has(k)) px(g, x + 2, y + 1, 108, 11, done || asking() ? '#f0b8a0' : '#f4cdb4'); if (ui.glow && !got.has(k) && missing.includes(k)) px(g, x + 2, y + 1, 108, 11, '#f4dfa0'); r.forEach((q, i) => write(g, q, x + COL[i], y, '#4a3a5c')); if (got.has(k)) { px(g, x + 100, y + 6, 8, 2, '#a83c2a'); } });
      D.right.forEach((r, k) => { const y = TOP + k * ROW; if (k === show && wait > 0) px(g, RX + 2, y + 1, 108, 11, '#bfe0c0'); r.forEach((q, i) => write(g, q, RX + COL[i], y, '#3a4a6c')); }); for (const [x, y] of [[RX + 98, 96], [RX + 90, 112]]) { px(g, x, y + 2, 5, 1, '#deac46'); px(g, x + 2, y, 1, 5, '#deac46'); px(g, x + 1, y + 1, 3, 3, '#deac46'); }
      if (done) px(g, LX + COL[1] - 2, TOP + 5 * ROW, 24, 1, '#a83c2a'), px(g, LX + COL[1] - 2, TOP + 8 * ROW, 24, 1, '#a83c2a'), px(g, LX + COL[1] - 3, TOP + 5 * ROW, 1, 3 * ROW, '#a83c2a'), px(g, LX + COL[1] + 22, TOP + 5 * ROW, 1, 3 * ROW + 1, '#a83c2a');
    },
    spots: () => done ? [] : asking() ? ['when', 'truck', 'where'].map((id, i) => ({ id, x: LX + COL[i] - 2, y: TOP + 5 * ROW, w: [30, 24, 44][i], h: 3 * ROW, label: id, act: () => same(id, U) })) : D.left.map((r, k) => ({ id: 'l' + k, x: LX + 2, y: TOP + k * ROW + 1, w: 108, h: 11, label: r.join(' '), act: () => claim(k, U) })),
    tick(dt) { if (wait > 0) wait -= dt; } });
}

// When the music is heard, and how much room the sounds leave each other. ambience() is how play sounds: the place first, and
// music now and then. minimal() can be compared with it in #visualreview. The films and the title keep to their own score.
const HIGH = { crickets: .35, cicadas: .16, leaves: .65, falls: .6 }, LOW = { wind: 1.2, stream: 1.25, river: 1.05, room: 1.1 }; // thin, high beds step back; broad, low ones carry the place
const BUSY = { footstep: .55, interact: .5, 'ui-move': .4, 'ui-press': .6, 'ui-toggle': .6, 'ui-back': .6, goal: .6, glint: .7, hint: .7 };
const LENGTH = 46, REST = [150, 240], FIRST = 14, APART = 50; // seconds: how long the music stays, how long it is away, how long a new place is left to itself, and how soon a turn in the story may bring it back
const GREAT = { velaneri: ['amma', 'done'], valley: ['open', 'in'] }; // when even the barest mix brings it in

function mix({ music, loud, life, beds, blips, every }) {
  let clock = 0, key = null, step = null, song = null, from = -1, until = -1, next = 0, syllables = 0; const last = {}; // last: when each piece was last heard
  return {
    blips, skip: through => { if (!through) syllables = 0; return syllables++ % every !== 0; }, effect: (name, to) => BUSY[name] || BUSY[to] || 1,
    get playing() { return clock >= from && clock < until; }, get wait() { return Math.max(0, next - clock); },
    choose(w, dt, g) {
      if (g.paused) dt = 0; clock += dt; const now = g.S && g.S.step;
      if (clock < until && song) last[song] = clock;
      if (w.key !== key) { const on = clock < until && w.song === song; key = w.key; step = now; song = w.song; if (!on) { from = until = -1; next = music ? w.soon ? clock + 2 : Math.max(clock + FIRST, (last[song] ?? -1e9) + REST[0]) : Infinity; } } // the same piece goes on from one place to the next, and none is repeated at every door
      if (now !== step) { step = now; if (clock >= until && clock - (last[song] ?? -1e9) > APART && (music || (GREAT[key] || []).includes(now))) next = Math.min(next, clock + 1); }
      if (clock >= next && clock >= until) { from = clock; until = clock + (w.long || LENGTH); next = music ? until + REST[0] + Math.random() * (REST[1] - REST[0]) : Infinity; }
      const swell = Math.max(0, Math.min(1, (clock - from) / 5, (until - clock) / 9)), on = clock < until && from >= 0; // it comes in over five seconds and leaves over nine
      const level = (w.level || 1) * loud * Math.max(.02, Math.round(swell * 24) / 24), out = {}; for (const b in w.beds) out[b] = Math.min(1.2, w.beds[b] * beds * (HIGH[b] || LOW[b] || 1));
      return { ...w, song: on ? w.song : null, level, layer: 0, beds: out, life: (w.life || []).map(([n, a, b]) => [n, a * life, b * life]) };
    },
  };
}
export const ambience = () => mix({ music: true, loud: .62, life: 1.7, beds: 1.05, blips: .5, every: 2 });
export const minimal = () => mix({ music: false, loud: .55, life: 2.1, beds: 1, blips: .38, every: 3 });

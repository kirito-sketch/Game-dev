// The counting behind #playtest. It is told what is on the screen, frame by frame, and never touches the game.
const LOOK = 30, AWAY = 30; // seconds of looking about before it counts as not getting further; seconds without a key before he may have left the room
const line = () => ({ secs: 0, stuck: 0, tries: 0, auto: 0, asked: 0 });
export function observer(s) {
  let looking = 0, quiet = 0, key = null, film = null, lastTry = {}, now = 0;
  const of = (m, k) => k ? m[k] || (m[k] = line()) : null, here = { scene: null, objective: null, key: null };
  const lines = () => [of(s.scenes, here.scene), of(s.objectives, here.objective), of(s.steps, here.key)].filter(Boolean);
  const count = what => { s[what]++; for (const l of lines()) l[what]++; };
  const further = () => { looking = 0; };
  const closeFilm = how => { if (film) { s.cinematics.push({ film: film.name, how, secs: film.at, of: film.of }); film = null; } };
  return {
    s, awake() { quiet = 0; },
    event(what, { who, name, at, of: whole, how, puzzle, asked } = {}) {
      if (what === 'hint') count(asked ? 'asked' : 'auto');
      else if (what === 'try') { if (!puzzle || now - (lastTry[puzzle] ?? -9) > 2) count('tries'); if (puzzle) lastTry[puzzle] = now; } // moving a page about in small steps is one try
      else if (what === 'talk') s.talks[who] = (s.talks[who] || 0) + 1;
      else if (what === 'journal') s.journal++;
      else if (what === 'further') further();
      else if (what === 'film') { film = { name, at, of: whole }; closeFilm(how); }
      else if (what === 'begun') { s.begun++; further(); key = null; }
      else if (what === 'reached') s.reached = true;
      else if (what === 'reopened') s.again++;
      else if (what === 'ended') closeFilm('left');
    },
    // g: { mode, scene, objective, key, free, puzzle, journal, paused, talking, film, suri }
    tick(dt, g) {
      now += dt; quiet += dt;
      if (g.mode === 'film') { if (g.paused) s.menus += dt; else s.films += dt; film = g.film; return; }
      closeFilm('left'); // it was abandoned for the title screen
      if (g.mode !== 'play') return;
      if (g.paused && !g.puzzle && !g.journal) { s.menus += dt; return; }
      s.active += dt; if (quiet > AWAY) s.idle += dt;
      here.scene = g.scene; if (g.objective) here.objective = s.last = g.objective; if (g.key) here.key = g.key;
      if (g.key && g.key !== key) { key = g.key; further(); }
      if (g.suri === 'asked' || g.suri === 'offered' && s.suri === 'no') s.suri = g.suri;
      // something that plays by itself belongs to no step
      const all = lines().filter(l => l !== s.steps[here.key] || g.key || g.puzzle); for (const l of all) l.secs += dt;
      if (!g.free && !g.puzzle || g.talking) return; // nobody is lost while somebody is speaking
      if ((looking += dt) > LOOK) { s.stuck += dt; for (const l of all) l.stuck += dt; }
      if (looking > s.longest.secs) s.longest = { secs: looking, objective: here.objective };
    },
  };
}
observer.blank = id => ({ v: 1, id, started: new Date().toISOString(), ended: null, active: 0, idle: 0, stuck: 0, longest: { secs: 0, objective: null }, films: 0, menus: 0, tries: 0, auto: 0, asked: 0, journal: 0, begun: 0, again: 0, suri: 'no', reached: false, last: null, scenes: {}, objectives: {}, steps: {}, talks: {}, cinematics: [] });

// Plays a film: the opening, or Amma's story. Every shot is a function of its own clock, so it can be paused, skipped,
// replayed and, with reduced motion, shown as still moments at the same times.
// A reel is { shots, cues, length, open }. A shot is { id, at, place, state, join, still, eye, draw, over, light }: draw puts
// people in the picture, light lays lamplight over it, over adds whatever shines or sparkles last.
import * as R from '../renderer.js';
import { AS_FILMED } from '../look.js';
import { KNOCKS } from '../data/opening.js';
import { cue } from '../audio.js';
import { calm } from '../calm.js';
import { cast } from './cast.js';
import { drawPerson } from '../characters.js';
const { clamp } = R;

/* ---------- playing it ---------- */
let places = {};
// a place that is also in the game is lent by it, built as the films are drawn
export function lend(name, make) { if (!places[name]) places[name] = R.wearing(AS_FILMED, make); }
export const placeFor = (reel, name) => places[name] || (places[name] = R.wearing(AS_FILMED, reel.open[name]));
export function release() { places = {}; }
// spend spare time on whatever is needed next. False when there is nothing left to prepare
const until = (reel, s) => { const next = reel.shots[reel.shots.indexOf(s) + 1]; return next ? next.at : reel.length; };
export function prepare(reel, from, ms) {
  for (const s of reel.shots) {
    if (until(reel, s) <= from) continue;
    const [a, b] = s.eye(s.at < from ? from - s.at : 0), p = R.project(a, b, 0);
    if (placeFor(reel, s.place).stage.bakeMore(p.sx, p.sy, ms)) return true;
  }
  return false;
}
export function makeFilm(reel, onEnd) {
  const { shots, cues, length } = reel;
  let now = 0, shot = null, clock = 1, over = false;
  const film = {
    reel,
    get now() { return now; }, get shot() { return shot && shot.id; }, get over() { return over; },
    update(dt) { if (over) return; now += dt; if (now >= length) { now = length; over = true; onEnd(); } },
    seek(t) { now = t; clock = 1; },
    end() { if (!over) { over = true; onEnd(); } },
    line: () => cues.find(c => now >= c.start && now < c.end) || null,
    draw(dt, camera) {
      const s = shots.find(q => now < until(reel, q)) || shots[shots.length - 1], place = placeFor(reel, s.place), still = calm.matches, real = now - s.at, u = still ? s.still : real, t = still ? s.still : now;
      if (s !== shot) { if (shot) R.keep(); shot = s; clock = 1; place.stage.enter(); cue('shot', s.id); }
      const [ex, ey] = s.eye(u), p = R.project(ex, ey, 1.1), v = R.view;
      const moved = camera.aim(p.sx, p.sy);
      clock += dt;
      if (moved || clock > 1 / 8) { clock = 0; place.stage.ensure(v.x - 16, v.y - 16, v.x + v.w + 16, v.y + v.h + 16); if (s.state) place.drawAmbient(s.state, t, []); else place.drawAmbient(t); }
      const at = still && s.id === 'night' ? KNOCKS[4] : now;
      R.beginActors(); R.asActor(1, () => s.draw(u, t, at)); if (s.lead) R.shadowsOf(() => drawPerson(cast[s.lead], t)); if (s.shadow) R.shadowsOf(() => s.shadow(u, t)); R.endActors();
      if (s.lead) { const who = cast[s.lead], on = R.snapped(who.x, who.y, who.z); R.ride(0, [on.sx - 34, on.sy - 48, on.sx + 34, on.sy + 16], on, () => R.asActor(1, () => drawPerson(who, t))); }
      if (s.ride) s.ride(u, t); // whoever the camera travels with
      const finish = () => {
      if (s.light) s.light(u, t, now);
      if (s.over) s.over(u, t, now);
      const [how, secs] = s.join, k = still ? 1 : clamp(real / secs, 0, 1);
      if (how === 'dissolve') R.dissolve(k); else R.fade(1 - k);
      const next = shots[shots.indexOf(s) + 1], left = until(reel, s) - now; // go dark before a fade, and at the very end
      if (!still && (!next || next.join[0] === 'fade') && left < .6) R.fade(1 - left / .6);
      };
      finish(); R.onRiders(finish);
    },
  };
  return film;
}

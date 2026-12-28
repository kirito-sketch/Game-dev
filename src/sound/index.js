// The sound director. The game announces what happens (audio.js) and says once a frame where we are; this decides what is heard.
import { onCue } from '../audio.js';
import { LOOK } from '../look.js';
import { settings, saveSettings } from '../save.js';
import { EFFECTS, CUES, PHRASES, SILENT } from './effects.js';
import { PLACES, SHOTS, FILM_CUES } from './places.js';
import { VOICES, PLAIN, MOODS, SPOKEN } from './voices.js';
import { KNOCKS, ASKING } from '../data/opening.js';
import * as E from './engine.js';

const FILMS = { waterfall: [], opening: [...FILM_CUES.opening, ...KNOCKS.map((t, k) => [t, k < 3 ? 'pipe' : 'pipe-far']), ...ASKING.map(t => [t, 'stone-knock'])], folklore: FILM_CUES.folklore, ending: FILM_CUES.ending };
const NEXT = { title: 'morning', courtyard: 'house', channel: 'morning', velaneri: 'house', dusk: 'night', house: 'village', evening: 'night', field: 'hill', fork: 'river', valley: null };
const ear = { x: 0, y: 0 }; let spokenLine = false, here = null, lifeAt = {}, filmAt = 0, filmWas = null, clock = 0;
export const sound = { ...E, FILMS, get on() { return !!E.state.ctx; } };

/* ---------- what happens ---------- */
// something at a place in the world is quieter further off, and to the side it is on
function placed(d) { if (!d || !Array.isArray(d.at)) return {}; const dx = d.at[0] - ear.x, dy = d.at[1] - ear.y; return { gain: 1 / (1 + (Math.hypot(dx, dy) / 5) ** 2), pan: (dx - dy) / 16 }; }
function heard(name, d) {
  if (name === 'subtitle') return E.speak(d);
  if (name === 'voice-stop') return E.hushVoice();
  if (name === 'line') { const id = d.extra === 'memory' && SPOKEN[d.text]; spokenLine = !!id; return id ? E.speak(id) : E.hushVoice(); }
  if (name === 'typed') return syllable(d);
  if (PHRASES[name]) return E.phrase(PHRASES[name]);
  if (SILENT.includes(name)) return;
  const c = CUES[name]; if (!c) { E.state.failed.push(name); return; }
  if (name === 'goal' && E.phrasing()) return; // the phrase has said it already
  const to = typeof c === 'function' ? c(d) : c, how = placed(d); if (d && d.loud != null) how.gain = (how.gain == null ? 1 : how.gain) * d.loud; if (d && d.late) how.late = d.late; if (name === 'footstep' && d.running) { how.gain = 1.25; how.rate = 1.06; }
  if (LOOK.mix) how.gain = (how.gain == null ? 1 : how.gain) * LOOK.mix.effect(name, to);
  E.play(to, how);
}
onCue(heard);
// one small note for each syllable. The same letter always has the same pitch, and the end of the line rises or falls with its mood
const TUNE = { a: 0, e: 2, i: 4, o: -2, u: -3, y: 3 };
function syllable({ who, letter, through, mood }) {
  if (spokenLine || LOOK.mix && LOOK.mix.skip(through)) return; const v = VOICES[who] || PLAIN, m = MOODS[mood] || MOODS.plain, turn = through > .72 ? (through - .72) / .28 : 0;
  E.blip(VOICES[who] ? who : '', m.up + (TUNE[letter] || 0) / 4 * v.wander * m.wander + turn * m.end * .7 + (Math.random() - .5) * .5, m.loud * (LOOK.mix ? LOOK.mix.blips : 1));
}

/* ---------- where we are ---------- */
const near = (d, r) => 1 / (1 + (d / r) ** 2);
function where(g) {
  if (g.mode === 'title') return { key: 'title', ...PLACES.title };
  if (g.mode === 'film') { const old = g.film.reel.name === 'folklore', id = g.film.shot; return { key: 'film', film: true, ...(SHOTS[old && id === 'rise' ? 'rise-old' : id] || SHOTS.lane) }; }
  const S = g.S, key = g.scene === 'velaneri' && S.dusk > .5 ? 'dusk' : g.scene === 'house' && S.evening ? 'evening' : g.scene === 'channel' && S.tune ? 'channel-runs' : g.scene, p = PLACES[key], beds = { ...p.beds }; let layer = 0;
  if (g.scene === 'velaneri') {
    const wet = S.step === 'under' && S.view.water.main.flow === 0 ? 0 : 1, dx = Math.max(0, 1 - ear.x, ear.x - 10); beds.stream = wet * near(Math.hypot(dx, ear.y - 6.2), 3) * .9;
    layer = S.step !== 'boat' && S.step !== 'under' ? 1 : 0;
    if (g.bus) { beds.engine = (g.bus.phase === 'stop' ? .7 : 1.1) * near(Math.max(0, Math.abs(g.bus.x + 4 - ear.x) - 5), 7); }
  }
  if (g.scene === 'house') { if (S.lamp) beds.fire = near(Math.hypot(ear.x - 5.1, ear.y - .75), 3); }
  if (g.scene === 'field') layer = S.step === 'boars' ? 1 : 0;
  if (g.scene === 'cave') { beds.stream = .25 + .75 * near(Math.max(0, 5.4 - ear.x), 3); beds.falls = .1 + .25 * near(Math.max(0, ear.y + 14), 7); }
  if (g.scene === 'valley') { beds.river = .45 + .6 * near(ear.y, 5); beds.falls = .2 + .9 * near(Math.hypot(ear.x + 7, ear.y - 1), 5); }
  if (S.beds) Object.assign(beds, S.beds); // a story that knows better how near its water is
  let level = p.level; if (S.quiet) { for (const n of Object.keys(beds)) beds[n] *= 1 - .8 * S.quiet; level = (level || 1) * (1 - .75 * S.quiet); } // a story can ask for hush
  if (S.silent) { for (const n of Object.keys(beds)) beds[n] *= .1; level = 0.0001; }
  return { key, ...p, level, beds, layer };
}
const WALLS = { house: .16, evening: .16, fork: .3, valley: .34, cave: .5, passage: .56, gallery: .56, divide: .56, pool: .6, court: .6, gate: .5, film: .1 };
let lastSong = null;
export function direct(dt, g) { // once a frame, paused or not
  if (!E.state.ctx) return; if (g.player) { ear.x = g.player.x; ear.y = g.player.y; }
  const w = LOOK.mix ? LOOK.mix.choose(where(g), dt, g) : where(g); clock += dt;
  if (w.song !== undefined) lastSong = w.song;
  let ahead = NEXT[w.key]; if (w.film) { const all = g.film.reel.shots.map(s => SHOTS[s.id] && SHOTS[s.id].song), k = g.film.reel.shots.findIndex(s => s.id === g.film.shot); ahead = all.slice(k + 1).find(s => s && s !== w.song) || 'village'; }
  E.music(lastSong, w.level || 1, w.layer || 0, ahead); E.places(w.beds); E.room(WALLS[w.key] || .05);
  E.duck({ talking: g.talking, paused: g.paused }); E.holdVoice(g.paused);
  if (g.film && filmWas !== g.film) { filmWas = g.film; filmAt = g.film.now; for (const c of g.film.reel.cues) E.loadVoice(c.id); } else if (!g.film) filmWas = null;
  if (g.film && !g.paused) { const now = g.film.now; if (now > filmAt && now - filmAt < .5) for (const [t, n] of FILMS[g.film.reel.name]) if (t > filmAt && t <= now) heard(n); filmAt = now; }
  if (g.paused) return;
  if (here !== w.key) { here = w.key; lifeAt = {}; }
  for (const [n, a, b] of w.life || []) {
    if (lifeAt[n] == null) { lifeAt[n] = clock + (w.film ? .3 : 1) + Math.random() * (w.film ? a : b); continue; }
    if (clock > lifeAt[n]) { lifeAt[n] = clock + a + Math.random() * (b - a); E.play(n, { gain: (.5 + Math.random() * .5) * (g.talking ? .6 : 1), pan: Math.random() * 1.4 - .7 }); }
  }
}

/* ---------- the interface, and the player's own settings ---------- */
const OWN = '#prompt, #disc-0, #disc-1, #disc-2, #box-lid, #box-knock, #journal, #new', BACK = '[data-close], #resume, #box-leave, #confirm-no, #stay, #skip';
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button'); if (!b || b.disabled || b.matches(OWN)) return; heard(b.matches(BACK) ? 'ui-back' : 'ui-press'); });
let byKey = false; addEventListener('keydown', () => { byKey = true; }, true); addEventListener('pointerdown', () => { byKey = false; }, true);
document.addEventListener('focusin', e => { if (byKey && e.target.matches('button, input')) heard('ui-move'); });
for (const kind of ['pointerdown', 'keydown', 'touchend']) addEventListener(kind, E.wake, { capture: true, passive: true });
document.addEventListener('visibilitychange', () => E.sleep(document.hidden));
export function mute(off = settings.sound) { settings.sound = !off; saveSettings(); E.levels(); }
addEventListener('koneru:levels', E.levels);
export const names = { EFFECTS, CUES, PHRASES, SILENT };
E.warmUp(); E.prepare(['found', 'chapter']);

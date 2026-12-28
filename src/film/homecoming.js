// The painted opening: a film of forty-six seconds with its own sound, its own captions and the title at its end. It answers to
// the same calls as the films drawn by the game (../film/film.js), so skip, pause and replay work as they do for those.
// Classic, and anybody whose film does not come, read the same six lines on the dark instead.
import * as art from '../presentation/art-style.js';
import { settings } from '../save.js';
import { FILM } from '../data/chapter-one.js';

const HOME = 'assets/illustrated/opening/', PATIENCE = 8; // seconds without a new picture before it is given up
export const painted = () => art.wanted() === art.ILLUSTRATED;
export const REEL = { name: 'waterfall', length: FILM.length, shots: [], cues: [], open: {} };

/* ---------- what the arrival is drawn from, fetched while the film runs ---------- */
export const pictures = {}; let coming = null;
export const fetchPictures = () => coming = coming || Promise.all(['arrival', 'bus', 'vinay-1', 'vinay-2', 'vinay-3'].map(n => new Promise(done => {
  const i = new Image(); i.onload = () => { pictures[n] = i; done(true); }; i.onerror = () => done(false); i.src = HOME + n + '.png';
}))).then(all => { if (!all.every(Boolean)) coming = null; });
export const havePictures = () => ['arrival', 'bus', 'vinay-1', 'vinay-2', 'vinay-3'].every(n => pictures[n]);

let first = () => Promise.resolve(); // makes the first place ready
export const before = f => { first = f; };
export function playFilm(reel, onEnd) {
  const dark = document.createElement('div'); dark.className = 'reel'; document.getElementById('stage').append(dark);
  let video = null, said = 0, over = false, gone = false, held = false, still = 0, was = 0;
  const loud = () => { if (video) video.volume = settings.sound ? settings.music : 0; };
  const letGo = () => { if (!video) return; const v = video; video = null; v.pause(); v.removeAttribute('src'); v.load(); v.remove(); };
  const drop = () => { gone = over = true; letGo(); dark.remove(); document.removeEventListener('visibilitychange', hidden); };
  // the captions take over from wherever the film had got to
  const giveUp = () => { if (!video || over) return; const at = video.currentTime || 0; letGo(); const k = FILM.lines.findIndex(l => l[1] > at); said = (k < 0 ? FILM.lines.length : k) * FILM.each; };
  const hidden = () => { if (document.hidden && video) video.pause(); }; // no frames come while the tab is away, so nothing else would stop it
  const start = () => { const v = video, p = v && v.play(); if (p) p.catch(e => { if (v === video && e.name !== 'AbortError') giveUp(); }); };
  const film = {
    reel, screen: true,
    get now() { return video ? video.currentTime : over ? reel.length : said; }, get shot() { return 'waterfall'; }, get over() { return over; }, get captions() { return !video; },
    update(dt) {
      if (over) return;
      if (!video) { said += dt; if (said >= FILM.lines.length * FILM.each + .6) film.end(); return; }
      if (video.ended) return film.end();
      if (video.currentTime !== was) { was = video.currentTime; still = 0; } else if ((still += dt) > PATIENCE) giveUp();
    },
    hold(on) { loud(); if (!video || over) return; if (on !== held) { held = on; still = 0; } if (held) { if (!video.paused) video.pause(); } else if (video.paused && !video.ended && !document.hidden) start(); },
    seek() {}, draw() {}, drop,
    end() { // once, however it is reached. The dark stays until there is something to see behind it
      if (over) return; over = true; letGo(); document.getElementById('skip').hidden = true;
      const ready = painted() ? Promise.all([fetchPictures(), first()]) : first();
      Promise.race([ready, new Promise(r => setTimeout(r, 6000))]).catch(() => {}).then(() => { if (gone) return; drop(); onEnd(); });
    },
    line() { if (video || over) return null; const k = Math.floor(said / FILM.each), l = FILM.lines[k]; return l && said - k * FILM.each < FILM.each - .4 ? { id: 'up-' + k, voice: '', quiet: true, start: k * FILM.each, text: l[2] } : null; },
  };
  document.addEventListener('visibilitychange', hidden);
  if (painted()) {
    fetchPictures(); video = document.createElement('video'); Object.assign(video, { playsInline: true, disablePictureInPicture: true, preload: 'auto' }); video.setAttribute('aria-label', FILM.lines.map(l => l[2]).join(' '));
    video.addEventListener('error', giveUp); video.src = HOME + 'opening.mp4'; dark.append(video); loud(); start();
  }
  return film;
}

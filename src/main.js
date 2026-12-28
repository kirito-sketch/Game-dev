// The game loop and the way through the game: title -> opening -> scenes. Scenes know nothing about each other.
// Input -> movement -> story -> camera -> three cached render layers.
import { TIMING, MOVE, PEOPLE } from './config.js';
import * as R from './renderer.js';
import * as velaneri from './scenes/velaneri.js';
import * as house from './scenes/house.js';
import * as field from './scenes/field.js';
import * as fork from './scenes/fork.js';
import * as valley from './scenes/valley.js';
import * as cave from './scenes/cave.js';
import * as passage from './scenes/passage.js';
import * as FX from './effects.js';
import { SCENES as ROOMS } from './rooms/stories.js';
import { makeStory as eveningStory } from './scenes/evening-story.js';
import { makeStory as fieldStory } from './scenes/field-story.js';
import { makeStory as forkStory } from './scenes/fork-story.js';
import { makeStory as valleyStory } from './scenes/valley-story.js';
import { makeStory as caveStory } from './scenes/cave-story.js';
import { makeStory as passageStory } from './scenes/passage-story.js';
import { need, later, theEnd } from './chapters/index.js';
import { goesWith } from './companion.js';
import { makeBus, makeBirds, updateBirds } from './scenes/arrival.js';
import { REEL, playFilm, before, painted as inPaint, fetchPictures } from './film/homecoming.js';
import { getDown } from './scenes/landing.js';
import { heroAt, visible } from './stage.js';
import * as title from './title.js';
import { makeFilm, lend, prepare, release } from './film/film.js';
import { FOLKLORE } from './film/folklore.js';
import { lantern } from './props.js';
import { newPerson, drawPerson, stride, turnTo } from './characters.js';
import { makeWorld } from './movement.js';
import { makeInput } from './input.js';
import { blank, load, save, clear, keeps, settings, saveSettings, setApart, START } from './save.js';
import { calm } from './calm.js';
import { noted } from './notes.js';
import { makeGuide } from './guide.js';
import { showJournalButton, openJournal } from './journal.js';
import { ui, say, talking, speaker, advance, hush, tickDialogue, setObjective, setPrompt, subtitle, chapterCard, travelCard, hideHud, ask } from './ui.js';
import { cue } from './audio.js';
import { sound, direct, mute } from './sound/index.js';
import { makeCamera, viewFor } from './camera.js';
import { LINES, SPEAKERS } from './data/velaneri-dialogue.js';
import { CHAPTER } from './data/chapter-one.js';
import { LOOK } from './look.js';
import { lookFor, PAINTED, melt } from './look/index.js';
import * as art from './presentation/art-style.js';
import { makeSelector, notice } from './presentation/selector.js';
import { ART_STYLE } from './data/presentation.js';
import { RECAP } from './data/guidance.js';
import { PLACES, NEW_JOURNEY, UNKEPT, UNFETCHED, HINTS_OFF } from './data/interface.js';

/* ---------- the scenes of the game ----------
   place: layout, colliders, people and drawing. story: what happens there and what is saved.
   beside: scenes a step away, made ready in spare time, unless the story says otherwise with ahead().
   Adding a scene means adding a line here, or in its chapter file: the later chapters are fetched when he gets near them. */
const SCENES = {
  ...ROOMS, // Chapter I: painted, each place one picture. See rooms/room.js
  house: { place: house, story: eveningStory, beside: ['courtyard'] },
  field: { place: field, story: fieldStory, beside: ['fork'] },
  fork: { place: fork, story: forkStory, beside: ['valley'] },
  valley: { place: valley, story: valleyStory, beside: ['cave'] },
  cave: { place: cave, story: caveStory, beside: ['valley', 'passage'] },
  passage: { place: passage, story: passageStory, beside: ['cave', 'gallery'] },
};
const canvas = document.getElementById('game'), ctx = canvas.getContext('2d'), $ = id => document.getElementById(id);
const query = new URLSearchParams(location.search), testing = query.has('test');
const watched = location.hash === '#playtest'; let playtest = null; if (watched) setApart(); // somebody is watching a first-time player. See docs/PLAYTEST.md
const labs = /^#(water|river|companion|together)lab$/, inLab = labs.test(location.hash); let panel = null; if (inLab) { setApart('koneru:lab:'); art.plain(); } // rooms for trying new mechanics. See docs/CHAPTER-3-PROTOTYPES.md
const reviewing = location.hash === '#visualreview'; if (reviewing) { setApart('koneru:review:'); art.plain(); } // comparing ways to draw, follow and sound. See docs/VISUAL-REVIEW.md
const comparing = location.hash === '#compare'; if (comparing) { setApart('koneru:compare:'); art.apart('koneru:compare:'); } // both editions at once, for showing. See docs/illustrated/COMPARE.md
const stepping = location.hash === '#steps'; let pace = 1; if (stepping) { setApart('koneru:steps:'); art.apart('koneru:steps:'); } // a painted walk on trial. See docs/illustrated/WALK-REVIEW.md
const upstream = location.hash === '#upstream'; if (upstream) { setApart('koneru:upstream:'); art.apart('koneru:upstream:'); } // the same game, with a journey of its own, for trying the opening without touching the player's
const released = testing && query.has('released') && !inLab || reviewing || comparing || stepping; START.first = released; if (released) START.scene = 'velaneri'; // Chapter I as it was before. See released.js
addEventListener('hashchange', () => { if (watched || inLab || reviewing || comparing || stepping || upstream || ['#playtest', '#visualreview', '#compare', '#steps', '#upstream'].includes(location.hash) || labs.test(location.hash)) location.reload(); });

const FILM_CLEARED = released || testing && query.has('film'); // not for players until there is a clean copy with its rights confirmed: New Game begins at the landing. The tests still play it. See docs/CHAPTER-ONE.md
let first = { scene: START.scene, reel: REEL, wakes: REEL.length, card: CHAPTER, lends() {}, film: playFilm, arrive: getDown }; // where a journey starts, the film before it, and when in that film he is there already
let mode = 'title', journey = blank(), scene = 'velaneri', opened = {}, painted = {}, shown = art.CLASSIC, titlePlace = null, film = null, replaying = false;
let player, people, story, world, bus = null, birds = [], time = 0, ambientClock = 1, tap = null, marker = null, near = null, control = false, turned = -9, ready = false;
let help = null, recap = 0, skipped = false, cut = false; // the help being given just now; a word on Continue, still to come; whether the opening was skipped; whether the film now ending was
let paused = false, started = false, veil = 0, shift = null; // veil: how dark the picture is while going from one place to another
let unit = 4, left = 0; // css pixels per pixel of the picture
const camera = makeCamera(calm), stats = { frames: [], work: [], bake: 0 };
const make = id => SCENES[id].place.open(), lent = (name, id) => lend(name, () => make(id)); // the films are drawn in the older way, so a place they borrow is built once more for them
// a place as one edition draws it. Both stand on the same ground, and either can be made while the other is on show
const inStyle = id => id === scene && mode === 'play' ? shown : art.faceOf(id) ? art.styleFor(id) : art.CLASSIC;
function open(id, style = inStyle(id)) {
  if (style === art.ILLUSTRATED) { const f = art.faceOf(id); return painted[id] || (painted[id] = R.wearing(f.look, f.open)); }
  return opened[id] || (opened[id] = reviewing ? make(id) : R.wearing(PAINTED, () => make(id)));
}
const room = () => mode === 'play' && SCENES[scene] && SCENES[scene].place.painted ? SCENES[scene].place : null; // a painted place that draws itself
const face = () => shown === art.ILLUSTRATED ? art.faceOf(scene) : place();
const darkness = () => mode !== 'play' || !SCENES[scene] ? 0 : place().NIGHT ? 1 : story && story.S && story.S.dusk ? Math.round(story.S.dusk * 6) / 8 : 0; let dressed = -1; // his shirt keeps clear of whatever light there is
const dressUp = () => { dressed = darkness(); if (room()) return R.wear({ ...lookFor('play', 0), id: 'room ', fine: 2 }); if (!reviewing) R.wear(mode === 'play' && shown === art.ILLUSTRATED ? art.faceOf(scene).worn(dressed) : lookFor(mode, dressed)); };
const place = () => SCENES[scene].place; art.know(id => !inLab && SCENES[id] && !SCENES[id].place.painted ? SCENES[id].place : null);
let guideNow = makeGuide(journey.learned, () => {});

/* ---------- progress ---------- */
function persist() {
  if (mode !== 'play' || !story || !ready) return;
  journey.scene = scene; journey.x = player.x; journey.y = player.y; journey.scenes[scene] = story.snapshot(); guideNow.keep();
  const with_ = !moving && story.company && story.company(); if (with_) journey.company = with_; // where she is, if she is here
  save(journey);
}
let moving = false; // on the way out of a place, when where she is has been settled already
const context = () => ({
  company: () => journey.company,
  player, people, persist, go: reviewing ? () => panel.again() : travel, finish: endIt,
  learn(id) { if (!journey.clues.includes(id)) { journey.clues.push(id); guideNow.progress(); noted('further'); showJournalButton(journey.journal, true); cue('clue', id); persist(); } },
  tell(id, patch) { journey.scenes[id] = { ...(journey.scenes[id] || {}), ...patch }; persist(); },
  watch: watchStory, chapter(c) { chapterCard(c); cue('chapter'); },
  has: id => journey.items.includes(id), take(id) { if (!journey.items.includes(id)) { journey.items.push(id); showJournalButton(journey.journal, true); } }, // things he keeps for good
  knows: id => journey.scenes[id] || {}, dark(k) { veil = k; }, // what was saved about another place; how dark the picture is
  tried: secs => { guideNow.tried(secs); noted('try'); }, struggle: () => guideNow.level, point, // a try that did not work; how much help he has had; somebody shows him where
  giveJournal() { journey.journal = true; showJournalButton(true, true); persist(); },
});
const player_ = (def, at) => player = newPerson(PEOPLE[def.place.WHO || 'vinay'], at ? at.x : 0, at ? at.y : 0, at ? at.yaw : Math.PI / 4);
let justIn = false; // he has only now come through a door, so it does not offer itself again until he steps away
function enter(id, entry) {
  hush(); setPrompt(null); ready = false;
  scene = id; const def = SCENES[id], at = def.place.ENTRIES[entry] || null;
  shown = art.faceOf(id) ? art.styleFor(id) : art.CLASSIC; frameUp(); if (def.place.painted) { R.enter(def.place.RECT); def.place.enter(player_(def, at), entry); } else { open(id).stage.enter(); player_(def, at); } const close = k => k === id || def.beside.includes(k) || SCENES[k] && SCENES[k].beside.includes(id);
  for (const all of [opened, painted]) for (const k in all) if (!close(k)) delete all[k]; for (const k in SCENES) if (SCENES[k].place.painted && !close(k)) SCENES[k].place.unload(); art.keepOnly(Object.keys(SCENES).filter(close)); told = false; // only this place and the ones next to it stay built
  people = def.place.people(); FX.clearPuffs(); world = def.place.painted ? def.place.world : makeWorld(def.place); birds = id === 'velaneri' ? makeBirds() : []; bus = null;
  tap = marker = near = help = null; time = 0; ambientClock = 1; turned = -9; vx = vy = 0;
  story = def.story(context());
  if (journey.scenes[id]) { try { story.restore(journey.scenes[id]); } catch { journey.scenes[id] = undefined; story = def.story(context()); setObjective(...story.objective()); } } // a damaged place begins again; the rest is kept
  else setObjective(...story.objective());
  if (def.place.painted) { def.place.solidsNow(story.S); if (art.wanted() === art.CLASSIC) notice('only'); }
  if (!at) { // carrying on from a save
    const home = Object.values(def.place.ENTRIES)[0], fine = Number.isFinite(journey.x) && Number.isFinite(journey.y) && world.free(journey.x, journey.y);
    [player.x, player.y] = fine ? [journey.x, journey.y] : [home.x, home.y];
  }
  justIn = entry === 'door' || entry === 'arch' ? entry : false; showJournalButton(journey.journal); camera.snap(player); control = true; ready = true;
}
// through a door: dark, swap, light. If the next place still has to be built, a small card keeps it company
function travel(id, entry) {
  if (shift) return;
  if (!SCENES[id]) { control = false; tap = null; need(SCENES, id).then(() => { control = true; travel(id, entry); }, () => { control = true; say([['', UNFETCHED]], null, { auto: true }); }); return; }
  const there = SCENES[id].place, goes = story.companion ? goesWith(story.companion, scene, id, entry, there.HERS, player) : null;
  persist(); if (goes) { journey.company = goes; moving = true; persist(); } control = false; tap = null; cue('door', id === 'valley' && entry === 'door' ? 'cave' : id);
  shift = { t: 0, id, entry, half: false };
}
function updateShift(dt) {
  shift.t += dt; const secs = calm.matches ? .12 : .32;
  if (!shift.half) {
    veil = Math.min(1, shift.t / secs);
    if (veil < 1) return;
    if (!fetched(shift.id)) { if (lost(shift.id)) { travelCard(null); shift = null; moving = false; control = true; say([['', UNFETCHED]], null, { auto: true }); return; } travelCard(PLACES[shift.id], shift.t); return; }
    if (!SCENES[shift.id].place.painted) { const stage = open(shift.id).stage, at = SCENES[shift.id].place.ENTRIES[shift.entry], f = stage.fine, p = spotIn(f, at.x, at.y), w = R.view.w / R.FINE * f * .75, h = R.view.h / R.FINE * f * .75;
    if (!stage.covers(p.sx - w, p.sy - h, p.sx + w, p.sy + h)) { travelCard(PLACES[shift.id], shift.t); stage.bakeMore(p.sx, p.sy, 12); return; } }
    travelCard(null); moving = false; enter(shift.id, shift.entry); shift.half = true; shift.t = 0; control = false; persist();
    if (story.begin) shift.begin = true;
  } else {
    veil = Math.max(0, 1 - shift.t / secs);
    if (!veil) { const begin = shift.begin; shift = null; control = true; if (begin) story.begin(); }
  }
}

/* ---------- the two editions ----------
   One world and one journey, drawn in one of two ways. The player's wish is kept in art-style.js, and `shown` is what is on the
   screen. Between the two, settle() makes the other one ready a little at a time while this one goes on being played. */
let turning = false, told = false; // the other edition is being made ready; he has been told that a place is not painted yet
const spotIn = (fine, x, y) => { const p = R.project(x, y, 0), k = fine / R.FINE; return { sx: p.sx * k, sy: p.sy * k }; }; // a place, in the pixels of either
const roomOf = id => SCENES[id] && SCENES[id].place.painted ? SCENES[id].place : null, lost = id => !!roomOf(id) && roomOf(id).state === 'failed', getReady = id => Promise.resolve(roomOf(id) ? roomOf(id).load() : art.fetchPlace(id));
const fetched = id => roomOf(id) ? roomOf(id).state === 'ready' || (lost(id) || roomOf(id).load(), false) : art.styleFor(id) === art.CLASSIC || !!art.faceOf(id) || (art.fetchPlace(id), false); // is it known how this place will be drawn?
function settle() {
  if (room()) return;
  const want = art.wanted(), to = art.styleFor(scene); turning = false;
  if (want === art.ILLUSTRATED && to === art.CLASSIC && shown === art.CLASSIC && !told && !shift) { told = true; notice(art.isPainted(scene) ? 'failed' : 'elsewhere'); }
  if (to === shown || shift) return; if (!fetched(scene)) { turning = true; return; }
  const stage = open(scene, to).stage, c = camera.centre(), k = stage.fine / R.FINE, w = (R.view.w / 2 + 16 * R.FINE) * k, h = (R.view.h / 2 + 16 * R.FINE) * k, x = c.x * k, y = c.y * k;
  if (!stage.covers(x - w, y - h, x + w, y + h)) { turning = true; stage.bakeMore(x, y, 7); return; }
  turnPage(to);
}
// from one to the other between two frames. Nothing that belongs to the world, the story, the sound or the view is touched
function turnPage(style) {
  if (!calm.matches) melt(200); shown = style; frameUp(); open(scene).stage.enter(); ambientClock = 1; camera.apply(); notice(style); switches.push(performance.now() - asked);
}
let asked = 0; const switches = []; // how long each change took, for the measurements
function switchStyle(style = art.wanted() === art.CLASSIC || art.stateOf(scene) === 'failed' && shown === art.CLASSIC ? art.ILLUSTRATED : art.CLASSIC) {
  if (reviewing || comparing || mode === 'film') return; asked = performance.now(); told = false; art.choose(style);
  if (room()) return notice('only');
  if (mode === 'play' && ready && style === art.ILLUSTRATED) { if (art.isPainted(scene)) { art.fetchPlace(scene, true); if (shown !== style) notice('loading'); } } else if (mode === 'title' && !$('style-view').open && !$('settings-view').open) notice(style); if (mode === 'play' && style === art.CLASSIC && shown === style) notice(style);
}

/* ---------- title, opening, play ---------- */
const dropAll = () => { for (const x of [film, bus]) if (x && x.drop) x.drop(); }; // a film or an arrival with a sheet of its own takes it away
function showTitle() {
  dropAll(); persist(); mode = 'title'; frameUp(); ready = false; film = null; story = null; paused = false; veil = 1; time = 0;
  help = null; hush(); setPrompt(null); setObjective(); subtitle(null); chapterCard(null); guideNow.hide(); hideHud(true); showJournalButton(false);
  titlePlace = titlePlace || title.open(); titlePlace.stage.enter(); ambientClock = 1;
  const saved = load(); $('continue').disabled = !saved; $('ending').hidden = !(saved && saved.done); $('unkept').hidden = keeps(); $('unkept').textContent = UNKEPT; ui.title.hidden = false; document.body.dataset.mode = 'title';
  (saved ? $('continue') : $('new')).focus({ preventScroll: true });
}
function startFilm(again) {
  replaying = again; skipped = false; mode = 'film'; frameUp(); ui.title.hidden = true; hideHud(true); document.body.dataset.mode = 'film'; paused = false; veil = 0;
  hush(); setPrompt(null); setObjective(); first.lends();
  film = (first.film || makeFilm)(first.reel, () => { filmed('opening', first.reel); subtitle(null); release(); if (replaying) showTitle(); else begin(); });
  $('skip').hidden = false; canvas.focus({ preventScroll: true });
}
const filmed = (name, reel) => { noted('film', { name, at: Math.min(film.now, reel.length), of: reel.length, how: cut ? 'skipped' : 'watched' }); cut = false; };
// Amma's story, told in the middle of play. When it ends he is where he was, and the scene goes on
function watchStory(then) {
  persist(); mode = 'film'; frameUp(); hideHud(true); document.body.dataset.mode = 'film'; hush(); setPrompt(null); tap = marker = near = help = null; vx = vy = 0; control = false;
  lent('home', 'house');
  film = makeFilm(FOLKLORE, () => {
    filmed('story', FOLKLORE); subtitle(null); release(); film = null; mode = 'play'; frameUp(); document.body.dataset.mode = 'play'; $('skip').hidden = true; hideHud(false); veil = 1;
    open(scene).stage.enter(); camera.snap(player); ambientClock = 1; control = true; then();
  });
  $('skip').hidden = false; canvas.focus({ preventScroll: true });
}
// the last pictures, then the names over the evening tank. The journey is finished from here on, and Continue leads to the village after the rains
let ending = false;
const endIt = () => { ending = ending || 'soon'; }; // told in the middle of a moment; it begins with the next one
function endNow() {
  ending = 'now'; noted('reached'); persist(); journey.done = true; Object.assign(journey, { scene: 'restored', x: null, y: null, company: null }); save(journey); playEnding();
}
function playEnding() {
  const reel = theEnd().ENDING; story = null; ready = false; mode = 'film'; frameUp(); ui.title.hidden = true; hideHud(true); document.body.dataset.mode = 'film'; paused = false; hush(); setPrompt(null); setObjective(); tap = marker = near = help = null; control = false; veil = 0;
  lent('green', 'restored'); film = makeFilm(reel, () => { filmed('ending', reel); subtitle(null); release(); showFinale(); }); $('skip').hidden = false; canvas.focus({ preventScroll: true });
}
function showFinale(credits = false) {
  ending = false; showTitle(); ui.title.hidden = true; $('skip').hidden = true;
  theEnd().openFinale({ menu: showTitle, again: playEnding, restored() { if (journey.done && load()) carryOn(); else showTitle(); } }, { credits });
}
const lastPart = then => need(SCENES, 'restored').then(then, () => { $('unkept').hidden = false; $('unkept').textContent = UNFETCHED; });
// the bus pulls in while the chapter card is still on the screen
let starting = false; // he skipped the film before the paintings came: it plays on until they do
function begin() {
  if (!fetched(first.scene) && (film || roomOf(first.scene))) {
    if (starting) return starting; const was = mode;
    return starting = getReady(first.scene).then(() => { starting = false; if (mode === was) return lost(first.scene) ? noWay() : begin(); });
  }
  dropAll(); noted('begun'); mode = 'play'; frameUp(); film = null; titlePlace = null; document.body.dataset.mode = 'play'; $('skip').hidden = true; ui.title.hidden = true; hideHud(false); veil = testing ? 0 : 1;
  journey = blank(); journey.opening = true; guideNow = makeGuide(journey.learned, persist, journey.guide); recap = 0;
  enter(first.scene, 'bus'); control = false; setObjective();
  const down = () => { hideHud(false); control = true; setObjective(...story.objective()); if (story.arrive) story.arrive(skipped); persist(); };
  if (first.arrive) { hideHud(true); chapterCard(null); bus = first.arrive({ player, camera, unit: () => unit * R.FINE, toPage, onDown() { down(); chapterCard(first.card); cue('chapter'); } }); return; }
  bus = makeBus(player, down); chapterCard(first.card); cue('chapter');
}
const noWay = () => { showTitle(); $('unkept').hidden = false; $('unkept').textContent = UNFETCHED; }; // a place that has to be fetched did not come
function carryOn(again) {
  const saved = load(); if (!saved) return showTitle();
  if (!fetched(saved.scene)) { if (again === true && lost(saved.scene)) return noWay(); $('continue').disabled = true; return getReady(saved.scene).then(() => carryOn(true)); } // it comes, or it is Classic for now
  if (later.includes(saved.scene) && !SCENES[saved.scene]) { $('continue').disabled = true; return need(SCENES, saved.scene).then(() => carryOn(), () => { showTitle(); $('unkept').hidden = false; $('unkept').textContent = UNFETCHED; }); }
  journey = saved; if (!SCENES[journey.scene]) journey.scene = first.scene; if (journey.company && journey.company.was && journey.company.was.scene === journey.scene) journey.company = journey.company.was; // closed half way through a door
  mode = 'play'; frameUp(); titlePlace = null; document.body.dataset.mode = 'play'; ui.title.hidden = true; $('skip').hidden = true; hideHud(false); veil = testing ? 0 : 1; paused = false;
  guideNow = makeGuide(journey.learned, persist, journey.guide);
  enter(journey.scene, null); recap = 1.2; canvas.focus({ preventScroll: true });
}

// a test room, with a journey of its own that never meets the player's
function openLab(id, lab) {
  journey = load() || blank(); journey.learned = { move: true, talk: true, look: true, use: true, run: true, ask: true }; const kept = journey.scenes[id] && journey.scene === id;
  mode = 'play'; frameUp(); document.body.dataset.mode = 'play'; ui.title.hidden = true; $('skip').hidden = true; $('restart').hidden = $('to-title').hidden = true; hideHud(false); veil = 0; guideNow = makeGuide(journey.learned, () => {}, {});
  enter(id, kept ? null : 'door'); if (!kept && story.begin) story.begin();
  const show = to => { if (shift || paused || to === scene) return; history.replaceState(null, '', location.pathname + location.search + '#' + to); travel(to, 'door'); };
  panel = lab.makePanel({ here: () => scene, story: () => ready && story, go: show, back: () => canvas.focus({ preventScroll: true }), leave: () => { location.hash = ''; },
    reset: () => { if (shift || paused) return; ready = false; delete journey.scenes[scene]; enter(scene, 'door'); if (story.begin) story.begin(); persist(); } });
  canvas.focus({ preventScroll: true });
}

// both editions at once, in every frame, from the one game
async function openCompare(c) {
  c.waiting(false); art.choose(art.ILLUSTRATED); await art.fetchPlace('valley', true); if (!art.faceOf('valley')) return c.waiting(true, () => openCompare(c));
  journey = blank(); journey.learned = { move: true, talk: true, look: true, use: true, run: true, ask: true, put: true, journal: true }; journey.scenes = { valley: c.STATE }; [journey.x, journey.y] = c.SPOTS.bridge; guideNow = makeGuide(journey.learned, () => {}, {});
  mode = 'play'; document.body.dataset.mode = 'play'; ui.title.hidden = true; $('skip').hidden = true; $('restart').hidden = $('to-title').hidden = true; hideHud(false); veil = 0; enter('valley', null); recap = 0; player.yaw = c.SPOTS.bridge[2];
  pair = c.secondSheet(); camera.snap(player); panel = c.startCompare({ sheet: pair, player: () => player, back: () => canvas.focus({ preventScroll: true }), leave: () => { location.hash = ''; },
    moveTo(x, y, yaw) { if (story.busy() || player.job) return; tap = null; Object.assign(player, { x, y, yaw }); camera.snap(player); ambientClock = 1; } });
  frozen = false; upAndRunning(); c.waiting(null);
}

// the painted walk that is on trial, in the valley, with the walk he has now one press away
async function openSteps(c) {
  await c.fetchStrips(); art.choose(art.ILLUSTRATED); art.tryOut(c.trial); await art.fetchPlace('valley', true);
  journey = blank(); journey.learned = { move: true, talk: true, look: true, use: true, run: true, ask: true, put: true, journal: true }; journey.scenes = { valley: c.STATE }; [journey.x, journey.y] = c.START; guideNow = makeGuide(journey.learned, () => {}, {});
  mode = 'play'; document.body.dataset.mode = 'play'; ui.title.hidden = true; $('skip').hidden = true; $('restart').hidden = $('to-title').hidden = true; hideHud(false); veil = 0; enter('valley', null); recap = 0; player.yaw = c.START[2]; camera.snap(player);
  panel = c.startSteps({ pace: k => { pace = k; }, back: () => canvas.focus({ preventScroll: true }), leave: () => { location.hash = ''; }, moveTo(x, y, yaw) { if (story.busy() || player.job) return; tap = null; Object.assign(player, { x, y, yaw }); camera.snap(player); ambientClock = 1; } });
  frozen = false; upAndRunning();
}
// two places to compare in, with a journey of their own that never meets the player's
function openReview(review) {
  journey = blank(); mode = 'play'; frameUp(); document.body.dataset.mode = 'play'; ui.title.hidden = true; $('skip').hidden = true; $('restart').hidden = $('to-title').hidden = true; hideHud(false); veil = 0;
  panel = review.startReview({ opened, here: () => scene, player: () => player, story: () => story, camera, stats, dress, showSettings,
    go(id, state, at) { shift = null; ready = false; hush(); journey.learned = { move: true, talk: true, look: true, use: true, run: true, ask: true }; journey.scenes = { [id]: state }; [journey.x, journey.y] = at; guideNow = makeGuide(journey.learned, () => {}, {}); enter(id, null); },
    swap() { open(scene).stage.enter(); ambientClock = 1; }, back: () => canvas.focus({ preventScroll: true }), leave: () => { location.hash = ''; } });
  canvas.focus({ preventScroll: true });
}

/* ---------- walking and interacting ---------- */
function walkTo(sx, sy) {
  if (paused || mode !== 'play') return;
  if (talking()) return advance();
  if (!control || player.job) return;
  // a tap on or near something interactive walks up to it and uses it
  let best = null, bd = story.S.spar ? 9 : 17; // in a bout a click beside somebody means the ground, so that he can step aside
  for (const t of story.things) {
    if (!story.available(t)) continue;
    const [x, y, z] = t.at(), p = R.project(x, y, z * .45), d = Math.hypot(sx - p.sx, (sy - p.sy) * .9);
    if (d / R.FINE < bd) { bd = d / R.FINE; best = t; }
  }
  const g = groundAt(sx, sy), at = best ? (best.stand || standBy(best)) : [g.x, g.y];
  const now = performance.now(), quick = tap && now - tap.when < 350;
  if (best && inReach(best)) { tap = null; return use(best); }
  const route = world.route(player.x, player.y, ...at);
  if (!route || !route.length) return;
  const long = (room() ? .4 : 1) * route.reduce((s, q, k) => s + Math.hypot(q[0] - (k ? route[k - 1][0] : player.x), q[1] - (k ? route[k - 1][1] : player.y)), 0);
  tap = { route, thing: best, run: quick || long > MOVE.tapRun, when: now, stuck: 0 };
  marker = { x: route[route.length - 1][0], y: route[route.length - 1][1], t: 0 };
}
// the spot of ground under a click. Where a place goes down in steps, the first ground that the line of sight meets
function groundAt(sx, sy) {
  const flat = R.unproject(sx, sy), { level } = place(); if (!level) return flat;
  for (let h = 0; h < 4.6; h += .04) { const x = flat.x - h * R.SINK, y = flat.y - h * R.SINK; if (level(x, y) >= -h - .02) return { x, y }; }
  return flat;
}
function standBy(t) { // in front of people, on the side the player is coming from
  const [x, y] = t.at(), a = Math.atan2(player.y - y, player.x - x);
  return [x + Math.cos(a) * 1.15, y + Math.sin(a) * 1.15];
}
const reachOf = t => { const [x, y] = t.from || t.at(); return Math.hypot(player.x - x, player.y - y); };
const inReach = t => reachOf(t) < t.r + .05;
function use(t) {
  if (player.job || !story.available(t)) return;
  story.S.idle = 0; guideNow.did(t.kind); if (t.id === 'put') guideNow.did('put'); guideNow.touched(t.id); if (help && help.step === 4) help = null;
  const [x, y] = t.at();
  player.face = Math.atan2(y - player.y, x - player.x); if (room()) room().turn(player.face);
  if (t.person) { const p = people[t.person]; if (p.back == null) p.home = p.yaw; p.back = 1.4; p.aim = null; if (!p.goal && !p.path) p.face = Math.atan2(player.y - p.y, player.x - p.x); }
  if (t.kind === 'talk') noted('talk', { who: t.id }); cue('talk', t.id); if (t.kind !== 'use') cue('interact');
  t.act();
}
/* ---------- help ---------- */
// somebody turns and shows him where: the arm goes out, and comes back
function point(id, at, wait = .6) { const p = people[id]; if (!p || p.away || p.path || p.goal) return; if (p.back == null) p.home = p.yaw; p.back = 1.4; p.aim = { at, wait, left: 2.6 }; }
const whereIs = plan => { const own = story.spot && story.spot(story.clue()); if (own) return own; if (Array.isArray(plan.show)) return plan.show; const t = story.things.find(q => q.id === plan.show); return t ? t.at() : null; };
const inPicture = ([x, y, z = 0], rim = 14 * R.FINE) => { const p = R.project(x, y, z), v = R.view; return p.sx > v.x + rim && p.sx < v.x + v.w - rim && p.sy > v.y + rim && p.sy < v.y + v.h - rim; };
function giveHelp(step, asked) {
  const plan = guideNow.plan(), at = plan && whereIs(plan); if (!at) return;
  if (step === 1 && asked && !inPicture(at)) step = guideNow.ask(); // a glint nobody can see is no answer
  const thing = story.things.find(q => q.id === plan.show), who = thing && thing.person;
  if (story.helped) story.helped(step, story.clue()); noted('hint', { asked }); help = { step, at, left: step === 1 ? 3.2 : step === 4 ? 14 : 0, glint: false };
  if (step === 1) { if (who) { people[who].beckon = 2.4; cue('glint'); } else if (!(story.evidence && story.evidence(story.clue()))) { help.glint = true; cue('glint'); } persist(); return; }
  const lines = step === 2 ? plan.notice : step === 3 ? plan.suggest : plan.last; if (step === 4) cue('glint');
  if (lines) { say(lines, null, { auto: true }); const id = Object.keys(people).find(k => SPEAKERS[k] === lines[0][0]); if (id && id !== who) point(id, at, .2); }
  persist();
}
function askForHelp() {
  if (paused || mode !== 'play' || !control || shift || talking() || player.job || story.busy()) return;
  if (!settings.hints) return say([['', HINTS_OFF]], null, { auto: true });
  if (help && (help.left > (help.step === 4 ? 12 : 1.8) || speaker()) || recap > 0) return; // one at a time
  cue('hint'); const step = guideNow.ask(); if (step) giveHelp(step, true);
}
function act() {
  if (paused || mode !== 'play') return;
  if (talking()) return advance();
  if (control && near) use(near);
}
const input = makeInput(canvas, { onAct: act, onPause: () => { if (mode !== 'title') setPaused(true); }, onTap: (px, py) => walkTo(px + R.view.x, py + R.view.y), onStyle: () => switchStyle(), onJournal: showJournal, onHelp: askForHelp });

let vx = 0, vy = 0, moved = 0, runs = false;
function updatePlayer(dt) {
  moved = 0; runs = false;
  if (!control) return;
  if (player.path) return; // a story is walking him
  const locked = talking() || player.job, dir = locked ? null : input.direction();
  let wx = 0, wy = 0, running = false;
  if (dir) { tap = null; running = dir.run; wx = dir.x; wy = dir.y; }
  else if (tap && !locked) {
    let [tx, ty] = tap.route[0], d = Math.hypot(tx - player.x, ty - player.y);
    while (d < (tap.route.length > 1 ? .3 : .09) && tap.route.length) {
      tap.route.shift();
      if (!tap.route.length) break;
      [tx, ty] = tap.route[0]; d = Math.hypot(tx - player.x, ty - player.y);
    }
    if (!tap.route.length || tap.thing && !tap.thing.stand && inReach(tap.thing) && reachOf(tap.thing) < 1.25) { const t = tap.thing; tap = null; if (t && inReach(t)) use(t); }
    else { running = tap.run; const ease = tap.route.length === 1 ? Math.min(1, d / .35 + .25) : 1; wx = (tx - player.x) / d * ease; wy = (ty - player.y) / d * ease; }
  }
  if (room()) { // a painted place moves him itself, along the edges of its own map
    if (!world.free(player.x, player.y)) world.unstick(player); const pull = Math.min(1, Math.hypot(wx, wy)); if (locked || !pull) room().still(); else { moved = world.step(player, ...world.onPicture(wx, wy, !!dir), running, dt, pull); runs = running && moved > 0; }
    const end = pull && !moved && dir && room().turnBack(player.x, player.y); if (end && time - turned > 9 && !speaker() && !story.busy()) { turned = time; say(story.turnBack[end], null, { auto: true }); }
    if (tap) { tap.stuck = moved ? 0 : tap.stuck + dt; if (tap.stuck > .4) tap = null; } return;
  }
  const speed = running ? MOVE.run : MOVE.walk, k = Math.min(1, dt * MOVE.accel);
  vx += (wx * speed - vx) * k; vy += (wy * speed - vy) * k;
  if (locked) { vx *= .7; vy *= .7; }
  if (Math.hypot(vx, vy) < .06) vx = vy = 0;
  if (!world.free(player.x, player.y)) world.unstick(player, dt);
  moved = vx || vy ? world.move(player, vx * dt, vy * dt) : 0;
  // at an open end of the world he says why he is not going further
  const end = (wx || wy) && moved < .4 * Math.hypot(vx, vy) * dt && place().turnBack(player.x, player.y);
  if (end && time - turned > 9 && !speaker() && !story.busy()) { turned = time; say((story.turnBack || LINES.turnBack)[end], null, { auto: true }); }
  if (tap) { tap.stuck = moved < .2 * dt ? tap.stuck + dt : 0; if (tap.stuck > .4) tap = null; }
  const going = moved > .25 * dt; runs = running && going;
  if (going) { player.face = null; turnTo(player, Math.atan2(vy, vx), dt * MOVE.turn); }
  else if (player.face != null) turnTo(player, player.face, dt * MOVE.turn);
  if (stride(player, moved, dt, going, runs)) {
    const surface = place().underfoot ? place().underfoot(player.x, player.y) : player.y > .4 && player.y < 4 ? 'road' : 'earth';
    cue('footstep', { running, surface }); if (runs && !['stone', 'floor', 'wet'].includes(surface)) FX.puff(player.x, player.y, player.yaw, 1, place().DUST);
  }
}
function pose(p, dt) {
  const go = (key, to, rate) => { p[key] += (to - p[key]) * Math.min(1, dt * rate); if (Math.abs(p[key]) < .004) p[key] = 0; };
  go('crouch', p.job === 'crouch' ? 1 : p.stoop || 0, 9); go('reach', p.job && p.job !== 'still' ? 1 : p.stoop ? .9 : 0, 10);
}
// people who were spoken to go back to what they were doing. One who is showing the way looks where he points
function manner(id, p, dt) {
  if (p.aim) { if ((p.aim.wait -= dt) < 0) { if (!p.aim.shown) { p.aim.shown = true; if (settings.hints && !help) help = { step: 1, at: [p.aim.at[0], p.aim.at[1], p.aim.at[2] ?? .4], left: 3.2, glint: true, by: id }; } p.aim.left -= dt; p.face = Math.atan2(p.aim.at[1] - p.y, p.aim.at[0] - p.x); } if (p.aim.left < 0) p.aim = null; }
  p.point += ((p.aim && p.aim.wait < 0 ? 1 : 0) - p.point) * Math.min(1, dt * 7); if (p.point < .004) p.point = 0;
  if (p.beckon > 0) { p.beckon -= dt; if (!p.path && !p.goal) { if (p.back == null) p.home = p.yaw; p.back = 1.4; p.face = Math.atan2(player.y - p.y, player.x - p.x); } }
  if (!(scene === 'velaneri' && id === 'kavya')) { p.wave += ((p.beckon > 0 ? 1 : 0) - p.wave) * Math.min(1, dt * 7); if (p.wave < .004) p.wave = 0; }
  if (p.back == null) return; if (p.path || p.goal) { p.back = null; return; }
  if (!p.aim && !(p.beckon > 0) && !speaker() && (p.back -= dt) < 0) { p.back = null; p.face = p.rest != null ? null : p.home; }
}
const everyone = () => Object.entries(people).filter(([, p]) => !p.away);
function update(dt) {
  time += dt;
  if (shift) updateShift(dt); else if (veil) veil = Math.max(0, veil - dt * 1.4);
  if (mode === 'film') { film.update(dt); if (film) subtitle(film.line()); return; }
  if (mode !== 'play') return; if (ending === 'soon') return endNow();
  if (bus) { bus.update(dt); if (bus.gone) bus = null; }
  if (room()) room().solidsNow(story.S); else {
  world.extra.length = 0;
  if (bus && bus.solid) world.extra.push(bus.solid);
  for (const [id, p] of everyone()) if (id !== 'teaSeller' && !p.own && !p.path && !(p.z > .5)) world.extra.push({ x: p.x, y: p.y, r: .22 });
  if (story.solids) world.extra.push(...story.solids()); }
  updatePlayer(dt); story.update(dt); tickDialogue(dt); chapterCard.tick(dt);
  if (recap > 0 && control && !shift && !speaker() && (recap -= dt) <= 0 && !(story.resume && story.resume())) { const l = settings.hints && (RECAP[scene] || {})[story.clue()]; if (l) say(l, null, { auto: true }); }
  // while help is given the view leans that way, but he stays in it
  const lean = help && !calm.matches && player.move < .05 && (help.step === 1 || help.step === 4 && help.left > 11.6) && (() => { const [x, y] = help.at, d = Math.hypot(x - player.x, y - player.y), k = Math.min(1, 7 / (d || 1)) * .7; return [player.x + (x - player.x) * k, player.y + (y - player.y) * k]; })();
  camera.update(dt, player, story.focus() || lean || null, talking() ? ui.box.offsetHeight / unit / R.FINE : 0);
  const said = speaker();
  for (const [id, p] of everyone()) {
    if (p.own) { p.talk += ((said === 'Stranger' || said === 'Nerali' ? .7 : 0) - p.talk) * Math.min(1, dt * 8); continue; } // somebody who goes along with him moves by herself: companion.js
    manner(id, p, dt); if (!(id === 'kavya' && scene === 'velaneri') && p.face != null && !p.path) turnTo(p, p.face, dt * 6);
    p.talk += ((said === SPEAKERS[id] ? 1 : 0) - p.talk) * Math.min(1, dt * 8);
    pose(p, dt);
  }
  // the woman by the queue stoops now and then to straighten a pot; the tea seller stirs
  if (scene === 'velaneri' && !calm.matches) { people.potWoman.stoop = Math.sin(time * .55) > .45 ? .75 : 0; people.teaSeller.reach = Math.sin(time * .8) > .2 ? .8 : 0; }
  if (!bus || bus.phase !== 'stop') player.talk += ((said === SPEAKERS.vinay ? .6 : 0) - player.talk) * Math.min(1, dt * 8);
  if (!bus || bus.phase === 'leave') pose(player, dt);
  updateBirds(birds, dt, player, bus);
  if (marker && (marker.t += dt) > .5) marker = null;
  near = null;
  if (control && !talking() && !player.job && !shift) {
    let bd = 9; const door = justIn && story.things.find(t => t.id === justIn); if (door && !inReach(door)) justIn = false;
    for (const t of story.things) if (story.available(t) && inReach(t) && t.id !== justIn) { const d = reachOf(t) / t.r; if (d < bd) { bd = d; near = t; } }
  }
  if (!ready || shift) return;
  const key = story.clue(); if (guideNow.at(key ? scene + '/' + key : null)) help = null;
  const step = guideNow.update(dt, { control: control && !shift, busy: talking() || !!player.job || story.busy() || recap > 0, speaking: !!speaker(), moved, running: runs, near: near && near.kind, journal: journey.journal, carrying: !!story.S.hands, helping: !!help });
  if (step) giveHelp(step); if (help && help.step > 1 && help.step < 4 && !speaker()) help = null;
  if (help && help.step === 4) help.at = whereIs(guideNow.plan()) || help.at; // boars do not stand still
  if (help && help.left && (help.left -= dt) <= 0) help = null;
}

/* ---------- drawing ---------- */
const INK = R.rgb(44, 32, 48), GOLD = R.rgb(255, 206, 84), CREAM = R.rgb(255, 250, 236);
const around = v => [v.x - 16, v.y - 16, v.x + v.w + 16, v.y + v.h + 16];
function draw(dt) {
  if (!pair) return drawOnce(dt);
  const due = ambientClock + dt >= 1 / TIMING.ambientFps; // the same moment twice: first Classic on the sheet above, then Illustrated on the game's own
  sideOf(art.CLASSIC, pair); if (due) ambientClock = 1; drawOnce(dt); sideOf(art.ILLUSTRATED, mine); if (due) ambientClock = 1; drawOnce(0);
}
let pair = null; // the second sheet, in #compare
function sideOf(style, sheet) { page = sheet; shown = style; frameUp(); open(scene).stage.enter(true); }
function drawOnce(dt) {
  R.dropRiders();
  if (mode === 'film') { if (film.screen) return; film.draw(dt, camera); cover(); return show(); }
  if (mode === 'title') return drawTitle(dt);
  if (room()) return drawRoom(room());
  if (darkness() !== dressed) dressUp();
  ambientClock += dt;
  if (!pair) settle(); const v = R.view, here = open(scene), t = calm.matches || LOOK.hold ? 1.2 : time, S = story.S;
  if (camera.apply() || ambientClock >= 1 / TIMING.ambientFps) {
    ambientClock = 0; here.stage.ensure(...around(v));
    here.drawAmbient(S.view, t, [heroAt(player), ...(S.step === 'under' ? [heroAt(people.kavya)] : [])]);
  }
  R.beginActors();
  R.asActor(1, () => {
    for (const [, p] of everyone()) if (!p.own && visible(p.x, p.y)) { R.onFloor(p.low || 0); drawPerson(p, t); R.onFloor(0); if (p.look === PEOPLE.dev && p.hold > .5) place().drawCan(p.hands[0][0], p.hands[0][1], p.hands[0][2] - .68); }
    face().drawActors(S, t, calm.matches);
    for (const b of birds) if (!b.gone) velaneri.drawBird(b, t);
  });
  const aboard = bus && !bus.down, me = () => { R.onFloor(player.low || 0); if (face().hero) face().hero(S, player, t); else drawPerson(player, t); if (S.lantern && !face().hero) S.flame = lantern(...(S.belt ? [player.x - Math.sin(player.yaw) * .46, player.y + Math.cos(player.yaw) * .46, player.z + 1.3] : player.hands[0]), true); if (face().carry) face().carry(S, player); R.onFloor(0); };
  const f = R.FINE, beside = everyone().map(q => q[1]).find(p => p.own && visible(p.x, p.y, 40)); // she travels with the camera as he does, so she gets a surface too
  R.shadowsOf(() => { if (beside) drawPerson(beside, t); if (bus) velaneri.busShadow(bus); if (!aboard || bus.phase === 'stop') me(); });
  R.endActors();
  // the bus and Vinay ride above the picture, each at its exact place. Aboard, he is part of the bus
  if (bus) velaneri.rideBus(bus, aboard && bus.phase !== 'arrive' ? me : null);
  if (beside) { const on = R.snapped(beside.x, beside.y, beside.z); R.ride(0, [on.sx - 34 * f, on.sy - 48 * f, on.sx + 34 * f, on.sy + 16 * f], on, () => R.asActor(beside.wade ? 1 : 2, () => drawPerson(beside, t)), true); }
  if (!aboard) { const on = R.snapped(player.x, player.y, player.z); R.ride(1, [on.sx - 34 * f, on.sy - 48 * f, on.sx + 34 * f, on.sy + 16 * f], on, () => R.asActor((control || shift) && !player.wade ? 2 : 1, me)); }
  const glow = k => { if (face().over) face().over(S, t, player); if (face().light) face().light(S, t, player, k === 1); }; // 1: his own picture
  if (face().over) face().over(S, t, player);
  FX.drawPuffs(calm.matches ? 0 : dt);
  if (face().light) face().light(S, t, player);
  R.onRiders(glow);
  if (marker) { // a small ring where the tap landed
    const p = R.project(marker.x, marker.y, place().level ? place().level(marker.x, marker.y) : 0), r = (6 - marker.t * 7) * f;
    for (let a = 0; a < 6.283; a += .2 / f) R.dot(p.sx + Math.cos(a) * r, p.sy + Math.sin(a) * r * .5, CREAM);
  }
  if (help && settings.hints) { if (help.glint) glint(help.at, 3.2 - help.left); else if (help.step === 4 && !talking()) sign(help.at); }
  cover(); show(); label();
}
function drawRoom(here) {
  camera.apply(); here.draw(ctx, story.S, calm.matches ? 1.2 : time, player, people); const v = R.view, f = R.FINE;
  if (marker) { const p = R.project(marker.x, marker.y, 0), r = (6 - marker.t * 7) * f; for (let a = 0; a < 6.283; a += .2 / f) dot(p.sx + Math.cos(a) * r, p.sy + Math.sin(a) * r * .5, CREAM); }
  if (help && settings.hints) { if (help.glint) glint(help.at, 3.2 - help.left); else if (help.step === 4 && !talking()) sign(help.at); }
  if (veil) { ctx.fillStyle = `rgba(9,26,28,${veil})`; ctx.fillRect(0, 0, v.w, v.h); } show(false); label();
}
const css = c => `rgb(${c & 255},${c >> 8 & 255},${c >> 16 & 255})`, dot = (x, y, c) => { if (!room()) return R.dot(x, y, c); ctx.fillStyle = css(c); ctx.fillRect(Math.floor(x) - R.view.x, Math.floor(y) - R.view.y, 1, 1); };
function label() {
  const v = R.view, f = R.FINE;
  if (near && !paused) { // above the object, and above Vinay's head too when the label would reach across it
    const [x, y, z] = near.at(), p = R.project(x, y, z), head = R.project(player.x, player.y, 3.8 + (player.low || 0)), half = ui.promptHalf / unit + 7 * f;
    const top = Math.min(p.sy, Math.abs(head.sx - p.sx) < half ? head.sy : 1e9);
    setPrompt(near.label(), left + (p.sx - v.x - camera.slide.x) * unit, (top - v.y - camera.slide.y) * unit - 4);
  } else setPrompt(null);
}
const cover = () => { R.fade(veil); R.onRiders(() => R.fade(veil)); };
// the finished picture goes on the page moved by a part of a pixel, so the world slides instead of hopping
// where a pixel of the picture is two and a half on the screen, a quarter of one keeps every edge off the line between two
const riders = [...document.querySelectorAll('.rider')], whole = v => (Math.round(v * unit * ratio) + ((unit * ratio) % 1 ? .25 : 0)) / ratio; let ratio = 1;
const mine = { canvas, ctx, riders }; let page = mine; // the sheet the finished picture goes on. #compare has a second
function show(raster = true) {
  const s = camera.slide, v = R.view, { canvas, ctx, riders } = page; if (raster) R.present(ctx);
  canvas.style.transform = `translate(${-whole(s.x)}px, ${-whole(s.y)}px)`;
  const up = R.lifted();
  riders.forEach((c, k) => {
    const r = up[k]; c.style.visibility = r ? 'visible' : 'hidden'; if (!r) return;
    if (c.width !== r.w || c.height !== r.h || c.unit !== unit) { c.width = r.w; c.height = r.h; c.unit = unit; c.style.width = r.w * unit + 'px'; c.style.height = r.h * unit + 'px'; }
    c.getContext('2d').putImageData(r.art, 0, 0); c.style.transform = `translate(${left + whole(r.x - v.x - s.x)}px, ${whole(r.y - v.y - s.y)}px)`;
  });
}
function drawTitle(dt) {
  ambientClock += dt; const v = R.view, still = calm.matches, t = still ? 1.2 : time, [cx, cy] = title.centre(v);
  if (camera.aim(Math.round(cx), Math.round(cy)) || ambientClock >= 1 / TIMING.ambientFps) { ambientClock = 0; titlePlace.stage.ensure(...around(v)); titlePlace.drawAmbient(t); }
  R.beginActors(); R.asActor(1, () => title.drawActors(t, still)); R.endActors(); title.light(t, still); cover(); show();
}
// the light catching on something: three or four small stars, one after another
function glint([x, y, z = 0], t) {
  const p = R.project(x, y, z * .6); for (let k = 0; k < 4; k++) {
    const u = calm.matches ? .5 : (t - k * .45) / 1.1; if (u < 0 || u > 1) continue; const f = R.FINE, r = Math.round(Math.sin(u * Math.PI) * 3 * f), a = p.sx + [-5, 6, 0, -8][k] * f, b = p.sy + [-2, 1, -8, 4][k] * f;
    dot(a, b, CREAM); for (let q = 1; q <= r; q++) for (const [i, j] of [[q, 0], [-q, 0], [0, q], [0, -q]]) dot(a + i, b + j, q === r ? GOLD : CREAM);
  }
}
// a mark over the place itself. If that is outside the picture it waits at the edge, on that side
function sign([x, y, z = 0]) {
  const p = R.project(x, y, z + .3), v = R.view, f = R.FINE, by = calm.matches ? 0 : Math.floor(time * 2.5) % 2;
  p.sx = R.clamp(p.sx, v.x + 10 * f, v.x + v.w - 10 * f); p.sy = R.clamp(p.sy, v.y + 34 * f, v.y + v.h - 12 * f);
  ['...#...', '..#o#..', '.#ooo#.', '#ooooo#', '.#ooo#.', '..#o#..', '...#...'].forEach((row, j) => [...row].forEach((c, i) => { if (c !== '.') for (let q = 0; q < f * f; q++) dot(p.sx + (i - 3) * f + q % f, p.sy + (j - 8 - by) * f + (q / f | 0), c === '#' ? INK : GOLD); }));
}
// the opening is framed closer than play, so that faces and hands can be read. One size of pixel throughout
const closer = () => mode === 'film' ? innerWidth > innerHeight ? 1.42 : 1.25 : 1;
function frameUp() { const { canvas } = page; // the canvas always covers the window; a part-pixel of overhang is split between the two sides
  dressUp(); const f = viewFor(innerWidth, innerHeight, window.devicePixelRatio || 1, closer(), room() ? room().MOST : undefined);
  ratio = window.devicePixelRatio || 1;
  const k = R.FINE, w = (f.w + 1) * k, h = (f.h + 1) * k; R.resize(w, h); unit = f.unit / k; left = f.left; // one more than fits, for the part of a pixel it slides
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } // clears it, so draw again at once
  Object.assign(canvas.style, { width: w * unit + 'px', height: h * unit + 'px', left: left + 'px' });
  document.documentElement.style.setProperty('--unit', f.unit + 'px');
}
function fit() {
  frameUp(); if (mode === 'play' && player) camera.snap(player);
  if (film) film.seek(film.now);
  if (started) { ambientClock = 1; draw(0); }
}

/* ---------- menus ---------- */
function openDialog(d) { if (d === ui.pause) cue('pause'); paused = true; input.release(); if (!d.open) d.showModal(); }
function setPaused(on) { if (!on) return ui.pause.close(); if (paused) return; openDialog(ui.pause); }
function showJournal() { if (mode !== 'play' || paused || talking() || !journey.journal || !control) return; guideNow.did('journal'); cue('journal'); noted('journal'); paused = true; input.release(); openJournal(journey.clues, journey.items); }
const SWITCHES = ['hints', 'calm', 'large', 'gentle', 'sound'], FADERS = ['music', 'effects', 'voices'];
function showSettings() { inSettings.open(); for (const k of SWITCHES) $('set-' + k).checked = settings[k]; for (const k of FADERS) $('set-' + k).value = Math.round(settings[k] * 10); openDialog(ui.settings); }
let coming = false;
async function newJourney() { if (load() && !await ask(...NEW_JOURNEY)) return; clear(); if (!first.film) cue('start'); if (!first.film || FILM_CLEARED) return startFilm(false);
  if (coming) return; coming = true; if (inPaint()) await Promise.race([fetchPictures(), new Promise(go => setTimeout(go, 6000))]); coming = false; if (mode === 'title') { skipped = false; begin(); } // the pictures of the landing, which the film would have fetched
}
const on = (id, fn) => $(id).addEventListener('click', fn);
on('pause', () => setPaused(true)); on('resume', () => ui.pause.close());
on('restart', async () => { if (!await ask(...NEW_JOURNEY)) return; if (roomOf(first.scene)) { await getReady(first.scene); if (lost(first.scene)) return say([['', UNFETCHED]], null, { auto: true }); } ui.pause.close(); clear(); shift = null; skipped = true; begin(); paused = false; canvas.focus(); });
on('to-title', () => { ui.pause.close(); showTitle(); });
on('art-style', () => { chooser.open(); openDialog($('style-view')); chooser.first().focus(); }); on('new', newJourney); on('continue', carryOn); on('settings', showSettings); on('credits', () => openDialog(ui.credits)); on('pause-settings', showSettings);
on('ending', () => lastPart(() => { journey = load(); playEnding(); }));
if (!FILM_CLEARED) $('watch').hidden = true; on('watch', () => { ui.settings.close(); startFilm(true); }); on('journal', showJournal); on('ask', () => { askForHelp(); canvas.focus({ preventScroll: true }); });
on('skip', () => { if (!film) return; skipped = film.reel === first.reel && film.now < first.wakes; cut = true; film.end(); });
for (const k of SWITCHES) $('set-' + k).addEventListener('change', e => { settings[k] = e.target.checked; saveSettings(); dress(); sound.levels(); cue('ui-toggle', settings[k]); });
for (const k of FADERS) $('set-' + k).addEventListener('input', e => { settings[k] = e.target.value / 10; saveSettings(); sound.levels(); if (k === 'voices') sound.speak('me-03'); else if (k === 'effects') cue('knock', 1); });
addEventListener('keydown', e => { if (e.code === 'KeyM' && !e.repeat && !e.ctrlKey && !e.metaKey) { mute(); $('set-sound').checked = settings.sound; } });
const styleSaid = () => art.wanted() !== art.ILLUSTRATED ? null : mode !== 'play' ? 'partly' : room() ? 'only' : !art.isPainted(scene) ? 'here' : art.stateOf(scene) === 'failed' ? 'failed' : art.stateOf(scene) === 'loading' ? 'loading' : null;
const [chooser, inSettings] = ['style-choice', 'settings-style'].map(id => makeSelector($(id), { choose: s => { switchStyle(s); cue('ui-toggle', true); art.fetchPlace(scene).then(() => { chooser.sync(); inSettings.sync(); }); }, state: styleSaid })); $('style-title').textContent = ART_STYLE.title; $('style-key').textContent = ART_STYLE.key;
function dress() { document.body.classList.toggle('large', settings.large); document.body.classList.toggle('calm', calm.matches); if (!settings.hints) { guideNow.hide(); help = null; } }
for (const b of document.querySelectorAll('dialog [data-close]')) b.addEventListener('click', () => b.closest('dialog').close());
for (const d of document.querySelectorAll('dialog')) {
  d.addEventListener('close', () => { if (document.querySelector('dialog[open]')) return; paused = false; if (mode !== 'title') canvas.focus({ preventScroll: true }); });
}
for (const id of ['box-view', 'pages-view', 'desk-view']) new MutationObserver(() => { if ($(id).open) { paused = true; input.release(); } }).observe($(id), { attributes: true });
$('title-menu').addEventListener('keydown', e => { // up and down through the menu
  const step = { ArrowDown: 1, KeyS: 1, ArrowUp: -1, KeyW: -1 }[e.code]; if (!step) return;
  const list = [...$('title-menu').querySelectorAll('button:not(:disabled)')], k = list.indexOf(document.activeElement);
  e.preventDefault(); list[(k + step + list.length) % list.length].focus();
});
ui.prompt.addEventListener('click', act);
ui.box.addEventListener('click', () => { if (talking()) advance(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) return; persist(); if (mode === 'play' && control || mode === 'film') setPaused(true); });
addEventListener('pagehide', persist);
addEventListener('resize', fit);

// what #playtest may know: where he is, what he is looking for, and whether he is free to look
const seenNow = () => {
  const play = mode === 'play' && story, field = play && scene === 'field' ? story.S : null, key = play && ready ? story.clue() : null, goal = play && ready && !bus && story.objective();
  return { mode, scene, paused, objective: goal ? goal[1] : null, key: key ? scene + '/' + key : null, free: control && !shift && !!play && !story.busy() && !player.job, talking: talking(),
    puzzle: $('box-view').open || $('pages-view').open || $('desk-view').open, journal: $('journal-view').open, film: film && mode === 'film' ? { name: film.reel === FOLKLORE ? 'story' : film.reel.name, at: film.now, of: film.reel.length } : null, suri: field && field.met.helping ? 'asked' : field && field.step === 'boars' && (field.met.offer || field.met.suri > 1) ? 'offered' : 'no' };
};
if (watched) import('./playtest.js').then(m => { playtest = m.startPlaytest({ state: seenNow, show: d => { d.addEventListener('close', () => { if (!document.querySelector('dialog[open]')) paused = false; }, { once: true }); openDialog(d); }, title: () => { shift = null; bus = null; showTitle(); }, fresh: () => { for (const k of SWITCHES) $('set-' + k).checked = settings[k]; dress(); sound.levels(); showTitle(); }, ask }); });

/* ---------- boot ---------- */
let last = performance.now(), frozen = false, baking = true, waited = 0;
const t0 = performance.now();
dress();
let wait = null; if (inLab || reviewing || comparing || stepping || released) frozen = true; else if (testing && query.get('test') !== 'title') { if (load()) wait = carryOn(); else wait = begin(); } else showTitle();
const upAndRunning = () => { started = true; draw(0); stats.bake = performance.now() - t0; stats.ready = last = performance.now(); if (mode === 'play') canvas.focus({ preventScroll: true }); document.documentElement.dataset.ready = '1'; };
before(() => getReady(first.scene));
if (released) import('./released.js').then(async old => { first = old.join(SCENES, lent); if (stepping) return import('./presentation/steps.js').then(openSteps); if (comparing) return import('./presentation/compare.js').then(openCompare); if (reviewing) return import('./review/index.js').then(m => { openReview(m); frozen = false; upAndRunning(); }); if (testing && query.get('test') !== 'title') { if (load()) await carryOn(); else begin(); } else showTitle(); frozen = false; upAndRunning(); }); else if (inLab) import('./lab/index.js').then(lab => { lab.join(SCENES); openLab(location.hash.slice(1), lab); frozen = false; upAndRunning(); }); else if (wait) { frozen = true; wait.then(() => { frozen = false; upAndRunning(); }); } else upAndRunning();
// whatever will be needed next is built in the time a frame has left over
const ahead_ = ms => id => { if (roomOf(id)) { fetched(id); return false; } if (!SCENES[id]) { need(SCENES, id).catch(() => {}); return false; } const all = Object.values(SCENES[id].place.ENTRIES), order = Object.keys(SCENES), e = order.indexOf(id) > order.indexOf(scene) ? all[0] : all[all.length - 1]; if (!fetched(id)) return false; const s = open(id).stage, p = spotIn(s.fine, e.x, e.y); return s.bakeMore(p.sx, p.sy, ms); };
function bakeAhead(ms) {
  if (mode === 'play') {
    const c = camera.centre();
    if (room()) { if (!moved) (story.ahead ? story.ahead() : SCENES[scene].beside).some(ahead_(ms)); return true; }
    if (open(scene).stage.bakeMore(c.x, c.y, ms)) return true;
    if (pair) { const k = 1 / R.FINE; return open(scene, art.CLASSIC).stage.bakeMore(c.x * k, c.y * k, ms); }
    if (turning) return true;
    if (bus || moved || reviewing) return true; // the next place can wait until he stands still
    const ahead = story.ahead ? story.ahead() : null;
    if (ahead === 'story') { lent('home', 'house'); return prepare(FOLKLORE, 0, ms); }
    if (ahead === 'ending') { lent('green', 'restored'); return prepare(theEnd().ENDING, 0, ms); }
    return (ahead || SCENES[scene].beside).some(ahead_(ms));
  }
  // the bus stop, in the edition he will see it in, so that he does not arrive in one and find himself in the other
  const stop = () => { if (!fetched(first.scene)) return true; if (roomOf(first.scene)) return false; const { stage } = open(first.scene, art.styleFor(first.scene)), way = SCENES[first.scene].place.ENTRIES.bus, p = spotIn(stage.fine, way.x, way.y); return stage.bakeMore(p.sx, p.sy, ms); };
  if (mode === 'title') { const c = title.centre(R.view); if (titlePlace.stage.bakeMore(c[0], c[1], ms)) return true; const saved = load(); if (saved) return saved.scene === first.scene ? stop() : !!SCENES[saved.scene] && !fetched(saved.scene); fetched(first.scene); first.lends(); return prepare(first.reel, 0, ms); }
  if (film.reel !== first.reel) return prepare(film.reel, film.now, ms);
  fetched(first.scene); return prepare(first.reel, film.now, ms) || stop();
}
const listen = dt => direct(dt, { mode, scene, S: story && story.S, player: mode === 'play' ? player : null, bus, film: mode === 'film' ? film : null, paused, talking: mode === 'play' && !!speaker() });
function frame(now) {
  requestAnimationFrame(frame);
  if (frozen) return;
  const gap = Math.max(0, now - last) * pace, begin = performance.now(); last = now;
  if (playtest) playtest.tick(gap / 1000);
  if (!paused) { update(Math.min(TIMING.maxStep, gap / 1000)); draw(Math.min(TIMING.maxStep, gap / 1000)); }
  else if (mode === 'play' && ready && !shift && !pair && !reviewing && !room() && art.styleFor(scene) !== shown) draw(0); // chosen in a menu: the picture behind it changes too
  if (film && film.hold) film.hold(paused);
  listen(Math.min(TIMING.maxStep, gap / 1000));
  const spare = 11 - (performance.now() - begin);
  if (spare > 4 || ++waited > 6) { waited = 0; baking = bakeAhead(Math.min(4, spare)); if (!baking && !stats.whole) stats.whole = performance.now(); }
  if (stats.on) { stats.frames.push(gap); stats.work.push(performance.now() - begin); }
}
requestAnimationFrame(frame);
function toPage(x, y, z = 0) { const p = R.project(x, y, z), r = canvas.getBoundingClientRect(), v = R.view; return [r.left + (p.sx - v.x) / v.w * r.width, r.top + (p.sy - v.y) / v.h * r.height]; }
// a handle for the automated tests, only with ?test in the address
if (testing) window.__koneru = {
  sound, stats, R, camera, get scene() { return room() || { ...place(), ...open(scene), ...open(scene).stage }; }, get at() { return scene; }, get mode() { return mode; }, get baking() { return baking; }, use: id => use(story.things.find(t => t.id === id)),
  get player() { return player; }, get story() { return story; }, get people() { return people; }, get world() { return world; }, get bus() { return bus; }, get near() { return near && near.id; }, get guide() { return guideNow; }, get going() { return !!tap; }, get help() { return help; }, askForHelp, get control() { return control; }, get paused() { return paused; }, get journey() { return journey; }, get film() { return film; }, talking, advance,
  freeze(on = true) { frozen = on; last = performance.now(); },
  get compare() { return comparing && panel; }, get steps() { return stepping && panel; }, get playtest() { return playtest; }, get review() { return reviewing && panel; },
  step(seconds, dt = 1 / 60) { for (let t = 0; t < seconds; t += dt) { if (playtest) playtest.tick(dt); if (!paused) update(dt); } ambientClock = 1; draw(dt); },
  art, switchStyle, switches, get shown() { return shown; }, get turning() { return turning; },
  listen, redraw() { ambientClock = 1; draw(0); },
  // where a point in the world is on the page, for real clicks
  toPage,
};

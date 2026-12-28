// The new opening, as a block-out to be played and argued with: from the bus to the box under the floor. Fetched only for #upstream.
// It plugs into the same game as everything else and keeps its own journey. docs/UPSTREAM-OPENING.md says what it is for.
import * as village from './village.js';
import * as home from './home.js';
import { makeStory as villageStory } from './village-story.js';
import { makeStory as homeStory } from './home-story.js';
import { REEL, playFilm, painted, fetchPictures } from './film.js';
import { getDown } from './arrival.js';
import * as W from '../data/upstream.js';
import { GUIDE, RECAP } from '../data/guidance.js';
import { CLUES } from '../data/journal.js';
import { PLACES } from '../data/interface.js';
import { SPEAKERS } from '../data/velaneri-dialogue.js';
import { MORE } from '../pictures.js';
import { VOICES } from '../sound/voices.js';
import * as sounds from '../sound/places.js';
import { sound } from '../sound/index.js';

const HERE = { 'up-village': { place: village, story: villageStory, beside: ['up-home'] }, 'up-home': { place: home, story: homeStory, beside: ['up-village'] } };
const cuts = (path, x, y, ink) => { for (const n of [0, 1, 2]) path([[x + n * 6 + 4, y], [x + n * 6, y + 13]], ink, 2); };
const PICTURES = {
  updiary({ path, boat, cuts: _, px, ink, blue }) { path([[14, 32], [14, 22]], blue, 2); path([[14, 22], [7, 12]], blue, 1); path([[14, 22], [22, 12]], blue, 1); for (const [x, y, r] of [[14, 9, 5], [9, 11, 3], [19, 11, 3]]) for (let a = 0; a < 6.283; a += .2) px(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r * .7), 1, 1, ink); px(13, 12, 3, 8, ink); cuts(path, 25, 24 - 4, ink); for (let y = 2; y < 34; y++) px(47 + (y * 7 % 5 > 2 ? 1 : 0), y, 1, 1, '#a08a64'); px(49, 0, 8, 36, '#8a5a3c'); },
  half({ path, px, ink, blue, red }) { path([[6, 6], [18, 9], [30, 6], [40, 8]], blue, 2); for (const r of [0, 2, 4]) { path([[8 + r, 20 + r / 2], [22 - r, 20 + r / 2], [22 - r, 31 - r / 2], [8 + r, 31 - r / 2], [8 + r, 20 + r / 2]], ink, 1); } for (let q = 0; q < 8; q++) px(23 + q * 2.4 | 0, 19 - q * 1.3 | 0, 2, 1, red); for (let y = 0; y < 36; y++) px(44, y, 12, 1, '#8a5a3c'); },
  slate({ px, path, ink, blue }) { px(0, 0, 56, 36, '#8f8a88'); px(3, 3, 50, 30, '#a9a39c'); path([[8, 8], [18, 7], [28, 9], [38, 7], [47, 8]], blue, 2); for (let k = 0; k < 6; k++) { px(9 + k * 7, 14, 4, 6, ink); px(10 + k * 7, 15, 2, 5, '#c9c2b6'); } for (let k = 0; k < 4; k++) path([[9, 24 + k * 2], [47, 24 + k * 2]], '#6c7d4c', 1); for (let k = 0; k < 6; k++) px(10 + k * 7, 21, 2, 2, k < 4 ? '#f2ead6' : '#77706c'); },
  banyan({ px, path, ink, blue }) { for (const [x, y, r] of [[28, 10, 8], [17, 13, 6], [39, 13, 6]]) for (let a = 0; a < 6.283; a += .06) px(Math.round(x + Math.cos(a) * r * 1.3), Math.round(y + Math.sin(a) * r * .8), 1, 1, ink); for (const x of [20, 25, 28, 31, 37]) path([[x, 15], [x, 29]], ink, x === 28 ? 3 : 1); path([[4, 33], [22, 31], [28, 30]], blue, 2); path([[28, 30], [40, 32], [52, 30]], blue, 2); },
  fold({ px, path, red }) { px(14, 5, 28, 26, '#a4cce0'); path([[14, 5], [42, 31]], '#7fa9c4', 1); path([[42, 5], [14, 31]], '#7fa9c4', 1); path([[14, 18], [42, 18]], '#7fa9c4', 1); px(34, 9, 3, 3, red); px(33, 10, 5, 1, red); px(35, 8, 1, 5, red); },
};
export function join(scenes) {
  Object.assign(scenes, HERE); Object.assign(PLACES, W.PLACES); Object.assign(CLUES, W.CLUES); Object.assign(SPEAKERS, W.PEOPLE); Object.assign(MORE, PICTURES);
  for (const [id, words] of [['up-village', W.VILLAGE], ['up-home', W.HOUSE]]) { GUIDE[id] = words.GUIDE; RECAP[id] = words.RECAP; }
  VOICES.Yellamma = VOICES['Lakshmi Amma']; VOICES.Mallesh = VOICES.Suri;
  // long stretches with no music at all: the stream has to be heard before anybody says a word about it
  sounds.PLACES['up-village'] = { song: 'village', level: .7, beds: { wind: .4, leaves: .6, stream: .3, river: 0 }, life: sounds.PLACES.velaneri.life }; sounds.PLACES['up-home'] = { ...sounds.PLACES.house, level: .7 };
  // the film brings its own sound, and nothing plays under it, before it or over the first steps
  sounds.SHOTS.waterfall = { song: null, beds: {} }; sound.FILMS[REEL.name] = []; sounds.PLACES.title = { ...sounds.PLACES.title, song: null }; sounds.PLACES['up-village'].song = null;
  if (painted()) fetchPictures();
  return { scene: 'up-village', reel: REEL, wakes: REEL.length, lends() {}, film: playFilm, arrive: getDown };
}

// The rest of Chapter III, fetched when he gets near it. A chapter file lists its scenes, and the words that belong to them.
import * as gallery from '../scenes/gallery.js';
import { makeStory as galleryStory } from '../scenes/gallery-story.js';
import * as galleryWords from '../data/gallery-dialogue.js';
import * as divide from '../scenes/divide.js';
import { makeStory as divideStory } from '../scenes/divide-story.js';
import * as divideWords from '../data/divide-dialogue.js';
import * as pool from '../scenes/pool.js';
import { makeStory as poolStory } from '../scenes/pool-story.js';
import * as poolWords from '../data/pool-dialogue.js';
import { PLACES, CLUES, ITEMS, SPEAKERS, SPOKEN } from '../data/chapter-three.js';

export const SCENES = {
  gallery: { place: gallery, story: galleryStory, beside: ['passage', 'divide'], words: galleryWords },
  divide: { place: divide, story: divideStory, beside: ['gallery', 'pool'], words: divideWords },
  pool: { place: pool, story: poolStory, beside: ['divide'], words: poolWords },
};
// the small drawings in the diary for these
export const PICTURES = {
  drum({ px, path, ink, blue }) { for (const r of [14, 12, 4]) for (let a = 0; a < 6.283; a += .05) px(Math.round(20 + Math.cos(a) * r), Math.round(18 + Math.sin(a) * r * .8), 1, 1, ink); for (let k = 0; k < 8; k++) { const a = k * .785; path([[Math.round(20 + Math.cos(a) * 5), Math.round(18 + Math.sin(a) * 4)], [Math.round(20 + Math.cos(a) * 11), Math.round(18 + Math.sin(a) * 9)]], ink); } path([[36, 8], [36, 31]], blue, 2); path([[41, 8], [52, 8], [52, 31], [41, 31], [41, 8]], ink); path([[44, 26], [44, 12], [49, 12], [49, 26]], ink); },
  tape({ px, path, ink, red }) { px(4, 10, 14, 14, '#deac46'); path([[4, 10], [18, 10], [18, 24], [4, 24], [4, 10]], ink); px(8, 14, 6, 6, '#efe2c2'); px(18, 20, 34, 4, '#f4d27a'); for (let k = 0; k < 11; k++) px(20 + k * 3, 20, 1, k % 3 ? 2 : 4, ink); path([[44, 27], [44, 32]], red, 1); path([[41, 29], [47, 29]], red); },
  bluepipe({ px }) { px(0, 0, 56, 36, '#5b5468'); px(0, 11, 56, 14, '#a8b0b8'); px(0, 11, 56, 3, '#d6dce0'); px(0, 21, 56, 4, '#78808c'); px(20, 11, 16, 14, '#3068ac'); px(20, 11, 16, 3, '#6a9cd0'); px(24, 15, 8, 6, '#f4e2ba'); px(26, 16, 4, 4, '#3068ac'); for (const x of [6, 48]) { px(x, 8, 3, 20, '#78808c'); } },
};
export const NAMES = { PLACES, CLUES, ITEMS, SPEAKERS, SPOKEN };

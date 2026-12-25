// Chapter VI and the end, fetched when the water starts for home.
import { village, restored } from '../scenes/village.js';
import { makeStory as villageStory, restoredStory } from '../scenes/village-story.js';
import * as villageWords from '../data/village-dialogue.js';
import * as meadow from '../scenes/meadow.js';
import { makeStory as meadowStory } from '../scenes/meadow-story.js';
import * as meadowWords from '../data/meadow-dialogue.js';
import * as home from '../scenes/home.js';
import { makeStory as homeStory } from '../scenes/home-story.js';
import * as homeWords from '../data/home-dialogue.js';
import { PLACES, CLUES, ITEMS, SPEAKERS } from '../data/chapter-six.js';
import { ENDING } from '../film/ending.js';
import { openFinale } from '../finale.js';
export { ENDING, openFinale };

export const SCENES = {
  village: { place: village, story: villageStory, beside: ['meadow'], words: villageWords },
  meadow: { place: meadow, story: meadowStory, beside: ['home'], words: meadowWords },
  home: { place: home, story: homeStory, beside: [], words: homeWords },
  restored: { place: restored, story: restoredStory, beside: [], words: { GUIDE: {}, RECAP: { free: villageWords.RECAP.free } } },
};
export const PICTURES = {
  notches({ px, path, ink, blue, red }) { px(4, 16, 48, 5, '#8a8078'); px(4, 21, 48, 12, '#cfc6be'); for (const x of [12, 26, 40]) px(x, 16, 4, x === 26 ? 7 : 5, ink); px(27, 4, 3, 16, '#a8743e'); path([[6, 26], [14, 24], [22, 26]], blue); path([[34, 26], [42, 24], [50, 26]], blue); },
  spout({ px, path, ink, blue }) { px(4, 4, 6, 30, '#cfc6be'); px(10, 10, 14, 4, '#8a8078'); px(10, 14, 14, 2, ink); for (let y = 15; y < 25; y++) px(22 + (y % 3 === 0), y, 2, 1, blue); px(16, 24, 16, 9, '#dcaa44'); px(18, 22, 12, 2, '#dcaa44'); px(18, 24, 3, 6, '#fff0b0'); },
};
export const NAMES = { PLACES, CLUES, ITEMS, SPEAKERS };

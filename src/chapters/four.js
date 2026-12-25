// Chapter IV, fetched when he gets near it.
import * as stand from '../scenes/stand.js';
import { makeStory as standStory } from '../scenes/stand-story.js';
import * as standWords from '../data/stand-dialogue.js';
import * as yard from '../scenes/yard.js';
import { makeStory as yardStory } from '../scenes/yard-story.js';
import * as yardWords from '../data/yard-dialogue.js';
import * as lesson from '../scenes/lesson.js';
import { makeStory as lessonStory } from '../scenes/lesson-story.js';
import * as lessonWords from '../data/lesson-dialogue.js';
import { PLACES, CLUES, ITEMS, SPEAKERS, SPOKEN } from '../data/chapter-four.js';

export const SCENES = {
  stand: { place: stand, story: standStory, beside: ['yard'], words: standWords },
  yard: { place: yard, story: yardStory, beside: ['lesson'], words: yardWords },
  lesson: { place: lesson, story: lessonStory, beside: ['yard'], words: lessonWords },
};
export const PICTURES = {
  truck({ px, path, ink, blue }) { px(6, 10, 30, 13, '#d6d6d6'); px(6, 15, 30, 4, '#3a6ca8'); px(38, 8, 12, 15, '#3a6ca8'); px(41, 11, 7, 5, '#bcd4e0'); px(4, 23, 48, 3, '#46424e'); for (const x of [10, 19, 43]) { px(x, 24, 6, 6, '#36303a'); px(x + 2, 26, 2, 2, '#a8b0b8'); } px(6, 19, 12, 4, '#a4562e'); px(21, 20, 9, 3, '#a4562e'); },
  loads({ px, ink, red }) { px(3, 4, 22, 28, '#efe2c2'); px(31, 4, 22, 28, '#dfe8ea'); for (let k = 0; k < 7; k++) { px(6, 8 + k * 3, 16, 1, k > 3 ? red : ink); if (k < 4) px(34, 8 + k * 3, 16, 1, ink); } px(5, 19, 1, 9, red); px(22, 19, 1, 9, red); },
  gauges({ px, path, ink, red }) { for (const [x, a] of [[15, -8], [41, 8]]) { for (let t = 0; t < 6.283; t += .06) px(Math.round(x + Math.cos(t) * 11), Math.round(17 + Math.sin(t) * 11), 1, 1, ink); path([[x, 18], [x + a, 18 - Math.abs(a) + 2]], a < 0 ? red : ink, 2); px(x - 1, 30, 3, 5, ink); } },
  permit({ px, path, ink, red }) { px(10, 2, 36, 32, '#efe2c2'); px(14, 6, 14, 2, '#3a6ca8'); for (let k = 0; k < 4; k++) px(14, 11 + k * 3, 26 - k * 3, 1, ink); path([[24, 27], [26, 23], [29, 27], [31, 24], [34, 28], [40, 26]], ink); path([[22, 30], [42, 30]], red); },
  staffs({ px, path }) { path([[8, 32], [44, 4]], '#c89a4e', 3); path([[12, 4], [48, 32]], '#a8763a', 3); px(25, 15, 6, 6, '#f4e2ba'); },
};
export const NAMES = { PLACES, CLUES, ITEMS, SPEAKERS, SPOKEN };

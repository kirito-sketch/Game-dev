// Chapter V, fetched when he goes down.
import * as court from '../scenes/court.js';
import { makeStory as courtStory } from '../scenes/court-story.js';
import * as courtWords from '../data/court-dialogue.js';
import * as gate from '../scenes/gate.js';
import { makeStory as gateStory } from '../scenes/gate-story.js';
import * as gateWords from '../data/gate-dialogue.js';
import { PLACES, CLUES, ITEMS, SPEAKERS, SPOKEN } from '../data/chapter-five.js';

export const SCENES = {
  court: { place: court, story: courtStory, beside: ['gate'], words: courtWords },
  gate: { place: gate, story: gateStory, beside: ['court'], words: gateWords },
};
export const PICTURES = {
  signs({ px, path, ink, blue, red }) { for (const x of [3, 21, 39]) { px(x, 4, 14, 28, '#cfc6be'); px(x, 4, 14, 2, '#efe8dc'); px(x, 30, 14, 2, '#8a8078'); } for (const y of [13, 18, 23]) path([[5, y], [8, y - 2], [11, y], [15, y - 2]], blue); path([[28, 12], [25, 18], [28, 24], [31, 18], [28, 12]], ink); path([[23, 16], [25, 22], [28, 24], [31, 22], [33, 16]], ink); px(43, 12, 2, 3, ink); px(48, 12, 2, 3, ink); px(42, 15, 9, 7, ink); px(44, 17, 2, 2, '#cfc6be'); px(47, 17, 2, 2, '#cfc6be'); px(44, 22, 5, 3, ink); },
  dance({ px, path, ink, blue, red }) { for (const [x, c] of [[10, blue], [28, red], [46, '#c8862a']]) { px(x - 2, 8, 5, 5, '#a8743e'); px(x - 3, 13, 7, 11, c); px(x - 3, 24, 2, 7, ink); px(x + 2, 24, 2, 7, ink); } path([[13, 16], [17, 18], [17, 27]], blue); px(30, 28, 5, 2, '#f4f0ff'); px(43, 6, 7, 3, '#e0a040'); path([[50, 15], [53, 10]], ink); },
  carved({ px, path, ink }) { px(8, 2, 40, 33, '#b8aea6'); for (let a = 0; a < 6.283; a += .05) px(Math.round(28 + Math.cos(a) * 15), Math.round(18 + Math.sin(a) * 15), 1, 1, '#7a7068'); px(25, 7, 7, 7, '#efe8dc'); px(23, 6, 3, 9, '#7a7068'); px(23, 14, 11, 9, '#e0d8cc'); path([[22, 24], [35, 27], [22, 29]], '#efe8dc', 2); path([[30, 21], [33, 24], [38, 24], [41, 21], [30, 21]], ink); },
  gateheld({ px, path, ink, blue }) { px(2, 28, 52, 5, blue); for (let a = 0; a < 6.283; a += .05) px(Math.round(36 + Math.cos(a) * 11), Math.round(16 + Math.sin(a) * 11), 1, 1, ink); path([[36, 5], [36, 27]], ink); path([[25, 16], [47, 16]], ink); path([[12, 12], [20, 14], [26, 13]], '#a8743e', 2); path([[12, 18], [20, 18], [26, 17]], '#a8743e', 2); px(8, 11, 4, 9, '#b89e68'); },
};
export const NAMES = { PLACES, CLUES, ITEMS, SPEAKERS, SPOKEN };

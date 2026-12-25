// #waterlab, #companionlab and #togetherlab. Fetched only when one of them is in the address. Nothing here is part of the game.
import { ROOMS } from './rooms.js';
import { makePanel } from './panel.js';
import { NAMES } from '../data/lab.js';
import * as sounds from '../sound/places.js';
import * as names from '../data/interface.js';
export function join(scenes) {
  Object.assign(scenes, ROOMS); for (const id in ROOMS) { sounds.PLACES[id] = { song: 'hill', level: .45, beds: { stream: .1, room: .7 }, life: [['drip', 3, 9]], indoors: true }; names.PLACES[id] = NAMES[id]; }
}
export { makePanel };

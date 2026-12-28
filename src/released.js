// Chapter I as it was released in December 2026: the drive home, the tank, the paper boat and the three discs. It is not in the game any
// more. The tests and #visualreview still play it, as the measure for everything that both have in common. Fetched only for them.
import * as velaneri from './scenes/velaneri.js';
import * as house from './scenes/house.js';
import { makeStory as velaneriStory } from './scenes/velaneri-story.js';
import { makeStory as houseStory } from './scenes/house-story.js';
import { OPENING } from './film/opening.js';
import { CHAPTER } from './data/opening.js';
import { PLACES } from './sound/places.js';
import { GUIDE, RECAP, FIRST_GUIDE, FIRST_RECAP } from './data/guidance.js';
export function join(scenes, lent) {
  Object.assign(scenes, { velaneri: { place: velaneri, story: velaneriStory, beside: ['house'] }, house: { place: house, story: houseStory, beside: ['velaneri'] } }); Object.assign(GUIDE, FIRST_GUIDE); Object.assign(RECAP, FIRST_RECAP); PLACES.title.song = 'title';
  return { scene: 'velaneri', reel: OPENING, wakes: 129, card: CHAPTER, lends: () => lent('dry', 'velaneri') };
}

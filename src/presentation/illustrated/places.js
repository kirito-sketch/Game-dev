// Every place that has no painting of its own, in the Illustrated Edition. The place is the one Classic draws, with all its people,
// puzzles and walls. Only what it is drawn with is changed: see country.js. The Hidden Valley alone has a file of its own.
import { AS_FILMED } from '../../look.js';
import * as R from '../../renderer.js';
import { lookFor, PAINTED } from '../../look/index.js';
import { pack } from '../asset-loader.js';
import { countryArt } from './country.js';
import { makeHero } from './hero.js';
export const PACK = 'assets/illustrated/valley', packs = place => ['valley', 'vinay', ...(place.ART || [])].map(n => 'assets/illustrated/' + n); // a place names what else it needs
const looks = new Map(), soft = new Map(); // people as Classic makes them clearer, but nothing laid over a painted one
export async function dress(place, trial) {
  const list = packs(place), key = list.join(' '), got = await Promise.all(list.map(pack)), art = Object.assign({}, ...got), was = looks.get(key), same = was && got.every((g, i) => g === was.got[i]);
  const mine = same ? was.look : { ...AS_FILMED, ...PAINTED, id: `country ${key} `, fine: 2, dot: 2, grain: .16, art: countryArt(art, place) }; if (!same) looks.set(key, { got, look: mine });
  const boy = mine.art.things.person, his = place.WHO ? (S, p, t) => boy(p, t) : makeHero(art, trial);
  return { pack: list, hero: his, look: mine,
    worn(night) { const { clear, drive, mix } = lookFor('play', night); if (!soft.has(clear)) soft.set(clear, { dress: clear.dress, bare: true, begin() {}, rim() {} }); return { ...mine, clear: soft.get(clear), drive, mix }; },
    open: () => place.open(), drawActors: (S, t, calm) => place.drawActors(S, t, calm), over: place.over && ((S, t, v) => place.over(S, t, v)), carry: place.carry && ((S, p) => place.carry(S, p)),
    light: place.light && ((S, t, v, own) => own ? R.sparing(() => place.light(S, t)) : place.light(S, t)) };
}

// Velaneri again, the same morning: the same ground and the same channel, with everybody out beside it. Drawn by velaneri.js.
// Story logic is in village-story.js. restored() is the same place some weeks later, when the rains have been.
import { PALETTE as C, PEOPLE } from '../config.js';
import * as R from '../renderer.js';
import * as P from '../props.js';
import * as L from '../countryside.js';
import * as FX from '../effects.js';
import { newPerson } from '../characters.js';
import * as V from './velaneri.js';
export const ART = ['village', 'cast', 'cast-2']; // what the Illustrated Edition fetches for it
const { CH } = V, at = (look, x, y, yaw, more) => Object.assign(newPerson(typeof look === 'string' ? PEOPLE[look] : look, x, y, yaw), more);
export const SLATE = [4.6, 4.42, 6, 4.5], GATE = [-16.2, 4.9], NOTCH = [1.95, 5.62];
const box = (x0, y0, x1, y1, id) => ({ x0, y0, x1, y1, id });
export function slate(rows) { // the turns, in chalk, where anybody can read them
  const [x0, y0, x1, y1] = SLATE; for (const x of [x0 + .06, x1 - .06]) R.box(x - .05, y0, 0, x + .05, y1, 1.95, C.wood, x); R.box(x0, y0, .62, x1, y1, 1.85, [58, 62, 72], 4); R.boxShadow(x0, y0, x1, y1, 1.8);
  for (let k = 0; k < rows; k++) { const z = 1.66 - k * .19; for (let a = x0 + .14; a < x1 - .14; a += .045) if (a < x0 + .24 ? true : a > x0 + .34 && R.hash(Math.floor(a * 9), k + 3) > .3 && a < x1 - .3 - R.hash(k, 5) * .3) for (const w of [0, .05]) R.plot(a, y1 + .03, z + w, R.rgb(238, 236, 226)); }
}
const animals = (S, t) => { if (S.share.at.basin > .5) { L.goat(-3.1, 7.9, t, 1, C.goatBrown); L.goat(-1.6, 8.7, t, 2, C.goatPale, -1); } L.hen(-4, 5.4, t, 3, C.goatPale); if (S.share.at.main > .8) L.hen(8.7, 5.2, t, 2, C.egret); };
function common(S, t, calm) {
  V.drawBoard(S.angle * Math.PI / 2); V.drawReed(t); slate(S.rows); animals(S, t);
  const b = S.boat; if (b.seen) P.paperBoat(b.x, b.y, -.17 + (calm ? 0 : Math.sin(t * 3)) * .025, b.yaw, calm ? 0 : Math.sin(t * 3) * .1, b.kind !== 'his'); for (const [x, y, c] of S.full || []) { P.pot(x, y, 0, .26, c); R.drum(x, y, .13, .42, .44, C.water[3]); }
}
const over = (S, t) => { const b = S.boat, on = V.wet; if (b.seen) FX.rings(b.x, b.y, -.18, t, b.trip ? .4 : .8, { on, reach: .6 }); if (S.share.at.basin > .9) FX.rings(CH.basin.x, CH.basin.y, -.18, t, 1.7, { on, reach: .9 }); FX.splash(CH.fork, 5.3, -.16, S.t - (S.burst ?? 99), .8, { on }); };
const own = { ...V, HERS: undefined, over, light(S, t) { R.grade([1.02, .97, .9], []); if (S.rain) S.rain(t); }, inBounds: V.inBounds, GRID: V.GRID };
export const village = { ...own, open: () => V.open('now'),
  drawActors(S, t, calm) { common(S, t, calm); V.drawClearedLeaves(); V.drawValve(4); },
  people: () => ({ kavya: at('kavya', 6.7, 4.35, 2.4), suri: at('suri', -3.5, 5.3, .3), lali: at('lali', -1.3, 4.6, 1.2), chinna: at('chinna', -2.2, 4.8, 1.2), teaSeller: at('teaSeller', -9.2, 4.2, .4), potWoman: at('potWoman', 9.4, 7.3, -1.6), neighbour: at('neighbour', -5.4, -1.2, -.8), farmer: at('farmer', -2.4, -3.4, 2.6) }),
  colliders: [...V.colliders.filter(c => c.id !== 'dog'), box(4.5, 4.3, 6.1, 4.6, 'slate')], ENTRIES: { hill: { x: -.8, y: -9.6, yaw: 1.5 }, lane: { x: -15.9, y: 4, yaw: -.4 } }, turnBack: (x, y) => x < V.ROAD.from + .5 ? 'west' : x > V.ROAD.to - .5 ? 'east' : y < -10.2 && x > -2.4 && x < .5 ? 'hill' : null };
// after the rains
export const restored = { ...own, ART, open: () => V.open('after'),
  drawActors(S, t, calm) { common(S, t, calm); if (S.hatch) S.hatch(); },
  people: () => ({ kavya: at('kavya', 6.7, 4.35, 2.4), amma: at('amma', 8.4, -3.6, 1.2), suri: at('suri', -5.8, 3.4, .3), lali: at('lali', -1.5, 4.7, 1.2), chinna: at('chinna', -2.5, 4.9, 1.2), teaSeller: at('teaSeller', -10.6, 6.1, .5), potWoman: at('potWoman', 9.4, 7.5, -1.6), basha: at({ ...PEOPLE.farmer, as: 'driver', shirt: [196, 120, 70] }, 14.6, 1.6, 2.8) }),
  colliders: [...V.colliders.filter(c => !['dog', 'tank', 'feed-pipe', 'hose', 'pots-left', 'pots-right', 'spout'].includes(c.id)), box(4.5, 4.3, 6.1, 4.6, 'slate'), box(10, 5.4, 11.5, 7, 'spring')], ENTRIES: { door: V.ENTRIES.door, lane: { x: -15.9, y: 4, yaw: -.4 } } };

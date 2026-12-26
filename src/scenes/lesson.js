// The village as it was when he was small: green, with water in the channel, and his grandfather with two bamboo poles.
import { PALETTE as C, PEOPLE } from '../config.js';
import * as R from '../renderer.js';
import * as V from './velaneri.js';
import * as FX from '../effects.js';
import * as D from '../spar.js';
import { newPerson } from '../characters.js';
export const ART = ['village', 'cast', 'cast-2']; // what the Illustrated Edition fetches for it
export const WHO = 'vinayBoy';
export const open = () => V.open('then');
export const people = () => ({ thatha: newPerson(PEOPLE.raghava, 9.6, 1.9, Math.PI), ammaThen: newPerson(PEOPLE.ammaYoung, 8.4, -3.7, 1.7) });
export const colliders = V.colliders, GRID = V.GRID, DUST = [190, 160, 120], underfoot = V.underfoot || (() => 'earth');
export const inArena = (x, y) => x > 3.6 && x < 13.4 && y > -2.6 && y < 4.4;
export const inBounds = (x, y) => x > 2.6 && x < 14 && y > -5 && y < 4.9;
export const turnBack = () => 'any';
export const ENTRIES = { start: { x: 6.2, y: 1.9, yaw: 0 } };
export function drawActors(S, t) { if (S.spar) S.spar.staffs(); else if (S.poles) { D.staff(S.people.thatha, 'rest'); if (S.poles > 1) D.staff(S.player, 'rest'); } }
export function light(S, t) { R.grade([1.05, .99, .86], []); FX.leaves(-1, -4, 13, 8, 5, 10, t * 1.4); if (S.spar) S.spar.marks(t); }

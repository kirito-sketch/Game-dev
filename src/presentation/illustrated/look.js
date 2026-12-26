// What the Illustrated Edition wears: the finer picture, and its own ground and rock. Vinay is drawn by hero.js, exactly as painted,
// so he is given no second outline and no rim of light.
import { AS_FILMED } from '../../look.js';
import { lookFor, PAINTED } from '../../look/index.js';
import { cliff } from './paint.js';
import { rgb } from '../../renderer.js';
const { edge, ...rest } = PAINTED.art; // the pictures bring their own outlines
export const ILLUSTRATED_LOOK = { ...AS_FILMED, ...PAINTED, id: 'painted ', fine: 2, grain: .16, art: { ...rest, cliff, edge: null, ghost: rgb(48, 44, 68) } };
const bare = new Map();
export function illustratedLook(night) {
  const { clear, drive, mix } = lookFor('play', night); if (!bare.has(clear)) bare.set(clear, { dress: clear.dress, bare: true, begin() {}, rim() {} });
  return { ...ILLUSTRATED_LOOK, clear: bare.get(clear), drive, mix };
}

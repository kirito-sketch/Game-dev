// How the picture, the view and the sound are being made. The game itself leaves all of this alone, and then nothing changes.
// Only #visualreview sets it, to try one thing at a time. See docs/VISUAL-REVIEW.md
export const LOOK = {
  id: '',       // which look is on, so that things drawn once and kept are kept apart
  grain: 1,     // how much speckle there is in wood, stone and leaves
  art: null,    // other ways to paint: grounds, trees, tiles, rocks, water
  light: null,  // pools of light and shade laid over a place when it is built: { place: { at(x, y, z, ix, iy), tree(name, x, y), grade } }
  clear: null,  // people who stand out: { vinay, scale, quiet, rim }
  hold: false,  // the scenery stands still
  drive: null,  // another way for the camera to move
  mix: null,    // another way to choose what is heard
};

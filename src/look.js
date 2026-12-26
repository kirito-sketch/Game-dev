// How the picture, the view and the sound are being made. AS_FILMED is how the films are drawn, and how the whole game was once:
// with it nothing is changed, to the pixel. Play and the title wear what src/look/ holds. See docs/VISUAL-REVIEW.md
export const AS_FILMED = {
  id: '',       // which look is on, so that things drawn once and kept are kept apart
  grain: 1,     // how much speckle there is in wood, stone and leaves
  dither: true, // whether tones are grained together where they meet
  fine: 1,      // how many pixels of the picture lie along one pixel of the game. The world, the camera and the walking never know
  art: null,    // other ways to paint: grounds, trees, tiles, rocks, water
  light: false, // whether the pools of light and shade that belong to a place are laid over it when it is built
  clear: null,  // people who stand out, and those who step back
  hold: false,  // the scenery stands still
  drive: null,  // another way for the camera to move
  mix: null,    // another way to choose what is heard
};
export const LOOK = { ...AS_FILMED };

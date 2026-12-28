// Menus, hints and credits. Edit freely: nothing here is code.
export const PLACES = { busstop: 'Velaneri', lane: 'The lane', courtyard: 'Home', channel: 'Behind the house', velaneri: 'Velaneri', house: 'Grandfather’s house', field: 'Suri’s field', fork: 'The hill', valley: 'Behind the roots', cave: 'Under the lotus door', passage: 'The dry passage' }; // shown only if a place needs a moment to load

// First-time hints. Each goes away for good once it has been done. [keyboard and mouse, touch]
export const HINTS = {
  move: ['W A S D or the arrow keys to walk', 'Tap the ground to walk'],
  talk: ['E to talk', 'Tap someone to talk'],
  look: ['E to look closer', 'Tap a thing to look closer'],
  use: ['E to use your hands', 'Tap a thing to use it'],
  run: ['Hold Shift to run', 'Tap twice to run'],
  put: ['Stand still, then E to put it down', 'Stand still, then tap it to put it down'],
  ask: ['H if you’d like a hint', 'Tap the question mark for a hint'],
  journal: ['J to read what you’ve found', 'Tap the diary to read what you’ve found'],
};
export const HINTS_OFF = 'Hints are off. You can turn them on in Settings.';
export const NEW_JOURNEY = ['Begin again?', 'Your saved journey will be replaced.'];
export const UNKEPT = 'This browser isn’t keeping saves. Your game will last until you close the tab.';
export const UNFETCHED = 'The next place didn’t load. Check your connection and try again.';
export const CREDITS = [
  ['Created and directed by', 'Arun'],
  ['Story and game direction', 'Arun with ChatGPT'],
  ['Painted places and people', 'ChatGPT, for this game'],
  ['Programming and pixel art', 'Claude'],
  ['Lettering', 'Koneru Pixel, drawn for this game. Telugu title traced from Ramaraja (OFL)'],
  ['Renderer', 'Adapted from Pixel Plays, copyright 2026 Amir Mushich, MIT License'],
  ['Water, flame and firefly effects', 'Adapted from PixelFX, copyright 2026 Patch and Hugo Duprez, MIT License'],
  ['Music and sound', 'Made in code for this game. Sound maker adapted from ZzFX, copyright 2019 Frank Force, MIT License'],
  ['Village morning tune', 'Made for this game with ChatGPT'],
  ['Spoken voices', 'Computer voices made with Kokoro-82M, Apache License 2.0'],
];

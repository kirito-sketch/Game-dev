// Menus, hints and credits. Edit freely: nothing here is code.
export const PLACES = { velaneri: 'Velaneri', house: 'Grandfather’s house' }; // shown only if a place needs a moment to load

// First-time hints. Each goes away for good once it has been done. [keyboard and mouse, touch]
export const HINTS = {
  move: ['W A S D or the arrow keys to walk', 'Tap the ground to walk'],
  talk: ['E to talk', 'Tap someone to talk'],
  look: ['E to look closer', 'Tap a thing to look closer'],
  use: ['E to use your hands', 'Tap a thing to use it'],
  run: ['Hold Shift to run', 'Tap twice to run'],
  journal: ['J to read what you’ve found', 'Tap the diary to read what you’ve found'],
};
export const NEW_JOURNEY = ['Begin again?', 'Your saved journey will be replaced.'];
export const END = { title: 'Something is moving under the old well.', text: 'Vinay has half a map, a torn diary, and one instruction: listen.', note: 'This is as far as the story goes for now.' };
export const CREDITS = [
  ['Created and directed by', 'Arun'],
  ['Story and game direction', 'Arun with ChatGPT'],
  ['Programming and pixel art', 'Claude'],
  ['Lettering', 'Koneru Pixel, drawn for this game. Telugu title traced from Ramaraja (OFL)'],
  ['Renderer', 'Adapted from Pixel Plays, copyright 2026 Amir Mushich, MIT License'],
];

// Where a few things that happen are mentioned: a hint, a wrong try, a talk. Nobody listens in the ordinary game.
// Only #playtest puts somebody here, and what is heard stays in this browser. See docs/PLAYTEST.md.
let listener = null;
export const noted = (what, about = {}) => { if (listener) listener(what, about); };
export const listenWith = fn => { listener = fn; };

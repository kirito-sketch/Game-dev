// The game announces every audible moment here and knows nothing else about sound. src/sound/ listens and plays.
// What each announcement sounds like is in src/sound/effects.js. A new cue must be given a sound there, or listed as silent.
const listeners = new Set();
export const onCue = fn => { listeners.add(fn); return () => listeners.delete(fn); };
export const cue = (name, detail) => { for (const fn of listeners) fn(name, detail); };

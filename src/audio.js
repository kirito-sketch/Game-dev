// The prototype is silent. The game announces every audible moment here, so sound can be added without touching
// game code: import { onCue } and play something. Voice lines carry the id of the dialogue line.
// Cues: footstep, board, leaves, tap-off, water (level 0..1), brush, talk, line, bus-arrive, bus-leave, boat-return, end
const listeners = new Set();
export const onCue = fn => { listeners.add(fn); return () => listeners.delete(fn); };
export const cue = (name, detail) => { for (const fn of listeners) fn(name, detail); };

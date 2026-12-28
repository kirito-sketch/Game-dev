// Words for choosing how the game is drawn. Edit freely: nothing here is code.
export const ART_STYLE = {
  title: 'Art Style',
  classic: ['Classic', 'Original pixel art'],
  illustrated: ['Illustrated', 'Painterly pixel art'],
  anytime: 'Switch art styles anytime during your journey.',
  key: 'Press G to switch while you play.',
  partly: 'Every place you walk through is painted. The title and the short films stay Classic.',
  here: 'This place isn’t painted yet, so it’s shown in Classic for now.',
  only: 'Chapter I outdoors is painted, and has no Classic version yet.',
  loading: 'Getting the paintings ready…',
  failed: 'The paintings didn’t load, so this is Classic for now. Choose Illustrated to try again.',
};
// shown for a moment at the top of the screen
export const NOTICES = {
  only: 'This place is painted in both editions.',
  classic: 'Classic Edition', illustrated: 'Illustrated Edition', loading: 'Illustrated Edition is loading',
  elsewhere: 'Classic Edition for now. This place isn’t painted yet.',
  failed: 'Classic Edition for now. The paintings didn’t load.',
};
// #compare, for showing the two side by side
export const COMPARE = {
  left: 'Classic', right: 'Illustrated', divider: 'Divider between Classic and Illustrated. Drag it, or use the left and right arrow keys.',
  spots: { bank: 'Near bank', bridge: 'Bridge', door: 'Door' }, turn: 'Turn Vinay', hide: 'Hide controls (C)', back: 'Press C to bring the controls back',
  waiting: 'Getting both editions ready…', failed: 'The paintings didn’t load.', again: 'Try again', leave: 'Leave',
};
// #steps, for judging a painted walk before it goes into the game
export const STEPS = { painted: 'Painted steps', now: 'As it is now', full: 'Full speed', slow: 'Quarter speed', again: 'Back to the start', leave: 'Leave' };

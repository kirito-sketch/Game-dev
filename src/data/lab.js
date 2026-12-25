// The words of #waterlab, #companionlab and #togetherlab: rooms for trying the mechanics of Chapter III. Nothing here is story.
// Lines in square brackets are placeholders. The real ones are being written.
export const NAMES = { waterlab: 'Water', riverlab: 'Kinds', companionlab: 'Her', togetherlab: 'Both' };
export const PANEL = { note: 'A test room. Not part of the game, and kept apart from your save.', tries: 'To see', now: 'Now', reset: 'Reset this room', leave: 'Back to the game', fold: 'Hide', unfold: 'Lab' };
export const GOALS = {
  waterlab: ['drop', 'Turn the wheels and watch where the water goes'],
  riverlab: ['drop', 'Three kinds of water. See what each lets him do'],
  companionlab: ['person', 'Walk about. She keeps to the water'],
  together: { cross: 'Go east, over the dry channel', feeder: 'Open the feeder by the far wall', wait: 'Let the water reach her', hold: 'At the basin, ask her to hold the water', turn: 'Turn the middle wheel while she holds it', cut: 'Now let her go, with the water still turned away', back: 'Bring the water back, from either side', meet: 'Wait for her', free: 'Everything has been seen. Try it in any order' },
};
export const LABELS = {
  feeder: ['Open the feeder', 'Close the feeder'], far: ['Open the far spring', 'Close the far spring'], turn: ['Turn the water', 'Turn the water back'], mid: ['Open the low gate', 'Close the low gate'], spur: ['Open the gate', 'Close the gate'], lift: ['Open the upper channel', 'Close the upper channel'], sealed: ['Raise the board', 'Lower the board'], bars: ['Raise the bars', 'Lower the bars'], west: ['Open the west gate', 'Close the west gate'],
  wait: 'Ask her to wait here', come: 'Ask her to come', hold: 'Ask her to hold the water', free: 'Tell her to let it go', talk: 'Talk', door: 'Look inside',
};
export const BUTTONS = {
  arrows: ['Show which way it runs', 'Hide which way it runs'], hold: ['Hold the pool', 'Let the pool go'], mind: ['Show where she can go', 'Hide where she can go'],
  wait: ['Ask her to wait', 'Ask her to come'], point: 'She points at the wheel', beckon: 'She beckons', refuse: 'She cannot come', kneel: ['She kneels and holds', 'She gets up'], talk: 'They talk', crowd: ['Bring people in', 'Send people away'],
};
export const WORDS = { dry: 'dry', damp: 'wet stone', filling: 'filling', draining: 'running off', flowing: 'running', still: 'standing', held: 'held' };
export const PLACES = { main: 'West channel', east: 'Upper channel', pool: 'Pool', south: 'Lower channel', link: 'Low link', tail: 'Way out', path: 'Dry channel', basin: 'Basin', race: 'Wheel channel', current: 'The current', low: 'Lower level' };
export const UNDERFOOT = { none: 'dry stone', shallow: 'shallow: he wades', deep: 'deep: stones or a bridge', current: 'a current: turn it away first' };
export const STATES = { stand: 'standing with him', walk: 'walking', hurry: 'hurrying', aside: 'stepping out of his way', busy: 'busy', edge: 'at the edge of her water', wait: 'waiting', cut: 'cut off' };
export const READ = { she: 'She is', by: 'In front of him', bond: 'Reflection', way: 'Water from', west: 'the west', eastern: 'the east' };
export const STEPS = ['He crosses, dry', 'She will not', 'He opens the feeder', 'The channel fills', 'She joins him', 'She holds the water', 'He works the wheel', 'She is cut off', 'Her reflection fades', 'Water brought back', 'She comes back'];
export const TALK = [['Stranger', '[Placeholder. She looks at him while they talk.]'], ['Vinay', '[Placeholder. He looks at her.]'], ['Stranger', '[Placeholder. Then she goes back to what she was doing.]']];
export const DOOR = [['', '[A doorway for the test. Behind it there is nothing yet.]']];
export const EDGE = [['', 'The test room ends here.']];

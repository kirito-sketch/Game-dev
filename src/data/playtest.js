// The words of #playtest. For whoever is running the session: a player never sees any of this while playing.
export const INTRO = ['Playtest', 'For watching somebody play for the first time. It counts times, hints, wrong tries and talks, and keeps them in this browser only. Nothing is sent anywhere. No name, no picture, no sound and no typing is recorded. This browser’s own saved game and settings are put aside and are not touched.'];
export const HOW = 'To finish: F9 at any time, or End session on the title screen. Until then nothing about the test is shown.';
export const BUTTONS = { start: 'Start a session', results: 'Past sessions', end: 'End session', back: 'Go on playing', json: 'Save as JSON', csv: 'Save as CSV', remove: 'Delete this one', leave: 'Leave playtest' };
export const DELETE = ['Delete this session?', 'Its numbers cannot be brought back. Save them as a file first if you may want them.', 'Delete it'];
export const NONE = 'No sessions yet.';
export const FULL = 'This browser would not keep the results. Save them as a file before closing the page.';
export const ROWS = {
  active: 'Playing', idle: 'of that, no key or click for 30 s', stuck: 'of that, looking for the way on, past the first 30 s', longest: 'Longest without getting further', films: 'In films', menus: 'In menus',
  tries: 'Wrong tries', auto: 'Hints that came by themselves', asked: 'Hints asked for', talks: 'Conversations started', journal: 'Journal opened', suri: 'Suri’s help', last: 'Last objective', reached: 'Reached the end', again: 'Page reopened', begun: 'New games',
};
export const TABLES = { objectives: 'Objectives', scenes: 'Places', steps: 'Steps', talks: 'People', films: 'Films' };
export const COLUMNS = { secs: 'Time', stuck: 'Looking', tries: 'Wrong', auto: 'Hints', asked: 'Asked', times: 'Times', how: 'How' };
export const SURI = { no: 'Not offered', offered: 'Offered, not taken', asked: 'Asked for' };
export const FILMS = { opening: 'The opening', story: 'Amma’s story' };
export const HOWS = { watched: 'Watched', skipped: 'Skipped', left: 'Left' };

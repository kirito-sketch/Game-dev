// Every piece of music, written for this game. Notes are steps of a raga, so the one theme below can be heard in all of
// them: open in the village, dark in the dry years, wide at the river. It begins with three knocks.
// How to read the notes: synth.js, read(). raga: semitones above Sa. sa: the pitch of Sa. layer 1 comes and goes with the story.
const SAVERI = [0, 2, 5, 7, 9], MOHANAM = [0, 2, 4, 7, 9], HINDOLAM = [0, 3, 5, 8, 10], DHANYASI = [0, 3, 5, 7, 10], HAMSADHWANI = [0, 2, 4, 7, 11], REVATI = [0, 1, 5, 7, 10];
// the theme: three knocks and a question, then the answer walks home
export const THEME = {
  ask: '2 2 2:1 4:1 3 2 | 1 ~3:1 2 1:1 0:1 | 2 2 2:1 5:1 4 3 | ~4:3 .:1',
  answer: '5 5 5:1 6:1 5 4 | 3 ~4:1 3 2:1 1:1 | 2 2 2:1 3:1 1 2 | ~0:3 .:1',
};
const { ask, answer } = THEME, hush = n => `.:${n}`, drone = (v, more = {}) => ({ ins: 'tanpura', up: -1, v, notes: '3:2 5:2 5:2 0:2', ...more });
export const SONGS = {
  // the stepped tank at sunset
  title: { bpm: 66, sa: 220, raga: MOHANAM, beats: 80, air: .3, rms: .1, parts: [drone(.2),
    { ins: 'veena', v: .34, pan: -.2, notes: [hush(8), ask, hush(4), '0 1 2:1 4:2 | 3 4 5:1 4:2', hush(4), answer, hush(4), '5 4 2:1 1:2 | 2 1 0:3 .', hush(4)].join(' ') },
    { ins: 'flute', up: 1, v: .16, pan: .3, notes: [hush(26), '2:3 ~4:3 .:2', hush(10), hush(8), '5:2 4:2 ~2:3 .', hush(20)].join(' ') },
    { ins: 'bell', up: 1, v: .07, pan: .5, notes: '.:6 0:1 4:1' }] },
  // the green village he remembers
  childhood: { bpm: 104, sa: 247, raga: MOHANAM, beats: 80, air: .16, rms: .1, parts: [
    { ins: 'flute', up: 1, v: .2, pan: .15, notes: [hush(8), ask, hush(4), answer, hush(4), '4 5 4 2 3 2 1:1 | 2 3 2 1 0 1 2:1 | 4 5 6 5 4 2 3:1 | 2 1 0:2 .', hush(7.5), '~5:2 ~7:2 5:1 4:1 ~2:2', hush(1)].join(' ') },
    { ins: 'veena', v: .22, pan: -.3, notes: '0 2 4 2 3 2 4 2 | 0 2 4 2 5 4 3 1' }, { ins: 'bass', up: -1, v: .2, notes: '0:1.5 0 3:1 4:1 | 0:1.5 0 1:1 3:1' },
    { beat: 'D.t.k.tkd.t.g.tk', v: .22 }, { beat: '....b.......b.b.', v: .16, pan: .4 }] },
  // the story, before the water: night and rock
  tale: { bpm: 58, sa: 196, raga: HINDOLAM, beats: 48, air: .5, rms: .085, parts: [drone(.2), { ins: 'pad', v: .1, notes: '0:8 2:8 1:8 0:8' }, { ins: 'pad', v: .08, pan: .4, notes: '3:8 4:8 3:8 2:8' },
    { ins: 'veena', v: .26, pan: -.15, notes: [hush(4), '2 2 2:1 4:2', hush(4), '1 ~3:1 2 0:2', hush(6), '2 2 2:1 5:2', hush(4), '4 3 1:1 ~0:3', hush(5)].join(' ') },
    { ins: 'bell', up: 1, v: .08, pan: .5, notes: '.:3 0:1 .:5 3:1 .:4 2:1 .' }] },
  // wherever she walks. The theme whole, and the same piece again at the hidden river
  river: { bpm: 76, sa: 220, raga: MOHANAM, beats: 80, air: .38, rms: .11, parts: [drone(.14), { ins: 'pad', v: .11, pan: -.4, notes: '0:8 2:8 1:4 3:4 0:8' }, { ins: 'pad', v: .1, pan: .4, notes: '4:8 5:8 4:4 5:4 4:8' },
    { ins: 'flute', up: 1, v: .19, notes: [ask, answer, hush(8), ask, answer, hush(8)].join(' ') }, { ins: 'reed', v: .055, pan: .3, notes: [hush(40), '4 4 4:1 6:1 5 4 | 3 ~5:1 4 3:1 2:1 | 4 4 4:1 7:1 6 5 | ~6:3 .:1', hush(24)].join(' ') },
    { ins: 'veena', v: .16, pan: -.25, notes: '0:.25 2:.25 4:.25 5:.25 7 5 4 2 4 2 | 1:.25 3:.25 5:.25 6:.25 8 6 5 3 5 3' }, { ins: 'bell', up: 1, v: .08, pan: .5, notes: '.:3 4 5 .:3 7:1' }, { ins: 'bass', up: -1, v: .17, notes: '0:3 3:1 1:3 3:1' }, { beat: 'd.......t.......', v: .16, from: 40 }] },
  // the dry years
  dry: { bpm: 54, sa: 196, raga: DHANYASI, beats: 52, air: .4, rms: .07, parts: [drone(.2), { ins: 'veena', v: .3, notes: [hush(3), '2 2 2:1 4:1 3 2 | 1:1 ~0:3', hush(6), '2 2 2:1 3:1 1 2 | ~0:4', hush(5), '5 4 3:1 2:2 | 1 ~3:1 2 1:2', hush(6), '0:4', hush(4)].join(' ') }] },
  // Velaneri by day. layer 1 is there once the water has come back
  village: { bpm: 90, sa: 220, raga: SAVERI, beats: 96, air: .16, rms: .095, parts: [
    { ins: 'reed', v: .17, pan: .12, notes: [hush(16), ask, hush(16), answer, hush(32)].join(' ') }, { ins: 'flute', up: 1, v: .13, pan: .25, notes: [hush(64), '4:1 ~5:1 4 3 2:1 | 1:1 2:1 ~4:2 | 5 4 3 4 2:2 | ~0:3 .', hush(16)].join(' ') },
    { ins: 'veena', v: .18, pan: -.25, notes: ['0 2 3 2 4 2 3 2 | 0 2 3 2 1 2 3 .', '0 2 3 2 4 2 3 2 | 5 4 3 2 1 2 0 .'].join(' ') }, { ins: 'bass', up: -1, v: .18, notes: '0:1.5 0 3:1 .:1 | 0:1.5 3 4:1 3:1' }, { beat: 'D..tk.t.d.tk..t.D..tk.t.d.tkg.tk', v: .2 },
    { layer: 1, ins: 'flute', up: 1, v: .15, pan: -.3, notes: [hush(16), '4:2 ~5:2 | 3:2 2:2 | 4:2 7:2 | ~6:3 .', hush(16), '7:2 8:2 | ~6:2 4:2 | 4:2 5:2 | ~2:3 .', hush(16), '2 3 4 5 ~7:2 | 6 5 4 3 ~4:2 | 7 6 5 4 3:2 | ~5:3 .'].join(' ') },
    { layer: 1, ins: 'bell', up: 1, v: .1, pan: .45, notes: '0 .:1 2 .:1 4 .:1.5 3 .:2' }, { layer: 1, beat: 's.s.s.sss.s.s.b.', v: .3 }] },
  // Grandfather's house: a veena in the next room
  house: { bpm: 70, sa: 208, raga: HAMSADHWANI, beats: 64, air: .24, rms: .075, parts: [drone(.12), { ins: 'veena', v: .3, pan: -.1, notes: [hush(4), ask, hush(4), '0 2 3 5 4:2 | 3 2 1 2 0:2', hush(4), answer, hush(4), '2:1 1:1 ~0:2 .:4'].join(' ') }, { ins: 'bell', v: .07, up: 1, pan: .4, notes: '.:4 2:1 .:2 0:1 .:5 4:1 .:2' }, { ins: 'bass', up: -1, v: .13, notes: '0:4 3:4 1:4 3:4' }] },
  // the field at night. layer 1 is the boars
  night: { bpm: 84, sa: 185, raga: DHANYASI, beats: 64, air: .22, rms: .085, parts: [drone(.16), { ins: 'veena', up: -1, v: .24, pan: -.2, notes: '5 .:1 5 4 5 .:1 | 5 .:1 7 5 4 3 .' }, { ins: 'flute', v: .15, pan: .3, notes: [hush(8), '2 2 2:1 4:1 3 2 | 1 ~3:1 2 ~0:2', hush(12), '5:1 ~4:1 3 2 1:1 | ~2:4', hush(24)].join(' ') }, { ins: 'bell', up: 1, v: .05, pan: .5, notes: '.:7 0:1 .:7 3:1' },
    { layer: 1, beat: 'D..d..D.t.D.tkt.D..d..D.t.DtDtkt', v: .36 }, { layer: 1, beat: '..k...k...k...kg', v: .24, pan: .4 }, { layer: 1, ins: 'reed', v: .05, up: -1, notes: '5 5 .:1 7 5 .:1 | 5 5 .:1 4 3 .:1' }] },
  // the hill. Left bare, so that knocking can be heard through it
  hill: { bpm: 50, sa: 185, raga: REVATI, beats: 40, air: .5, rms: .05, parts: [drone(.2), { ins: 'pad', v: .07, notes: '0:10 1:6 0:4' }, { ins: 'bell', up: 1, v: .07, pan: .4, notes: '.:5 0:1 .:7 1:1 .:4 3:1 .' }, { ins: 'flute', v: .1, pan: -.3, notes: [hush(12), '2:2 ~3:1 1:1 ~0:3', hush(21)].join(' ') }] },
  // phrases, played once over whatever is going on
  found: { once: true, bpm: 100, sa: 440, raga: MOHANAM, beats: 6, air: .3, rms: .1, parts: [{ ins: 'veena', v: .3, notes: '2:.25 2:.25 2 4:3' }, { ins: 'bell', v: .16, notes: '.:1 4:.5 7:3' }] },
  opened: { once: true, bpm: 92, sa: 220, raga: MOHANAM, beats: 12, air: .35, rms: .12, parts: [{ ins: 'veena', v: .3, notes: '2 2 2:1 4:1 5:1 7:4' }, { ins: 'bell', up: 1, v: .14, notes: '.:2 0 2 4 5 7:3' }, { ins: 'pad', v: .1, notes: '0:5' }, { ins: 'pad', v: .1, notes: '4:5' }] },
  chapter: { once: true, bpm: 84, sa: 220, raga: SAVERI, beats: 9, air: .35, rms: .11, parts: [{ ins: 'reed', v: .1, notes: '.:1 2 2 2:1 ~4:3' }, { ins: 'veena', up: -1, v: .3, notes: '0:4' }, { ins: 'veena', v: .2, notes: '.:4 4:2' }, { beat: 'D...........D...', v: .4, till: 4 }] },
  arrived: { once: true, bpm: 70, sa: 220, raga: MOHANAM, beats: 14, air: .45, rms: .12, parts: [{ ins: 'flute', up: 1, v: .2, notes: '2 2 2:1 5:1 4 3 ~4:1 ~7:4' }, { ins: 'pad', v: .12, notes: '0:8' }, { ins: 'pad', v: .12, notes: '4:8' }, { ins: 'bell', up: 1, v: .1, notes: '.:4 4 5 7:3' }] },
};

// tunes that were recorded instead of being made here. See CREDITS.md
export const TUNES = { morning: 'assets/illustrated/chapter-one/village-morning.mp3' };

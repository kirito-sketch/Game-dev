// How each person's words sound when they are not spoken aloud: a small wooden or reedy note for each syllable.
//   f pitch, shape 0 sine 1 triangle 2 saw 5 square, curve, r length, pace letters a second, wander how far the pitch moves, cut takes the edge off
export const VOICES = {
  'Vinay': { f: 196, shape: 1, curve: .8, r: .07, pace: 44, wander: 3 },
  'Kavya': { f: 392, shape: 5, curve: .5, r: .05, pace: 54, wander: 5, cut: -1300 },
  'Lakshmi Amma': { f: 262, shape: 1, curve: 1.2, r: .1, pace: 34, wander: 2.5 },
  'Dev': { f: 165, shape: 0, curve: .8, r: .08, pace: 42, wander: 3.5 },
  'Suri': { f: 131, shape: 2, curve: .8, r: .07, pace: 40, wander: 2, cut: -600 },
  'Tea seller': { f: 220, shape: 5, curve: .7, r: .05, pace: 50, wander: 4, cut: -800 },
  'Lali': { f: 494, shape: 1, curve: .7, r: .045, pace: 56, wander: 6 },
  'Chinna': { f: 587, shape: 0, curve: .7, r: .045, pace: 60, wander: 7 },
  'Thatha': { f: 123, shape: 1, curve: 1, r: .11, pace: 32, wander: 2 },
  'Stranger': { f: 330, shape: 1, curve: .9, r: .08, pace: 38, wander: 3 }, 'Nerali': { f: 330, shape: 1, curve: .9, r: .08, pace: 38, wander: 3 }, // one person
  'Workman': { f: 147, shape: 5, curve: .7, r: .06, pace: 46, wander: 2.5, cut: -700 },
  'Basha': { f: 118, shape: 4, curve: .8, r: .07, pace: 50, wander: 3, cut: -500 },
  'Watchman': { f: 104, shape: 5, curve: .6, r: .07, pace: 58, wander: 2, cut: -900 },
  'Radio': { f: 128, shape: 2, curve: 1.2, r: .04, pace: 44, wander: 1.2, cut: -200 },
  'Vinay, age eight': { f: 440, shape: 1, curve: .8, r: .05, pace: 50, wander: 5 },
};
export const PLAIN = { f: 240, shape: 1, curve: 1, r: .06, pace: 46, wander: 3 };
// a feeling changes how the same voice sounds: pitch in semitones, pace, loudness, and how far it wanders
export const MOODS = {
  plain: { up: 0, pace: 1, loud: 1, wander: 1, end: -2 }, asks: { up: 1, pace: 1, loud: 1, wander: 1.1, end: 5 },
  happy: { up: 2, pace: 1.15, loud: 1.05, wander: 1.5, end: 3 }, sad: { up: -2, pace: .72, loud: .75, wander: .5, end: -4 },
  surprised: { up: 4, pace: 1.25, loud: 1.15, wander: 1.7, end: 6 }, angry: { up: -1, pace: 1.1, loud: 1.3, wander: .6, end: -3 },
};
// a line may name its mood in its fourth place; otherwise it is read from how the line ends
export const moodOf = (text, said) => MOODS[said] ? said : /!["”’]?$/.test(text) ? 'surprised' : /\?["”’]?$/.test(text) ? 'asks' : /(…|\.\.\.)["”’]?$/.test(text) ? 'sad' : 'plain';
// remembered lines that are spoken aloud: their words, and the file in assets/audio/voice
export const SPOKEN = { 'What do they mean, Thatha?': 'me-01', 'That I measured here. You should check my work.': 'me-02', 'A little crooked, Vinay. It’ll hold.': 'me-03' };

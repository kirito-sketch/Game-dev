// How fast each person's words come. Nobody makes a sound for it: Arun asked for the small notes to go on 28 December 2026.
//   pace: letters a second
export const VOICES = {
  'Vinay': { pace: 44 },
  'Kavya': { pace: 54 },
  'Lakshmi Amma': { pace: 34 },
  'Dev': { pace: 42 },
  'Suri': { pace: 40 },
  'Tea seller': { pace: 50 },
  'Lali': { pace: 56 },
  'Chinna': { pace: 60 },
  'Thatha': { pace: 32 },
  'Stranger': { pace: 38 }, 'Nerali': { pace: 38 }, // one person
  'Workman': { pace: 46 },
  'Basha': { pace: 50 },
  'Watchman': { pace: 58 },
  'Radio': { pace: 44 },
  'Vinay, age eight': { pace: 50 },
};
export const PLAIN = { pace: 46 };
// a feeling changes how fast they come
export const MOODS = {
  plain: { pace: 1 }, asks: { pace: 1 },
  happy: { pace: 1.15 }, sad: { pace: .72 },
  surprised: { pace: 1.25 }, angry: { pace: 1.1 },
};
// a line may name its mood in its fourth place; otherwise it is read from how the line ends
export const moodOf = (text, said) => MOODS[said] ? said : /!["”’]?$/.test(text) ? 'surprised' : /\?["”’]?$/.test(text) ? 'asks' : /(…|\.\.\.)["”’]?$/.test(text) ? 'sad' : 'plain';
// remembered lines that are spoken aloud: their words, and the file in assets/audio/voice
export const SPOKEN = { 'What do they mean, Thatha?': 'me-01', 'That I measured here. You should check my work.': 'me-02', 'A little crooked, Vinay. It’ll hold.': 'me-03' };

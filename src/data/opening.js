// The opening film: every word and when it is on screen. Times are seconds from the first frame.
// This is the one source for the subtitles in the game and for the recording script (node tools/cues.mjs).
//
// voice: who is heard. Narration has no name on screen. kind 'message' is Lakshmi Amma's written message.
// When recordings arrive, put each line's file name in `audio`; the times here stay the subtitle times.
export const LENGTH = 54;
export const CUES = [
  { id: 'op-01', voice: 'Vinay (narration)', start: 1.6, end: 6.6, text: 'When I was little, everyone in Velaneri had a story about my grandfather.', note: 'Adult Vinay. Warm, a little amused. He is remembering, not mourning.', audio: '' },
  { id: 'op-02', voice: 'Raghava', start: 11.2, end: 13.3, text: 'Where do you think it’ll go?', note: 'Low and close, as if it is a secret. He already knows.', audio: '' },
  { id: 'op-03', voice: 'Young Vinay', start: 13.7, end: 15.5, text: 'Wherever the water takes it.', note: 'Eight years old. Certain.', audio: '' },
  { id: 'op-04', voice: 'Raghava', start: 15.9, end: 18.8, text: 'Good. Now find out where the water came from.', note: 'Pleased with him. The weight is on "came from".', audio: '' },
  { id: 'op-05', voice: 'Vinay (narration)', start: 20.4, end: 25.6, text: 'He taught me how to read old stones, follow rivers and find my way home.', note: 'Unhurried. Leave room after "stones" and "rivers".', audio: '' },
  { id: 'op-06', voice: 'Vinay (narration)', start: 38.6, end: 42.2, text: 'A year ago, he went into the forest looking for a river.', note: 'Plain. No sadness yet.', audio: '' },
  { id: 'op-07', voice: 'Vinay (narration)', start: 44.6, end: 46.6, text: 'He never came back.', note: 'After a full pause. Quiet, and still not finished with it.', audio: '' },
  { id: 'op-08', voice: 'Lakshmi Amma', kind: 'message', start: 48.6, end: 53.6, text: 'Vinay, come home when you can. I found something of your grandfather’s.', note: 'A written message. Record it too, matter of fact, so it can be used or left out.', audio: '' },
];
// shown over the bus arriving
export const CHAPTER = { over: 'Chapter I', title: 'Homecoming', seconds: 4 };
// knocks on the water pipe, for the sound department: Vinay's three, then Raghava's three
export const KNOCKS = [30.1, 30.5, 30.9, 32.3, 32.7, 33.1];

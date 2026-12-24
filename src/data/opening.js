// The opening film: every word and when it is on screen. Times are seconds from the first frame.
// This is the one source for the subtitles in the game and for the recording script (node tools/cues.mjs).
//
// voice: who is heard. Narration has no name on screen. kind 'message' is Lakshmi Amma's written message.
// Each line is spoken by assets/audio/voice/<id>.mp3, made by tools/voices.py. After changing a line, make its file again.
export const LENGTH = 131;
export const CUES = [
  { id: 'op-01', voice: 'Vinay (narration)', start: 1.6, end: 7, text: 'When I was little, everyone in Velaneri had a story about my grandfather.', note: 'Adult Vinay. Warm, a little amused. He is remembering, not mourning.' },
  { id: 'op-02', voice: 'Vinay (narration)', start: 7.4, end: 10.9, text: 'I used to play with him until the light went.', note: 'Fond.' },
  { id: 'op-03', voice: 'Raghava', start: 15.2, end: 17.7, text: 'Where do you think it’ll go?', note: 'Low and close, as if it is a secret. He already knows.' },
  { id: 'op-04', voice: 'Young Vinay', start: 17.9, end: 19.8, text: 'Wherever the water takes it.', note: 'Eight years old. Certain.' },
  { id: 'op-05', voice: 'Raghava', start: 20.1, end: 23.7, text: 'Good. Now find out where the water came from.', note: 'Pleased with him. The weight is on "came from".' },
  { id: 'op-06', voice: 'Vinay (narration)', start: 24.6, end: 30, text: 'He taught me how to read old stones, follow rivers and find my way home.', note: 'Unhurried. Leave room after "stones" and "rivers".' },
  { id: 'op-07', voice: 'Vinay (narration)', start: 33.2, end: 39.3, text: 'And when it got dark, I’d ask him for the same story. How the water came to our village.', note: 'He can still hear it.' },
  { id: 'op-08', voice: 'Raghava', start: 40.9, end: 45.2, text: 'Before there was a Velaneri, there was only dust here.', note: 'The storyteller now. Slow, for one listener.' },
  { id: 'op-09', voice: 'Raghava', start: 47, end: 51.3, text: 'But deep under the rock, a river goddess was sleeping.', note: 'Hushed.' },
  { id: 'op-10', voice: 'Raghava', start: 53, end: 58.1, text: 'A child heard her. So the child knocked, three times. And waited.', note: 'A smile on "three times".' },
  { id: 'op-11', voice: 'Raghava', start: 64, end: 67, text: 'She came up to see who it was.', note: 'As if it were the most ordinary thing.' },
  { id: 'op-12', voice: 'Raghava', start: 69.2, end: 73.1, text: 'And when she walked, the river walked behind her.', note: 'In step with her.' },
  { id: 'op-13', voice: 'Raghava', start: 75.6, end: 79.8, text: 'From door to door. All the way to the last house.', note: 'The heart of the game. Do not press it.' },
  { id: 'op-14', voice: 'Young Vinay', start: 82.4, end: 83.8, text: 'And then?', note: 'Half asleep, and not giving in.' },
  { id: 'op-15', voice: 'Raghava', start: 84.4, end: 87.8, text: 'And then we had water. Now, sleep.', note: 'Dry, and very fond.' },
  { id: 'op-16', voice: 'Vinay (narration)', start: 97.4, end: 100.1, text: 'Then came the dry years.', note: 'Flat. No need to explain.' },
  { id: 'op-17', voice: 'Vinay (narration)', start: 101.2, end: 105.2, text: 'A year ago, he went into the forest looking for a river.', note: 'Plain. No sadness yet.' },
  { id: 'op-18', voice: 'Vinay (narration)', start: 111.2, end: 113.2, text: 'He never came back.', note: 'On a black picture. Quiet, and still not finished with it.' },
  { id: 'op-19', voice: 'Conductor', start: 117.2, end: 120, text: 'Velaneri! Who’s getting down at Velaneri?', note: 'A shout over the engine. This is what wakes him.' },
  { id: 'op-20', voice: 'Lakshmi Amma', kind: 'message', start: 124.2, end: 129.6, text: 'Vinay, come home when you can. I found something of your grandfather’s.', note: 'A written message, read in her voice, matter of fact.' },
];
// shown over the bus arriving
export const CHAPTER = { over: 'Chapter I', title: 'Homecoming', seconds: 4 };
// knocks on the water pipe at bedtime: Vinay's three, then Raghava's three
export const KNOCKS = [91.1, 91.5, 91.9, 93.3, 93.7, 94.1];
// the child's three knocks in the story he tells
export const ASKING = [58.5, 58.95, 59.4];

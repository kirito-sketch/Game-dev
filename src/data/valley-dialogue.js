// Every word the player reads in the hidden valley. Edit freely: nothing here is code. WORKING DRAFT for Arun and ChatGPT.
export const OBJECTIVES = {
  bridge: ['drop', 'Go out on to the bridge'], cross: ['drop', 'Cross the bridge'], door: ['stone', 'Investigate the lotus door'],
  compass: ['stone', 'Retrieve Thatha’s compass'], open: ['stone', 'Go under the lotus door'],
};
export const PROMPTS = {
  water: 'Look at the water', falls: 'Look upstream', lotus: 'Look at the carving', cuts: 'Look at the marks', channel: 'Look at the channel', brook: 'Look at the stream', wall: 'Look at the broken wall', roots: 'Look at the roots',
  gap: 'Examine the gap', pull: 'Pull the compass', push: 'Push the door', stone: 'Examine stone', up: 'Pick up stone', down: 'Put down stone', wedge: 'Wedge the stone', take: 'Take the compass', under: 'Go under the door',
};
// said over his head when a player has been stuck for a while, one at a time
export const NUDGES = [
  [['Vinay', 'Something else could hold the weight.']],
  [['Vinay', 'That stone needs a flat edge.']],
  [['Vinay', 'Try the thin piece by the broken wall.']],
];
export const LINES = {
  turnBack: {
    back: [['Vinay', 'If I go back now, I’ll think I dreamed it.']],
    bank: [['Vinay', 'It’s all green. I keep wanting to take my shoes off.']],
    brook: [['Vinay', 'It’s only a stream, but the far side’s solid rock.']],
    wall: [['Vinay', 'More of that could come down. I’ll stay this side of it.']],
  },
  arrive: [['Vinay', 'That’s a river.'], ['Vinay', 'That’s a whole river.', '', 'surprised']],
  water: [['Vinay', 'It’s cold. It’s clean. You can see every stone.'], ['Vinay', 'There’s a line of pots in the lane that’s been waiting since Tuesday.']],
  falls: [['Vinay', 'It comes in up there and goes out down there. Nobody’s ever said a word about it.']],
  bridge: [
    ['Vinay', 'Somebody cut these stones. Somebody carried them up here.'],
    ['Vinay', 'And that’s a door.', 'lotus'],
  ],
  crossing: [['Vinay', 'All this water…', '', 'sad'], ['Vinay', 'And Amma’s waiting for a tanker.', '', 'sad']],
  lotus: [['Vinay', 'A lotus. And a line of water under it.', 'lotus']],
  cuts: [['Vinay', 'Three cuts. He measured here too.', 'cuts']],
  channel: [['Vinay', 'Too straight for a stream. It comes out from under the door.']],
  brook: [['Vinay', 'It comes straight out of the rock. Cold enough to hurt.']],
  wall: [['Vinay', 'It’s been pushed over from behind. There’s good flat stone in it.']],
  roots: [['Vinay', 'They’ve gone through solid rock to get to this.']],
  // the compass under the door
  hinge: [
    ['Vinay', 'Wait.', '', 'surprised'],
    ['Vinay', 'I know that hinge.'],
    ['Vinay', 'I soldered it for him.'],
    ['Thatha', 'A little crooked, Vinay. It’ll hold.', 'memory'],
    ['Vinay', 'Thatha… you’ve been here.', '', 'happy'],
  ],
  pulled: [['Vinay', 'Take that out and the whole thing comes down.']],
  pulledAgain: [['Vinay', 'No. It’s holding that up.']],
  pushed: [['Vinay', 'It moves. I can’t hold it and reach under it.']],
  notYet: [['Vinay', 'I’m not crawling under that with a compass holding it up.']],
  // the stones
  feel: { round: [['Vinay', 'Smooth as an egg. The river had this one.']], thick: [['Vinay', 'Heavy. As thick as my leg.']], flat: [['Vinay', 'Thinner than the others, and flat both sides. A bit of the old wall.']] },
  rolled: [['Vinay', 'All right. Go home, then.']],
  thick: [['Vinay', 'It won’t even start to go in.']],
  held: [['Vinay', 'There. That’s got it.', '', 'happy']],
  noFarther: [['Vinay', 'I’m not carrying this back to Velaneri.']],
  works: [['Vinay', 'Still works.', '', 'happy']],
};

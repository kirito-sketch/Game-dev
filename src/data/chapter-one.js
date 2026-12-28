// Every word of Chapter I, Homecoming: the film, the bus stop, the lane, the courtyard and the channel behind the house. What is said
// indoors that evening is in evening-dialogue.js. Edit freely: nothing here is code. WORKING DRAFT for Arun and ChatGPT.
// A line: [who, what they say, extra, mood]. An empty name is a line nobody speaks.
export const CHAPTER = { over: 'Chapter I', title: 'Homecoming', seconds: 4 };

/* ---------- the film ---------- */
// Its words are in the picture already. These are the same ones, for Classic and for when the film does not come: [from, to, line], in the film's seconds
export const FILM = {
  length: 46, each: 3.2, // how long each line stays when it is read on the dark
  lines: [
    [1.3, 5.7, 'I grew up in the fold of these hills.'],
    [6.65, 12.9, 'Wherever Thatha went, I followed.'],
    [14.75, 20.9, 'He taught me to listen to the water.'],
    [22.5, 27.65, 'I used to fall asleep to that sound.'],
    [29.35, 33.75, 'Then one morning, Thatha disappeared.'],
    [35.2, 39.95, 'Three days later, I came home.'],
  ],
};

/* ---------- the bus stop ---------- */
export const STOP = {
  OBJECTIVES: { go: ['house', 'Walk home through the village'] },
  PROMPTS: { teaSeller: 'Talk to the tea seller', bridge: 'Look at the stream', banyan: 'Look at the banyan' },
  LINES: {
    arrive: [['Vinay', 'It smells the same. Dust and tea.']],
    tea: [
      [['Tea seller', 'Vinay! Look at the length of you.'], ['Tea seller', 'Your Amma has asked every bus for three days. This is the first one that’s said yes.'], ['Vinay', 'Is there any word?'], ['Tea seller', 'Not yet, son. Everybody’s looking. Go up to her. The tea will wait.']],
      [['Tea seller', 'Dev’s up and down that path all day. He takes your Amma’s glass himself, so it gets there hot.'], ['Vinay', 'That sounds like Dev uncle.']],
      [['Tea seller', 'Go on. Straight along the lane.']],
    ],
    bridge: [['Vinay', 'Still running, down here. We used to race leaf cups under this bridge.']],
    banyan: [['Vinay', 'I couldn’t reach that branch when I left.']],
    turnBack: { road: [['Vinay', 'I’ve only just come from there.']], front: [['Vinay', 'Home’s the other way. Past the tea stall.']] },
  },
  GUIDE: { go: { show: 'way', notice: [['Vinay', 'The lane starts just past the tea stall.']], suggest: [['Vinay', 'Along the road, to the right. Then home.']] } },
  RECAP: { go: [['Vinay', 'Home’s just along the lane.']] },
};

/* ---------- the lane ---------- */
export const LANE = {
  OBJECTIVES: { kavya: ['house', 'Walk home through the village'], home: ['house', 'Go home to Amma'] },
  PROMPTS: { kavya: 'Talk to Kavya', slab: 'Look at the cuts in the stone', door: 'Look at the house' },
  LINES: {
    call: [['Kavya', 'Vinay? Over here!', null, 'happy']],
    kavya: [
      ['Kavya', 'You came on the slow bus.'], ['Vinay', 'There’s only one bus.'], ['Kavya', 'It’s still the slow one.'],
      ['Kavya', 'Do you still stitch leaf cups like you’re tying a shoe?'], ['Vinay', 'They float.'], ['Kavya', 'They float crooked.', null, 'happy'],
      ['Kavya', 'Go up to your Amma. Dev’s been carrying her water up, two cans every morning. She won’t say so, but she’s tired.'],
      ['Vinay', 'Why does she need water carried?'], ['Kavya', 'You’ll hear it. Or you won’t.'],
    ],
    again: [['Kavya', 'Go on up. I’ll come by later.']],
    after: [['Kavya', 'Did you hear that? The drain said something.'], ['Vinay', 'It ran. Just for a minute.'], ['Kavya', 'Then I’m keeping an eye on this drain.']],
    slab: [['Vinay', 'Three cuts in the stone. Thatha’s mark. It means he measured here.'], ['Vinay', 'He makes me check his work. He’s never once been wrong, and he still makes me check.']],
    slabAgain: [['Vinay', 'It’s dry under there.']],
    door: [['Vinay', 'Shutters closed against the heat. Somebody’s asleep.']],
  },
  GUIDE: {
    kavya: { show: 'way', notice: [['Vinay', 'Home’s at the end of the lane.']], suggest: [['Vinay', 'Straight on, to the right.']] },
    home: { show: 'way', notice: [['Vinay', 'Home’s at the end of the lane.']], suggest: [['Vinay', 'Straight on, to the right.']] },
  },
  RECAP: { home: [['Vinay', 'Amma’s waiting. End of the lane.']] },
};

/* ---------- the courtyard ---------- */
export const YARD = {
  OBJECTIVES: {
    amma: ['person', 'Talk to Amma'], look: ['drop', 'See why the water’s gone quiet'], channel: ['drop', 'Follow the channel behind the house'],
    still: ['drop', 'Go down to the waterfall'], in: ['house', 'Go in with Amma'],
  },
  PROMPTS: { amma: 'Talk to Amma', inside: 'Go in with Amma', stain: 'Look at the stain on the stone', pool: 'Look in the pool' },
  LINES: {
    amma: [
      ['Lakshmi Amma', 'You’re thin.'], ['Vinay', 'I came as soon as I could.'], ['Lakshmi Amma', 'I know you did. Sit. No, don’t sit. Listen.'],
      ['Lakshmi Amma', 'Your Thatha used to fall asleep to that water. Listen now.'],
    ],
    quiet: [['Vinay', 'There’s nothing.'], ['Lakshmi Amma', 'Three days. I can’t sleep for the quiet.'], ['Vinay', 'I’ll go and look.']],
    ammaLook: [[['Lakshmi Amma', 'You know that wall better than I do. You were always in that pool.']], [['Lakshmi Amma', 'It comes from behind the house. Your Thatha walks up there every morning with his stick.']]],
    stain: [['Vinay', 'It reached here once.'], ['Vinay', 'The stone’s still dark. It hasn’t been dry for long.']], stainAgain: [['Vinay', 'It comes through the wall, from the channel at the back.']],
    pool: [['Vinay', 'A few buckets left, and some leaves. It ought to be up to my knees.']], follow: [['Vinay', 'The channel runs behind the wall. I’ll follow it up.']],
    hear: [['Lakshmi Amma', 'Vinay. Don’t say anything. Listen.']],
    gone: [
      ['Vinay', 'It’s stopping.'], ['Vinay', 'The stones are clear. Something farther up is holding it back.'],
      ['Lakshmi Amma', 'It ran, though. I heard it.'], ['Vinay', 'My cup didn’t come through.'], ['Lakshmi Amma', 'Then it’s gone down the lane drain, crooked stitch and all. Kavya will never let you forget it.', null, 'happy'],
      ['Lakshmi Amma', 'Come in, before the light goes. There’s something of his I want you to open.'],
    ],
    ammaIn: [['Lakshmi Amma', 'Come on, then. It’s cooler inside.']],
    turnBack: { back: [['Vinay', 'I’ll stay by the house.']] },
    later: [['Vinay', 'Amma first. She’s been waiting three days.']],
  },
  GUIDE: {
    amma: { at: [15, 35, 60, 90], show: 'amma', notice: [['Lakshmi Amma', 'Over here, Vinay. On the step.']], suggest: [['Vinay', 'She’s on the verandah. I should go up to her.']] },
    look: { show: 'stain', notice: [['Vinay', 'There’s a dark line on the pool. That’s where it used to come to.']], suggest: [['Vinay', 'I could look at that stain, by the spout.']] },
    channel: { show: 'way', notice: [['Vinay', 'The water comes from behind the wall.']], suggest: [['Vinay', 'There’s a path going up, on the right, past the banana trees.']] },
    still: { at: [12, 30, 55, 85], show: [23.7, 5.2, 0], notice: [['Lakshmi Amma', 'Vinay? Can you hear that?']], suggest: [['Vinay', 'It’s coming from the spout. I should get down there.']] },
    in: { show: 'amma', notice: [['Lakshmi Amma', 'Come in, Vinay.']], suggest: [['Vinay', 'She’s waiting for me on the verandah.']] },
  },
  RECAP: {
    amma: [['Vinay', 'Home. Amma’s on the verandah.']], look: [['Vinay', 'It’s far too quiet here. That water never stops.']], channel: [['Vinay', 'The channel runs behind the house. Something’s stopped it up there.']],
    in: [['Vinay', 'It ran, and it stopped again. Amma wants me indoors.']],
  },
};

/* ---------- the channel behind the house ---------- */
export const CHANNEL = {
  OBJECTIVES: {
    look: ['drop', 'Find out where the water stops'], packed: ['stone', 'Clear the leaves from the channel'], half: ['stone', 'Clear the last of the leaves'],
    leaves: ['drop', 'Stitch a leaf cup'], cup: ['drop', 'Set the cup on the water'], home: ['drop', 'Follow the water back to the house'], dry: ['house', 'Go back to Amma'],
  },
  PROMPTS: { damp: 'Feel the stone', marks: 'Look at the cuts in the stone', block: 'Look at the leaves', clear: 'Pull the leaves out', more: 'Pull the rest out', leaves: 'Stitch a leaf cup', cup: 'Set the cup on the water', water: 'Look at the water' },
  LINES: {
    damp: [['Vinay', 'Damp down here, and no water. It’s wetter further along.']], dampAgain: [['Vinay', 'It gets wetter that way. Up by the bend.']],
    marks: [['Vinay', 'Three cuts. Thatha’s been here with his tape.']],
    block: [['Vinay', 'Leaves. Packed in tight, right across the mouth.'], ['Vinay', 'He used to put my hand on them. “Pull from the bottom. Let the water do the rest.”']],
    first: [['Vinay', 'That’s the top of it. There’s more underneath.']],
    clear: [['Vinay', 'Just like Thatha showed me.']], runs: [['Vinay', 'There it is.', null, 'happy']],
    leaves: [['Vinay', 'There are good green ones in here. And a twig that’ll do for a needle.']],
    stitch: [['Vinay', 'Fold it in, pin it, round again. Thatha’s come out like bowls.'], ['Vinay', 'Mine come out like mine.', null, 'happy']],
    away: [['Vinay', 'Go on, then.', null, 'happy']], falling: [['Vinay', 'It’s dropping. From the top end first.'], ['Vinay', 'What’s left is going down to the house. Amma will hear it.']],
    dry: [['Vinay', 'Nothing. The channel’s clear, and there’s nothing in it.']], full: [['Vinay', 'Cold. It’s come a long way down.']],
    turnBack: { bank: [['Vinay', 'It’s too steep past here. The channel goes on up without me.']], low: [['Vinay', 'It’s all thorns down there.']] },
  },
  GUIDE: {
    look: { at: [20, 40, 65, 95], show: 'block', notice: [['Vinay', 'There’s water at the top, and none at the bottom.']], suggest: [['Vinay', 'It stops by the bend. There’s something in the way.']] },
    packed: { show: 'block', notice: [['Vinay', 'It’s only leaves.']], suggest: [['Vinay', 'I could pull them out by hand.']] },
    half: { show: 'block', notice: [['Vinay', 'There’s still some at the bottom.']], suggest: [['Vinay', 'One more pull should do it.']] },
    leaves: { show: 'leaves', notice: [['Vinay', 'Good broad leaves, these. Shame to waste them.']], suggest: [['Vinay', 'I left them in a heap on the bank.']] },
    cup: { show: 'cup', notice: [['Vinay', 'It wants to go on the water.']], suggest: [['Vinay', 'Down the bank a little, where I can reach the channel.']] },
    home: { show: 'way', notice: [['Vinay', 'It’s all running down to the house.']], suggest: [['Vinay', 'Back down the path, to Amma.']] },
    dry: { show: 'way', notice: [['Vinay', 'There’s nothing more I can do up here.']], suggest: [['Vinay', 'Back down the path, to Amma.']] },
  },
  RECAP: {
    look: [['Vinay', 'The channel. It’s dry at this end.']], packed: [['Vinay', 'Those leaves are holding the water back.']], half: [['Vinay', 'Half of it’s out. One more pull.']],
    leaves: [['Vinay', 'It’s running. I’ve time to stitch a cup.']], cup: [['Vinay', 'One crooked cup, ready to go.']], home: [['Vinay', 'It’s dropping already. I want to be at the house.']],
  },
};
export const PLACES = { busstop: 'Velaneri', lane: 'The lane', courtyard: 'Home', channel: 'Behind the house' };

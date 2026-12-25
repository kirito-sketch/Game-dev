// Every word the player reads in Velaneri. Edit freely: nothing here is code.
// WORKING DRAFT, waiting for Arun and ChatGPT's final pass. The reunion, the reversal and Dev's first lines
// are Arun's own text.
//
// A conversation is a list of lines: ['Speaker', 'What they say', 'picture or style (optional)'].
// The third entry can be 'cuts' (shows that small picture) or 'memory' (dashed box, something remembered).
// Keep a line under about 90 characters so it stays inside three rows on a phone.

export const SPEAKERS = { vinay: 'Vinay', kavya: 'Kavya', amma: 'Lakshmi Amma', teaSeller: 'Tea seller', dev: 'Dev', suri: 'Suri', lali: 'Lali', chinna: 'Chinna' };

export const OBJECTIVES = { // [icon, text]. Icons: boat, drop, stone, person, house, book, box, well
  meet: ['person', 'See who’s waving by the channel'],
  boat: ['boat', 'Help Kavya with the paper boat'],
  under: ['drop', 'Watch the water'],
  slab: ['stone', 'Find out where the water came from'],
  amma: ['person', 'Ask Amma about the three cuts'],
  house: ['house', 'Go into your grandfather’s house'],
  well: ['well', 'Go to the old well'],
  done: ['house', 'It’s getting dark. Go home to Amma'],
};

export const PROMPTS = {
  kavya: 'Talk to Kavya', amma: 'Talk to Amma', dev: 'Talk to Dev', tea: 'Talk to the tea seller',
  board: 'Turn the board', choke: 'Clear the leaves', boat: 'Look at the boat', slab: 'Look at the slab', slabWet: 'Brush the mud away',
  well: 'Look into the well', wellNow: 'Listen at the well', pots: 'Look at the pots', tank: 'Look at the tank', hose: 'Look at the hose', dog: 'Greet the dog', door: 'Go inside',
};

export const LINES = {
  /* passing remarks: they show by themselves and the player keeps moving */
  arriveSkipped: [['Vinay', '“Come home when you can. I found something of your grandfather’s.”'], ['Vinay', 'A year since he went looking for that river. And now a message from Amma.']],
  arrive: [['Kavya', 'Vinay! Over here!', '', 'happy']],
  wrongWay: [['Kavya', 'The tank’s on this side. That came from over there, by the big slab.']],
  boatReturns: [['Kavya', 'Round it goes. Straight back to the reed.']],
  boatStuck: [['Kavya', 'It wants to go under the road. Something’s packed in the mouth.']],
  leavesCleared: [['Vinay', 'Neem leaves and sticks. There’s a clear run under the road now.']],
  boatUnder: [['Kavya', 'There it goes. Under the road!', '', 'happy']],
  shutTap: [['Kavya', 'I’ll shut the tap before we lose the rest.']],
  tapShut: [['Kavya', 'There. That’s the tank off.']],
  comingBack: [['Vinay', 'Wait. You shut the tap, didn’t you?'], ['Kavya', 'You saw me.'], ['Vinay', 'Then where’s that water coming from?', '', 'surprised']],
  boatLost: [['Kavya', 'My boat!', '', 'surprised']],
  devComing: [['Dev', 'Amma! I’ve brought you a can.']],

  /* where the walkable world ends */
  turnBack: {
    west: [['Vinay', 'That’s the road to town. I’ve only just come from there.']],
    east: [['Vinay', 'The next village is two hours on foot. I came to see this one.']],
    hill: [['Vinay', 'The old lane up the hill. I should see to things down here first.']],
  },

  /* Kavya */
  reunion: [
    ['Kavya', 'Vinay? Is that really you?', '', 'surprised'],
    ['Vinay', 'You’ve forgotten my face already?'],
    ['Kavya', 'Hard to recognise you without mud all over it.', '', 'happy'],
    ['Vinay', 'Still making boats?', 'receipt'],
    ['Kavya', 'Still making better ones than you.', 'receipt'],
    ['Kavya', 'Here. Make yourself useful.', 'receipt'],
    ['Kavya', 'Go on. Finish it.', 'receipt'],
  ],
  folded: [ // he makes the last fold, and it comes out crooked
    ['Kavya', 'Some things never change.', '', 'happy'],
    ['Kavya', 'They only go round and round. I want to know where the water goes when it doesn’t.'],
  ],
  kavyaStuck: [['Kavya', 'See it nosing at those leaves? It wants to go under the road.']],
  kavyaCleared: [['Kavya', 'You’ve cleared the mouth. Now send it some water.']],
  kavyaHint: [['Kavya', 'It always turns into the basin. What if it couldn’t?'], ['Kavya', 'There’s an old way under the road. I’ve never seen it wet.']],
  kavyaBoard: [['Kavya', 'It’s the board that turns it. Try the red handle.']],
  kavyaSlab: [['Kavya', 'Water runs down from the tank. It’s never once run back.'], ['Kavya', 'And look at that big slab over there. It’s gone dark.']],
  kavyaCuts: [['Kavya', 'Three cuts? Show your grandmother. Go on.']],
  kavyaHose: [
    ['Kavya', 'Water left in the pipe. That’s what he said?'],
    ['Kavya', 'The hose was rolled up and strapped before I ever shut the tap. Look at it.'],
    ['Vinay', 'He probably didn’t notice.'],
    ['Kavya', 'Probably not.'],
  ],
  kavyaWell: [['Kavya', 'The old well? That’s been dry longer than we’ve been alive.'], ['Vinay', 'He marked it on a map. “Listen before you look.”'], ['Kavya', 'Well, go on then. Listen.']],
  kavyaTold: [['Kavya', 'You’ve got moss on your ear.'], ['Vinay', 'There’s water down there. Moving.', '', 'happy'], ['Kavya', 'Then my boat might still be going somewhere.', '', 'happy']],
  kavyaNight: [['Kavya', 'Go and eat. Your grandmother’s been looking up the lane.']],
  kavyaAfter: [['Kavya', 'I’m folding another boat. Tell me where to put it.']],

  /* Lakshmi Amma */
  ammaFirst: [
    ['Lakshmi Amma', 'You’re thin.'],
    ['Vinay', 'I’m the same as last year, Amma.'],
    ['Lakshmi Amma', 'Last year you were thin.', '', 'happy'],
  ],
  ammaLater: [['Lakshmi Amma', 'I’ve something to show you. It can wait for clean hands. Go, Kavya’s calling.']],
  ammaKavya: [['Lakshmi Amma', 'That girl’s been waving at you since the bus stopped. Go and see what she wants.']],
  ammaWet: [['Lakshmi Amma', 'Water, with the tap shut? Then don’t stand here telling me. Go and see where it came from.']],
  ammaWait: [['Vinay', 'Amma, there are three cuts on the slab.'], ['Lakshmi Amma', 'In a minute. That’s Dev coming, with a can.']],
  ammaWell: [['Lakshmi Amma', 'The well gave dust again this morning. Your Thatha says wells sulk.', '', 'sad']],
  ammaMuggu: [['Lakshmi Amma', 'Mind the muggu. I drew it with the last of the rice flour.']],

  /* Dev, at the verandah, after the water turned */
  devHello: [
    ['Dev', 'Look who’s back. Raghava’s little assistant.', '', 'happy'],
    ['Vinay', 'Dev uncle?', '', 'surprised'],
    ['Dev', 'Your grandmother’s been talking about you all week.'],
    ['Dev', 'Here, Amma. It’s clean, and I’ve one more in the van than I need.'],
    ['Lakshmi Amma', 'You’ll leave yourself dry one of these days.'],
  ],
  devWater: [
    ['Vinay', 'The channel ran backwards just now. After the tap was shut.'],
    ['Dev', 'Ah. That’s only the pipe. There’s always some left in the line, and it has to go somewhere.'],
    ['Vinay', 'It looked like a lot.'],
    ['Dev', 'It does, the first time. Your Thatha made me measure it twice.'],
    ['Vinay', 'There are three cuts on the slab. They’re his.'],
    ['Dev', 'They’d be ours. I held the other end of the tape for eleven summers.'],
    ['Dev', 'How’s that left knee? You fell out of the neem and told nobody until dinner.'],
    ['Vinay', 'You remember that?', '', 'surprised'],
    ['Dev', 'I carried you home. Eat something, little assistant. I’ve the school tank to fill.'],
  ],
  devBye: [['Dev', 'It’s good to have you back, Vinay.', '', 'happy']],
  ammaInvite: [
    ['Lakshmi Amma', 'Every week he brings one. He won’t take a rupee.'],
    ['Lakshmi Amma', 'Now wash your hands and come inside.'],
    ['Lakshmi Amma', 'What I wrote to you about is on your Thatha’s desk.'],
  ],

  /* things to look at */
  boat: [['Vinay', 'She folds them the way Thatha does. This one’s a Vardhana receipt, with her star on it.', 'boat'], ['Vinay', 'And my crooked fold. It’s caught on a reed.', 'boat'], ['Vinay', 'That board with the red handle decides which way the water turns.']],
  slabDry: [['Vinay', 'An old inspection slab. The mud on it has baked hard.']],
  slabBrushed: [
    ['Vinay', 'Three cuts, side by side.', 'cuts'],
    ['Vinay, age eight', 'What do they mean, Thatha?', 'memory'],
    ['Thatha', 'That I measured here. You should check my work.', 'memory'],
    ['Vinay', 'The mud’s wet on this side. The side away from the tank.', 'cuts'],
    ['Vinay', 'Amma will know what he was doing here. He tells her everything twice.'],
  ],
  well: [['Vinay', 'The rope stops short. They kept digging and it kept getting deeper.'], ['Vinay', 'No splash. Just a click, a long way down.']],
  wellAfter: [['Vinay', 'Still dry. But the stones on the hill side are cold.']],
  wellNow: [
    ['Vinay', 'Listen before you look.'],
    ['Vinay', 'No pebble this time. Just my ear on the stone.'],
    ['Vinay', 'There. A long way down, and off to one side. Something’s moving.'],
    ['Vinay', 'And it’s getting dark. She’ll have my plate covered by now.'],
  ],
  wellAgain: [['Vinay', 'Still there. Like someone walking about in another room.']],
  tea: [['Tea seller', 'Half a glass today. The tanker comes Thursday. Maybe.']],
  teaAgain: [['Tea seller', 'Still Thursday. Still maybe.']],
  teaDev: [['Tea seller', 'That was Dev’s van. Never drives past without filling somebody’s can.']],
  teaNight: [['Tea seller', 'I’m shutting. Whatever you heard down that well, it’ll be there tomorrow.']],
  teaAfter: [['Tea seller', 'Water running backwards? Drink something, you’re seeing things.']],
  pots: [['Vinay', 'A queue of pots with nobody in it. They leave the pots to wait for them.']],
  tank: [['Vinay', 'Vardhana Waterworks. A drop of water in a V. They fill it twice a week, and people bless them for it.']],
  tankShut: [['Vinay', 'Shut tight. Not a drop’s leaving this tank.']],
  hose: [['Vinay', 'The delivery hose. Rolled up, strapped, and dry as a snakeskin.']],
  dog: [['Vinay', 'Fast asleep in the only good shade. Clever.']],
};

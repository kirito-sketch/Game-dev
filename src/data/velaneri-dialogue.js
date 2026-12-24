// Every word the player reads in Velaneri. Edit freely: nothing here is code.
// WORKING DRAFT, waiting for Arun and ChatGPT's final pass.
//
// A conversation is a list of lines: ['Speaker', 'What they say', 'picture or style (optional)'].
// The third entry can be 'cuts' or 'diary' (shows that small picture) or 'memory' (dashed box, something remembered).
// Keep a line under about 90 characters so it stays inside three rows on a phone.

export const SPEAKERS = { vinay: 'Vinay', kavya: 'Kavya', amma: 'Lakshmi Amma', teaSeller: 'Tea seller' };

export const OBJECTIVES = { // [icon, text]. Icons: boat, drop, stone, person, trail
  boat: ['boat', 'Keep the boat moving'],
  under: ['drop', 'Watch the wet stones'],
  slab: ['stone', 'Follow the wet stones back'],
  amma: ['person', 'Show Amma the three cuts'],
  trail: ['trail', 'Follow the wet trail'],
  done: ['trail', 'Follow the wet trail'],
};

export const PROMPTS = {
  kavya: 'Talk to Kavya', amma: 'Talk to Amma', tea: 'Talk to the tea seller',
  board: 'Turn the board', choke: 'Clear the leaves', slab: 'Look at the slab', slabWet: 'Brush the mud away',
  well: 'Look into the well', pots: 'Look at the pots', tank: 'Look at the tank', dog: 'Greet the dog', exit: 'Follow the trail',
};

export const LINES = {
  /* passing remarks: they show by themselves and the player keeps moving */
  arrival: [['Kavya', 'Vinay! Do not let it stop. That is the last of our water.']],
  boatReturns: [['Kavya', 'Round it goes. Straight back to the reed.']],
  boatStuck: [['Kavya', 'It wants to go under the road. Something is packed in the mouth.']],
  leavesCleared: [['Vinay', 'Neem leaves and sticks. A clear run under the road, and nothing in it.']],
  boatUnder: [['Kavya', 'There it goes. Under the road!']],
  shutTap: [['Kavya', 'I will shut the tap before we lose the rest.']],
  tapShut: [['Kavya', 'That is the tank off.']],
  comingBack: [['Vinay', 'It is coming back.'], ['Kavya', 'The tap is shut, Vinay.']],
  boatLost: [['Kavya', 'My boat!'], ['Vinay', 'Then what is pushing it?']],

  /* where the walkable world ends */
  turnBack: {
    west: [['Vinay', 'That is the road to town. I have only just come from there.']],
    east: [['Vinay', 'The next village is two hours on foot. I came to see this one.']],
    hill: [['Vinay', 'The old lane up the hill. I should see to things down here first.']],
  },

  /* Kavya */
  kavyaFirst: [
    ['Kavya', 'You are home two minutes and I am giving you work.'],
    ['Kavya', 'The tank leaks into this old channel. I put a boat in, to see where our water goes.'],
    ['Vinay', 'And where does it go?'],
    ['Kavya', 'Round and round. The red handle turns the board.'],
  ],
  kavyaStuck: [['Kavya', 'See it nosing at those leaves? It wants to go under the road.']],
  kavyaCleared: [['Kavya', 'You cleared the mouth. Now send it some water.']],
  kavyaHint: [['Kavya', 'It always turns into the basin. What if it could not?'], ['Kavya', 'There is an old way under the road. I have never seen it wet.']],
  kavyaSlab: [['Kavya', 'The tap is shut and the stones are still wet. They are wet towards the big slab.']],
  kavyaCuts: [['Kavya', 'Three cuts? Show your grandmother. Go.']],
  kavyaTrail: [['Kavya', 'I will fold another boat. You find out where the first one went.']],

  /* Lakshmi Amma */
  ammaFirst: [
    ['Lakshmi Amma', 'You are thin.'],
    ['Vinay', 'I am the same as last year, Amma.'],
    ['Lakshmi Amma', 'Last year you were thin.'],
    ['Lakshmi Amma', 'The roof can wait. Kavya has something by the channel. Go, before she does it without you.'],
  ],
  ammaWell: [['Lakshmi Amma', 'The well gave dust again this morning. Your Thatha says wells sulk.']],
  ammaMuggu: [['Lakshmi Amma', 'Mind the muggu. I drew it with the last of the rice flour.']],
  ammaCuts: [
    ['Lakshmi Amma', 'You have mud on your hands. Good.'],
    ['Vinay', 'Three cuts, Amma. On the slab by the road.'],
    ['Lakshmi Amma', 'He cuts them wherever he means to come back.'],
    ['Lakshmi Amma', 'Yesterday I lifted the broken tiles. His field diary was under them, wrapped in oilcloth.'],
    ['Vinay', 'A paper boat. And a channel that splits in two.', 'diary'],
    ['Lakshmi Amma', 'The page beside it is torn out. I waited for you to open it.', 'diary'],
    ['Vinay', 'The tank is down there. This water is coming from up the hill.'],
    ['Lakshmi Amma', 'There is no water up the hill. Everybody knows that.'],
    ['Lakshmi Amma', 'So go and look.'],
  ],
  ammaTrail: [['Lakshmi Amma', 'Follow it while it is wet. I will keep your plate covered.']],

  /* things to look at */
  slabDry: [['Vinay', 'An old inspection slab. The mud on it has baked hard.']],
  slabBrushed: [
    ['Vinay', 'Three cuts, side by side.', 'cuts'],
    ['Vinay, age eight', 'What do they mean, Thatha?', 'memory'],
    ['Thatha', 'That I measured here. You should check my work.', 'memory'],
    ['Vinay', 'The mud is wet on this side. The side away from the tank.', 'cuts'],
  ],
  well: [['Vinay', 'The rope stops short. They kept digging and it kept getting deeper.'], ['Vinay', 'No splash. Just a click, a long way down.']],
  wellAfter: [['Vinay', 'Still dry. But the stones on the hill side are cold.']],
  tea: [['Tea seller', 'Half a glass today. The tanker comes Thursday. Maybe.']],
  teaAfter: [['Tea seller', 'Wet stones, on a dry day? Drink something, you are seeing things.']],
  pots: [['Vinay', 'A queue of pots with nobody in it. They leave the pots to wait for them.']],
  tank: [['Vinay', 'Vardhana Waterworks. A drop of water in a V. They fill it twice a week, and people bless them for it.']],
  tankShut: [['Vinay', 'Shut tight. Not a drop is leaving this tank.']],
  dog: [['Vinay', 'Fast asleep in the only good shade. Clever.']],
};

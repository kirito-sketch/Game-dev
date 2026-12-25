// Every word the player reads in the turning gallery. Edit freely: nothing here is code. WORKING DRAFT for Arun and ChatGPT.
export const OBJECTIVES = { try: ['stone', 'Find out how the door opens'], both: ['stone', 'Keep the basin full while the drum turns'], held: ['stone', 'Turn the wheel while Nerali holds the water'], done: ['person', 'Go on with Nerali'] };
export const PROMPTS = {
  wheel: 'Turn the wheel', drum: 'Look at the great stone', bar: 'Look at the bar', basin: 'Look at the basin', slab: 'Look at the door', carving: 'Look at the carving', roots: 'Look at the roots',
  hold: 'Ask Nerali to hold the water', free: 'Tell Nerali she can let go', her: 'Talk to Nerali', way: 'Go through the door', out: 'Go back to the passage',
};
export const LINES = {
  arrive: [['Vinay', 'Somebody built all this. Under a hill.'], ['Nerali', 'It used to be louder.']],
  // the first time the drum starts and then stops
  jam: [['Vinay', 'It was going. Then that bar came down.'], ['Nerali', 'The water went off to turn the stone.'], ['Vinay', 'And left the basin empty.']],
  ask: [['Vinay', 'Can you keep it there?'], ['Nerali', 'Can you turn that thing?'], ['Vinay', 'I think so.'], ['Nerali', 'Then I think so too.', '', 'happy']],
  opened: [['Vinay', 'It’s staying up. You can let go now.'], ['Nerali', 'I was waiting for you to say.', '', 'happy']],
  drum: { dry: [['Vinay', 'It’s a wheel, lying on its side. The water would push it round.']], stuck: [['Vinay', 'It’s straining to turn. That bar’s stuck in its teeth.']], done: [['Vinay', 'It weighs more than a bus, and it moves for a bit of water.']] },
  bar: { dry: [['Vinay', 'One end’s jammed in the big stone. The other’s got a brass pan hanging in the basin.']], up: [['Vinay', 'The pan’s floating, so the bar’s come up out of the way.']] },
  basin: { dry: [['Vinay', 'It’s empty. There’s a crack at the bottom, so it won’t stay full by itself.']], up: [['Vinay', 'It’s full, as long as the water keeps coming.']] },
  slab: [['Vinay', 'There’s a chain, from the door to the top of the big stone.']],
  carving: [['Vinay', 'A full basin, and the stone going round. Both at once.']],
  roots: [['Vinay', 'More roots. That tree’s a long way up.']],
  her: { try: [[['Vinay', 'Do you know how this works?'], ['Nerali', 'I know where the water went. I never touched the stones.']], [['Nerali', 'Try it. I’d like to see it go round.', '', 'happy']]], both: [[['Vinay', 'I can only send it one way.'], ['Nerali', 'You can.']], [['Nerali', 'There are two of us.']]], held: [[['Nerali', 'I’m holding it. Go on.']]], done: [[['Nerali', 'That was a good noise.', '', 'happy']]] },
  turnBack: { end: [['Vinay', 'That’s as far as the floor goes.']] },
};
export const GUIDE = {
  try: { at: [30, 60, 95, 135], show: 'wheel', notice: [['Nerali', 'The water only goes one way at a time.']], suggest: [['Vinay', 'That wheel moves the board where the channel splits. I could send it the other way, and watch.']] },
  both: { at: [25, 55, 90, 130], show: 'her', notice: [['Vinay', 'The basin has to stay full. And the water has to go to the big stone.']], suggest: [['Vinay', 'Fill the basin first. Then I need someone to keep it there.']], last: [['Vinay', 'When the basin’s full, I’ll ask Nerali.']] },
  held: { at: [15, 35, 60, 90], show: 'wheel', notice: [['Nerali', 'It’s staying. You can move the rest.']], suggest: [['Vinay', 'She’s got the basin. I can send the stream to the big stone.']] },
  done: { at: [15, 35, 60, 90], show: 'way', notice: [['Vinay', 'The door’s up.']], suggest: [['Vinay', 'It’s through there, past the big stone.']] },
};
export const RECAP = { try: [['Vinay', 'There’s a door, a big stone wheel, and one stream.']], both: [['Vinay', 'The basin runs out before the door’s up. I can’t do both by myself.']], held: [['Vinay', 'Nerali’s holding the basin. I’ve got the wheel.']], done: [['Vinay', 'The door’s open. We can go on.']] };

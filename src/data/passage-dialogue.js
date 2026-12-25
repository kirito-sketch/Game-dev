// Every word the player reads in the dry passage. Edit freely: nothing here is code. WORKING DRAFT for Arun and ChatGPT.
export const OBJECTIVES = { follow: ['person', 'Follow Nerali'], road: ['drop', 'Find a way for Nerali to cross'], fill: ['drop', 'Find a way for Nerali to cross'], done: ['person', 'Go on with Nerali'] };
export const PROMPTS = {
  channel: 'Look at the dry channel', wheel: 'Look at the wheel', turn: 'Turn the wheel', carving: 'Look at the carving', stain: 'Look at the stain', gate: 'Look at the gate', lines: 'Look at the marks',
  roots: 'Look at the roots', fallen: 'Look at the fallen stone', way: 'Look through the arch', on: 'Go on through the arch', her: 'Talk to Nerali', out: 'Go back to the chamber',
};
export const LINES = {
  // at the edge of the dry channel
  edge: [['Vinay', 'It’s barely two steps.'], ['Nerali', 'For you.'], ['Vinay', 'What do you need?'], ['Nerali', 'A road.']],
  crossed: [['Vinay', 'You could have just said water.'], ['Nerali', 'You worked it out.', '', 'happy']],
  // what there is to find. Each has something else to say once the water is running
  channel: { dry: [['Vinay', 'Something used to run through here.']], wet: [['Vinay', 'It’s running again.']] },
  wheel: [['Vinay', 'Someone’s turned this recently.']],
  carving: { dry: [['Vinay', 'The same passage. But there’s water in it.', 'passage']], wet: [['Vinay', 'Now it looks like the picture.', 'passage']] },
  stain: [['Vinay', 'There’s a white mark, all along the channel.'], ['Vinay', 'It comes from over there, and goes on under the arch.']],
  gate: { dry: [['Vinay', 'The stone’s damp down here. Only here.'], ['Vinay', 'There’s something behind that board.']], wet: [['Vinay', 'All that, behind one old board.']] },
  lines: [['Vinay', 'Four lines, one above the other. Someone kept a count of how high it came.']],
  roots: [['Vinay', 'Banyan roots. They’ve come right down through the roof.']],
  fallen: [['Vinay', 'It’s the top of a pillar. That’s the flower again.', 'lotus']],
  way: { dry: [['Vinay', 'It goes on in there. I’d rather not leave her behind.']], wet: [['Vinay', 'It goes a long way in. I can hear the water, getting further off.']] },
  // if he asks her
  ask: [[['Vinay', 'What happens if you just walk across?'], ['Nerali', 'I don’t.']], [['Nerali', 'You’ve looked at me. Now try looking at the walls.', '', 'happy']]],
  after: [[['Nerali', 'I’d forgotten how loud it is.', '', 'happy']]],
  turnBack: { end: [['Vinay', 'That’s as far as the floor goes.']] },
};

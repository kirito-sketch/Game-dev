// Every word the player reads in the chamber under the lotus door. Edit freely: nothing here is code. WORKING DRAFT for Arun and ChatGPT.
export const OBJECTIVES = { search: ['stone', 'Search the chamber'], page: ['book', 'Reconstruct the missing page'], map: ['book', 'Compare it with the survey'], follow: ['drop', 'Follow the wet footprints'], met: ['person', 'Go back to the stranger'], lead: ['person', 'Follow Nerali'], back: ['drop', 'Go on through the arch'] };
export const PROMPTS = { cord: 'Look at the cord', pipe: 'Look at the pipe', channel: 'Look at the channel', lotus: 'Look at the carving', table: 'Look at the table', feet: 'Look at the footprints', cuts: 'Look at the marks', bundle: 'Open the bundle', page: 'Lay the pages out', map: 'Open the diary', out: 'Go back outside', arch: 'Go through the arch', her: 'Talk to Nerali' };
export const CHAPTER = { over: 'Chapter III', title: 'The woman at the steps', seconds: 4 };
export const LINES = {
  turnBack: { deep: [['Vinay', 'It goes on up there. I want to finish looking here first.']], after: [['Vinay', 'She went in through the arch.']], stream: [['Vinay', 'It’s fast. And I can’t see the bottom.']] },
  cord: [['Vinay', 'Thatha ties his knots like that.'], ['Vinay', 'One end’s on the table leg. The other goes off to the back wall.']],
  pipe: [['Vinay', 'This runs back towards the village.']],
  channel: [['Vinay', 'Someone cut this by hand.']],
  lotus: [['Vinay', 'The same flower as the door.', 'lotus']],
  table: [['Vinay', 'He’s worked at this. Those are his marks.'], ['Vinay', 'And there’s a cord tied to the leg.']],
  cuts: [['Vinay', 'Three cuts. He measured in here as well.', 'cuts']],
  feet: [['Vinay', 'Bare feet. And they’re still wet.']],
  bundle: [['Vinay', 'It’s his oilcloth. There’s a page in it, folded small.']],
  edge: [['Vinay', 'That edge…'], ['Vinay', 'I’ve seen it before.']],
  putAway: [['Vinay', 'I’ll leave it on the table for now.']],
  compared: [['Vinay', 'That’s the old well.', 'torn'], ['Vinay', 'And this is where I’m standing.', 'torn'], ['Vinay', 'But there’s a channel between them.', 'torn'], ['Vinay', 'Why isn’t it on the survey?', 'survey']],
  boat: [['Vinay', 'That’s Kavya’s boat.', '', 'surprised']],
  recall: [['Vinay', 'Blue receipt. Her star in the corner. And that fold’s mine.', 'blueboat']], // only for journeys that began before he folded it on screen
  stranger: [['Stranger', 'You folded it badly.', '', 'happy']],
  // the conversation that opens Chapter III, in the pieces it is played in
  again: [['Stranger', 'Oh, you’re back. It’s still badly folded.', '', 'happy']], // only for whoever comes back to her after closing the game
  named: [['Nerali', 'There you are.', '', 'happy']], // the same, if he already has her name
  taught: [['Vinay', 'My grandfather taught me.'], ['Stranger', 'I told him too.', '', 'happy'], ['Vinay', 'You know my grandfather?', '', 'surprised'], ['Stranger', 'Does he still carry that ridiculous little compass?', '', 'happy'], ['Vinay', 'Where is he?']],
  found: [['Stranger', 'Where did you find that?', '', 'surprised'], ['Vinay', 'Under the door.'], ['Stranger', 'He could have used a stone.'], ['Vinay', 'That’s what I used.']],
  name: [['Vinay', 'Who are you?'], ['Stranger', 'You can call me Nerali.']],
  waiting: [['Vinay', 'And what are you doing down here?'], ['Nerali', 'Waiting.'], ['Vinay', 'For what?'], ['Nerali', 'Someone who knows how to open a gate.', '', 'happy']],
  stays: { first: [['Nerali', 'Go up if you like. I’m staying down here.']], wet: [['Nerali', 'I won’t come up there. It’s all dust past that door.']] }, // when he goes out to the valley and she does not
  chat: [['Nerali', 'He measured that table twice. Then he measured it again.', '', 'happy']],
};
// the diary, laid open on the table
export const PAGES = {
  page: 'Drag the page, or move it with the arrow keys. Turn it with the buttons, the mouse wheel, or Q and E.',
  map: 'Now the survey from the puzzle box. Two drawings of the same place. What changed? Line up the well, the fork, the three cuts.',
  marks: ['', 'One mark meets.', 'Two marks meet.', 'All three meet.'],
  joined: 'It fits. The pencil goes straight across the tear.',
  same: 'The survey says solid rock. Thatha drew a channel straight through it.',
  lifted: 'Thatha’s drawing: water, all the way from the valley to the old well.', lift: 'Lift the survey', lower: 'Lay it back', leave: 'Put it away', done: 'Close the diary',
  // help while the diary is open. Seconds before each step; the first step is a glint on the paper, the rest are said
  help: {
    page: { at: [20, 40, 70, 105], say: ['Those torn edges look familiar.', 'The ragged side goes against the ragged stub.', 'Turn it until the ragged side is on the right, then bring it up to the stub.'] },
    map: { at: [20, 40, 70, 105], say: ['Try matching the old well.', 'The same three marks are on both: the well, the fork, the three cuts.', 'Put each mark on the survey over the same mark in the drawing.'] },
  },
};

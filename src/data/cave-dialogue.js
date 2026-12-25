// Every word the player reads in the chamber under the lotus door. Edit freely: nothing here is code. WORKING DRAFT for Arun and ChatGPT.
export const OBJECTIVES = { search: ['stone', 'Search the chamber'], page: ['book', 'Reconstruct the missing page'], map: ['book', 'Compare it with the survey'], follow: ['drop', 'Follow the wet footprints'], met: ['drop', 'Look around the chamber'] };
export const PROMPTS = { cord: 'Look at the cord', pipe: 'Look at the pipe', channel: 'Look at the channel', lotus: 'Look at the carving', table: 'Look at the table', feet: 'Look at the footprints', cuts: 'Look at the marks', bundle: 'Open the bundle', page: 'Lay the pages out', map: 'Open the diary', out: 'Go back outside' };
export const LINES = {
  turnBack: { deep: [['Vinay', 'It goes on up there. I want to finish looking here first.']], after: [['Vinay', 'I need a minute before I go back up there.']], stream: [['Vinay', 'It’s fast. And I can’t see the bottom.']] },
  cord: [['Vinay', 'Thatha ties his knots like that.']],
  pipe: [['Vinay', 'This runs back towards the village.']],
  channel: [['Vinay', 'Someone cut this by hand.']],
  lotus: [['Vinay', 'The same flower as the door.', 'lotus']],
  table: [['Vinay', 'He’s worked at this. Those are his marks.']],
  cuts: [['Vinay', 'Three cuts. He measured in here as well.', 'cuts']],
  feet: [['Vinay', 'Bare feet. And they’re still wet.']],
  bundle: [['Vinay', 'It’s his oilcloth. There’s a page in it, folded small.']],
  edge: [['Vinay', 'That edge…'], ['Vinay', 'I’ve seen it before.']],
  compared: [['Vinay', 'That’s the old well.', 'torn'], ['Vinay', 'And this is where I’m standing.', 'torn'], ['Vinay', 'But there’s a channel between them.', 'torn'], ['Vinay', 'Why isn’t it on the survey?', 'survey']],
  boat: [['Vinay', 'That’s Kavya’s boat.', '', 'surprised']],
  recall: [['Vinay', 'Blue receipt. Her star in the corner. And that fold’s mine.', 'blueboat']], // only for journeys that began before he folded it on screen
  stranger: [['Stranger', 'You folded it badly.', '', 'happy']],
};
// the diary, laid open on the table
export const PAGES = {
  page: 'Drag the page, or move it with the arrow keys. Turn it with the buttons, the mouse wheel, or Q and E.',
  map: 'Now the survey from the puzzle box. Lay it over the drawing: the well, the fork, the three cuts.',
  marks: ['', 'One mark meets.', 'Two marks meet.', 'All three meet.'],
  joined: 'It fits. The pencil goes straight across the tear.',
  same: 'The survey says solid rock. Thatha drew a channel straight through it.',
  lifted: 'Thatha’s drawing: water, all the way from the valley to the old well.', lift: 'Lift the survey', lower: 'Lay it back', leave: 'Put it away', done: 'Close the diary',
  hints: { page: ['Those torn edges look familiar.', 'The ragged side goes against the ragged stub.'], map: ['Try matching the old well.', 'Two drawings of the same place. What changed?'] },
};

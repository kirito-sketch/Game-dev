// Every word the player reads at the memory pool. Edit freely: nothing here is code. WORKING DRAFT for Arun and ChatGPT.
export const OBJECTIVES = { edge: ['person', 'Go on with Nerali'], survey: ['page', 'Find out where the water should go'], open: ['drop', 'Open the right sluice'], pipe: ['stone', 'Take a photo of the pipe'], call: ['person', 'Find a signal and call Kavya'], leave: ['stone', 'Climb out of the hill'] };
export const PROMPTS = {
  paper: 'Lay out Nerali’s drawing', north: 'Turn the wheel by the roots', east: 'Turn the wheel by the fallen pillar', south: 'Turn the wheel by the broken steps', pool: 'Look into the pool', dark: 'Look up at the wall', photo: 'Take a photo', call: 'Call Kavya', rungs: 'Climb the rungs',
  rungsLook: 'Look at the rungs', fallen: 'Look at the fallen pillar', steps: 'Look at the steps', roots: 'Look at the roots', her: 'Talk to Nerali', out: 'Go back to the channel', which: 'Look at the sluice',
};
export const SURVEY = {
  title: 'Nerali’s drawing', note: 'The needle won’t move for me. The paper will.', leave: 'Pick it up', left: 'Turn left', right: 'Turn right', right_way: 'North on north. His three cuts are on the old road, and there’s the well at the end of it.',
  help: { at: [30, 60, 95, 135], say: ['There’s a little arrow on the drawing, with an N by it.', 'His arrow and the needle should point the same way.', 'Turn the paper until the red arrow matches the red end of the needle.'] },
};
export const LINES = {
  catch: [['Vinay', 'Thatha’s diary!', '', 'surprised'], ['Nerali', 'It doesn’t float.'], ['Vinay', 'No. It really doesn’t. Thank you.']],
  // she stitches a cup from the leaf that was wrapped round her drawing
  folded: [['Nerali', 'Mine doesn’t mind the water.'], ['Vinay', 'Where did you find a leaf down here?'], ['Nerali', 'It was round this. To keep it dry.', '', 'happy'], ['Vinay', 'Hold on. Can I see what was in it?']],
  hand: [['Vinay', 'That’s Thatha’s handwriting. He crosses his sevens like that.'], ['Nerali', 'He drew it for me. I know where the water goes. I wanted to know what it’s called.'], ['Vinay', 'It’s this room. Three ways out, and he’s marked them.']],
  which: [['Vinay', 'Three sluices, and they all look the same.'], ['Vinay', 'His drawing will know which.']],
  aligned: [['Vinay', 'So that’s how it lies. One of them’s the old road, and it goes to our well.']],
  north: [['Vinay', 'It’s stopped. There’s rock across it.'], ['Nerali', 'That’s what the cross was.']], south: [['Vinay', 'It’s all going down the cracks.'], ['Nerali', 'It’ll come out somewhere. Not where you want it.']],
  east: [['Vinay', 'That’s it. It’s going along under the wall.'], ['Nerali', 'It’s been here before. Do you want to see?'], ['Vinay', 'See what?'], ['Nerali', 'What it saw.']],
  // the first thing the water kept
  tape: [['Dev', 'Thirty.', 'memory'], ['Thatha', 'Thirty-one. You’re standing on the tape.', 'memory'], ['Dev', 'I am not standing on the tape.', 'memory'], ['Thatha', 'Look down, Dev.', 'memory', 'happy'], ['Dev', '…I was keeping it straight.', 'memory'], ['Thatha', 'Thirty-one. Write it down before you stand on that too.', 'memory', 'happy'], ['Dev', 'Thirty and a half. Final offer!', 'memory', 'happy']],
  between: [['Vinay', 'That’s Thatha. And that’s Dev uncle, with all his hair.', '', 'happy'], ['Vinay', 'I’ve never heard him laugh like that.'], ['Nerali', 'They were down here all summer. They were very loud.', '', 'happy'], ['Nerali', 'This one’s newer.']],
  // the second
  fitting: [['Workman', 'Mind the paint. That blue costs more than you do.', 'memory'], ['Workman', 'Who’s going to see it down here?', 'memory'], ['Workman', 'Nobody. Left a bit. Down. There.', 'memory']],
  after: [['Vinay', 'That blue. It’s on every tanker in the village.'], ['Vinay', 'And it’s still there.', '', 'surprised']],
  photo: [['Vinay', 'That’s a Vardhana pipe, on Thatha’s channel.'], ['Vinay', 'Kavya has to see this. There’s no signal down here.']],
  // under the hole in the roof
  call: [['Vinay', 'One bar. Come on.'], ['Kavya', 'Where ARE you? Amma’s made enough for four.', '', 'surprised'], ['Vinay', 'Under the hill. There’s a river, Kavya. A real one.'], ['Kavya', 'You’re breaking up. There’s a what?'], ['Vinay', 'I’ve sent you a photo.'], ['Kavya', '…That’s our blue.'], ['Kavya', 'I do the delivery books, Vinay. That pipe isn’t on anything.', '', 'sad'], ['Vinay', 'So what’s it carrying?'], ['Kavya', 'Come to the tanker stand in the morning. I want to look at my own register.']],
  bye: [['Vinay', 'It goes up and out. Will you be all right down here?'], ['Nerali', 'I’ve got a river.', '', 'happy'], ['Vinay', 'I’ll come back.'], ['Nerali', 'You left something in it once before. You came back for that.']],
  pool: [['Vinay', 'It goes down a long way. I can see my lantern, and then I can’t.']],
  dark: [['Vinay', 'There’s something big and round up there. It’s too dark to say what.']],
  rungsLook: [['Vinay', 'Iron rungs. These aren’t old. There’s sky at the top.']],
  fallen: [['Vinay', 'A whole pillar. It must have made some noise.']], steps: [['Vinay', 'Broken steps. They don’t go anywhere now.']], roots: [['Vinay', 'The roots have come right down beside that sluice.']],
  her: { survey: [[['Vinay', 'Do you know which one it is?'], ['Nerali', 'I only know where it used to go. The gates all look alike to me.']]], open: [[['Nerali', 'Go on. I’ll stay with the cup.']]], pipe: [[['Nerali', 'I don’t like that one. It hums.', '', 'sad']]], call: [[['Vinay', 'I need to talk to Kavya.'], ['Nerali', 'The one who counts everything.', '', 'happy']]], leave: [[['Nerali', 'Go on up. I’ll be where the water is.']]] },
  turnBack: { end: [['Vinay', 'That’s as far as the floor goes.']] },
};
export const GUIDE = {
  survey: { at: [20, 45, 75, 110], show: 'paper', notice: [['Vinay', 'His drawing’s of this room. It’s just not lying the right way round.']], suggest: [['Vinay', 'I’ve got his compass. That gives me north, and he always marks north.']] },
  open: { at: [25, 55, 90, 130], show: 'east', notice: [['Vinay', 'Three cuts on the old road. That’s the way he’d have gone.']], suggest: [['Vinay', 'On the drawing, that way comes out by the pillar that’s lying down.']] },
  pipe: { at: [12, 30, 55, 85], show: 'photo', notice: [['Vinay', 'I should have something to show people.']], suggest: [['Vinay', 'A photo of that pipe. With the blue in it.']] },
  call: { at: [15, 35, 60, 90], show: 'call', notice: [['Vinay', 'There’s sky over there. There might be a signal under it.']], suggest: [['Vinay', 'By the rungs, right under the hole.']] },
  leave: { at: [12, 30, 55, 85], show: 'rungs', notice: [['Vinay', 'Those rungs go all the way up.']], suggest: [['Vinay', 'Up and out. It’ll be nearly morning.']] },
};
export const RECAP = { edge: [['Vinay', 'She’s got her water, and I’ve got wet feet.']], survey: [['Vinay', 'Three sluices, and Thatha’s drawing of them.']], open: [['Vinay', 'The old road goes to our well. I need to open the right one.']], pipe: [['Vinay', 'A company pipe, down here. Kavya won’t believe it without a photo.']], call: [['Vinay', 'I’ve got the photo. I need a signal.']], leave: [['Vinay', 'Kavya’s meeting me at the tanker stand. I should get out of here.']] };

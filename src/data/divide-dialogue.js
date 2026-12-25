// Every word the player reads at the divided channel. Edit freely: nothing here is code. WORKING DRAFT for Arun and ChatGPT.
export const OBJECTIVES = { cross: ['stone', 'Find a way across the current'], lost: ['drop', 'Bring Nerali’s water back'], back: ['drop', 'Get across, and keep Nerali’s water running'], done: ['person', 'Go on with Nerali'] };
export const PROMPTS = {
  turn: 'Turn the wheel', west: 'Look at the wheel by the wall', westTurn: 'Turn the wheel by the wall', east: 'Turn the wheel', current: 'Look at the current', bed: 'Look at the empty channel', drawing: 'Look at the drawing', old: 'Look at the narrow channel',
  her: 'Talk to Nerali', way: 'Go through the arch', shut: 'Look through the arch', out: 'Go back to the gallery',
};
export const LINES = {
  arrive: [['Vinay', 'I’m not wading that.'], ['Nerali', 'I could.'], ['Vinay', 'I know you could.', '', 'happy']],
  lost: [['Nerali', 'Vinay?'], ['Vinay', 'What?', '', 'surprised'], ['Nerali', 'You forgot something.', '', 'sad']],
  sorry: [['Vinay', 'Sorry.'], ['Nerali', 'You’re getting better.'], ['Vinay', 'At what?'], ['Nerali', 'Looking back.', '', 'happy']],
  west: [['Vinay', 'It opens that narrow channel, along the back wall.'], ['Vinay', 'She’s got water already. I’ll leave it.']],
  current: { dry: [['Vinay', 'It’d have my feet out from under me.']], wet: [['Vinay', 'Hardly up to my ankles now.']] },
  drawing: [['Vinay', 'One stream, and it splits. Then there’s a line joining the two halves again, lower down.']],
  old: { dry: [['Vinay', 'It’s dry. It goes round by the wall, and comes out in Nerali’s channel.']], wet: [['Vinay', 'That’s her water now, whatever I do with the rest.']] },
  shut: [['Vinay', 'I’m not going on without her.']],
  her: { cross: [[['Nerali', 'It’s warm, just here. The stones keep the sun from somewhere.', '', 'happy']], [['Nerali', 'I’ll stay in this one. You find your way over.']]], lost: [[['Nerali', 'I can’t come to you.', '', 'sad']]], back: [[['Vinay', 'If I send it away again, yours goes with it.'], ['Nerali', 'That one does. Is there another?']], [['Nerali', 'Water doesn’t mind which way it comes.']]], done: [[['Nerali', 'You looked back that time.', '', 'happy']]] },
  turnBack: { end: [['Vinay', 'That’s as far as the floor goes.']] },
};
export const GUIDE = {
  cross: { at: [30, 60, 95, 135], show: 'turn', notice: [['Vinay', 'It’s too strong. But it doesn’t have to come this way.']], suggest: [['Vinay', 'There’s a second channel, going round by the other side. That wheel by the edge might choose between them.']] },
  lost: { at: [8, 25, 50, 80], show: 'west', notice: [['Vinay', 'I sent all of it away. Hers too.']], suggest: [['Vinay', 'Something else has to feed her channel. There’s a wheel on this side.']], last: [['Vinay', 'This wheel. It joins up with her channel.']] },
  back: { at: [25, 55, 90, 130], show: 'west', notice: [['Vinay', 'Her channel has to get its water from somewhere else first.']], suggest: [['Vinay', 'The narrow channel by the back wall comes out where she’s standing.']], last: [['Vinay', 'The wheel by the back wall first. Then I can send the current away.']] },
  done: { at: [15, 35, 60, 90], show: 'way', notice: [['Vinay', 'There’s an arch, over on the far side.']], suggest: [['Vinay', 'She can follow the water across. I’ll go on through.']] },
};
export const RECAP = { cross: [['Vinay', 'There’s a current in the way. It might go somewhere else, if I ask it nicely.']], lost: [['Vinay', 'I’ve cut Nerali off. I have to get her water back.']], back: [['Vinay', 'I need to be over there, and she needs her water. Both.']], done: [['Vinay', 'She’s got her water. We can go on.']] };

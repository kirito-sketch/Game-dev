// The court under the pumps. Edit freely: nothing here is code. WORKING DRAFT.
export const CHAPTER = { over: 'Chapter V', title: 'The last gate', seconds: 4 };
export const PROMPTS = { p0: 'Turn the first pillar', p1: 'Turn the second pillar', p2: 'Turn the third pillar', lever: 'Pull the brass lever', shrine: 'Read the writing in the shrine', palace: 'Look at the old outlet', motor: 'Look at the pump', pipe: 'Look at the pipe in the tank', elephants: 'Look at the elephants', mud: 'Look at the hollow in the wall', relief: 'Look at the carving', tank: 'Look into the tank', her: 'Talk to Nerali', ask: 'Ask Nerali what the water saw', up: 'Go back up', on: 'Go on through the arch' };
export const OBJECTIVES = { come: ['lotus', 'Look around'], turn: ['lotus', 'Send the water the right way'], known: ['person', 'Talk to Nerali'], on: ['person', 'Go on through the arch'] };
export const LINES = {
  come: [['Vinay', 'It’s a temple tank. Under a pump house.'], ['Vinay', 'They’ve put a pipe in it.', null, 'angry'], ['Nerali', 'It used to be up to the third step.'], ['Vinay', 'You got here.'], ['Nerali', 'There’s still a little. It’s enough to come by.']],
  her: { turn: [[['Nerali', 'There’s a lever. Your grandfather pulled it eleven times.'], ['Vinay', 'And the twelfth?'], ['Nerali', 'He sat down and read the wall.']], [['Nerali', 'It goes where the stones tell it. They’re telling it wrong.']]], on: [[['Nerali', 'I’ll come. There’s water that way now.']]] },
  shrine: [['Vinay', '“She arrives as water. She rests as a flower.”'], ['Vinay', '“She is guarded by one with a lion’s body.”']],
  saw: [['Vinay', 'Was the water here when they built this?'], ['Nerali', 'It’s why they built it. Do you want to see?']],
  after: [['Vinay', 'She poured. He put down flowers. And the last one danced, in a mask.'], ['Vinay', 'One for each pillar.'], ['Nerali', 'Every year. The children always liked the lion.']],
  wrong: [[['Vinay', 'It turned off at the first pillar.']], [['Vinay', 'It got past the first. It turned off at the second.']], [['Vinay', 'It got as far as the third. Nearly.']]],
  sun: [['Vinay', 'The sun again. That’s the king’s mark. It sends everything down to the palace.']], where: [['Nerali', 'That’s the old palace drain. Nobody’s had a bath there for four hundred years.']],
  palace: [['Vinay', 'A sun over the outlet. This is where the water goes when it’s wrong.']], motor: [['Vinay', 'It’s bolted straight into the floor. Into the carving.']], pipe: [['Vinay', 'It’s been drinking from here all year.']], elephants: [['Vinay', 'Seven elephants, all carrying water. The last one’s spilling his.']], mud: [['Vinay', 'There’s something under all that mud. A shape.']], tank: [['Vinay', 'You can see how high it used to be. There’s a line on the stone.']],
  goes: [['Vinay', 'It’s through! It’s going all the way.']],
  carving: [['Vinay', 'There’s somebody there. Under the mud.'], ['Vinay', 'She’s sitting with one foot over the other. She’s… mending a leaf cup.']], quiet: [['Vinay', 'It’s you.', null, 'surprised'], ['Nerali', 'They made my nose too big.']],
  known: [['Vinay', 'Did he know?'], ['Nerali', 'He asked me why I never got older.'], ['Vinay', 'What did you say?'], ['Nerali', 'I asked him why he did.']],
  relief: [['Vinay', 'It’s her. It’s been her the whole time.']], dev: [['Dev', 'Vinay! Come away from there, please. It isn’t safe.'], ['Vinay', 'That’s Dev uncle.'], ['Nerali', 'He’s at the last gate.']],
  turnBack: { end: [['Vinay', 'It only gets darker that way.']] }, upNo: [['Vinay', 'I haven’t come all this way to go back up.']],
};
export const GUIDE = {
  come: { at: [20, 45, 70, 100], show: 'shrine', notice: [['Vinay', 'There’s a lamp still burning over there.']], suggest: [['Vinay', 'I should look round before I touch anything.']] },
  turn: { at: [60, 100, 150, 200], show: 'p0', notice: [['Vinay', 'Four signs on each pillar. River, lotus, lion, sun. And there’s writing in the shrine.']], suggest: [['Vinay', '“Arrives as water. Rests as a flower. Guarded by a lion.” Three lines, three pillars.']], last: [['Vinay', 'River, then lotus, then the lion. And then the lever.']] },
  known: { at: [15, 35, 60, 90], show: 'her', notice: [['Vinay', 'She’s sitting just the way she is in the stone.']], suggest: [['Vinay', 'I want to ask her something.']] },
  on: { at: [20, 45, 70, 100], show: 'on', notice: [['Vinay', 'That was his voice.']], suggest: [['Vinay', 'Through the arch. He’s waiting.']] },
};
export const RECAP = { come: [['Vinay', 'He went in here too.']], turn: [['Vinay', 'Three pillars, and one lever. The water has to get to the end.']], known: [['Vinay', 'She’s four hundred years old. At least.']], on: [['Vinay', 'Dev uncle’s through there.']] };

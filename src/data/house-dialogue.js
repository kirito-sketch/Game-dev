// Every word the player reads inside Grandfather's House. Edit freely: nothing here is code.
// WORKING DRAFT, waiting for Arun and ChatGPT's final pass. Same format as velaneri-dialogue.js.

export const SPEAKERS = { vinay: 'Vinay', amma: 'Lakshmi Amma' };

export const OBJECTIVES = {
  enter: ['person', 'Talk to Amma'],
  diary: ['book', 'Open the parcel on Thatha’s desk'],
  box: ['box', 'Open Thatha’s puzzle box'],
  well: ['well', 'Go to the old well'],
  dark: ['house', 'Light the lamp for Amma'],
  lamp: ['person', 'Sit with Amma and hear her story'],
  plate: ['person', 'See what Suri is shouting about'],
};

export const PROMPTS = {
  amma: 'Talk to Amma', diary: 'Unwrap the parcel', desk: 'Look at the desk', box: 'Study the puzzle box', boxOpen: 'Look in the box',
  photos: 'Look at the photographs', pipe: 'Look at the water pipe', lamp: 'Light the lamp', lampLit: 'Look at the lamp', listen: 'Sit and listen', shelf: 'Look at the books', trunk: 'Look in the trunk',
  window: 'Look out of the window', roof: 'Look at the broken tiles', cot: 'Look at the cot', door: 'Go outside',
};

export const LINES = {
  welcome: [
    ['Lakshmi Amma', 'Mind your head. You never used to have to.'],
    ['Vinay', 'It’s just the same.'],
    ['Lakshmi Amma', 'I dust. I don’t move things. He’d only complain.'],
    ['Lakshmi Amma', 'The day I wrote to you, I’d lifted those broken tiles. And there was his field diary. Wrapped in oilcloth, pushed right under.'],
    ['Vinay', 'He hid it?'],
    ['Lakshmi Amma', 'He put it somewhere I’d look when it rained. I haven’t opened it. I waited for you.'],
  ],
  ammaDiary: [['Lakshmi Amma', 'It’s on his desk, by the window. Go on.']],
  diary: [
    ['Vinay', 'His handwriting. A paper boat, and a channel that splits in two.', 'diary'],
    ['Vinay', 'That’s our channel. That’s what the boat did.', 'diary'],
    ['Vinay', '“First the boat. Then the fork. Then check my work.”', 'diary'],
    ['Lakshmi Amma', 'And beside it?'],
    ['Vinay', 'There’s a page missing. It’s been torn out.', 'diary'],
    ['Lakshmi Amma', 'He doesn’t tear pages. He scolds people who fold them.'],
    ['Lakshmi Amma', 'Keep it with you. And see to that box of his. Nobody but you ever got it open.'],
  ],
  ammaBox: [
    [['Lakshmi Amma', 'He carved that box the summer you turned eight. You cried until he let you win.']],
    [['Lakshmi Amma', 'He never makes a puzzle without leaving the answer lying about. Read what he wrote.']],
    [['Lakshmi Amma', 'What was it he used to have you check? You came home covered in mud from it.']],
    [['Lakshmi Amma', 'Cuts in a stone, wasn’t it? Three of them. You two and your cuts.']],
  ],
  boxFirst: [['Vinay', 'Three discs. A sun, a leaf, a boat. He taught me every one of these.']],
  boxStuck: [ // offered one at a time after wrong tries
    [['Vinay', 'The pegs only drop when a disc is right. I can feel them.']],
    [['Vinay', 'The diary has it in his own words. First, then, last.']],
    [['Vinay', '“Check my work.” His work was always three cuts in a stone.']],
  ],
  boxAligned: [['Vinay', 'All three. And it still won’t lift. There’s a worn patch on the lid, the size of a knuckle.']],
  boxOpened: [ // the knock is their old one, from the water pipe
    ['Vinay', 'I can hear you.'],
    ['Vinay', 'Half a survey map. The other half’s gone, the same as the page.', 'map'],
    ['Vinay', 'He’s marked the old well. “Listen before you look.”', 'map'],
    ['Lakshmi Amma', 'That well’s been dry since your mother was small.'],
    ['Vinay', 'Then why would he send me there?'],
    ['Lakshmi Amma', 'Go and ask it. I’ll keep your plate covered.'],
  ],
  ammaAfter: [['Lakshmi Amma', 'Go while there’s light. And come back hungry.']],
  /* that evening. The story itself is in story.js */
  home: [['Lakshmi Amma', 'There you are. Eat first, then tell me what the well said.'], ['Vinay', 'It said there’s water. A long way down, and moving.'], ['Lakshmi Amma', 'Did it. Light the lamp for me, then. I’ve got a story to tell you.']],
  homeLit: [['Lakshmi Amma', 'There you are. Eat first, then tell me what the well said.'], ['Vinay', 'It said there’s water. A long way down, and moving.'], ['Lakshmi Amma', 'Did it. Then come and sit. I’ve got a story to tell you.']],
  ammaLamp: [['Lakshmi Amma', 'The lamp first. This one doesn’t work in the dark.']],
  lampTonight: [['Lakshmi Amma', 'You remembered. Mind the wick.']],
  story: [['Lakshmi Amma', 'Your Thatha wrote this one down eleven times. He never got it the way I tell it.']],
  plate: [
    ['', 'Tang. Tang. Tang. Somewhere outside, somebody is beating a tin plate.'],
    ['Vinay', 'What’s that?'],
    ['Lakshmi Amma', 'Suri. The boars are in his millet again.'],
    ['Lakshmi Amma', 'Well, go on. You’ve got long arms. Wave them.'],
  ],
  ammaPlate: [['Lakshmi Amma', 'He’s only got the one field. Go.']],
  windowDusk: [['Vinay', 'There’s a light going up and down in Suri’s field. It’s in a hurry.']],
  roofDusk: [['Vinay', 'One star, right through the hole. I’ll still fix it.']],
  boxEmpty: [['Vinay', 'Empty now. It still smells of the oil he used on the hinges.']],

  desk: [['Vinay', 'His pens, in a row. A magnifying glass. Three summers of rain, written down by the day.']],
  deskWrapped: [['Vinay', 'Oilcloth, tied with survey cord. His knot.']],
  photos: [
    ['Vinay', 'Me and Thatha at the big slab. I’m pointing at his three cuts as if I’d made them.', 'photo'],
    ['Vinay', 'And this one’s him and Dev uncle, with the tape between them. Both pulling.'],
    ['Vinay', 'And Amma, the year they built this house. She looks exactly as cross as she does now.'],
  ],
  pipe: [
    ['Vinay', 'It runs right through to my old room.'],
    ['Vinay, age eight', 'Tap, tap, tap.', 'memory'],
    ['Vinay', 'Three taps before bed, and three back. It meant “I can hear you.”'],
  ],
  lamp: [
    ['Lakshmi Amma', 'You remembered. Mind the wick.'],
    ['Lakshmi Amma', 'Leave it burning. Tonight I’ll tell you the one he was always asking for. The king, and the banyan, and the woman in the water.'],
  ],
  lampLit: [['Vinay', 'It makes the whole room lean in. She’ll tell it properly tonight.']],
  shelf: [['Vinay', 'Temple surveys. Tank registers. A cricket annual he always said was mine.'], ['Vinay', 'He writes in all of them. Mostly to disagree.']],
  trunk: [['Vinay', 'His field things. Tape, pegs, the red and white pole, both bamboo staffs.'], ['Vinay', 'No compass. He wouldn’t go to the gate without his compass.']],
  window: [['Vinay', 'You can see the whole lane from his chair. The neem, the well, whoever’s late.']],
  roof: [['Vinay', 'Three tiles gone, and the sun comes straight in. I did promise to fix that.']],
  cot: [['Vinay', 'She still keeps it made. My feet would hang off the end now.']],
};

// what the close-up of the box says as it is handled
export const BOX = {
  title: 'Thatha’s puzzle box', turn: 'Turn disc', knock: 'Knock on the lid', lift: 'Try the lid', leave: 'Put it down',
  symbols: { boat: 'paper boat', leaf: 'neem leaf', sun: 'sun', fork: 'divided channel', cuts: 'three cuts', well: 'well' },
  pegs: ['The lid won’t move. No pegs drop.', 'One peg drops. The lid stays shut.', 'Two pegs drop. The lid stays shut.', 'All three pegs drop. Still shut.'],
  dull: 'A dull knock. Nothing moves.', knocks: ['', 'Tock.', 'Tock. Tock.', 'Tock. Tock. Tock.'],
  read: 'Diary', unread: 'Close it', ask: 'Hint',
  // help while the box is open. Seconds before each step; the first step is a glint on the lid, the rest are said
  help: {
    discs: { at: [25, 50, 85, 125], say: ['Three discs. And he wrote down three things, in order.', '“First the boat. Then the fork. Then check my work.”', 'His work is the mark he cuts in stone. Three cuts.'] },
    lid: { at: [15, 30, 50, 75], say: ['Something dropped inside just then.', 'I should feel if the lid’s any looser.', 'Try the lid.'] },
    knock: { at: [12, 30, 50, 75], say: ['There’s a pale patch at the bottom, worn smooth by a knuckle.', 'We used to knock on the water pipe before bed. Three from me, and three back from him.', 'Three knocks, on the pale patch.'] },
  },
  start: 'Three carved discs, and a line of water running under them, left to right.',
};

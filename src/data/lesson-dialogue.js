// A lesson he remembers. Edit freely: nothing here is code. WORKING DRAFT. Lines marked 'memory' are spoken.
export const PROMPTS = { thatha: 'Guard', push: 'Push', amma: 'Look at Amma' };
export const OBJECTIVES = { wide: ['staff', 'Guard the wide swing'], long: ['staff', 'Step out of the way'], both: ['staff', 'Keep your feet'] };
export const LINES = {
  hello: [['Thatha', 'Again. And look at my feet this time, not at the stick.'], ['Vinay', 'It’s bigger than me.'], ['Thatha', 'Everything’s bigger than you. That’s why we practise.']],
  wide: [['Thatha', 'This one goes all the way round. You can’t run from it. So hold your stick up, and let it come.']],
  guarded: [['Thatha', 'There! Now I’m off balance. Push!']], missWide: [['Thatha', 'Up! Hold it up, before I get there.']], missLong: [['Thatha', 'Sideways, kanna. A stick won’t stop that one. Your legs will.']],
  long: [['Thatha', 'Good. Now this one comes straight. Don’t hold anything up. Just don’t be there.']], stepped: [['Thatha', 'And where are you? Not there! Push!']],
  both: [['Thatha', 'Now I won’t tell you which. Watch the ground. It always says.']],
  end: [['Vinay', 'You fell over!'], ['Thatha', 'I did. Did you?'], ['Vinay', 'No.'], ['Thatha', 'Then you’ve won. Keep your feet. Let me do the falling.', 'memory']],
  amma: [['Vinay', 'She’s pretending not to watch.']], turnBack: { any: [['Thatha', 'Where are you off to? We’ve not finished.']] },
};
const show = 'thatha';
export const GUIDE = {
  wide: { at: [12, 28, 45, 65], show, notice: [['Thatha', 'See the ground light up? That’s where it’ll land.']], suggest: [['Thatha', 'Hold your stick up just before I swing.']] },
  long: { at: [12, 28, 45, 65], show, notice: [['Thatha', 'A long thin one. Look where it points.']], suggest: [['Thatha', 'Take two steps to the side.']] },
  both: { at: [20, 40, 60, 80], show, notice: [['Thatha', 'Wide, or straight? The ground tells you.']], suggest: [['Thatha', 'Guard the wide one. Walk out of the straight one. Then push.']] },
};
export const RECAP = { wide: [['Vinay', 'He taught me this. In front of the house.']], long: [['Vinay', 'He taught me this. In front of the house.']], both: [['Vinay', 'He taught me this. In front of the house.']] };

// The last house. Edit freely: nothing here is code. WORKING DRAFT.
export const PROMPTS = { amma: 'Talk to Amma', pot: 'Pick up the brass pot', spout: 'Put the pot under the spout', pipe: 'Tap the pipe', look: 'Look at the spout', box: 'Look at the box', photos: 'Look at the photographs' };
export const OBJECTIVES = { in: ['house', 'Talk to Amma'], pot: ['drop', 'Put the brass pot under the spout'], tap: ['house', 'Tap the pipe three times'], end: ['house', 'Home'] };
export const LINES = {
  in: [['Lakshmi Amma', 'You’re wet through. You’re dripping on my floor.'], ['Vinay', 'Amma.'], ['Lakshmi Amma', 'I heard shouting in the street. I heard somebody laugh. Nobody’s laughed out there since…'], ['Lakshmi Amma', '…'], ['Lakshmi Amma', 'What’s that on your belt?']], compass: [['Lakshmi Amma', 'That’s Raghava’s.']],
  told: [['Vinay', 'He held the gate, Amma. Dev wouldn’t stop the pumps, and the pipe was going to split under the houses. So he held it open, till everybody was safe.', null, 'sad'], ['Vinay', 'He didn’t come out.', null, 'sad']],
  knew: [['Lakshmi Amma', 'He never once went to the city without telling me what he wanted for dinner when he got back.', null, 'sad'], ['Lakshmi Amma', 'I think I knew. I kept the lamp lit anyway.'], ['Vinay', 'Dev’s coming. He says he’ll tell you himself.'], ['Lakshmi Amma', 'Then he can sit there and tell me. And I’ll decide about the tea.']],
  stay: [['Lakshmi Amma', 'Stay for the rains.'], ['Vinay', 'I’ll stay for the rains.']], listen: [['Lakshmi Amma', 'Listen. Behind the pots. I pulled the plaster off this afternoon, when I heard it.'], ['Lakshmi Amma', 'My pot’s by the door. You do it. I’ll see to the rice.']],
  placed: [['Lakshmi Amma', 'Is it in? I can hear it! Is it in?', null, 'happy'], ['Vinay', 'It’s in, Amma.', null, 'happy']], pipeWhy: [['Vinay', 'Three taps before bed. He always tapped back.', null, 'sad']],
  home: [['Lakshmi Amma', 'You found your way home.']], look: [['Vinay', 'It’s been behind the plaster the whole time.']], box: [['Vinay', 'It’s open. It can stay open.']], photos: [['Vinay', 'There’s the three of them. I’m glad she’s kept it up.']],
  turnBack: {},
};
export const GUIDE = {
  in: { at: [15, 35, 60, 90], show: 'amma', notice: [['Vinay', 'She’s by the table.']], suggest: [['Vinay', 'I have to tell her.']] }, pot: { at: [25, 50, 80, 110], show: 'pot', notice: [['Vinay', 'Her brass pot’s by the door.']], suggest: [['Vinay', 'Pick up the pot. Then under the spout, by the window.']] }, tap: { at: [20, 45, 75, 105], show: 'pipe', notice: [['Vinay', 'The pipe along the wall. It runs right through to the kitchen.']], suggest: [['Vinay', 'Three taps.']] },
};
export const RECAP = { in: [['Vinay', 'Home.']], pot: [['Vinay', 'The brass pot. Under the spout.']], tap: [['Vinay', 'Three taps, before bed.']], end: [['Vinay', 'Home.']] };

// The evening he comes home, inside Grandfather's House: the end of Chapter I. Edit freely: nothing here is code. WORKING DRAFT.
// What the furniture says is still in house-dialogue.js, and Amma's story is in story.js.
export const OBJECTIVES = {
  enter: ['person', 'Talk to Amma'], diary: ['book', 'Open the parcel on Thatha’s desk'], box: ['box', 'Open Thatha’s box'],
  dark: ['house', 'Light the lamp for Amma'], lamp: ['person', 'Sit with Amma and hear her story'], plate: ['person', 'See what Suri is shouting about'],
};
export const PROMPTS = { box: 'Knock on the box' };
export const LINES = {
  welcome: [
    ['Lakshmi Amma', 'Mind your head. You never used to have to.'], ['Vinay', 'It’s just the same.'], ['Lakshmi Amma', 'I dust. I don’t move things. He’d only complain.'],
    ['Lakshmi Amma', 'The first night, I went to put a pot under the broken tiles. And there was his field diary. Wrapped in oilcloth, pushed right up under the roof.'],
    ['Vinay', 'He hid it?'], ['Lakshmi Amma', 'He put it where I’d look. I haven’t opened it. I waited for you.'],
  ],
  ammaDiary: [['Lakshmi Amma', 'It’s on his desk, by the window. Go on.']],
  diary: [
    ['Vinay', 'His handwriting. A leaf cup, on a channel that splits in two.', 'diary'],
    ['Vinay', '“Watch where the water goes. Follow it when it stops.”', 'diary'],
    ['Lakshmi Amma', 'And beside it?'], ['Vinay', 'There’s a page missing. It’s been torn out.', 'diary'],
    ['Lakshmi Amma', 'He doesn’t tear pages. He scolds people who fold them.'], ['Lakshmi Amma', 'Keep it with you. And see to that box of his. It won’t open for me.'],
  ],
  ammaBox: [[['Lakshmi Amma', 'He carved that box the summer you turned eight. You two had some way of knocking on it.']], [['Lakshmi Amma', 'It was the same knock you did on the pipe, before bed. Every night. I used to count them.']]],
  boxFirst: [['Vinay', 'No lock, and no lid that I can see. There’s a worn patch, the size of a knuckle.'], ['Vinay', 'Three from me, before bed. Three back from him.']],
  boxOpened: [
    ['Vinay', 'I can hear you.'], ['Vinay', 'Half a survey map. The other half’s gone, the same as the page.', 'map'],
    ['Vinay', 'He’s marked the old well, and a line running up from it. Into the hill.', 'map'], ['Lakshmi Amma', 'There’s nothing in that hill but hill.'], ['Vinay', 'Then why did he draw it?'],
    ['Lakshmi Amma', 'Ask it in the morning. It’s getting dark, and you haven’t eaten.'],
  ],
  ammaLamp: [['Lakshmi Amma', 'The lamp first. This one doesn’t work in the dark.']],
  dusk: [['Lakshmi Amma', 'Light the lamp for me, Vinay. I’ve got a story to tell you.']],
};
export const GUIDE = {
  enter: { at: [10, 25, 50, 80], show: 'amma', notice: [['Lakshmi Amma', 'Don’t stand in the doorway, Vinay.']], suggest: [['Lakshmi Amma', 'Come here and let me look at you.']] },
  diary: { show: 'desk', notice: [['Vinay', 'His diary. All this time, under the roof.']], suggest: [['Lakshmi Amma', 'By the window. It won’t bite.']] },
  box: { show: 'box', notice: [['Vinay', 'We used to knock for each other. Three times.']], suggest: [['Lakshmi Amma', 'His box is where he left it. On the low table.']] },
  dark: { show: 'lamp', notice: [['Vinay', 'It’s dark in here. She’s waiting for the lamp.']], suggest: [['Lakshmi Amma', 'The brass lamp, by the wall. The matches are where they always are.']] },
  lamp: { show: 'amma', notice: [['Lakshmi Amma', 'Sit. It’s a long one.']], suggest: [['Vinay', 'She’s kept a place for me beside her.']] },
  plate: { show: 'door', notice: [['Vinay', 'He’s still banging that plate.']], suggest: [['Lakshmi Amma', 'Out of the door, and follow the noise.']] },
};
export const RECAP = {
  diary: [['Vinay', 'She found his diary. It’s on the desk.']], box: [['Vinay', 'His diary, and a page torn out. And then there’s the box.']], dark: [['Vinay', 'Amma’s got a story for me, once the lamp’s lit.']],
  lamp: [['Vinay', 'The lamp’s lit. She’s waiting to begin.']], plate: [['Vinay', 'Boars in Suri’s millet. I said I’d go.']],
};

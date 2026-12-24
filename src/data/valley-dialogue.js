// Every word the player reads in the hidden valley. Edit freely: nothing here is code. WORKING DRAFT for Arun and ChatGPT.
export const OBJECTIVES = { bridge: ['drop', 'Go out on to the bridge'], seen: ['drop', 'Look at the river'] };
export const PROMPTS = { water: 'Look at the water', falls: 'Look upstream', lotus: 'Look at the carving' };
export const LINES = {
  turnBack: {
    far: [['Vinay', 'There’s a door over there. I want to look at it from here for a minute.']],
    back: [['Vinay', 'If I go back now, I’ll think I dreamed it.']],
    bank: [['Vinay', 'It’s all green. I keep wanting to take my shoes off.']],
  },
  arrive: [['Vinay', 'That’s a river.'], ['Vinay', 'That’s a whole river.', '', 'surprised']],
  water: [['Vinay', 'It’s cold. It’s clean. You can see every stone.'], ['Vinay', 'There’s a line of pots in the lane that’s been waiting since Tuesday.']],
  falls: [['Vinay', 'It comes in up there and goes out down there. Nobody’s ever said a word about it.']],
  bridge: [
    ['Vinay', 'Amma’s counting cups. And this is just running.', '', 'sad'],
    ['Vinay', 'Somebody cut these stones. Somebody carried them up here.'],
    ['Vinay', 'And that’s a door.', 'lotus'],
  ],
  lotus: [['Vinay', 'A lotus. And a line of water under it.', 'lotus']],
};

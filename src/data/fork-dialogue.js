// Every word the player reads at the fork in the hill. Edit freely: nothing here is code. WORKING DRAFT for Arun and ChatGPT.
// The beat is from docs/STORY.md. The knocks are an echo in a pipe: let him hope, and never let a line prove anything.
export const OBJECTIVES = {
  up: ['drop', 'Follow the wet tracks'],
  leaf: ['drop', 'See where the leaf is coming from'],
  listen: ['stone', 'Find where the knocking is clearest'],
  tap: ['stone', 'Knock back'],
  roots: ['stone', 'Find a way behind the rock'],
};
export const PROMPTS = { wallow: 'Look at the pool', leaf: 'Look at the wet rock', palm: 'Put your palm on the rock', tap: 'Tap three times', roots: 'Look at the roots', push: 'Push through the roots' };
export const LINES = {
  turnBack: { down: [['Vinay', 'Kavya’s with the little ones. I can go on a bit.']], left: [['Vinay', 'It’s only the hill after this. Dry as a biscuit.']] },
  fork: [['Vinay', 'The tracks go left.'], ['Vinay', 'So why’s that leaf coming from the right? There’s nothing on the right. It’s rock.']],
  wallow: [['Vinay', 'So this is where they drink.'], ['Vinay', 'It’s only a puddle. But it’s full to the brim, and it hasn’t rained in months.']],
  wallowLeaf: [['Vinay', 'That’s as far as the tracks go. But a green leaf didn’t come out of a pig wallow.']],
  leafEarly: [['Vinay', 'The rock’s wet here.']],
  leaf: [
    ['Vinay', 'It came out of the rock. You couldn’t post a letter through there.'],
    ['', 'Tok. Tok. Tok. Somewhere inside the hill, something is knocking.'],
    ['Vinay', 'I know that sound.'],
  ],
  faintBefore: [['Vinay', 'Faint. It’s coming from further along.']],
  faintAfter: [['Vinay', 'Fainter here. I’ve gone past it.']],
  found: [
    ['', 'The rock is cold, and it hums. He presses his palm flat against it.'],
    ['', 'The knocking stops.'],
    ['Vinay', 'When I was small I used to tap on the water pipe by my bed. Three times.', 'memory'],
    ['Vinay', 'And he’d tap back from the next room. It meant, “I can hear you.”', 'memory'],
  ],
  answer: [
    ['', 'Tok. Tok. Tok.'],
    ['Vinay', 'It’s a pipe. Pipes echo. That’s all that is.'],
    ['Vinay', 'Thatha?', '', 'surprised'],
    ['', 'Nothing. Only water, a long way in. And a cold draught from behind the roots.'],
  ],
  again: [['Vinay', 'It isn’t knocking now.']],
  rootsEarly: [['Vinay', 'Banyan roots, hanging down over the rock. There’s no banyan up here.']],
  roots: [['Vinay', 'There’s nothing behind these. It’s just dark.'], ['Vinay', 'That isn’t a trickle I can hear.']],
};

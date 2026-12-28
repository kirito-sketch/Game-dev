// Every word the player reads in Suri's field. Edit freely: nothing here is code. WORKING DRAFT for Arun and ChatGPT.
// The beat is from docs/STORY.md; the lines, and the children's names, are drafted here. See velaneri-dialogue.js for the format.
export const CHAPTER = { over: 'Chapter II', title: 'Night patrol', seconds: 4 };
export const OBJECTIVES = {
  suri: ['person', 'See what Suri needs'],
  boars: ['person', 'Walk the boars out through Kavya’s gap'],
  tracks: ['drop', 'See what Kavya’s found by the fence'],
  hill: ['drop', 'Follow the wet tracks uphill'],
};
export const PROMPTS = { suri: 'Talk to Suri', kavya: 'Talk to Kavya', children: 'Talk to the children', help: 'Ask Suri to lend a hand', tracks: 'Look at the tracks', hill: 'Follow the tracks' };
export const LINES = {
  turnBack: {
    home: [['Vinay', 'Amma’s got the lamp. Suri’s got pigs.']],
    lane: [['Vinay', 'That only goes round to the neem tree.']],
    hill: [['Vinay', 'It’s all rock up there. One thing at a time.']],
  },
  /* passing remarks */
  call: [['Suri', 'Hoi! Hoi! Out of my millet!', '', 'angry']],
  oneOut: [['Kavya', 'That’s one. Mind your toes.']],
  twoOut: [['Lali', 'Two! One more, the little one!', '', 'happy']],
  allOut: [['Kavya', 'That’s all of them! Vinay, come up here. Bring the light.', '', 'happy']],

  suri: [
    ['Suri', 'Vinay! Good. You’ve got two hands.'],
    ['Vinay', 'What do I do with them?'],
    ['Suri', 'Take the spare lantern. Boars can’t stand a light. You walk at them, they walk away from you.'],
    ['Suri', 'Kavya’s holding the fence open at the top. That’s where I want them.'],
    ['Lali', 'There’s three, Nanna! I counted!', '', 'surprised'],
    ['Suri', 'And you two stay up there until I say.'],
  ],
  suriBoars: [['Suri', 'Don’t run at them. They’ll only go round you. Walk them up to Kavya.']],
  suriAgain: [['Suri', 'You want the boar in the middle. You this side, Kavya that side. If it’s too much, I’ll come and make a noise.']],
  suriLast: [['Suri', 'One left. It’s the little one, isn’t it? It’s always the little one.']],
  suriHelp: [['Suri', 'All right. I’ll bang the plate from down here, and they’ll drift up. You keep behind them with the light.']],
  suriHelping: [['Suri', 'They’re moving! Keep behind them.']],
  suriAfter: [['Suri', 'I’ve lost a row or two. It was a thin year anyway. Thank you.', '', 'sad']],
  suriTracks: [['Suri', 'They’ve been coming down every night this month. Fat, too. I don’t know what they’re living on up there.']],
  kavyaBoars: [['Kavya', 'I can’t let go or it’ll swing shut. Send them up to me.']],
  kavyaLast: [['Kavya', 'Just the one now. Go the long way round it, or it’ll bolt back to the corner.']],
  kavyaHill: [['Kavya', 'Go on, before they dry. I’ll sit with the little ones.']],
  children: [['Chinna', 'I’m not scared.'], ['Lali', 'He is. He’s got my sleeve.']],
  childrenAfter: [['Lali', 'Did you see the little one? It had stripes.', '', 'happy'], ['Chinna', 'I wasn’t scared.']],
  tracks: [
    ['Vinay', 'The tracks are full of water.', '', 'surprised'],
    ['Kavya', 'This field hasn’t had water in it since Dasara.'],
    ['Vinay', 'So they brought it with them. From up there.'],
    ['Kavya', 'There’s nothing up there. It’s rock.'],
    ['Kavya', 'And I’ll tell you something else. I saw your leaf cup in the drain. The crooked stitch gave it away. I put my hand down for it, and it slipped away from me.'],
    ['Vinay', 'Which way?'],
    ['Kavya', 'Up.'],
    ['Vinay', '“Follow it when it stops.”', 'fork'],
    ['Kavya', 'I’ll stay with the little ones until Suri’s mended this. Go while the tracks are wet.'],
  ],
};

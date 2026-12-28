// The fields behind the last house. Edit freely: nothing here is code. WORKING DRAFT.
export const PROMPTS = { gate: 'Lift the field gate', suri: 'Talk to Suri', lali: 'Talk to Lali', chinna: 'Talk to Chinna', her: 'Talk to Nerali', stone: 'Look at the stone', free: 'Nudge the cup free', home: 'Go in', house: 'Look at the house' };
export const OBJECTIVES = { gate: ['drop', 'Help Suri with the field gate'], meet: ['person', 'Talk to Nerali'], follow: ['boat', 'Follow the leaf cup'], free: ['boat', 'Free the leaf cup'], home: ['house', 'Go home'] };
export const LINES = {
  gate: [['Suri', 'It’s stuck. It hasn’t been lifted in nine years.'], ['Vinay', 'You take that side.'], ['Suri', 'I was going to do it by myself.'], ['Suri', '…All right. That side.']], lifted: [['Suri', 'Look at it go.', null, 'happy'], ['Vinay', 'You’re standing in it.'], ['Suri', 'I know I’m standing in it.', null, 'happy']],
  suri: [['Suri', 'I’m going to stand here until dinner.', null, 'happy']], lali: [['Lali', 'It’s doing all the squares!']], chinna: [['Chinna', 'There’s already a frog. Where was the frog?']], stone: [['Vinay', 'It’s the old boundary stone. The village starts here.']], house: [['Vinay', 'There’s a light on.']],
  meet: [['Vinay', 'You got here first.'], ['Nerali', 'I said I would.'], ['Vinay', 'It’s not far now. You could meet her. She’d give you tea.'], ['Nerali', 'I know her. She puts her pot out every night. Even this year.'], ['Vinay', '…'], ['Nerali', 'You know the way from here.']],
  ask: [['Vinay', 'Will you be all right?'], ['Nerali', 'It’s running, isn’t it?'], ['Vinay', 'Will you be there? If I come down to the channel?'], ['Nerali', 'Bring a leaf cup. Stitch it better than he does.', null, 'happy']], boat: [['Nerali', 'This one’s mine. See that it gets there.']],
  gone: [['Vinay', 'She’s gone in with it.']], stuck: [['Vinay', 'It’s caught on a root. It would be the last bend.']], freed: [['Vinay', 'There. Go on.']],
  turnBack: { lane: [['Vinay', 'It’s going that way. So am I.']] },
};
export const GUIDE = {
  gate: { at: [20, 45, 70, 100], show: 'gate', notice: [['Vinay', 'Suri’s heaving at something.']], suggest: [['Vinay', 'That gate needs two people.']] }, meet: { at: [20, 45, 70, 100], show: 'her', notice: [['Vinay', 'There’s somebody by the boundary stone.']], suggest: [['Vinay', 'It’s Nerali. She’s waiting.']] },
  follow: { at: [20, 45, 70, 100], show: 'free', notice: [['Vinay', 'It’s gone on ahead.']], suggest: [['Vinay', 'Along the channel, after the cup.']] }, free: { at: [15, 35, 60, 90], show: 'free', notice: [['Vinay', 'It’s stuck at the bend.']], suggest: [['Vinay', 'I can reach it with my foot.']] }, home: { at: [20, 45, 70, 100], show: 'home', notice: [['Vinay', 'It’s gone in under the wall.']], suggest: [['Vinay', 'The last house. Go in.']] },
};
export const RECAP = { gate: [['Vinay', 'Suri needs a hand with that gate.']], meet: [['Vinay', 'Nerali’s waiting at the stone.']], follow: [['Vinay', 'The cup’s gone ahead.']], free: [['Vinay', 'It’s stuck on the last bend.']], home: [['Vinay', 'It got here. So did I.']] };

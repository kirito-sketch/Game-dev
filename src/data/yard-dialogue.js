// The yard above the fields, at night. Edit freely: nothing here is code. WORKING DRAFT.
export const PROMPTS = { works: 'Turn the wheel marked WORKS', village: 'Turn the wheel marked VELANERI', desk: 'Look through the counter', send: 'Send it to Kavya', door: 'Try the pump house door', shutter: 'Drop the shutter', radio: 'Answer the radio', down: 'Go down', truck: 'Look at the tanker', drums: 'Look at the drums', out: 'Go back through the wire', guard: 'Guard', push: 'Push him back', staff: 'Look at the bamboo pole' };
export const OBJECTIVES = { gates: ['drop', 'Find out where the water goes'], hut: ['page', 'Find out who allowed it'], send: ['person', 'Send it to Kavya'], door: ['tanker', 'Get into the pump house'], spar: ['staff', 'Keep your feet'], shutter: ['staff', 'Drop the shutter'], radio: ['person', 'Answer the radio'], down: ['tanker', 'Go down'] };
export const LINES = {
  arrive: [['Vinay', 'Suri’s goats have done this properly.'], ['Vinay', 'One man, one torch. If I stay behind things, he won’t see me.']],
  seen: [[['Watchman', 'Oi! Who’s that?'], ['Vinay', 'Sorry! Looking for a goat.'], ['Watchman', 'Then look for it outside.']], [['Watchman', 'You again? What sort of goat is this?'], ['Vinay', 'A fast one.']], [['Watchman', 'Go home, son. It’s cold, and I’m too old for this.']]],
  seenLate: [[['Watchman', 'That’s it. Out. Back behind the pipes with you.']]],
  shut: [['Vinay', 'It’s going up. The Velaneri one.'], ['Vinay', 'I haven’t touched ours. I only shut theirs.']],
  opened: [['Vinay', 'And down it goes again.'], ['Vinay', 'It isn’t that there’s no water. It’s that they get theirs first.'], ['Vinay', 'If I leave it shut, he’ll only open it when I’ve gone. I need to know who said they could.']],
  village: [['Vinay', 'Ours is open as far as it goes. It makes no difference.']], villageShut: [['Vinay', 'Now nobody gets any. That’s not helping.']],
  truck: [['Vinay', '3071. It’s filling from the same pipe.']], drums: [['Vinay', 'Diesel. For the pumps.']], staff: [['Vinay', 'A bamboo pole. About the right length, too.']],
  found: [['Vinay', 'I know that D.'], ['Vinay', 'It’s on every birthday card I’ve had since I was six.', null, 'sad']],
  send: [['Vinay', 'Are you awake?'], ['Kavya', 'What do you think?'], ['Vinay', 'I’ve sent you three pictures. The gauges, tonight’s sheet, and the permit.'], ['Kavya', 'Thirty days. That was a year ago. Who signed… oh.', 'permit'], ['Kavya', 'Vinay, that’s Dev uncle’s.', null, 'sad'], ['Vinay', 'I know.'], ['Kavya', 'There might be a reason.'], ['Vinay', 'Then he can tell us what it is. Keep those somewhere that isn’t my phone.'], ['Kavya', 'They’re already on Basha’s, and Basha’s waking the others. Where are you going?'], ['Vinay', 'There’s a door here. And the noise is coming from underneath it.']],
  stopped: [['Watchman', 'Not that door.'], ['Vinay', 'What’s down there?'], ['Watchman', 'Pumps. And I was told nobody goes down. Especially not you.'], ['Vinay', 'Me?'], ['Watchman', 'He said there’d be a boy with a lantern. I don’t want to hurt you, son. Go home.'], ['Vinay', 'I can’t.']],
  begin: [['Watchman', 'Who taught you to stand like that?'], ['Vinay', 'My grandfather.']],
  wide: [['Vinay', 'That was the wide one. I have to guard it.']], long: [['Vinay', 'Straight at me. Guarding won’t stop that. Step sideways.']],
  hits: [[['Watchman', 'Stay down, will you?'], ['Vinay', 'No, thank you.']], [['Watchman', 'You’re as stubborn as he is.']]],
  back: [['Watchman', 'Good. That’s… good. Give me a minute.']],
  shutter: [['Watchman', 'Hey! Hey, open this!'], ['Vinay', 'There’s a chair in there. Kavya’ll let you out in an hour.'], ['Watchman', 'There’s no tea in here!'], ['Vinay', 'Sorry.']],
  radio: [['Radio', 'Leave the gate, he isn’t at the gate. He’s at the door.'], ['Vinay', 'Dev uncle?'], ['Dev', 'You always did go straight for the door, Vinay.'], ['Vinay', 'You could have told us. You could have told Amma.'], ['Dev', 'Go home. I’ll come in the morning, and I’ll bring breakfast, and I’ll explain it.'], ['Vinay', 'Where’s Thatha?'], ['Dev', 'Your grandfather went in there too.']],
  after: [['Vinay', 'He’s switched it off.']],
  nerali: [['Vinay', 'The water’s going down there. So she can too.']],
  turnBack: { gate: [['Vinay', 'That gate’s got a chain on it as thick as my arm.']], field: [['Vinay', 'Not yet. I’ve only just got in.']] },
};
export const PERMIT = {
  title: 'The dispatch desk', leave: 'Leave it all as it was', note: 'Tonight’s sheet is on the left. The permits are on the spike.', sheet: 'TONIGHT', rows: ['3071  12 KL', '3071  12 KL', '3071  12 KL'], permit: 'PERMIT', number: 'VP-2207', spike: [['VP-2270', 'ROAD WORKS', 'For digging up the market road. Close, but no.'], ['VP-2207', 'BYPASS', 'That’s the number on tonight’s sheet.'], ['VP-2027', 'GENERATOR', 'That’s for a generator.']], terms: ['TEMPORARY', '30 DAYS', 'MARCH, LAST YEAR'], signed: 'Signed',
  match: 'Same number. So this is what lets them take it.', term: 'Thirty days. Last March. It ran out before the mangoes did.', sign: 'The same hand signed both. The D has a loop in it.', both: 'There’s a signature on tonight’s sheet, and one on this.',
  help: { at: [25, 50, 80, 115], say: ['Tonight’s sheet has a permit number on it.', 'One of the papers on the spike has the same number.', 'VP-2207. It’s the middle one.'] }, helpSign: ['Somebody signed the permit. Somebody signed tonight’s sheet.', 'Compare the two signatures.', 'Look at the writing at the bottom.'],
};
export const GUIDE = {
  gates: { at: [40, 75, 110, 150], show: 'works', notice: [['Vinay', 'Two gauges by the wall. One of them says VELANERI, and it’s nearly on nothing.']], suggest: [['Vinay', 'There’s a wheel for each. If I shut the works for a moment, I’ll see what ours does.']] },
  hut: { at: [30, 60, 90, 130], show: 'desk', notice: [['Vinay', 'That hut says DISPATCH, and there’s a light on.']], suggest: [['Vinay', 'If trucks go out, somebody writes it down. I should look on the counter.']] },
  send: { at: [15, 35, 60, 90], show: 'send', notice: [['Vinay', 'I’ve got pictures of all of it.']], suggest: [['Vinay', 'Kavya should have these, in case I drop my phone.']] },
  door: { at: [30, 55, 85, 120], show: 'door', notice: [['Vinay', 'That noise is under the ground. It’s coming from the big building.']], suggest: [['Vinay', 'There’s a blue door in the pump house.']] },
  spar: { at: [25, 50, 80, 110], show: 'guard', notice: [['Vinay', 'He shows me where it’s going to land, every time.']], suggest: [['Vinay', 'Guard the wide one. Step out of the straight one. Then push.']] },
  shutter: { at: [15, 30, 50, 80], show: 'shutter', notice: [['Vinay', 'He’s backed right into the store.']], suggest: [['Vinay', 'There’s a rope by the shutter.']] },
  radio: { at: [15, 35, 60, 90], show: 'radio', notice: [['Vinay', 'That radio’s still talking.']], suggest: [['Vinay', 'It’s on the hook by the door.']] },
  down: { at: [20, 45, 70, 100], show: 'down', notice: [['Vinay', 'The door’s open.']], suggest: [['Vinay', 'Down.']] },
};
export const RECAP = { gates: [['Vinay', 'Somewhere in here they’re taking our water.']], hut: [['Vinay', 'Their line opens and ours drops. I need to know who allowed it.']], send: [['Vinay', 'I’ve got the pictures. Kavya needs them.']], door: [['Vinay', 'It’s Dev uncle’s name on all of it. And there’s that door.']], spar: [['Vinay', 'Watch his feet, not the stick.']], shutter: [['Vinay', 'He’s in the store. The shutter’s right there.']], radio: [['Vinay', 'Somebody’s on that radio.']], down: [['Vinay', 'He went in here too. That’s what he said.']] };

// The tanker stand. Everything said and written there. Edit freely: nothing here is code. WORKING DRAFT.
// A line: [who, what they say, small picture or nothing, mood or nothing].
export const PROMPTS = { kavya: 'Talk to Kavya', suri: 'Talk to Suri', basha: 'Talk to the driver', potWoman: 'Talk to the woman with the pots', t2214: 'Read the number', t4490: 'Read the number', t3071: 'Wipe the mud off the number', t3071b: 'Look at the tyres', books: 'Compare the two books', pipe: 'Look at the filling pipe', shed: 'Look at the shed', stone: 'Look at the milestone', dusk: 'Wait until dark' };
export const CHAPTER = { over: 'Chapter IV', title: 'The stolen river', seconds: 4 };
export const OBJECTIVES = { meet: ['person', 'Talk to Kavya'], numbers: ['tanker', 'Read the numbers on the tankers'], books: ['page', 'Compare the two books'], tell: ['person', 'Tell Kavya what’s missing'], leave: ['tanker', 'Wait until dark'] };
// the two books: every load that left, every load that came. [when, truck, where to]
export const LOADS = {
  title: 'Two books', out: 'WENT OUT', came: 'CAME IN', leave: 'Close the books', note: 'Left is what went out of here. Right is what people signed for.',
  left: [['5:40', '2214', 'Temple'], ['6:20', '4490', 'School'], ['8:10', '2214', 'Colony'], ['11:00', '4490', 'Market'], ['14:30', '2214', 'School'], ['19:15', '3071', 'Colony'], ['21:05', '3071', 'Temple'], ['23:40', '3071', 'Market']],
  right: [['6:15', '2214', 'Temple'], ['7:00', '4490', 'School'], ['8:40', '2214', 'Colony'], ['15:10', '2214', 'School'], ['16:45', '4490', 'Market']],
  pairs: [0, 1, 2, 4, 3, -1, -1, -1], here: 'That one came. {0}, {1}.', late: 'That one came. Nearly six hours late, but it came.', gone: 'Nobody signed for it.', ask: 'Three loads. What’s the same about all three?',
  same: { when: 'After dark, every one. What else?', where: 'Three different streets. It’s only what somebody wrote down.', truck: '3071. All three. That’s the one with the mud on it.' },
  help: { at: [30, 60, 90, 130], say: ['Every load on the left should have a partner on the right.', 'Same truck, same street. The time can be a bit later.', 'Look at the last ones of the day.'] }, helpSame: 'It isn’t where they went. Look at the numbers in the middle.',
};
export const LINES = {
  meet: [['Kavya', 'You look like you slept in a drain.', null, 'surprised'], ['Vinay', 'Under a hill.'], ['Kavya', 'I told Amma you were with me. You owe me.'], ['Vinay', 'You saw the photo?'], ['Kavya', 'I haven’t looked at anything else. Two years I’ve kept these books.', 'bluepipe'], ['Kavya', 'That’s our blue, on a pipe nobody’s ever told me about.'], ['Vinay', 'So where does the water go?'], ['Kavya', 'If it leaves this stand, it’s on a truck. Suri’s reading me the numbers. Help him, will you? His eyes are terrible.']],
  suri: { numbers: [['Suri', 'My eyes are fine. It’s the paint that’s terrible.'], ['Suri', 'That end one won’t be read at all. It’s mud up to the windows.']], again: [['Suri', 'I came down for one can of water. Now I’m a policeman.']], tell: [['Suri', '3071. I know that one. Goes past my field every night, when it thinks I’m asleep.']], leave: [['Suri', 'There’s a hole in the wire on my side. My goats made it. I never told anybody.'], ['Suri', 'I’ll leave you a lantern.']] },
  basha: { numbers: [['Basha', 'That’s mine, 2214. Eleven years. She pulls to the left, like me.'], ['Vinay', 'Whose is the muddy one?'], ['Basha', 'Not from here. Comes in, fills up, goes. The driver doesn’t even stop for tea.']], leave: [['Basha', 'If you find out where our water’s going, you tell us. All of us drivers. We get the shouting for it.'], ['Vinay', 'I will.']] },
  potWoman: [['Neighbour', 'I’ve been here since five. They say one more hour. They said that at five.']],
  t2214: [['Vinay', '2214. Clean as a plate.'], ['Kavya', 'Got it.']], t4490: [['Vinay', '4490.'], ['Kavya', 'Got it. That’s the one that had the puncture.']],
  t3071: [['Vinay', '3… 0… 7… 1.'], ['Kavya', '3071? Say that again?'], ['Vinay', '3071. And the mud’s red. It’s not red down here.'], ['Kavya', 'It’s red up on the hill road.']], t3071b: [['Vinay', 'Red mud, still wet. It was up on the hill road last night.']],
  read: [['Kavya', 'Right. That’s all of them. This is what went out, and this is what people signed for.'], ['Kavya', 'I’ve looked so long I can’t see it any more. You do it.']],
  notYet: [['Kavya', 'Numbers first. I can’t compare half a page.']], books: [['Vinay', 'Hers is the one with the stars in the margin.']],
  tell: [['Vinay', 'Three loads, yesterday. They went out and nobody got them.'], ['Kavya', 'Colony didn’t have water last night. I told them the truck had broken down. That’s what I was told.', null, 'sad'], ['Vinay', 'All on 3071.'], ['Kavya', 'Thirty-six thousand litres. That’s every house on two streets.', null, 'angry'], ['Suri', 'There’s a yard above my field. It’s been locked a year. But the light’s on.'], ['Vinay', 'And that’s where the hill road goes.'], ['Kavya', 'Shall I ring Dev uncle? He’ll go mad when he hears.'], ['Vinay', 'He’s in the city till tomorrow. Let me look first.'], ['Kavya', 'After dark. Send me everything. And Vinay? Keep your phone dry.']],
  kavya: { numbers: [['Kavya', 'It’s on the side of the tank, under the blue. Three trucks, three numbers.']], books: [['Kavya', 'They’re both on the table. Go on.']], leave: [['Kavya', 'I’m going to ask the other drivers. Quietly. I can do quietly.'], ['Kavya', 'Go after dark. Through Suri’s hole.']] },
  pipe: [['Vinay', 'It’s dripping on the concrete. There’s a woman ten steps away with empty pots.']], shed: [['Vinay', '“WATER.” The door’s got two padlocks on it.']], stone: [['Vinay', 'Velaneri, 0. Even the milestone’s given up.']],
  dusk: [['Vinay', 'Tell Amma I’m helping Suri with the boars.'], ['Kavya', 'Again?'], ['Vinay', 'There were three.']],
  turnBack: { hill: [['Vinay', 'Not in daylight. Anybody could see me on that road.']], village: [['Vinay', 'If I go home now, Amma’ll have me asleep in five minutes.']], road: [['Vinay', 'That way’s the bus.']] },
};
export const GUIDE = {
  meet: { at: [20, 45, 70, 100], show: 'kavya', notice: [['Vinay', 'Kavya’s under the blue sheet.']], suggest: [['Vinay', 'I should talk to her.']] },
  numbers: { at: [30, 60, 90, 130], show: 't3071', notice: [['Vinay', 'Three tankers. The numbers are on the tanks.']], suggest: [['Vinay', 'One of them’s covered in mud. I could wipe it.']] },
  books: { at: [20, 45, 70, 100], show: 'books', notice: [['Vinay', 'Two books, on Kavya’s table.']], suggest: [['Vinay', 'If I put them side by side, I’ll see what’s missing.']] },
  tell: { at: [15, 35, 60, 90], show: 'kavya', notice: [['Vinay', 'Kavya’ll want to hear this.']], suggest: [['Vinay', 'I should tell her about 3071.']] },
  leave: { at: [25, 50, 80, 110], show: 'dusk', notice: [['Vinay', 'It’s hours till dark.']], suggest: [['Vinay', 'I could sit down by Kavya’s table until then.']] },
};
export const RECAP = { meet: [['Vinay', 'Kavya said the tanker stand. In the morning.']], numbers: [['Vinay', 'Kavya needs the numbers off the trucks.']], books: [['Vinay', 'What went out, and what came in. They ought to match.']], tell: [['Vinay', 'Three loads, and all on one truck. Kavya should know.']], leave: [['Vinay', 'The yard above Suri’s field. Once it’s dark.']] };

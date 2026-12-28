// Every word of the new opening, behind #upstream. Edit freely: nothing here is code. WORKING DRAFT, waiting for Arun and ChatGPT.
// A line: [who, what they say, extra, mood]. An empty name is a line nobody speaks. The story it follows is docs/OPENING.md.

/* ---------- the film ---------- */
// Its words are in the picture already. These are the same ones, for Classic and for when the film does not come: [from, to, line], in the film's seconds
export const FILM = {
  length: 46, each: 3.2, // how long each line stays when it is read on the dark
  lines: [
    [1.3, 5.7, 'I grew up in the fold of these hills.'],
    [6.65, 12.9, 'Wherever Thatha went, I followed.'],
    [14.75, 20.9, 'He taught me to listen to the water.'],
    [22.5, 27.65, 'I used to fall asleep to that sound.'],
    [29.35, 33.75, 'Then one morning, Thatha disappeared.'],
    [35.2, 39.95, 'Three days later, I came home.'],
  ],
};

/* ---------- names ---------- */
export const PLACES = { 'up-village': 'Velaneri', 'up-home': 'Grandfather’s house' };
export const PEOPLE = { vinay: 'Vinay', kavya: 'Kavya', lali: 'Lali', chinna: 'Chinna', suri: 'Suri', dev: 'Dev', amma: 'Lakshmi Amma', teaSeller: 'Tea seller', potWoman: 'Yellamma', farmer: 'Mallesh' };

/* ---------- the village ---------- */
export const VILLAGE = {
  OBJECTIVES: {
    carry: ['person', 'Go with Kavya to the well'],
    look: ['well', 'Look around the stepwell'],
    listen: ['person', 'See what Kavya has found'],
    pocket: ['stone', 'Clear the inlet'],
    boat: ['boat', 'Follow the last of the water'],
    cuts: ['stone', 'Follow the three cuts'],
    home: ['house', 'Go in to Amma'],
  },
  PROMPTS: {
    kavya: 'Talk to Kavya', lali: 'Talk to Lali', chinna: 'Talk to Chinna', suri: 'Talk to Suri', dev: 'Talk to Dev', teaSeller: 'Talk to the tea seller', potWoman: 'Talk to Yellamma', farmer: 'Talk to Mallesh',
    line: 'Look at the worn step', water: 'Touch the water', stream: 'Look over at the stream', slate: 'Read the turn slate', spout: 'Listen at the spout', pocket: 'Dig out the silt', pocketLook: 'Look at the silt',
    boat: 'Fold a boat', grate: 'Look into the grate', cutsHere: 'Look at the cuts', stoneA: 'Look at the stone', stoneB: 'Look at the stone', ditch: 'Look at the field channel', door: 'Go in',
  },
  LINES: {
    // off the bus. Nobody has to stand and listen: these go by while he walks
    helloSkipped: [['Kavya', 'Vinay! You came. Three days now, and still no word from your Thatha.']], // for whoever passed over the film
    hello: [['Kavya', 'Vinay! You’re late and I’ve run out of hands.', '', 'happy'], ['Kavya', 'Take this one? We used to fill both from here.']],
    walking: [['Vinay', 'You still fill for the whole lane?'], ['Kavya', 'Only the ones who can’t manage the steps. There’s more of them than there were.']],
    steps: [['Lali', 'Nine… ten… eleven!'], ['Lali', 'Eleven. When the mangoes came it was six.']],
    share: [['Kavya', 'One pot each today. The stream keeps its own, then every house, then the fields.'], ['Vinay', 'So the fields get nothing?'], ['Kavya', 'Mallesh hasn’t opened his gate in three weeks.']],
    // the two things to compare, in either order
    line: [['Vinay', 'It’s worn hollow. This is where Amma used to stand.'], ['Vinay', 'She never had to go lower than this.']],
    lineAgain: [['Vinay', 'Pale above, green below. The water was up to here.']],
    stream: [['Vinay', 'You’d have to shout to talk over it.'], ['Vinay', 'It hasn’t dropped at all.']],
    streamAgain: [['Vinay', 'Right up to its banks.']],
    water: [['Vinay', 'It’s cold. It’s hardly moving.']],
    both: [['Vinay', 'I can hear the stream from down here.'], ['Kavya', 'Then come and listen to this one.']],
    bothUp: [['Vinay', 'All that water. And eleven dry steps behind me.'], ['Kavya', 'Then come and listen to this one.']],
    // at the spout
    spout: [['Kavya', 'This is what fills the well.'], ['', '…'], ['Vinay', 'Nothing.'], ['Kavya', 'It used to keep Amma awake.']],
    spoutEarly: [['Vinay', 'A stone spout. It’s dry inside.']],
    spoutWet: [['Vinay', 'Dry again.']],
    pocketEarly: [['Vinay', 'A little stone box in the line, packed with silt.']],
    pocketAsk: [['Kavya', 'Your Thatha used to dig that out every week. Nobody’s had the knack.']],
    flush: [['Kavya', 'There! It’s coming!', '', 'happy']],
    stopped: [['Kavya', 'It’s stopped.', '', 'sad'], ['Vinay', 'That was only what the silt was holding back. There’s nothing behind it.']],
    cuts: [['Vinay', 'Three cuts, on a slant.', 'cuts'], ['Vinay', 'That’s Thatha’s mark. He cuts it where there’s something to compare.', 'cuts']],
    receipt: [['Kavya', 'There’s still a trickle going the other way. Have you got any paper?'], ['Kavya', 'Here. Yesterday’s delivery slip. I put the star on so I’d know I’d paid.']],
    fold: [['Vinay', 'He showed me how. I always get the last fold wrong.', 'fold']],
    gone: [['Vinay', 'It’s gone under.'], ['Kavya', 'That’s the overflow. When the well’s full, the extra goes down there. I’ve never seen where it comes out.']],
    onward: [['Vinay', 'He’s cut the lid stones as well. Look, along the path.'], ['Kavya', 'That line goes to your house. I’ll take these round first, or there’ll be a riot.'], ['Kavya', 'Say hello to her for me.', '', 'happy']],
    doorEarly: [['Vinay', 'Pots first. Kavya would never let me forget it.']],
    grate: [['Vinay', 'It’s a long way down. I can hear it running at the bottom.']],
    cutsHere: [['Vinay', 'Three cuts. The same slant every time.', 'cuts']],
    stoneA: [['Vinay', 'Three again. The covered line runs under here.']],
    stoneB: [['Vinay', 'And here. Straight towards Amma’s.']],
    stoneEarly: [['Vinay', 'Somebody’s cut three lines in the lid.']],
    slate: [['Vinay', '“The stream first. Then every house. Then the fields.”', 'slate'], ['Vinay', 'There’s a row of pebbles underneath. One for each door.', 'slate']],
    slateAgain: [['Vinay', '“The stream first. Then every house. Then the fields.”', 'slate']],
    ditch: [['Vinay', 'The field channel. It takes whatever the well can spare.'], ['Vinay', 'Today that’s nothing.']],
    // everyone going about their day
    kavya: {
      carry: [['Kavya', 'Go on, you know the way. Along the road and up.']],
      look: [['Kavya', 'Have a look round while I fill these. Tell me it isn’t just me.']],
      listen: [['Kavya', 'Over by the spout. Mind the edge.']],
      pocket: [['Kavya', 'It’s that little box in the rim. It’s all silt.']],
      boat: [['Kavya', 'Go on. Before it dries up.']],
      cuts: [['Kavya', 'Follow your cuts. I’ll be along.']],
    },
    lali: { dry: [['Lali', 'I count it every morning. Chinna says I’m making it up.']], more: [['Lali', 'If it gets to twelve I’ve run out of steps to count.']], after: [['Lali', 'Was that you? It went whoosh and then it didn’t.', '', 'surprised']] },
    chinna: [[['Chinna', 'I can get to the bottom faster than you.']], [['Chinna', 'You’re not even trying.']]],
    suri: [[['Suri', 'That gap stays open. Low as the water gets, the fish get their road.'], ['Vinay', 'Even now?'], ['Suri', 'It’s their water before it’s ours.']], [['Suri', 'Your grandfather measured this gap with his hand. Same width as his father’s hand, he said.']]],
    potWoman: [[['Yellamma', 'One for me, one for old Rangamma, one for the school. Nobody goes twice till everybody’s been once.']], [['Yellamma', 'Move your pebble along when you’ve drawn. It’s only manners.']]],
    farmer: [[['Mallesh', 'Houses first. We’re after.'], ['Vinay', 'And if it runs out before you?'], ['Mallesh', 'Then it wasn’t our turn. It comes round. It always has.']], [['Mallesh', 'I’m not worried about the turn. I’m worried about the well.']]],
    teaSeller: [[['Tea seller', 'One pot of water, forty cups. I used to throw half of it away.']], [['Tea seller', 'The stream’s been good this year, at least. You can hear it from the road.']]],
    dev: { hello: [['Dev', 'Vinay! Look at the height of you.', '', 'happy'], ['Dev', 'How’s the knee? Still telling you when it’s going to rain?'], ['Vinay', 'It’s fine. It only hurts on stairs.'], ['Dev', 'Then watch this one. It was loose, so I’ve wedged it for her. And there’s a full can by the door.']],
      again: [['Dev', 'Go on in. She’s been listening for that bus since six.']] },
    suriTrail: [['Suri', 'Not through there today. I’ve a tree across the path.']],
    turnBack: { west: [['Vinay', 'I’ve only just got off that road.']], east: [['Vinay', 'That’s the way to the ridge. Later.']], trail: [['Suri', 'Not that way just now. There’s a tree down across the path.']] },
  },
  GUIDE: {
    carry: { at: [12, 30, 55, 85], show: 'kavya', notice: [['Kavya', 'This way! Along the road!', '', 'happy']], suggest: [['Vinay', 'She’s gone along the road, towards the well.']] },
    line: { at: [30, 55, 85, 120], show: 'line', notice: [['Lali', 'It’s a different colour lower down. Look.']], suggest: [['Vinay', 'There’s a step down there worn hollow. I could go down and look.']] },
    stream: { at: [30, 55, 85, 120], show: 'stream', notice: [['Vinay', 'What’s that roaring?']], suggest: [['Vinay', 'It’s coming from behind that low wall, on the far side.']] },
    listen: { at: [15, 35, 60, 90], show: 'spout', notice: [['Kavya', 'Over here. By the spout.']], suggest: [['Vinay', 'She’s round by the stone spout, where the well fills.']] },
    pocket: { at: [15, 35, 60, 90], show: 'pocket', notice: [['Kavya', 'Water has to come through that box first.']], suggest: [['Vinay', 'It’s full of silt. I can dig that out.']] },
    boat: { at: [15, 35, 60, 90], show: 'pocket', notice: [['Kavya', 'Quick, there’s still a bit running.']], suggest: [['Vinay', 'If I float something on it, I’ll see where it goes.']] },
    cuts: { at: [25, 50, 80, 115], show: 'stoneA', notice: [['Vinay', 'The lid stones have the same cuts in them.']], suggest: [['Vinay', 'The covered line goes along the path, towards Amma’s house.']] },
    home: { at: [20, 45, 75, 110], show: 'door', notice: [['Vinay', 'That’s her muggu. She still does it every morning.']], suggest: [['Vinay', 'Amma’s inside.']] },
  },
  RECAP: {
    carry: [['Vinay', 'Kavya’s gone up to the well.']], line: [['Vinay', 'Eleven dry steps. How did it get so low?']], stream: [['Vinay', 'Eleven dry steps. And I can hear water somewhere.']],
    listen: [['Vinay', 'Kavya wanted me to listen to the spout.']], pocket: [['Vinay', 'That little box by the spout is packed with silt.']], boat: [['Vinay', 'There’s still a trickle in the box.']], cuts: [['Vinay', 'Three cuts, along the covered line.']], home: [['Vinay', 'Amma will be waiting.']],
  },
};

/* ---------- Grandfather's house ---------- */
export const HOUSE = {
  OBJECTIVES: {
    enter: ['person', 'Say hello to Amma'],
    tile: ['stone', 'Look around your old room'],
    amma: ['person', 'Show Amma the map'],
    end: ['house', 'Rest. Tomorrow, the banyan'],
  },
  PROMPTS: { amma: 'Talk to Amma', pipe: 'Knock on the pipe', tileA: 'Knock on the floor', tileB: 'Knock on the floor', tileC: 'Knock on the floor', lift: 'Lift the tile', hole: 'Look under the floor', photos: 'Look at the photographs', desk: 'Look at the desk', shelf: 'Look at the books', roof: 'Look at the broken tiles', cot: 'Look at your old cot', lamp: 'Look at the lamp', door: 'Go outside' },
  LINES: {
    welcome: [
      ['Lakshmi Amma', 'Mind your head. You never used to have to.', '', 'happy'],
      ['Vinay', 'Amma. The well’s down to eleven steps.'],
      ['Lakshmi Amma', 'I know. I carry it up them.'],
      ['Lakshmi Amma', 'I went to move your cot from under the drip, and a tile had shifted. This was behind it. Wrapped in oilcloth, like a birthday.'],
    ],
    diary: [
      ['Vinay', 'His field diary. The stream, where it splits. A big tree in the fork.', 'updiary'],
      ['Vinay', 'And three cuts. The same as on the stones.', 'updiary'],
      ['Lakshmi Amma', 'And beside it?'],
      ['Vinay', 'Only the edge. The page is torn out.', 'updiary'],
      ['Lakshmi Amma', 'He doesn’t tear pages. He scolds people who fold them.'],
      ['Vinay', 'He’s written something along the bottom. “Ask the floor.”', 'updiary'],
      ['Lakshmi Amma', 'You two and your knocking. I had that floor swept twice a day.', '', 'happy'],
    ],
    amma: [[['Lakshmi Amma', 'It was by your bed. I haven’t touched the rest.']], [['Lakshmi Amma', 'Three knocks, wasn’t it? You’d think I never heard.']]],
    pipe: [['Vinay', 'Three from me. Then I’d wait, and three would come back.']],
    pipeRing: [['Vinay', 'No answer. But something rang, under the floor in here.']],
    pipeAgain: [['Vinay', 'There it is again. Under the floor.']],
    solid: [[['Vinay', 'Solid.']], [['Vinay', 'Solid as well.']]],
    hollow: [['Vinay', 'That one’s hollow.', '', 'surprised']],
    lifted: [
      ['Vinay', 'His survey box. No lock on it. He never thought he’d need one.'],
      ['Vinay', 'Half a map. There’s the well. There’s the stream.', 'half'],
      ['Vinay', 'And a line between them that nobody’s ever shown me. It starts up in the forest.', 'half'],
      ['Vinay', 'The other half’s been cut away. Neatly.', 'half'],
    ],
    show: [
      ['Lakshmi Amma', 'Let me see that by the lamp.'],
      ['Lakshmi Amma', 'That tree. That’s the old banyan, where the stream divides. He took his lunch there.'],
      ['Vinay', 'It’s the same tree as in the diary.'],
      ['Lakshmi Amma', 'His grandmother told him a story about it. He told it to your mother, and she told it to you, and you always fell asleep before the end.'],
      ['Lakshmi Amma', 'Sit down. You’re old enough to stay awake.', '', 'happy'],
    ],
    after: [
      ['Vinay', '“Let it reach the last house.”'],
      ['Lakshmi Amma', 'He used to say that when I gave him the last roti.'],
      ['Vinay', 'I’ll go to the banyan. If the well’s water starts in the forest, that’s where he’d have looked.'],
      ['Lakshmi Amma', 'Then you’ll go fed. Wash your hands.'],
    ],
    theEnd: [['', 'The new opening ends here. Chapter II has not been built yet.'], ['', 'You can go back outside and look around, or start again from the pause menu.']],
    ammaEnd: [['Lakshmi Amma', 'Past Suri’s field and over the dam. You can’t miss it. You’ve fallen out of it often enough.']],
    hole: [['Vinay', 'Just big enough for the box.']],
    photos: [['Vinay', 'Thatha with a measuring tape. Dev holding the other end.'], ['Vinay', 'And me, with no front teeth.']],
    desk: [['Vinay', 'Pencils, sharpened with a knife. He lines them up by length.']],
    shelf: [['Vinay', 'Water levels, every year, back to before I was born. My handwriting’s in some of these.']],
    roof: [['Vinay', 'Three tiles. That’s what I came for.']], roofEarly: [['Vinay', 'New tiles, a bucket, and nobody’s had to say a word about it.']],
    cot: [['Vinay', 'My feet used to stop halfway down.']],
    lamp: [['Vinay', 'She fills it every evening.']],
    turnBack: {},
  },
  GUIDE: {
    enter: { at: [10, 25, 50, 80], show: 'amma', notice: [['Lakshmi Amma', 'Don’t stand in the doorway, Vinay.']], suggest: [['Lakshmi Amma', 'Come here and let me look at you.']] },
    tile: { at: [25, 50, 80, 115], show: 'pipe', notice: [['Vinay', '“Ask the floor.” We only ever asked it one way.']], suggest: [['Vinay', 'The pipe by my old cot. Three knocks, and listen.']], last: [['Vinay', 'One of those floor tiles sounded hollow.']] },
    amma: { at: [15, 35, 60, 90], show: 'amma', notice: [['Lakshmi Amma', 'What have you found?']], suggest: [['Vinay', 'Amma might know this tree.']] },
    end: { at: [1e9, 1e9, 1e9, 1e9], show: 'amma', notice: [['Vinay', 'The banyan. Tomorrow.']], suggest: [['Vinay', 'The banyan. Tomorrow.']] },
  },
  RECAP: { enter: [['Vinay', 'Amma’s waiting.']], tile: [['Vinay', '“Ask the floor,” he wrote.']], amma: [['Vinay', 'Amma might know that tree.']] },
};
// what the diary keeps: [picture, title, text]
export const CLUES = {
  'up-cuts': ['cuts', 'Three cuts', 'Thatha’s mark, on the stones over the covered line. He cuts it where there is something to compare.'],
  'up-share': ['slate', 'The turn slate', 'The stream first. Then every house. Then the fields.'],
  'up-well': ['well', 'Eleven steps', 'The well stood at six when the mangoes came. The stream beside it has not dropped.'],
  'up-half': ['half', 'Half a map', 'A buried line, from somewhere in the forest to the well. The other half is missing.'],
  'up-banyan': ['banyan', 'The old banyan', 'It stands where the stream divides. The page beside this drawing has been torn out.'],
};

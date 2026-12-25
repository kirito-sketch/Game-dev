// The last gate. Edit freely: nothing here is code. WORKING DRAFT. Lines marked 'memory' are spoken.
export const PROMPTS = { dev: 'Guard', push: 'Push him back', latch1: 'Turn the first latch', relief: 'Hold the old gate open', letgo: 'Let go', latch2: 'Pin the last latch', catch: 'Catch him', talkDev: 'Talk to Dev', her: 'Talk to Nerali', out: 'Follow the water', kavya: 'Talk to Kavya' };
export const OBJECTIVES = { talk: ['person', 'Talk to Dev'], first: ['staff', 'Keep your feet'], latch: ['drop', 'Turn the first latch'], memory: ['drop', 'Watch'], relief: ['drop', 'Hold the old gate open'], third: ['staff', 'Get to the last latch'], pin: ['staff', 'Pin the last latch'], fall: ['person', 'Catch him'], after: ['person', 'Talk to Kavya'], out: ['boat', 'Follow the water'] };
export const LINES = {
  talk: [['Dev', 'You’ve got tall. I noticed at the bus stop. I didn’t say.'], ['Vinay', 'You signed it. All of it.'], ['Dev', 'Yes.'], ['Dev', 'Thirty days. Then the works needed sixty. Then there were two hundred people on wages, Vinay, and it was my name on their cheques.'], ['Vinay', 'And ours was the well that went dry.'], ['Dev', 'I sent tankers.', null, 'sad']],
  offer: [['Dev', 'Listen. I can give the village its share back. Tomorrow. Half of it, for good. Only the permit stays.'], ['Vinay', 'Where’s Thatha?'], ['Dev', 'You’d have water, Vinay.'], ['Vinay', 'Where is he?'], ['Dev', '…'], ['Dev', 'Don’t touch those latches. They’re holding back more than you think.']],
  start: [['Vinay', 'He’s started all the pumps!'], ['Nerali', 'The pipe can’t carry that.']],
  hits: [[['Dev', 'Stay down, Vinay. Please.']], [['Dev', 'I taught you to ride a bicycle. I’m not going to hurt you.'], ['Vinay', 'Then stop.']], [['Dev', 'He was stubborn too.']]],
  open1: [['Vinay', 'The latch! While he’s down!']],
  latched: [['Vinay', 'It’s dropping.'], ['Nerali', 'Vinay. There’s water here I’ve never touched. It’s been shut in.'], ['Dev', 'Leave that. Leave it alone!'], ['Nerali', 'It’s been shut in since last year.']],
  past: [['Thatha', 'Dev! Stop the pumps! It’s going to split under the houses!', 'memory'], ['Dev', 'The trucks are half full. Ten minutes!'], ['Thatha', 'It hasn’t got ten minutes!', 'memory'], ['Dev', 'Ten minutes, Raghava! Then I’ll shut it all down, I swear to you!']],
  hold: [['Thatha', 'Then I’ll hold it.', 'memory']], falling: [['Thatha', 'It’s dropping. Good. That’s the houses.', 'memory']],
  did: [['Vinay', 'Did he get out?']], no: [['Nerali', 'No, Vinay. He died here.']],
  silence: [['Dev', 'I went back for him.'], ['Dev', 'I shut it down, and I went back. It was eleven minutes.'], ['Vinay', 'You told us he’d gone to the city.', null, 'sad'], ['Dev', 'I was going to tell you. Every week, I was going to tell you.']],
  again: [['Nerali', 'The pipe’s going. The same as before.'], ['Vinay', 'Then I have to hold the gate.'], ['Dev', 'No! Not you as well. Get away from it!']],
  holding: [['Vinay', 'It’s… it’s too strong. It’s pulling me in.'], ['Nerali', 'That’s what he did. He didn’t let go.']],
  letgo: [['Vinay', 'He was by himself.'], ['Vinay', 'I’m not.'], ['Vinay', 'Nerali. Hold it with me.'], ['Nerali', 'I’ve got it.', null, 'happy'], ['Nerali', 'Go on. The other latch!']],
  devAgain: [['Dev', 'If that closes, it’s finished. All of it!'], ['Vinay', 'Yes.']],
  open2: [['Vinay', 'Now. The last one.']], pinned: [['Vinay', 'It won’t stay shut. The staff. Through the wheel.']],
  dark: [['Kavya', 'Vinay! Can you hear me? We’ve pulled the main. All of us. Basha sat on the switch!'], ['Vinay', 'It’s stopped. It’s all stopped.']],
  slip: [['Dev', 'Vinay…'], ['Vinay', 'Don’t move!']],
  caught: [['Dev', 'Let go. You’ll come down with me.'], ['Vinay', 'No.'], ['Dev', 'Why?'], ['Vinay', 'Because he would have caught you.', null, 'sad']],
  safe: [['Dev', 'Ten minutes. I’d give anything for them.'], ['Vinay', 'I know. You’re going to tell everybody. You’re going to tell Amma.'], ['Dev', 'Yes.']],
  come: [['Kavya', 'Are you hurt? You’re soaked. Is that… Dev uncle?'], ['Vinay', 'He’s going to tell you some things. Write them down.'], ['Basha', 'I’ll stay with him. We all will. The police are at the yard.'], ['Dev', 'There’s a blue file in the hut. It’s got every permit in it. The real ones.'], ['Kavya', 'Vinay. Your grandfather…'], ['Vinay', 'He held the gate. The houses are still there because he held the gate.', null, 'sad'], ['Kavya', '…'], ['Kavya', 'Go home. Go with the water. I’ll bring the books.']],
  kavya: [['Kavya', 'I’ve got the books, and I’ve got the drivers. Go.']], devAfter: [['Dev', 'Tell her I’m coming. Tell her I’ll say it myself.']],
  her: [['Nerali', 'It’s going home. You can hear it.'], ['Vinay', 'Are you coming?'], ['Nerali', 'I’ll be quicker than you.']],
  turnBack: { end: [['Vinay', 'There’s nothing under that floor.']] },
};
export const GUIDE = {
  talk: { at: [15, 35, 60, 90], show: 'talkDev', notice: [['Vinay', 'He’s just standing there.']], suggest: [['Vinay', 'I have to talk to him.']] },
  first: { at: [25, 50, 80, 110], show: 'dev', notice: [['Vinay', 'Same as Thatha’s. The ground says where.']], suggest: [['Vinay', 'Guard the wide one. Step out of the straight one. Then push.']] },
  latch: { at: [10, 25, 45, 70], show: 'latch1', notice: [['Vinay', 'He’s down. The latch has a 1 on it.']], suggest: [['Vinay', 'The wheel under the big pipe, on the left.']] },
  relief: { at: [15, 35, 60, 90], show: 'relief', notice: [['Vinay', 'The old gate. The stone wheel, over by the water.']], suggest: [['Vinay', 'If the water can get out that way, the pipe won’t split.']] },
  third: { at: [25, 50, 80, 110], show: 'dev', notice: [['Vinay', 'She’s holding it. I’ve only got him to think about.']], suggest: [['Vinay', 'Guard the wide one. Step out of the straight one. Then push.']] },
  pin: { at: [10, 25, 45, 70], show: 'latch2', notice: [['Vinay', 'The last latch. It’s got a 2 on it.']], suggest: [['Vinay', 'The wheel under the big pipe, on the right.']] },
  fall: { at: [6, 14, 24, 36], show: 'catch', notice: [['Nerali', 'Vinay! He’s slipping!']], suggest: [['Vinay', 'By the hole. I have to get hold of him.']] },
  after: { at: [15, 35, 60, 90], show: 'kavya', notice: [['Vinay', 'There’s somebody coming down.']], suggest: [['Vinay', 'It’s Kavya.']] },
  out: { at: [20, 45, 70, 100], show: 'out', notice: [['Vinay', 'It’s running the other way now. Towards home.']], suggest: [['Vinay', 'Back out through the arch.']] },
};
export const RECAP = { talk: [['Vinay', 'He’s there. He’s waiting for me to say something.']], first: [['Vinay', 'Keep your feet.']], latch: [['Vinay', 'The first latch. While he’s down.']], memory: [['Vinay', 'The water’s been shut in there a year.']], relief: [['Vinay', 'The old gate. It has to be held open.']], third: [['Vinay', 'She’s holding it. I have to get to the last latch.']], pin: [['Vinay', 'The last latch.']], fall: [['Vinay', 'He’s going to fall.']], after: [['Vinay', 'It’s stopped.']], out: [['Vinay', 'Go home. Go with the water.']] };

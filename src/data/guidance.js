// Help for a player who is looking for the way on. Every word and every wait. Edit freely: nothing here is code. WORKING DRAFT.
//
// For each scene, one entry for each thing the player may be trying to work out. Help comes in four steps, one at a time:
//   1  something in the place itself: a glint, a wave, a sound, the view leaning that way
//   2  notice    somebody says what they see
//   3  suggest   somebody says what might be tried
//   4  last      the place itself is marked for a while (the line is optional)
// show: what it is about. The name of a thing in the scene, or a place [x, y, height]. The story may work it out instead.
// at: seconds without getting any further before each step. A wrong try brings the next step nearer.
export const WAITS = [20, 45, 75, 110];
import { STOP, LANE, YARD, CHANNEL } from './chapter-one.js';
import * as EVENING from './evening-dialogue.js';
export const GUIDE = {
  busstop: STOP.GUIDE, lane: LANE.GUIDE, courtyard: YARD.GUIDE, channel: CHANNEL.GUIDE, house: EVENING.GUIDE, // beside their own lines
  field: {
    suri: { at: [15, 35, 60, 90], show: 'suri', notice: [['Suri', 'Over here! By the gate!']], suggest: [['Vinay', 'He wants something. I’d better ask him what.']] },
    boars: { show: 'kavya', notice: [['Suri', 'Get round behind them. Then walk at them, nice and slow.']], suggest: [['Kavya', 'Keep them between you and me. Then come towards me!']], last: [['Suri', 'Stand there, with the light. Or come and ask me for a hand.']] },
    one: { at: [25, 50, 80, 110], show: 'kavya', notice: [['Suri', 'Pick one. Never mind the others.']], suggest: [['Kavya', 'Get behind it, so it’s in the middle. Then walk to me.']], last: [['Suri', 'From there. Or come and ask me for a hand.']] },
    two: { at: [15, 35, 60, 90], show: 'kavya', notice: [['Suri', 'It’s only frightened. Don’t chase it.']], suggest: [['Kavya', 'Go right round the far side of it. Then come slowly.']], last: [['Suri', 'From there. Or come and ask me for a hand.']] },
    tracks: { at: [12, 30, 55, 85], show: 'tracks', notice: [['Kavya', 'Vinay. Bring the light. Look at this.']], suggest: [['Kavya', 'Up here, by the gap. In the mud.']] },
    hill: { show: 'hill', notice: [['Vinay', 'There’s water in every one of these. They go on up.']], suggest: [['Kavya', 'Up the hill! Before they dry!']] },
  },
  fork: {
    up: { show: [-.2, 1, .2], notice: [['Vinay', 'Still wet. They go on up.']], suggest: [['Vinay', 'I’ve lost Kavya’s lamp. Keep to the tracks, and keep going up.']] },
    leaf: { show: 'leaf', notice: [['Vinay', 'Leaves float down. So where’s it getting in?']], suggest: [['Vinay', 'It comes from the foot of the rock, on the right.']] },
    listen: { at: [20, 50, 90, 130], show: 'crack1', notice: [['Vinay', 'It’s louder in some places than others.']], suggest: [['Vinay', 'There are splits in the rock. If I put my hand to each one…']], last: [['Vinay', 'There. That’s the loudest.']] },
    tap: { at: [15, 35, 60, 90], show: 'crack1', notice: [['Vinay', 'Three before bed. And three back.', 'memory']], suggest: [['Vinay', 'I could knock. Nobody’s here to see.']] },
    roots: { show: 'roots', notice: [['Vinay', 'There’s cold air coming from somewhere.']], suggest: [['Vinay', 'It’s those roots, further along. They’re moving, and there’s no wind.']] },
  },
  valley: {
    bridge: { show: [0, 3.2, .4], notice: [['Vinay', 'Somebody built a bridge up here.']], suggest: [['Vinay', 'I want to see it from the middle.']] },
    cross: { show: [0, -5.4, .4], notice: [['Vinay', 'There’s a door over there. In a hill.']], suggest: [['Vinay', 'It’s held this long. It’ll hold me. Straight across.']] },
    door: { show: 'gap', notice: [['Vinay', 'It isn’t quite shut. Something’s holding it up.']], suggest: [['Vinay', 'There’s a bit of brass shining, under the edge.']] },
    pull: { show: 'gap', notice: [['Vinay', 'The whole door’s resting on his compass.']], suggest: [['Vinay', 'I could try it. Gently.']] },
    stones: { at: [30, 60, 95, 135], show: 'flat', notice: [['Vinay', 'Something else could hold the weight.']], suggest: [['Vinay', 'That stone needs a flat edge.']], last: [['Vinay', 'Try the thin piece by the broken wall.']] },
    wrong: { at: [15, 35, 60, 90], show: 'flat', notice: [['Vinay', 'This one’s no good. I’ll stand still and put it down.']], suggest: [['Vinay', 'Not this one. I want something thinner.']], last: [['Vinay', 'The thin piece by the broken wall.']] },
    carry: { show: 'gap', notice: [['Vinay', 'That gap’s about a hand high.']], suggest: [['Vinay', 'Under the door, beside the compass. See if it takes the weight.']] },
    take: { at: [12, 30, 55, 85], show: 'gap', notice: [['Vinay', 'The stone’s got the weight now.']], suggest: [['Vinay', 'So the compass is only lying there.']] },
    open: { show: 'door', notice: [['Vinay', 'There’s light moving, under the door.']], suggest: [['Vinay', 'It’s high enough to crawl. He’d have gone in.']] },
  },
  cave: {
    look: { show: 'cord', notice: [['Vinay', 'He’s been in here. Those are his marks on the table.']], suggest: [['Vinay', 'That’s survey cord on the floor. It’ll go somewhere.']] },
    cord: { show: 'bundle', notice: [['Vinay', 'He never laid a cord without something at the end of it.']], suggest: [['Vinay', 'It runs to that hollow in the back wall.']] },
    page: { show: 'pages', notice: [['Vinay', 'I’ve got the page. And I’ve got what it was torn from.']], suggest: [['Vinay', 'I need somewhere flat. His table will do.']] },
    map: { show: 'pages', notice: [['Vinay', 'There’s still that half a survey, from his box.']], suggest: [['Vinay', 'Same valley, same well. Put one on top of the other.']] },
    follow: { at: [15, 35, 60, 90], show: [3.4, -5.4, .2], notice: [['Vinay', 'Someone’s just walked through here. Barefoot.']], suggest: [['Vinay', 'They go up beside the water.']] },
    met: { at: [12, 30, 55, 85], show: [3.6, -10.4, .2], notice: [['Vinay', 'She’s still up there, by the water.']], suggest: [['Vinay', 'Up beside the stream. That’s where she was sitting.']] },
    lead: { at: [15, 35, 60, 90], show: 'arch', notice: [['Vinay', 'She’s gone on ahead.']], suggest: [['Vinay', 'There’s an arch at the end, past where she was sitting.']] },
  },
  passage: {
    follow: { at: [12, 30, 55, 85], show: [-2.4, .2, .2], notice: [['Vinay', 'She’s stopped, up ahead.']], suggest: [['Vinay', 'She’s by the end of that dry channel. I should see why.']] },
    // first the old stain catches the light; then Nerali looks along the channel; then he says what the carving shows; then the wheel is marked
    road: { at: [30, 60, 95, 135], show: 'wheel', notice: [['Vinay', 'She keeps looking along that channel.']], suggest: [['Vinay', 'In the carving, there’s water all the way through here.']], last: [['Vinay', 'That wheel, past the arch. It must have been for something.']] },
    cross: { at: [15, 35, 60, 90], show: [4.6, 0, .2], notice: [['Vinay', 'It’s wet all the way through now.']], suggest: [['Vinay', 'She can come through the arch. I’ll go on, and see if she does.']] },
    done: { at: [20, 45, 75, 105], show: 'on', notice: [['Vinay', 'There’s another arch, on this side.']], suggest: [['Vinay', 'The channel goes on through the wall, beside that arch. So can we.']] },
  },
};
// On Continue: one line, so that it is clear where things stand. Nothing is said where there is nothing to recall.
export const RECAP = {
  busstop: STOP.RECAP, lane: LANE.RECAP, courtyard: YARD.RECAP, channel: CHANNEL.RECAP, house: EVENING.RECAP,
  field: { boars: [['Vinay', 'Three boars. Walk them out past Kavya.']], one: [['Vinay', 'One out. Two to go.']], two: [['Vinay', 'Just the one left.']], tracks: [['Vinay', 'The boars are out. Kavya’s found something.']], hill: [['Vinay', 'Water in the boars’ tracks. They came down from up there.']] },
  fork: { up: [['Vinay', 'Wet tracks, on a dry hill. I want to see where they start.']], leaf: [['Vinay', 'A green leaf, coming out of bare rock.']], listen: [['Vinay', 'Something’s knocking, inside the hill.']], tap: [['Vinay', 'This is where it’s clearest. I know that knock.']], roots: [['Vinay', 'Three back. And cold air, from behind the roots.']] },
  valley: { bridge: [['Vinay', 'A river. Up here, all this time.']], cross: [['Vinay', 'There’s a door on the far side.']], door: [['Vinay', 'That door’s propped open on something.']], pull: [['Vinay', 'Thatha’s compass. It’s holding up the door.']], stones: [['Vinay', 'The compass is holding that door up. I need something to take its place.']], take: [['Vinay', 'The stone’s holding. I can take his compass.']], open: [['Vinay', 'I’ve got his compass. And he went in under there.']] },
  cave: { look: [['Vinay', 'He was in here. He must have left something.']], cord: [['Vinay', 'His cord, and his marks. What was he measuring?']], page: [['Vinay', 'The missing page. I should lay it out on his table.']], map: [['Vinay', 'The page fits. Now the survey, on top of it.']], follow: [['Vinay', 'There’s somebody else in here.']], met: [['Vinay', 'She said I’d stitched it badly. She’s still up there.']], lead: [['Vinay', 'Nerali. She knows Thatha. And she went through that arch.']] },
  passage: { follow: [['Vinay', 'Nerali’s gone on ahead.']], road: [['Vinay', 'I can walk across. She can’t. She says she needs a road.']], cross: [['Vinay', 'There’s water all the way through now.']], done: [['Vinay', 'We’re both across. The passage goes on.']] },
};
// Chapter I as it was released, for src/released.js
export const FIRST_GUIDE = {
  velaneri: {
    meet: { at: [8, 25, 50, 80], show: 'kavya', notice: [['Kavya', 'Vinay! Over here! By the water!', '', 'happy']], suggest: [['Vinay', 'That’s Kavya, by the channel. She’ll wear her arm out.']] },
    basin: { show: 'board', notice: [['Kavya', 'It always turns into the basin. What if it couldn’t?']], suggest: [['Kavya', 'Try that board, the one with the red handle. It decides which way the water goes.']] },
    stuck: { at: [15, 35, 60, 90], show: 'choke', notice: [['Kavya', 'It’s stopped. Something’s packed in the mouth.']], suggest: [['Kavya', 'It’s only leaves. Can you get your hands in there?']] },
    clear: { at: [15, 35, 60, 90], show: 'board', notice: [['Kavya', 'There’s a way under the road now. It just needs the water.']], suggest: [['Kavya', 'Turn the board. Send it under.']] },
    slab: { at: [15, 35, 60, 90], show: 'slab', notice: [['Vinay', 'It came from the other side of the road.']], suggest: [['Kavya', 'Look at that big slab. It was bone dry this morning.']] },
    amma: { at: [20, 40, 65, 95], show: 'amma', notice: [['Vinay', 'Amma will know what he was measuring.']], suggest: [['Vinay', 'She’s in front of the house, by the muggu.']] },
    house: { at: [20, 40, 65, 95], show: 'door', notice: [['Vinay', 'She said it’s on Thatha’s desk.']], suggest: [['Vinay', 'Wash my hands. Go inside. In that order.']] },
    well: { show: 'well', notice: [['Vinay', '“Listen before you look.” He marked the old well.']], suggest: [['Vinay', 'It’s just over the road, by the neem tree.']] },
    done: { show: 'door', notice: [['Vinay', 'It’s nearly dark. She’ll have my plate covered.']], suggest: [['Vinay', 'Home. Amma’s waiting for me.']] },
  },
  house: {
    enter: { at: [10, 25, 50, 80], show: 'amma', notice: [['Lakshmi Amma', 'Don’t stand in the doorway, Vinay.']], suggest: [['Lakshmi Amma', 'Come here and let me look at you.']] },
    diary: { show: 'desk', notice: [['Vinay', 'His diary. After all this time.']], suggest: [['Lakshmi Amma', 'By the window. It won’t bite.']] },
    box: { show: 'box', notice: [['Vinay', 'Nobody but me ever got that box open.']], suggest: [['Lakshmi Amma', 'His box is where he left it. On the low table.']] },
    well: { show: 'door', notice: [['Vinay', 'The old well. “Listen before you look.”']], suggest: [['Lakshmi Amma', 'You won’t hear a well from in here.']] },
    dark: { show: 'lamp', notice: [['Vinay', 'It’s dark in here. She’s waiting for the lamp.']], suggest: [['Lakshmi Amma', 'The brass lamp, by the wall. The matches are where they always are.']] },
    lamp: { show: 'amma', notice: [['Lakshmi Amma', 'Sit. It’s a long one.']], suggest: [['Vinay', 'She’s kept a place for me beside her.']] },
    plate: { show: 'door', notice: [['Vinay', 'He’s still banging that plate.']], suggest: [['Lakshmi Amma', 'Out of the door, and follow the noise.']] },
  },
};
export const FIRST_RECAP = {
  velaneri: {
    basin: [['Vinay', 'Right. Kavya’s boat, and where the water goes.']], stuck: [['Vinay', 'Kavya’s boat. It’s stuck against those leaves.']], clear: [['Vinay', 'The leaves are out. The boat could go under now.']],
    slab: [['Vinay', 'The tap was shut, and the water still came back.']], amma: [['Vinay', 'Three cuts on the slab. I was going to ask Amma.']], house: [['Vinay', 'Amma’s waiting indoors. Something on Thatha’s desk.']],
    well: [['Vinay', 'The map in the box. He marked the old well.']], done: [['Vinay', 'There’s water moving under that well. I should tell Amma.']],
  },
  house: { diary: [['Vinay', 'She found his diary. It’s on the desk.']], box: [['Vinay', 'His diary, and a page torn out. And then there’s the box.']], well: [['Vinay', 'Half a map, and the old well marked on it.']], dark: [['Vinay', 'Amma’s got a story for me, once the lamp’s lit.']], lamp: [['Vinay', 'The lamp’s lit. She’s waiting to begin.']], plate: [['Vinay', 'Boars in Suri’s millet. I said I’d go.']] },
};

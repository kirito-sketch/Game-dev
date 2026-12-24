// Every tunable number and colour lives here. World axes: x runs screen down-right, y runs screen
// down-left, z is up. One world unit is 10 internal pixels along the camera plane.
export const VIEW = {
  W: 360, H: 280, SCALE: 10,
  originY: 13,                 // moves the ground plane down so roofs and the neem fit
  content: { w: 316, h: 200 }, // the part that must stay on screen; the rest is blank paper
  shadow: { x: .95, y: -.3 },
};
export const TIMING = { ambientFps: 8, maxStep: .05, hintAfter: 25 };
export const MOVE = { walk: 3.1, run: 5.4, accel: 16, turn: 13, radius: .32, tapRun: 6 };

export const PAPER = [255, 253, 248];
export const PALETTE = {
  // ground tones are dark to light; neighbours stay close so the dither never reads as a checkerboard
  earth: [[164, 104, 72], [182, 120, 82], [197, 136, 94], [210, 152, 108]],
  road: [[186, 142, 104], [200, 157, 116], [212, 171, 130], [223, 185, 145]],
  bed: [[104, 74, 66], [122, 88, 74], [140, 104, 84], [156, 119, 94]],
  water: [[34, 88, 104], [44, 112, 122], [66, 142, 144], [128, 194, 184], [214, 240, 224]],
  dryGrass: [[88, 78, 48], [128, 110, 58], [164, 142, 74], [198, 174, 96], [222, 202, 128]],
  limewash: [238, 228, 206], bluewash: [150, 188, 196], ochre: [190, 98, 62], tile: [186, 88, 58],
  stone: [182, 172, 158], granite: [150, 144, 142], capstone: [172, 156, 140], wood: [132, 88, 58], darkWood: [92, 62, 48],
  dark: [44, 38, 48], doorBlue: [54, 110, 140], doorGreen: [72, 122, 92], clay: [184, 96, 60], brass: [222, 172, 70],
  steel: [168, 176, 184], band: [48, 104, 172], red: [202, 58, 46], busRed: [198, 54, 44], cream: [244, 226, 186],
  rope: [226, 214, 190], bark: [112, 84, 66], leafDeep: [54, 88, 54], leafMid: [96, 134, 62], leafLight: [152, 172, 78],
  thatch: [194, 160, 98], tarp: [58, 116, 166], dog: [206, 158, 100], paperBoat: [250, 248, 240], mud: [150, 78, 54],
};
export const PEOPLE = {
  vinay: { scale: 1.06, shirt: [138, 152, 70], legs: [134, 92, 62], hair: [44, 34, 36], skin: [198, 136, 96], shoe: [52, 42, 44], bag: [146, 88, 48], strap: [96, 60, 42] },
  amma: { scale: .93, shirt: [168, 60, 78], sari: [232, 214, 178], border: [172, 52, 66], hair: [196, 192, 194], skin: [182, 122, 88], shoe: [150, 98, 72] },
  kavya: { scale: .98, shirt: [26, 140, 146], legs: [238, 226, 200], scarf: [246, 176, 48], hair: [36, 28, 34], skin: [190, 126, 88], shoe: [120, 70, 50] },
  teaSeller: { scale: 1, shirt: [240, 234, 220], sari: [92, 112, 162], border: [226, 222, 208], hair: [54, 46, 48], skin: [150, 96, 68], shoe: [110, 74, 56], short: true },
  potWoman: { scale: .94, shirt: [86, 62, 122], sari: [214, 112, 88], border: [246, 196, 84], hair: [38, 30, 34], skin: [158, 102, 72], shoe: [140, 92, 68] },
};

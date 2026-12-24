// Every tunable number and colour lives here. World axes: x runs screen down-right, y runs screen
// down-left, z is up. One world unit is 10 internal pixels along the camera plane.
export const VIEW = {
  SCALE: 10,
  world: { x: -220, y: -100, w: 800, h: 520 }, // the baked village in world pixels; the ground at (0, 0) sits at pixel (180, 153)
  shadow: { x: .95, y: -.3 },
  // how much of the world the window shows, in game pixels. One game pixel is always a whole number of device pixels
  tall: 180,                 // height on a wide window: Vinay is about a fifth larger than in the first diorama
  short: [168, 230],         // width on an upright phone, and on an upright tablet
  max: { w: 480, h: 400 },   // very wide or tall windows zoom in rather than run out of village
};
export const CAMERA = { zone: { x: 14, y: 8 }, follow: 5, story: 1.8, head: 1.3, keep: { x: 26, y: 34 } };
export const TIMING = { ambientFps: 8, maxStep: .05, hintAfter: 25 };
export const MOVE = { walk: 3.1, run: 5.4, accel: 16, turn: 13, radius: .32, tapRun: 6 };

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
  // the wider country in its dry season. When water returns to the story, these are the tones to change
  tileOld: [158, 82, 64], tileNew: [204, 108, 68], ochrewash: [226, 190, 122], pinkwash: [218, 164, 146], goatBrown: [150, 98, 68], goatPale: [232, 218, 196], goatDark: [76, 62, 66], egret: [250, 248, 240],
  chalka: [[142, 84, 60], [162, 98, 68], [178, 114, 78], [194, 130, 90]], regur: [[72, 58, 62], [88, 72, 70], [104, 86, 78], [120, 100, 88]],
  stubble: [[158, 116, 78], [176, 134, 88], [192, 152, 102], [206, 170, 118]], bund: [[150, 100, 70], [172, 120, 82], [190, 138, 94], [204, 154, 106]],
  tamarind: [[78, 78, 54], [112, 112, 64], [146, 140, 80], [170, 148, 88]], palm: [[82, 98, 60], [122, 130, 70], [166, 162, 96]], palmBark: [104, 90, 84],
  straw: [218, 184, 104], thatchOld: [164, 136, 98], laterite: [170, 104, 78], boulder: [184, 158, 146], concrete: [176, 170, 164], buffalo: [78, 68, 80],
  thatch: [194, 160, 98], tarp: [58, 116, 166], dog: [206, 158, 100], paperBoat: [250, 248, 240], mud: [150, 78, 54],
};
export const PEOPLE = {
  vinay: { scale: 1.06, shirt: [138, 152, 70], legs: [134, 92, 62], hair: [44, 34, 36], skin: [198, 136, 96], shoe: [52, 42, 44], bag: [146, 88, 48], strap: [96, 60, 42] },
  amma: { scale: .93, shirt: [168, 60, 78], sari: [232, 214, 178], border: [172, 52, 66], hair: [196, 192, 194], skin: [182, 122, 88], shoe: [150, 98, 72] },
  kavya: { scale: .98, shirt: [26, 140, 146], legs: [238, 226, 200], scarf: [246, 176, 48], hair: [36, 28, 34], skin: [190, 126, 88], shoe: [120, 70, 50] },
  teaSeller: { scale: 1, shirt: [240, 234, 220], sari: [92, 112, 162], border: [226, 222, 208], hair: [54, 46, 48], skin: [150, 96, 68], shoe: [110, 74, 56], short: true },
  potWoman: { scale: .94, shirt: [86, 62, 122], sari: [214, 112, 88], border: [246, 196, 84], hair: [38, 30, 34], skin: [158, 102, 72], shoe: [140, 92, 68] },
  // people seen across the fields. Red and white borders after the cotton sarees of Narayanpet
  farmer: { scale: 1, shirt: [232, 222, 200], sari: [238, 230, 212], border: [178, 70, 60], hair: [200, 84, 62], skin: [140, 90, 66], shoe: [110, 74, 56], short: true },
  neighbour: { scale: .94, shirt: [60, 104, 92], sari: [204, 82, 66], border: [246, 238, 222], hair: [40, 32, 36], skin: [160, 106, 76], shoe: [140, 92, 68] },
};

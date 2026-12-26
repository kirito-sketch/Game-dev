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
export const TIMING = { ambientFps: 8, maxStep: .05 };
// Whoever goes along with him. Distances in steps, times in seconds. Starting values: change them here and nowhere else
export const COMPANION = {
  reach: 1.6,                    // how far from her water she can go
  fade: 9, back: 1.6,            // how long her reflection takes to go, and to come back
  behind: .8, beside: 1.15,      // where she walks: so far back, so far to the side. About 1.7 from him in practice
  level: [5, 9, 4.5],            // after so long walking she comes up level with him; how long between; how long for
  lag: 1.9,                      // how far she drops back when he runs
  file: 1.35,                    // how far behind in a narrow place, straight after him
  glances: [5, 9], notice: 3.4,  // the shortest and longest wait between things she does while standing; how near a carving has to be to catch her eye
  greet: 1.5,                    // the moment she takes when her water comes back
};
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
  grass: [[128, 110, 58], [164, 142, 74], [178, 156, 84], [198, 174, 96]],
  rope: [226, 214, 190], bark: [112, 84, 66], leafDeep: [54, 88, 54], leafMid: [96, 134, 62], leafLight: [152, 172, 78],
  // the wider country in its dry season. When water returns to the story, these are the tones to change
  tileOld: [158, 82, 64], tileNew: [204, 108, 68], ochrewash: [226, 190, 122], pinkwash: [218, 164, 146], goatBrown: [150, 98, 68], goatPale: [232, 218, 196], goatDark: [76, 62, 66], egret: [250, 248, 240],
  chalka: [[142, 84, 60], [162, 98, 68], [178, 114, 78], [194, 130, 90]], regur: [[72, 58, 62], [88, 72, 70], [104, 86, 78], [120, 100, 88]],
  stubble: [[158, 116, 78], [176, 134, 88], [192, 152, 102], [206, 170, 118]], bund: [[150, 100, 70], [172, 120, 82], [190, 138, 94], [204, 154, 106]],
  tamarind: [[78, 78, 54], [112, 112, 64], [146, 140, 80], [170, 148, 88]], palm: [[82, 98, 60], [122, 130, 70], [166, 162, 96]], palmBark: [104, 90, 84],
  straw: [218, 184, 104], thatchOld: [164, 136, 98], laterite: [170, 104, 78], boulder: [184, 158, 146], concrete: [176, 170, 164], buffalo: [78, 68, 80],
  thatch: [194, 160, 98], tarp: [58, 116, 166], dog: [206, 158, 100], paperBoat: [250, 248, 240], receiptLamp: [112, 176, 250], receipt: [164, 204, 240], star: [186, 44, 58], mud: [150, 78, 54],
};
// The same country after good rain. Only Vinay's memories use it for now; the ending will
const GREEN = {
  earth: [[140, 96, 64], [158, 110, 72], [172, 124, 82], [186, 138, 94]], road: [[172, 128, 92], [186, 143, 103], [198, 156, 116], [210, 170, 130]],
  grass: [[76, 116, 58], [92, 134, 64], [110, 150, 70], [132, 168, 80]], dryGrass: [[56, 92, 48], [82, 122, 54], [108, 148, 62], [142, 176, 78], [180, 204, 104]],
  stubble: [[72, 124, 62], [92, 146, 68], [116, 166, 76], [146, 188, 92]], chalka: [[92, 72, 52], [84, 118, 58], [104, 140, 64], [130, 164, 76]], regur: [[58, 56, 54], [70, 96, 56], [88, 120, 60], [108, 142, 68]],
  bund: [[70, 104, 52], [90, 128, 58], [110, 148, 66], [138, 170, 82]], bed: [[74, 66, 60], [88, 78, 68], [104, 92, 76], [122, 108, 88]],
  tamarind: [[46, 82, 48], [70, 112, 54], [98, 142, 64], [120, 158, 74]], palm: [[52, 98, 54], [84, 138, 62], [132, 172, 84]], leafDeep: [42, 88, 50], leafMid: [78, 136, 58], leafLight: [138, 182, 78],
};
const DRY = Object.fromEntries(Object.keys(GREEN).map(k => [k, PALETTE[k]]));
export const SEASON = { now: 'dry' };
// draws with that season's colours, then puts the present ones back
export function inSeason(name, fn) {
  const was = SEASON.now;
  if (was === name) return fn();
  Object.assign(PALETTE, name === 'green' ? GREEN : DRY); SEASON.now = name;
  fn();
  Object.assign(PALETTE, was === 'green' ? GREEN : DRY); SEASON.now = was;
}
export const PEOPLE = {
  vinay: { scale: 1.06, shirt: [138, 152, 70], legs: [134, 92, 62], hair: [44, 34, 36], skin: [198, 136, 96], shoe: [52, 42, 44], bag: [146, 88, 48], strap: [96, 60, 42] },
  amma: { scale: .93, shirt: [168, 60, 78], sari: [232, 214, 178], border: [172, 52, 66], hair: [196, 192, 194], skin: [182, 122, 88], shoe: [150, 98, 72] },
  kavya: { scale: .98, shirt: [26, 140, 146], legs: [238, 226, 200], scarf: [246, 176, 48], hair: [36, 28, 34], skin: [190, 126, 88], shoe: [120, 70, 50] },
  // a survey man's khaki shirt over a white panche, a cloth bag and a stick in his hand
  raghava: { scale: 1.08, shirt: [184, 158, 104], sari: [240, 234, 218], border: [206, 178, 122], hair: [92, 86, 88], beard: [122, 114, 112], skin: [160, 104, 74], shoe: [104, 66, 46], short: true },
  raghavaOld: { scale: 1.04, shirt: [184, 158, 104], sari: [240, 234, 218], border: [206, 178, 122], hair: [226, 224, 222], beard: [236, 232, 226], skin: [160, 104, 74], shoe: [104, 66, 46], short: true },
  vinayBoy: { scale: .66, shirt: [226, 140, 52], legs: [72, 88, 122], hair: [44, 34, 36], skin: [198, 136, 96], shoe: [150, 98, 66], curls: true },
  ammaYoung: { scale: .95, shirt: [62, 104, 84], sari: [226, 158, 74], border: [160, 48, 62], hair: [44, 34, 38], skin: [182, 122, 88], shoe: [150, 98, 72] },
  dev: { scale: 1.05, shirt: [218, 226, 226], legs: [104, 104, 116], hair: [70, 64, 68], moustache: [58, 50, 54], skin: [176, 118, 84], shoe: [78, 54, 46], watch: [222, 200, 130] },
  teaSeller: { scale: 1, shirt: [240, 234, 220], sari: [92, 112, 162], border: [226, 222, 208], hair: [54, 46, 48], skin: [150, 96, 68], shoe: [110, 74, 56], short: true },
  potWoman: { scale: .94, shirt: [86, 62, 122], sari: [214, 112, 88], border: [246, 196, 84], hair: [38, 30, 34], skin: [158, 102, 72], shoe: [140, 92, 68] },
  // the field at night
  suri: { scale: 1.02, shirt: [122, 134, 142], sari: [228, 218, 196], border: [96, 82, 120], hair: [206, 78, 58], moustache: [196, 190, 186], skin: [138, 88, 64], shoe: [104, 70, 54], short: true },
  lali: { scale: .62, shirt: [226, 178, 58], sari: [196, 78, 104], border: [246, 220, 150], hair: [38, 30, 34], skin: [172, 112, 80], shoe: [140, 92, 68], short: true },
  chinna: { scale: .55, shirt: [92, 158, 160], legs: [112, 86, 72], hair: [38, 30, 34], skin: [160, 104, 74], shoe: [140, 92, 68], curls: true },
  // the people of Amma's story
  king: { scale: 1.06, shirt: [178, 58, 62], sari: [242, 226, 188], border: [224, 176, 72], hair: [48, 36, 40], moustache: [48, 36, 40], crown: [236, 190, 84], skin: [166, 108, 76], shoe: [150, 92, 60], short: true },
  sage: { scale: 1, shirt: [214, 138, 70], sari: [214, 138, 70], border: [178, 100, 52], hair: [232, 228, 222], beard: [238, 234, 228], knot: true, skin: [140, 90, 66], shoe: [140, 90, 66], short: true },
  water: { scale: 1, shirt: [38, 96, 118], sari: [58, 142, 156], border: [206, 234, 224], hair: [34, 34, 52], loose: true, skin: [156, 104, 82], shoe: [156, 104, 82] },
  builder: { scale: .98, shirt: [96, 70, 110], sari: [206, 150, 76], border: [120, 62, 70], hair: [52, 42, 46], skin: [146, 94, 68], shoe: [120, 80, 60], short: true },
  prince: { scale: 1.02, shirt: [96, 62, 122], sari: [244, 232, 206], border: [230, 180, 76], hair: [40, 32, 38], crown: [246, 214, 120], skin: [178, 120, 86], shoe: [196, 120, 60], short: true },
  // someone sitting by the water under the hill
  stranger: { scale: .96, shirt: [18, 78, 84], sari: [24, 104, 110], border: [16, 84, 92], hair: [50, 44, 68], loose: true, skin: [156, 102, 74], shoe: [156, 102, 74] },
  // people seen across the fields. Red and white borders after the cotton sarees of Narayanpet
  farmer: { scale: 1, shirt: [232, 222, 200], sari: [238, 230, 212], border: [178, 70, 60], hair: [200, 84, 62], skin: [140, 90, 66], shoe: [110, 74, 56], short: true },
  neighbour: { scale: .94, shirt: [60, 104, 92], sari: [204, 82, 66], border: [246, 238, 222], hair: [40, 32, 36], skin: [160, 106, 76], shoe: [140, 92, 68] },
};
for (const k in PEOPLE) PEOPLE[k].as = k; // who it is, whatever they are wearing

// Every sound effect. Each is a few pieces for the instrument maker in synth.js:
//   z   ZzFX settings (f frequency, r release, shape, slide, noise, cut ...)      n   a breath of noise between two edges
//   at  when, v how loud beside the others, many: [count, over seconds, stray] scatters small copies
// gain is how loud it is played (1 is a plain hit), kinds how many different takes are made, wait the shortest time
// before it may sound again, stray how far its pitch may wander each time, rank who gives way when it is crowded.
const wood = (f, r = .09) => ({ z: { f, r, shape: 1, curve: .8, slide: -.35, noise: .02 } }), drop = (f, r = .06) => ({ z: { f, r, slide: f / 260, curve: 1 } });
const thud = (f, r = .16) => ({ z: { f, r, slide: -.12, curve: .8 } }), cloth = (r, high = 3200) => ({ n: { a: .03, s: r * .3, r, low: 350, high } });
export const EFFECTS = {
  // feet: five surfaces, four takes each
  'step-earth': { gain: .2, kinds: 4, stray: .08, parts: [{ n: { a: .004, r: .07, low: 90, high: 900 } }, { v: .5, at: .015, n: { a: .002, r: .05, low: 900, high: 3000 } }, { v: .5, ...thud(74, .07) }] },
  'step-road': { gain: .19, kinds: 4, stray: .08, parts: [{ n: { a: .003, r: .06, low: 160, high: 1500 } }, { v: .5, many: [5, .07, .5], n: { a: .001, r: .012, low: 1800, high: 6000 } }, { v: .4, ...thud(82, .06) }] },
  'step-stone': { gain: .2, kinds: 4, stray: .07, parts: [{ n: { a: .001, r: .035, low: 500, high: 3600 } }, { v: .5, ...wood(210, .04) }, { v: .3, at: .03, n: { a: .002, r: .05, low: 1200, high: 4800 } }] },
  'step-floor': { gain: .17, kinds: 4, stray: .07, parts: [{ ...thud(120, .07) }, { v: .5, n: { a: .002, r: .04, low: 300, high: 1700 } }] },
  'step-crop': { gain: .2, kinds: 4, stray: .1, parts: [{ n: { a: .02, s: .02, r: .1, low: 900, high: 5200 } }, { v: .6, many: [7, .14, .5], n: { a: .001, r: .014, low: 2000, high: 7500 } }, { v: .35, ...thud(74, .07) }] },
  'step-metal': { gain: .24, kinds: 3, stray: .05, parts: [{ ...thud(150, .1) }, { v: .3, z: { f: 480, r: .16, shape: 1, mod: 60, slide: -.2 } }, { v: .4, n: { a: .001, r: .04, low: 700, high: 4000 } }] },
  'step-wet': { gain: .2, kinds: 4, stray: .09, parts: [{ n: { a: .002, r: .05, low: 400, high: 2600 } }, { v: .5, at: .02, many: [4, .1, .5], ...drop(640, .04) }, { v: .4, ...wood(190, .04) }] },
  // the interface
  'ui-move': { gain: .07, wait: .05, parts: [{ ...wood(520, .03) }] },
  'ui-press': { gain: .16, parts: [{ ...wood(390, .05) }, { v: .6, at: .035, ...wood(585, .07) }] },
  'ui-back': { gain: .14, parts: [{ ...wood(520, .05) }, { v: .6, at: .04, ...wood(350, .07) }] },
  'ui-on': { gain: .15, parts: [{ ...wood(440, .04) }, { at: .06, v: .8, z: { f: 880, r: .12 } }] },
  'ui-off': { gain: .14, parts: [{ ...wood(440, .04) }, { at: .06, v: .8, z: { f: 440, r: .1 } }] },
  'ui-next': { gain: .09, stray: .05, wait: .05, parts: [{ ...wood(660, .035) }] },
  'ui-pause': { gain: .15, parts: [{ ...wood(300, .09) }, { v: .4, z: { f: 600, r: .2 } }] },
  'page': { gain: .2, kinds: 3, parts: [{ n: { a: .05, s: .03, r: .16, low: 700, high: 2600, to: 6200 } }, { at: .15, v: .6, n: { a: .004, r: .06, low: 1200, high: 5000 } }] },
  'goal': { gain: .15, wait: .6, parts: [{ z: { f: 587, r: .22 } }, { at: .09, v: .8, z: { f: 880, r: .4 } }] },
  'start': { gain: .3, parts: [{ ...thud(98, .5) }, { v: .5, z: { f: 294, r: .9, shape: 1 } }, { at: .12, v: .5, z: { f: 440, r: 1 } }, { at: .24, v: .5, z: { f: 587, r: 1.4 } }] },
  'interact': { gain: .1, stray: .06, wait: .12, parts: [{ ...wood(420, .05) }] },
  // words
  'cloth': { gain: .16, kinds: 2, parts: [cloth(.18)] },
  // Velaneri
  'board': { gain: .42, kinds: 2, parts: [{ ...wood(150, .16) }, { v: .7, n: { a: .04, s: .2, r: .16, low: 120, high: 900 } }, { at: .42, ...wood(105, .22) }, { at: .42, v: .5, n: { a: .002, r: .22, low: 300, high: 2600 } }] },
  'leaves': { gain: .3, kinds: 2, parts: [{ many: [34, .85, .5], n: { a: .003, r: .03, low: 1200, high: 5600 } }, { v: .6, n: { a: .1, s: .5, r: .3, low: 700, high: 3400 } }, { at: .55, v: .8, many: [12, .5, .4], ...drop(700, .05) }] },
  'tap-off': { gain: .36, parts: [{ many: [4, .8, .08], even: true, z: { f: 1240, r: .14, shape: 1, mod: 30, slide: -.4, noise: .02 } }, { at: .82, ...wood(190, .14) }, { at: .9, v: .5, many: [5, .8, .3], ...drop(900, .05), fall: .8 }] },
  'gush': { gain: .55, parts: [{ n: { a: .5, s: 1, r: 1.7, low: 110, high: 500, to: 2200 } }, { at: .3, v: .5, many: [60, 2.4, .6], ...drop(480, .06) }] },
  'boat': { gain: .3, parts: [{ many: [14, .5, .5], ...drop(620, .07) }, { v: .8, n: { a: .02, s: .05, r: .35, low: 300, high: 2400 } }] },
  'trickle': { gain: .3, parts: [{ n: { a: .4, s: .8, r: .9, low: 500, high: 1700 }, v: .5 }, { many: [32, 1.8, .5], ...drop(720, .06) }] },
  'brush': { gain: .32, kinds: 2, parts: [0, .36, .7, 1.06].map(at => ({ at, n: { a: .06, s: .08, r: .14, low: 700, high: 2300, to: 4200, grit: .02 } })) },
  // the bus
  'horn': { gain: .3, parts: [{ z: { f: 311, a: .02, s: .3, r: .08, shape: 2, cut: -900 } }, { v: .9, z: { f: 392, a: .02, s: .3, r: .08, shape: 2, cut: -900 } }] },
  'bus-pull': { gain: .5, parts: [{ n: { a: 1.4, s: 2.2, r: 1, low: 45, high: 300 } }, { v: .4, at: 2.2, z: { f: 1900, a: .5, s: .5, r: .5, shape: 1, slide: -.5, noise: .02 } }] },
  'bus-stop': { gain: .4, parts: [{ n: { a: .01, s: .15, r: .6, low: 1400, high: 7500, to: 3000 } }, { v: .7, ...thud(60, .3) }] },
  'door-open': { gain: .38, parts: [{ n: { a: .01, s: .1, r: .3, low: 1200, high: 6000 }, v: .5 }, { ...wood(170, .16) }, { at: .16, v: .7, z: { f: 420, r: .22, shape: 1, slide: -.5, mod: 22 } }, { at: .42, ...wood(120, .18) }] },
  'door-shut': { gain: .42, parts: [{ v: .6, z: { f: 300, r: .2, shape: 1, slide: .4, mod: 22 } }, { at: .3, ...thud(95, .22) }, { at: .3, v: .7, n: { a: .001, r: .1, low: 300, high: 3000 } }] },
  'bus-go': { gain: .5, parts: [{ n: { a: .5, s: 2, r: 2.8, low: 45, high: 260, to: 520 } }, { v: .5, z: { f: 48, a: .3, s: 1.4, r: 2, shape: 2, slide: .035, cut: -260 } }] },
  'jolt': { gain: .5, parts: [{ ...thud(58, .3) }, { v: .5, many: [9, .4, .5], n: { a: .001, r: .04, low: 500, high: 3800 } }, { at: .06, v: .4, ...wood(240, .1) }] },
  // the house
  'door': { gain: .4, kinds: 2, parts: [{ ...wood(330, .05) }, { at: .06, v: .55, z: { f: 210, a: .08, s: .3, r: .14, shape: 2, mod: 9, noise: .02, cut: -700, slide: .06 } }, { at: .56, ...thud(88, .2) }, { at: .56, v: .5, n: { a: .001, r: .08, low: 250, high: 1900 } }] },
  'unwrap': { gain: .3, parts: [{ ...cloth(.3) }, { at: .34, v: .8, ...cloth(.28, 2600) }, { at: .7, v: .7, n: { a: .02, r: .14, low: 900, high: 5200 } }] },
  'disc': { gain: .32, kinds: 3, wait: .04, stray: .05, parts: [{ v: .5, n: { a: .02, s: .05, r: .06, low: 260, high: 1500 } }, { at: .05, v: .5, ...wood(520, .03) }, { at: .12, ...wood(300, .08) }] },
  'lid-0': { gain: .34, parts: [{ ...wood(130, .09) }, { v: .4, n: { a: .002, r: .06, low: 200, high: 1200 } }] },
  'lid-1': { gain: .34, parts: [{ ...wood(150, .09) }, { at: .09, v: .8, ...wood(620, .05) }] },
  'lid-2': { gain: .34, parts: [{ ...wood(160, .09) }, { at: .08, v: .8, ...wood(620, .05) }, { at: .17, v: .8, ...wood(700, .05) }] },
  'lid-3': { gain: .36, parts: [{ ...wood(170, .09) }, { at: .07, v: .8, ...wood(620, .05) }, { at: .15, v: .8, ...wood(700, .05) }, { at: .23, v: .8, ...wood(830, .07) }, { at: .24, v: .5, z: { f: 1175, r: .5 } }] },
  'lid-open': { gain: .42, parts: [{ ...wood(200, .1) }, { at: .06, n: { a: .1, s: .5, r: .3, low: 160, high: 900, to: 2000 } }, { at: .12, v: .35, z: { f: 170, a: .1, s: .5, r: .2, shape: 2, slide: .06, cut: -500, mod: 7 } }, { at: .9, ...wood(140, .18) }] },
  'knock': { gain: .42, kinds: 3, stray: .02, parts: [{ ...wood(232, .1) }, { v: .8, ...thud(116, .13) }, { v: .3, n: { a: .001, r: .02, low: 700, high: 3600 } }] },
  'lamp': { gain: .32, parts: [{ n: { a: .01, s: .06, r: .1, low: 1800, high: 7000, grit: .02 } }, { at: .2, v: .9, n: { a: .06, s: .1, r: .5, low: 120, high: 1500, to: 500 } }, { at: .5, v: .5, z: { f: 1318, r: .8 } }] },
  'plate': { gain: .5, parts: [0, .21, .44, .62].map((at, k) => ({ at, v: k % 2 ? .75 : 1, z: { f: 940 + k * 14, r: .3, shape: 1, mod: 110, curve: .7, noise: .01 } })) },
  // the night
  'lantern': { gain: .3, parts: [{ v: .7, z: { f: 1650, r: .09, shape: 1, mod: 40 } }, { at: .12, n: { a: .05, s: .1, r: .4, low: 150, high: 1700, to: 600 } }, { at: .1, v: .5, z: { f: 1480, r: .1, shape: 1, mod: 40 } }] },
  'grunt': { gain: .3, kinds: 4, wait: .5, stray: .12, parts: [{ z: { f: 84, a: .02, s: .07, r: .1, shape: 2, noise: .7, curve: .7, trem: .6, every: .028, cut: -520 } }, { at: .2, v: .6, z: { f: 72, a: .02, s: .04, r: .09, shape: 2, noise: .7, trem: .6, every: .03, cut: -480 } }] },
  'squeal': { gain: .28, kinds: 3, wait: 1.4, stray: .1, parts: [{ z: { f: 620, a: .03, s: .14, r: .16, shape: 2, slide: .7, bend: -7, noise: .12, trem: .4, every: .03, cut: -1900 } }] },
  'hooves': { gain: .16, kinds: 3, wait: .09, stray: .15, parts: [{ ...thud(88, .06) }, { v: .6, n: { a: .002, r: .04, low: 200, high: 1600 } }] },
  'through': { gain: .34, kinds: 2, parts: [{ many: [16, .5, .5], n: { a: .002, r: .04, low: 700, high: 4800 } }, { v: .6, ...wood(150, .12) }] },
  // the hill: a hand on rock, and what comes back through it
  'rock-tap': { gain: .4, kinds: 3, stray: .03, parts: [{ ...wood(300, .05) }, { v: .7, n: { a: .001, r: .03, low: 700, high: 3400 } }] },
  'rock-knock': { gain: .5, kinds: 3, stray: .02, parts: [{ z: { f: 128, r: .3, slide: -.05, curve: .8, echo: .13 } }, { v: .35, z: { f: 256, r: .14, shape: 1, echo: .13 } }, { v: .25, n: { a: .002, r: .06, low: 200, high: 1100 } }] },
  'palm': { gain: .2, parts: [{ n: { a: .05, s: .1, r: .3, low: 200, high: 1500, grit: .01 } }] },
  'roots': { gain: .42, parts: [{ many: [16, 1, .4], ...wood(170, .07), v: .7 }, { n: { a: .2, s: .5, r: .5, low: 300, high: 2400 } }, { at: .1, v: .4, z: { f: 96, a: .2, s: .5, r: .3, shape: 2, mod: 5, slide: .02, cut: -400 } }] },
  // the lotus door, the chamber, the diary
  'hinge': { gain: .22, kinds: 2, stray: .03, parts: [{ z: { f: 1480, r: .07, shape: 1, mod: 60 } }, { at: .09, v: .5, z: { f: 2090, r: .12, shape: 1, mod: 30 } }, { at: .05, v: .3, n: { a: .02, r: .1, low: 2400, high: 6800, grit: .02 } }] },
  'glint': { gain: .07, kinds: 2, stray: .05, parts: [{ z: { f: 1568, r: .22 } }, { at: .09, v: .6, z: { f: 2093, r: .3 } }] },
  'needle': { gain: .16, parts: [{ many: [6, 1.4, .1], even: true, z: { f: 2600, r: .05, shape: 1, mod: 40 } }, { at: 1.5, v: .8, z: { f: 1760, r: .5 } }] },
  'grind': { gain: .6, kinds: 2, parts: [{ n: { a: .12, s: .7, r: .25, low: 55, high: 460, grit: .05 } }, { v: .5, n: { a: .1, s: .6, r: .3, low: 700, high: 2600, grit: .03 } }, { v: .5, many: [26, 1.2, .6], n: { a: .001, r: .02, low: 1400, high: 6000 } }] },
  'heave': { gain: .45, parts: [{ n: { a: .25, s: .4, r: .2, low: 60, high: 380, to: 620, grit: .05 } }, { v: .4, many: [12, .9, .5], n: { a: .001, r: .02, low: 1400, high: 6000 } }] },
  'stone-stop': { gain: .55, kinds: 2, parts: [{ ...thud(54, .4) }, { v: .6, n: { a: .001, r: .16, low: 200, high: 1500 } }, { at: .06, v: .5, many: [14, .7, .4], n: { a: .001, r: .02, low: 1600, high: 6500 } }] },
  'weight': { gain: .6, parts: [{ ...thud(46, .7) }, { at: .05, v: .6, n: { a: .02, s: .3, r: .4, low: 60, high: 420, grit: .05 } }, { at: .4, v: .7, ...thud(62, .4) }, { at: .2, v: .4, many: [24, 1.2, .5], n: { a: .001, r: .02, low: 1500, high: 6000 } }] },
  'stone-tap': { gain: .26, kinds: 3, stray: .1, parts: [{ ...wood(260, .06) }, { v: .6, n: { a: .001, r: .04, low: 600, high: 3200 } }] },
  'stone-set': { gain: .4, kinds: 2, stray: .06, parts: [{ ...thud(92, .16) }, { v: .7, n: { a: .001, r: .09, low: 300, high: 2400 } }] },
  'scrape': { gain: .36, kinds: 3, stray: .05, parts: [{ n: { a: .06, s: .35, r: .15, low: 380, high: 2400, grit: .04 } }, { v: .5, n: { a: .05, s: .3, r: .1, low: 120, high: 500, grit: .06 } }] },
  'roll': { gain: .45, parts: [{ many: [9, 1.2, .1], even: true, ...thud(110, .1) }, { v: .5, n: { a: .05, s: .9, r: .3, low: 120, high: 900, grit: .07 } }] },
  'crawl': { gain: .28, parts: [{ ...cloth(.35, 2200) }, { at: .3, v: .7, n: { a: .05, s: .2, r: .2, low: 250, high: 1600, grit: .03 } }] },
  'fold': { gain: .24, parts: [{ n: { a: .03, s: .05, r: .1, low: 1800, high: 6500 } }, { at: .34, v: .8, n: { a: .01, r: .07, low: 2200, high: 7000 } }, { at: .8, v: .9, n: { a: .08, s: .12, r: .08, low: 1500, high: 5200, grit: .02 } }] },
  'paper': { gain: .2, kinds: 3, parts: [{ n: { a: .06, s: .06, r: .16, low: 900, high: 4200, grit: .015 } }] },
  'pencil': { gain: .2, parts: [0, .3, .58, .9, 1.2, 1.56, 1.9].map((at, k) => ({ at, v: k % 2 ? .7 : 1, n: { a: .03, s: .1, r: .08, low: 1700, high: 4600, grit: .012 } })) },
  'fits': { gain: .2, parts: [{ n: { a: .02, r: .1, low: 1200, high: 4600 } }, { at: .08, v: .7, z: { f: 587, r: .3 } }, { at: .2, v: .6, z: { f: 880, r: .5 } }] },
  'meets': { gain: .12, wait: .15, parts: [{ ...wood(784, .06) }, { at: .04, v: .6, z: { f: 1175, r: .22 } }] },
  'wet-foot': { gain: .3, kinds: 3, stray: .08, parts: [{ n: { a: .004, r: .07, low: 300, high: 2200 } }, { at: .02, v: .7, many: [5, .16, .5], ...drop(760, .05) }, { v: .4, z: { f: 150, r: .08, echo: .16 } }] },
  // the films
  'sandals': { gain: .3, parts: [{ ...wood(270, .06) }, { at: .14, v: .8, ...wood(240, .06) }] },
  'crack': { gain: .6, parts: [{ n: { a: .002, s: .05, r: .7, low: 40, high: 1500, to: 200, grit: .02 } }, { v: .9, ...thud(46, .7) }, { at: .1, v: .6, many: [22, .8, .6], n: { a: .001, r: .04, low: 400, high: 3200 } }] },
  'spring': { gain: .5, parts: [{ n: { a: .2, s: .8, r: 1.6, low: 260, high: 700, to: 3000 } }, { v: .55, many: [50, 2, .6], ...drop(560, .07) }] },
  'wall': { gain: .55, parts: [{ n: { a: .06, s: .6, r: .2, low: 70, high: 600 } }, { at: .8, ...thud(52, .5) }, { at: .8, v: .5, n: { a: .002, r: .3, low: 200, high: 1500 } }] },
  'pipe': { gain: .36, kinds: 2, stray: .01, parts: [{ z: { f: 523, r: .5, shape: 1, mod: 26, curve: 1.2 } }, { v: .5, z: { f: 1396, r: .22, mod: 14 } }, { v: .5, n: { a: .001, r: .02, low: 900, high: 4600 } }] },
  'pipe-far': { gain: .2, kinds: 2, stray: .01, parts: [{ z: { f: 466, r: .5, shape: 1, mod: 26, cut: -500 } }, { v: .4, z: { f: 932, r: .2, cut: -600 } }] },
  'stone-knock': { gain: .46, kinds: 2, stray: .01, parts: [{ z: { f: 164, r: .34, slide: -.04, echo: .19 } }, { v: .4, z: { f: 330, r: .12, shape: 1, echo: .19 } }, { v: .3, n: { a: .001, r: .03, low: 500, high: 2600 } }] },
  'splash': { gain: .34, kinds: 2, parts: [{ n: { a: .01, s: .04, r: .4, low: 300, high: 3200, to: 1200 } }, { at: .08, v: .5, many: [18, .6, .5], ...drop(700, .06) }] },
  'rain': { gain: .3, parts: [{ n: { a: .4, s: 1.2, r: .8, low: 1200, high: 7000 } }, { v: .4, many: [60, 1.8, .5], n: { a: .001, r: .012, low: 2000, high: 8000 } }] },
  // small life, heard now and then
  'koel': { gain: .12, kinds: 3, stray: .05, parts: [0, .62, 1.22].map((at, k) => ({ at, v: .7 + k * .15, z: { f: 830 + k * 70, a: .04, s: .1, r: .22, slide: 1.2, bend: 1.5, curve: 1.1 } })) },
  'myna': { gain: .09, kinds: 4, stray: .1, parts: [{ many: [6, .7, .35], even: true, z: { f: 2300, a: .01, s: .02, r: .06, slide: -5, bend: 60 } }] },
  'sparrow': { gain: .07, kinds: 4, stray: .1, parts: [{ many: [5, .8, .2], even: true, z: { f: 3500, a: .008, s: .01, r: .04, slide: 9 } }] },
  'crow': { gain: .08, kinds: 3, stray: .06, parts: [0, .42].map(at => ({ at, z: { f: 560, a: .03, s: .12, r: .1, shape: 2, noise: .22, slide: -.35, cut: -1300 } })) },
  'goat': { gain: .07, kinds: 2, stray: .1, parts: [{ z: { f: 390, a: .04, s: .3, r: .2, shape: 2, trem: .7, every: .06, cut: -950 } }] },
  'cowbell': { gain: .08, kinds: 3, stray: .04, parts: [0, .31, .5].map((at, k) => ({ at, v: 1 - k * .2, z: { f: 690, r: .3, shape: 1, mod: 35, curve: .9 } })) },
  'pots': { gain: .1, kinds: 2, stray: .06, parts: [{ z: { f: 540, r: .16, shape: 1, slide: -.2 } }, { at: .18, v: .7, z: { f: 610, r: .14, shape: 1, slide: -.2 } }] },
  'owl': { gain: .12, kinds: 2, stray: .04, parts: [{ z: { f: 392, a: .05, s: .12, r: .14, slide: -.05 } }, { at: .5, v: .8, z: { f: 392, a: .05, s: .06, r: .08 } }, { at: .72, z: { f: 385, a: .06, s: .26, r: .22, slide: -.06 } }] },
  'frog': { gain: .08, kinds: 4, stray: .15, parts: [{ z: { f: 230, a: .01, s: .14, r: .05, shape: 2, trem: .95, every: .018, cut: -800 } }, { at: .3, v: .8, z: { f: 230, a: .01, s: .1, r: .05, shape: 2, trem: .95, every: .018, cut: -800 } }] },
  'dog': { gain: .07, kinds: 2, stray: .06, parts: [0, .32].map(at => ({ at, z: { f: 420, a: .01, s: .04, r: .1, shape: 2, noise: .12, slide: -1.2, cut: -700 } })) },
  'drip': { gain: .16, kinds: 4, stray: .2, parts: [{ z: { f: 900, r: .07, slide: 5, echo: .16 } }] },
  'tile': { gain: .08, kinds: 2, stray: .2, parts: [{ ...wood(480, .06) }, { at: .2, v: .5, ...wood(400, .05) }] },
  'bubbles': { gain: .12, kinds: 3, stray: .2, parts: [{ many: [7, .8, .5], ...drop(300, .1) }] },
};
// what each announced moment sounds like. A function may choose by its detail; an array plays together
export const CUES = {
  put: 'pots', gush: 'gush', boat: 'boat', scrape: 'scrape', 'stone-tap': 'stone-tap',
  'drip': 'drip',
  footstep: d => 'step-' + (d.surface || 'earth'), interact: 'interact',
  'ui-move': 'ui-move', 'ui-press': 'ui-press', 'ui-back': 'ui-back', 'ui-toggle': on => on ? 'ui-on' : 'ui-off', next: 'ui-next', pause: 'ui-pause', journal: 'page', goal: 'goal', start: 'start',
  board: 'board', leaves: 'leaves', 'tap-off': 'tap-off', water: n => n > .5 ? 'gush' : 'trickle', 'boat-return': 'boat', splash: 'splash', brush: 'brush',
  'bus-arrive': 'bus-pull', 'bus-stop': 'bus-stop', 'bus-door': how => how === 'open' ? 'door-open' : 'door-shut', 'bus-leave': 'bus-go', horn: 'horn', jolt: 'jolt',
  door: d => d === 'fork' || d === 'valley' ? 'leaves' : d === 'cave' ? 'crawl' : 'door', unwrap: 'unwrap', disc: 'disc', knock: 'knock', lid: n => 'lid-' + n, lamp: 'lamp', 'tin-plate': 'plate',
  lantern: 'lantern', grunt: 'grunt', squeal: 'squeal', hooves: 'hooves', through: 'through',
  'rock-tap': 'rock-tap', 'rock-knock': 'rock-knock', palm: 'palm', roots: 'roots',
  glint: 'glint', hint: 'ui-press', hinge: 'hinge', needle: 'needle', 'door-slide': 'grind', 'door-heave': 'heave', 'door-stop': 'stone-stop', 'door-settle': 'weight', crawl: 'crawl',
  'stone-touch': 'stone-tap', 'stone-up': 'stone-tap', 'stone-down': 'stone-set', 'stone-scrape': 'scrape', 'stone-roll': 'roll', 'wet-foot': 'wet-foot',
  fold: 'fold', paper: 'paper', 'paper-turn': 'paper', 'page-fit': 'fits', align: 'fits', mark: 'meets', pencil: 'pencil',
  sandals: 'sandals', crack: 'crack', spring: 'spring', wall: 'wall', pipe: 'pipe', 'pipe-far': 'pipe-far', 'stone-knock': 'stone-knock', rain: 'rain',
};
// moments that are a phrase of music rather than a noise
export const PHRASES = { clue: 'found', 'box-open': 'opened', chapter: 'chapter', end: 'arrived' };
// moments with nothing of their own to hear: words have voices, and a new shot changes the place around it instead
export const SILENT = ['line', 'typed', 'subtitle', 'shot', 'talk', 'bus-gone', 'voice-stop'];

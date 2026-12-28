// What each place sounds like underneath everything else, and which music belongs to it.
const drop = f => ({ f, r: .06, slide: f / 260 });
export const BEDS = {
  wind: { rms: .05, bands: [{ low: 90, high: 420, turns: 2, depth: .7, sway: .35 }, { low: 500, high: 1500, v: .25, turns: 3, depth: .85, sway: .3 }] },
  leaves: { rms: .035, bands: [{ low: 1600, high: 4600, turns: 3, depth: .85, sway: .25 }], strewn: [{ n: 60, a: { a: .003, r: .03, low: 1800, high: 6000 }, v: .5 }] },
  crickets: { rms: .03, bands: [{ low: 2800, high: 6000, v: .03 }], insects: [{ hz: 4350, chirps: 30, pulses: 3, v: .12, side: -1, skip: .1 }, { hz: 4800, chirps: 23, pulses: 4, gap: .017, v: .08, side: 1, skip: .2 }, { hz: 3900, chirps: 17, pulses: 2, gap: .03, v: .06, skip: .3 }] },
  cicadas: { rms: .022, bands: [{ low: 3600, high: 6500, v: .6, turns: 2, depth: .75 }], insects: [{ hz: 5600, chirps: 420, pulses: 1, gap: .024, v: .03, skip: .05 }] },
  stream: { rms: .06, bands: [{ low: 350, high: 1300, v: .8, turns: 3, depth: .25 }, { low: 1600, high: 4200, v: .3, turns: 4, depth: .4 }], strewn: [{ n: 210, z: drop(720), v: .22, stray: .55 }] },
  river: { secs: 18, rms: .08, bands: [{ low: 90, high: 620, v: 1, turns: 2, depth: .3 }, { low: 600, high: 2600, v: .5, turns: 3, depth: .35 }], strewn: [{ n: 150, z: drop(420), v: .2, stray: .5 }] },
  falls: { rms: .08, bands: [{ low: 140, high: 1500, turns: 2, depth: .12 }, { low: 1500, high: 6500, v: .55, turns: 3, depth: .15 }] },
  room: { rms: .02, bands: [{ low: 60, high: 260, turns: 2, depth: .3 }] },
  fire: { rms: .022, bands: [{ low: 120, high: 520, v: .5, turns: 4, depth: .6 }], strewn: [{ n: 46, a: { a: .001, r: .014, low: 1400, high: 6500 }, v: .9 }] },
  engine: { secs: 8, rms: .1, bands: [{ low: 50, high: 340, v: .9, turns: 4, depth: .25 }, { low: 700, high: 2200, v: .12, turns: 5, depth: .6 }], hum: [{ hz: 41, v: .16, wob: .35, shape: 1 }, { hz: 82, v: .06, wob: .5 }, { hz: 123, v: .03, wob: .4 }], strewn: [{ n: 26, a: { a: .001, r: .03, low: 600, high: 3400 }, v: .35 }] },
  deep: { secs: 16, rms: .06, bands: [{ low: 40, high: 210, turns: 2, depth: .5, sway: .3 }, { low: 240, high: 700, v: .3, turns: 3, depth: .8 }], hum: [{ hz: 49, v: .02, wob: 1 }, { hz: 73.5, v: .012, wob: 1.4 }], strewn: [{ n: 24, z: { f: 260, r: .13, slide: 1.1 }, v: .14 }] },
  dust: { rms: .05, bands: [{ low: 200, high: 700, turns: 2, depth: .8, sway: .5 }, { low: 1400, high: 3800, v: .3, turns: 3, depth: .9 }] },
};
// song, how loud (1 is its usual level); beds: how loud each is; life: [sound, shortest and longest wait in seconds]
const DAY = [['koel', 14, 34], ['myna', 7, 18], ['sparrow', 5, 14], ['crow', 16, 40], ['goat', 22, 55], ['cowbell', 18, 44], ['pots', 20, 50]], DARK = [['owl', 16, 38], ['frog', 6, 16], ['dog', 30, 70]];
export const PLACES = {
  // Chapter I. The tune is played on real instruments, and stays away from the waterfall: there it has to be quiet enough to notice
  busstop: { song: 'morning', level: .75, soon: true, long: 116, beds: { wind: .35, leaves: .7, stream: .3 }, life: DAY }, lane: { song: 'morning', level: .7, long: 116, beds: { wind: .3, leaves: .6 }, life: DAY },
  courtyard: { song: null, beds: { wind: .25, leaves: .45, stream: 0, falls: 0 }, life: [['sparrow', 9, 22], ['koel', 24, 50], ['crow', 26, 60]] },
  channel: { song: null, beds: { wind: .3, leaves: .7, stream: .1 }, life: [['myna', 9, 24], ['koel', 18, 44], ['sparrow', 9, 24]] }, 'channel-runs': { song: 'morning', level: .7, soon: true, long: 116, beds: { wind: .3, leaves: .7, stream: .6 }, life: DAY },
  title: { song: null, beds: { wind: .6, crickets: .55, stream: .25 }, life: [['owl', 20, 45], ['frog', 9, 22]] },
  // the village: evening replaces the birds once dusk has come; the channel is heard by how near he stands
  velaneri: { song: 'village', beds: { wind: .8, leaves: .7, cicadas: .5 }, life: DAY }, dusk: { song: 'house', level: .8, beds: { wind: .6, leaves: .5, crickets: .8 }, life: DARK },
  house: { song: 'house', beds: { room: 1, leaves: .2 }, life: [['sparrow', 9, 22], ['tile', 14, 36], ['koel', 22, 50], ['drip', 12, 30]], indoors: true }, evening: { song: 'house', level: .8, beds: { room: 1, crickets: .4 }, life: [['owl', 24, 50], ['tile', 18, 44], ['drip', 12, 30]], indoors: true },
  field: { song: 'night', beds: { wind: .6, crickets: 1, leaves: .5 }, life: DARK },
  fork: { song: 'hill', beds: { wind: .5, crickets: .6, leaves: .5 }, life: [['owl', 14, 34], ['drip', 4, 11]] },
  cave: { song: 'hill', level: .55, beds: { stream: .4, falls: .1, room: .8 }, life: [['drip', 1.6, 5], ['drip', 3, 8]], indoors: true },
  passage: { song: 'hill', level: .6, beds: { stream: .15, falls: 0, room: .9 }, life: [['drip', 2.4, 7], ['drip', 5, 14]], indoors: true },
  gallery: { song: 'hill', level: .65, beds: { stream: .2, falls: 0, room: .9 }, life: [['drip', 3, 9], ['drip', 6, 16]], indoors: true },
  divide: { song: 'hill', level: .6, beds: { stream: .3, falls: .3, room: .8 }, life: [['drip', 3, 9], ['drip', 6, 16]], indoors: true },
  pool: { song: 'river', level: .5, beds: { stream: .25, falls: 0, room: .8 }, life: [['drip', 2, 6], ['drip', 5, 14]], indoors: true },
  stand: { song: 'village', level: .8, beds: { wind: .7, leaves: .4, cicadas: .3 }, life: DAY },
  yard: { song: 'night', level: .6, beds: { wind: .5, crickets: .7, engine: .5 }, life: DARK },
  lesson: { song: 'childhood', beds: { wind: .4, leaves: .8, stream: .5 }, life: DAY },
  court: { song: 'title', level: .55, beds: { stream: .3, room: .9, engine: .4 }, life: [['drip', 3, 8]], indoors: true },
  gate: { song: null, level: 0, beds: { stream: .4, room: .8, engine: .5 }, life: [['drip', 3, 8]], indoors: true },
  village: { song: 'village', beds: { wind: .5, leaves: .6, stream: .5 }, life: DAY }, restored: { song: 'childhood', beds: { leaves: .7, stream: .6 }, life: DAY },
  meadow: { song: 'river', level: .7, beds: { wind: .4, leaves: .6, stream: .5 }, life: [['frog', 5, 12], ...DAY] },
  home: { song: 'house', level: .7, beds: { room: 1, crickets: .5, stream: .25 }, life: [['frog', 8, 20]], indoors: true },
  valley: { song: 'river', level: .85, beds: { river: 1, falls: .4, crickets: .35 }, life: [['frog', 6, 15], ['owl', 26, 60], ['drip', 5, 13]] },
};
// the films, shot by shot. A song name carries on until another one comes; null lets it fade away
export const SHOTS = {
  waterfall: { song: null, beds: {} }, // the painted opening brings its own sound
  lane: { song: 'childhood', beds: { leaves: .7, stream: .7, wind: .3 }, life: DAY }, lesson: { song: 'childhood', beds: { leaves: .6, stream: 1 }, life: DAY }, stone: { song: 'childhood', beds: { leaves: .6, stream: .5 } }, box: { song: 'childhood', beds: { room: 1 } }, staff: { song: 'childhood', beds: { leaves: .7, wind: .4 } },
  dusk: { song: 'title', level: .8, beds: { crickets: .7, stream: .4, wind: .3 }, life: [['frog', 5, 9]] }, dust: { song: 'tale', beds: { dust: 1 } }, deep: { song: 'tale', beds: { deep: 1 }, life: [['bubbles', 2, 5]] }, ask: { song: 'tale', level: .6, beds: { dust: .45 } }, stir: { song: 'tale', level: .8, beds: { deep: 1 }, life: [['bubbles', .4, 1.4]] },
  rise: { song: 'river', level: .8, beds: { stream: .6, dust: .3 } }, walk: { song: 'river', beds: { stream: .9 } }, doors: { song: 'river', beds: { stream: 1, leaves: .5 }, life: [['myna', 1, 3], ['sparrow', 1, 3]] }, dusk2: { song: 'title', level: .7, beds: { crickets: .7, stream: .4 }, life: [['frog', 3, 6]] },
  night: { song: null, beds: { room: 1, crickets: .4 } }, rains: { song: 'dry', beds: { leaves: .6 } }, drought: { song: 'dry', beds: { dust: 1 } }, map: { song: 'dry', beds: { room: 1, wind: .4 } }, forest: { song: 'dry', beds: { leaves: .7, cicadas: .6, wind: .5 } }, black: { song: null, beds: {} }, wake: { song: null, beds: { engine: 1, wind: .4 } },
  'en-rain': { song: 'house', level: .8, beds: { leaves: .8, stream: .8 }, life: [['frog', 3, 7]] }, 'en-lane': { song: 'childhood', beds: { leaves: .6, stream: 1 }, life: DAY }, 'en-house': { song: 'childhood', beds: { leaves: .7, stream: .7 }, life: DAY }, 'en-out': { song: 'title', beds: { stream: .4, crickets: .3 }, life: [['frog', 3, 8]] },
  // Amma's story
  lamp: { song: 'tale', level: .7, beds: { room: 1, fire: 1, crickets: .4 } }, wells: { song: 'tale', beds: { dust: .9 } }, sandals: { song: 'tale', beds: { dust: .9 } }, sage: { song: 'tale', beds: { wind: .6, leaves: .4 } }, kneel: { song: 'tale', level: .7, beds: { wind: .6, leaves: .5 } },
  'rise-old': { song: 'river', level: .8, beds: { stream: .8, leaves: .3 } }, promise: { song: 'river', level: .6, beds: { stream: .7 } }, steps: { song: 'river', beds: { stream: 1, leaves: .5 }, life: [['myna', 2, 4]] }, wall: { song: 'dry', beds: { wind: .7, stream: .25 } }, down: { song: 'dry', beds: { stream: .35, wind: .5 } }, last: { song: 'dry', level: .7, beds: { room: 1, fire: 1, crickets: .4 } },
};
// small sounds pinned to a moment of a film: [seconds from its first frame, announced name]. The knocks come from its data
export const FILM_CUES = { ending: [[.4, 'rain'], [10, 'boat']], opening: [[12.6, 'splash'], [23.8, 'interact'], [27.2, 'disc'], [60.8, 'crack'], [63.4, 'spring'], [95.5, 'rain'], [114.6, 'horn'], [117.7, 'jolt']], folklore: [[10.6, 'sandals'], [12.4, 'sandals'], [14.2, 'sandals'], [20.6, 'sandals'], [30.6, 'crack'], [33.4, 'spring'], [59.4, 'wall'], [66.4, 'splash']] };

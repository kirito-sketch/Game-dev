# Sound

How KONERU sounds, scene by scene, and how it is made. Status words: **built** is in the game, **planned** is only written here.

## Verdict

1. Yes. ZzFX, a small instrument maker and Kokoro cover everything the game has so far, at no cost.
2. What they do worst is real acting and real animals. The spoken lines are clear but not performed, and the birds are drawn, like the birds on screen.
3. Nothing has to be paid for. If one thing is ever paid for, make it a human Raghava.

## Voices

Until 28 December 2026 everyone talked in small notes, one for each syllable. Arun asked for them to go, so words now appear in silence, at each person's own pace (`src/sound/voices.js`). The spoken lines are unchanged.

| Who | Note | Letters a second | Wander, semitones |
|---|---|---|---|
| Vinay | 196 Hz triangle, warm | 44 | 3 |
| Kavya | 392 Hz square, softened, quick | 54 | 5 |
| Lakshmi Amma | 262 Hz triangle, slow | 34 | 2.5 |
| Dev | 165 Hz sine, easy and friendly | 42 | 3.5 |
| Suri | 131 Hz saw, softened, gruff | 40 | 2 |
| Tea seller | 220 Hz square, chatty | 50 | 4 |
| Lali | 494 Hz triangle | 56 | 6 |
| Chinna | 587 Hz sine | 60 | 7 |
| Raghava, remembered | 123 Hz triangle, unhurried | 32 | 2 |
| Vinay at eight | 440 Hz triangle | 50 | 5 |

Dev gets no odd note, no low end and no pause of his own. That is on purpose.

A feeling changes the same voice. It is read from how the line ends, or named in the line's fourth place:
`['Kavya', 'My boat!', '', 'surprised']`.

| Mood | Pitch | Pace | Loudness | End of the line |
|---|---|---|---|---|
| plain | 0 | 1 | 1 | falls 2 |
| asks | +1 | 1 | 1 | rises 5 |
| happy | +2 | 1.15 | 1.05 | rises 3 |
| sad | -2 | .72 | .75 | falls 4 |
| surprised | +4 | 1.25 | 1.15 | rises 6 |
| angry | -1 | 1.1 | 1.3 | falls 3 |

Spoken aloud, with Kokoro, only here: the opening, Amma's story, and two remembered lines in the house. **Built.** `tools/voices.py` makes them again after a change of words.

| Voice | Blend | Speed | Pitch, semitones |
|---|---|---|---|
| Vinay, telling | hm_omega .6, am_michael .4 | .9 | 0 |
| Raghava | am_onyx alone, no pitch change, echo or filter | .8 | 0 |
| Vinay at eight | hf_beta .5, af_bella .5 | .96 | +3.2 |
| Conductor | am_fenrir .7, hm_omega .3 | 1.08 | +.6 |
| Lakshmi Amma | hf_alpha .65, bf_emma .35 | .86 | -1.1 |
| The woman in the water | bf_isabella .6, hf_beta .4 | .8 | 0, with a long echo |

Do not voice the everyday dialogue. The words are still a draft, a flat computer voice wears thin over hundreds of lines, and Kokoro has no Telugu or Indian English voice.
The Hindi voices in these blends are the nearest. A Telugu speaker should check how the names are said.

## Music

One tune, which starts with the three knocks. Each place plays it in its own raga. Written as scale steps in `src/sound/music.js`. **Built.**

| Piece | Where | Raga | Tempo | Sa | Beats in the loop |
|---|---|---|---|---|---|
| title | Title, dusk in the opening | Mohanam | 66 | 220 Hz | 80 |
| childhood | Opening, with Raghava | Mohanam | 104 | 247 | 80 |
| tale | Both river stories | Hindolam | 58 | 196 | 48 |
| river | The goddess, the hidden valley | Mohanam | 76 | 220 | 80 |
| dry | The dry years, the wall | Dhanyasi | 54 | 196 | 52 |
| village | Velaneri by day | Shuddha Saveri | 90 | 220 | 96 |
| house | The house, evening in the village | Hamsadhwani | 70 | 208 | 64 |
| night | Suri's field | Dhanyasi | 84 | 185 | 64 |
| hill | The fork, the chamber under the lotus door | Revati | 50 | 185 | 40 |

Played on synth veena, flute, reed, bell, soft pads, a drone and a hand drum. Every loop ends where it starts, tails included.
**When it is heard (since 26 December 2026).** The place comes first. In play a piece comes in some 14 seconds after he arrives, stays about 46 seconds, then rests for two and a half to four minutes. The same piece carries on from one place to the next, and none is heard again before it has rested. A turn in the story may bring it back sooner. Thin, high beds (crickets, cicadas) step back, and broad, low ones (wind, water) carry the place. Steps and buttons are softer, and only every second syllable of dialogue ticks. The films and the title keep their own score. The settings are in `src/look/mixes.js`.

A second layer joins the village once the water runs, and the field while the boars are in it.
Four short phrases sit on top: a clue, the box opening, a chapter card, arriving. Pieces cross over about three seconds when the place changes.

## Places

Beds loop underneath, and small lives come and go at random. **Built.**

| Place | Beds | Now and then |
|---|---|---|
| Title | wind, crickets, water | owl, frog |
| Velaneri, day | wind, leaves, cicadas, the channel by how near he stands, the bus engine | koel, myna, sparrow, crow, goat, cowbell, pots |
| Velaneri, dusk | wind, leaves, crickets, the channel | owl, frog, a far dog |
| House | the room, leaves outside, the lamp's flame | sparrow, roof tile, drip |
| Field | crickets, wind, millet | owl, frog, dog |
| Fork | wind, crickets, leaves | owl, drip |
| Valley | river and falls by distance, crickets | frog, owl, drip |
| Under the lotus door | the stream and the falls by distance, the room, a longer echo, wet steps by the water | single drops |
| Stepwell, inside | **planned** with that scene: `deep`, `drip`, a longer echo | |

A story can ask for hush with `S.quiet` (0 to 1) and `S.silent`. The places and the music sink, and single sounds stay as loud as they were. The compass, and the meeting by the stream, use it.

## Effects

92 kinds, up to four takes each, in `src/sound/effects.js`. All ZzFX notes and shaped noise, all original settings. **Built.**

| Moment | Sounds |
|---|---|
| Interface | ui-move, ui-press, ui-back, ui-on, ui-off, ui-next, ui-pause, page, goal, start, interact |
| Feet | step-earth, step-road, step-stone, step-floor, step-crop, step-metal |
| Bus | bus-pull, horn, bus-stop, door-open, door-shut, bus-go, jolt |
| Lotus door | hinge, grind, heave, stone-stop, weight, stone-tap, stone-set, scrape, roll, needle, crawl |
| Paper | fold, paper, pencil, fits, meets |
| Footprints | wet-foot, step-wet |
| Channel puzzle | board, leaves, tap-off, gush, trickle, boat, brush |
| House and box | door, unwrap, disc, lid-open, knock, lamp, plate, cloth |
| Boars | lantern, hooves, grunt, squeal, through |
| Fork | rock-tap, rock-knock, palm, roots |
| Films | sandals, crack, spring, wall, pipe, pipe-far, stone-knock, splash, rain, bubbles |

At the fork the crack the knocking comes from is the louder one, so it can be found by ear as well as by eye. Saving is silent, because it happens all the time by itself.
**Planned**, with their scenes: danger underground, the goddess in the present day, the endings. The pieces they need are already here
(`rock-knock`, `deep`, `roots`, `spring`, the `river` tune).

## The opening, beat by beat

| Seconds | Picture | Sound |
|---|---|---|
| 0 | The tank, Raghava and the boy | childhood, birds, water. Vinay tells |
| 11 | The boat lesson | Raghava and the boy speak, a splash |
| 24 | Stone, box, staff | a disc turning, leaves |
| 32 | Dusk | the title tune, frogs |
| 40 | Dust, and under the rock | tale, dry wind, a deep hum. Raghava tells |
| 58 | The child knocks | three knocks on stone |
| 60 | She stirs and comes up | the rock cracks, water rises, the river tune |
| 75 | Door to door | water, birds |
| 91 | Bedtime | no music. Three taps on the pipe, three back |
| 95 | Rain, then none | the dry tune |
| 110 | Black | nothing but the voice |
| 114 | The bus | horn, engine, a jolt, the conductor |

## Promo, 25 seconds. Planned only

| Seconds | Picture | Sound |
|---|---|---|
| 0 | Black | three knocks. Silence. Three back |
| 3 | The paper boat goes under the road | village tune. Vinay: "He taught me how to read old stones" |
| 8 | The box, the lantern, the boars | field drum, one cut to a beat |
| 15 | The fork. A hand on the rock | everything stops. Three knocks |
| 18 | The hidden river | river tune. Raghava: "Now find out where the water came from" |
| 22 | KONERU | the sting |

The sting: three knocks, a veena going up Sa, Ga, Pa, one bell, and one drop falling into water. It is `opened` with `drip` after it.
Record it from the game. "Cinetic" was named in the brief as the editor. I have not checked what it is or its licence, so do that before using it. ffmpeg can cut this.

## How it works

- Web Audio directly. Howler plays files, and nearly all of this is made in memory. Tone.js is far bigger than the job. No runtime dependency was added.
- `synth.js` makes every sound at 32 kHz in a worker, or in short slices on the page if workers are blocked. `engine.js` plays. `index.js` listens to the game's cues and decides.
- Nothing opens until the first press or key.
- Five faders: music .62, places .8, effects 1.05, voices 1, then a limiter. Under a spoken line music drops to .36, under dialogue to .58, paused to .3.
- Same sound again: another take, a slightly different pitch, and a shortest wait before it may repeat. At most 26 at once.
- Four pieces of music are kept at a time. The next place's piece is made ahead. Voices load when their film does.
- Settings: Sound on or off (M), Music, Effects, Voices. Kept with the other settings.

Size: 35 voice files, 648 KB. Sound code, 66 KB plain or 22 KB zipped. Everything else is made while playing, so it weighs nothing to download.

## Adding a sound

1. Call `cue('name', details)` where it happens. `{ at: [x, y] }` places it in the world.
2. Add it to `EFFECTS` and `CUES` in `src/sound/effects.js`, or to `SILENT` if it should not be heard.
3. A new place needs an entry in `PLACES`, a new film shot one in `SHOTS`, a new person one in `VOICES`.

`node tests/run.mjs sound` fails if any of these is missing.

## Licences

| Verified free | Free with a credit (CC BY) | Do not use |
|---|---|---|
| ZzFX, ZzFXM, howler.js, BeepBox (MIT). jsfxr (Unlicense). Kokoro-82M (Apache 2.0) | nothing used | Pixel Plays' music, the local sound package, anything without a licence |

Licence files of ZzFX, ZzFXM and howler.js were read in their packages. Kenney's CC0 is as you gave it: its site could not be opened from here. See [CREDITS](../CREDITS.md).

## Gaps and free fixes

| Gap | Fix |
|---|---|
| Nobody has judged this by ear. It has only been measured | Arun listens, with headphones and with laptop speakers |
| Raghava's voice is steady, not moving | Record a person reading [the script](recording/OPENING-SCRIPT.md). Same file names, nothing else changes |
| Names are said slightly wrong | Spellings for the ear are in `SAY` in `tools/voices.py` |
| The veena and drum are synthetic | CC0 recordings, if one can be found and its licence checked |
| Safari and Firefox not tried | Open the game in each |

## First fifteen, by effect for effort

1. The three knocks. 2. One tune everywhere. 3. Music that makes room for words. 4. Footsteps by ground. 5. The channel, louder as he nears it.
6. A note for each person. 7. Crickets and birds. 8. Raghava's story spoken. 9. The knocking found by ear. 10. Boars. 11. The box.
12. The bus. 13. Menu clicks. 14. Falls in the valley. 15. A real voice for Raghava. All but the last are built.

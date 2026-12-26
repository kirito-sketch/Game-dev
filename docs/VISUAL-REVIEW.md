# Visual hierarchy, motion comfort and sound: audit and prototypes

December 2026. Two places only, Velaneri and the Hidden Valley. The live game is unchanged: with `#visualreview` closed, 756 frames from 21 places and 67 frames of the two films are pixel for pixel the released ones.

**Waiting for Arun's decision.** Nothing here is applied to the game until then. The numbers say what the machine did. They cannot say whether it is comfortable: that is for Arun and playtesters.

## Try it

`node tools/serve.mjs`, then open `/#visualreview`. Everything on the panel is its own switch: artwork, lighting, clearer characters, a slightly larger Vinay, dithering, moving scenery, three cameras (and the released one), three sound treatments, reduced motion, grayscale. "As released" and "Recommended" set everything at once. The review has its own shelf in the browser, so it never meets the player's journey or settings, and its files are fetched only when it is opened. `node tools/bundle.mjs --review` packs it into one file.

## 1. The reference, and what was taken from it

What makes that picture calm is not that it is empty. It is that nearly all of it agrees to be quiet.

| It does | We take | We do not take |
|---|---|---|
| Three groups of value: near-black trees, a middle, one light clearing | The same three groups, laid along our own path, bridge and door | Its forest, pool or layout |
| The smallest dark figure stands on the lightest ground | Moonlight on the bridge; the road as the lightest band in Velaneri | Its character |
| Leaves drawn as big torn-edged shapes. Detail lies on the edge between two tones, not inside them | Ground, crowns, creeper and light pools share one leafy edge | Its foliage shapes or palette |
| Water in two or three flat bands with a few strokes of light | Bands along the current, with strokes only where he crosses | |
| Dark masses in the near corners | The valley's near tamarinds are close to silhouettes | |
| Whole areas with nothing in them | Grass and flowers in chosen patches, none between | |
| One short prompt close to the figure | Ours already does this. Unchanged | |

What stays ours: the lotus door, stone slab bridge, coconut and tamarind trees, tiled roofs with a thinnai, the muggu, the culvert, dry red earth. No shape, character or layout was copied.

## 2. Visual hierarchy audit (as released)

Everything was given the same care, so nothing leads.

1. **Fine contrast everywhere.** In the valley 70% of all pixels differ clearly from a neighbour, in Velaneri 69%. Grass, bark, water, tile and stone are all equally busy.
2. **One grey.** In grayscale the valley's grass, rock, trees, bridge and Vinay sit at the same middle value. He is found by moving, not by looking.
3. **Vinay wears the background.** An olive shirt against olive grass by night, and close in value to the road by day.
4. **Every leaf is outlined.** `outline()` gave each leaf ball a light and a dark rim, so the near trees were the busiest things on the screen.
5. **The strongest contrasts are in the wrong places:** white dashes on the river, roof tiles, field furrows, the tea stall's stripes, fence rails.
6. **Dithering is only part of it.** With dithering off the valley only goes from 70% to 64%. The drawing underneath is the larger cause.

## 3. Motion comfort audit (as released)

| Found | Measured | Why it matters |
|---|---|---|
| The view goes on moving after he stops | 29 px over 0.67 s after walking, 52 px over 0.67 s after running | Movement that no key asked for. [Game Accessibility Guidelines](https://gameaccessibilityguidelines.com/?p=3281) name a difference between controller and camera movement |
| Beginning a conversation pans the view | 174 px, with him standing still | The same, at the moment he starts to read |
| The view moves whenever he does | About half of all frames in ordinary walking | The whole field slides, including the edges of vision |
| Fine texture slides at a bad speed | A run moves about 4.5 px a frame. The checker repeats every 10 px, so light and dark nearly change places each frame | Flicker at about 30 Hz over the whole picture, at a perfect 60 fps |
| Reduced motion is a hard stop, not a comfort | Easing is switched off, so the view starts and stops at once and jumps for a conversation | [WCAG 2.3.3](https://w3.org/WAI/WCAG21/Understanding/animation-from-interactions) asks for less movement, not harder movement |
| All scenery redraws together, 8 times a second, and again whenever the view has gone 12 px | Seen in the code | An uneven pulse behind an even walk |

Not at fault: no zoom, shake, bob or rotation exists. The picture is drawn on whole pixels and slid by the remainder, so nothing jitters. Clicks land where they are aimed at every size.

What research supports: the feeling of self-motion grows with [contrast and fine detail](https://ro.uow.edu.au/test2021/3195) in what slides past, and [Xbox guideline 117](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/117) treats camera movement as a cause of discomfort that players must be able to reduce. [Keren's survey of side-scrolling cameras](https://www.gamedeveloper.com/design/scroll-back-the-theory-and-practice-of-cameras-in-side-scrollers) is the source for windows that move only when pushed. What it does not settle: feeling self-motion [does not by itself make people sick](https://research.vu.nl/ws/files/118981466/Vection_does_not_necessitate_visually_induced_motion_sickness.pdf). Texture and dizziness are linked here by reasoning, not by proof.

## 4. Audio fatigue audit (as released)

| Found | Detail |
|---|---|
| Music never stops | 100% of the time in both places. The village song is 64 seconds long and comes round about 56 times an hour, the river song about 57 |
| The beds sit where the ear is most sensitive | Crickets 2.8 to 6 kHz, cicadas 3.6 to 6.5 kHz, leaves up to 4.6 kHz. Hearing is keenest at [about 2 to 5 kHz](https://www.sfu.ca/sonic-studio-webdav/cmns/Handbook5/handbook/Equal_Loudness_Contours.html) |
| One note for every syllable of dialogue | On top of music and beds |
| Small life sounds are constant | About 21 a minute in Velaneri, 14 in the valley |
| Announcing sounds are as loud as real ones | Hints, goals and menu ticks compete with footsteps and water |

Not at fault: the master limiter holds sudden peaks, voices duck the music, and each volume already has its own control.

75 seconds of each treatment, recorded in real time with the same walk and the same conversation, weighted for hearing (dB, higher is louder):

| | Existing | Ambience first | Minimal |
|---|---|---|---|
| Velaneri, average | 39.3 | 37.1 | 36.1 |
| Velaneri, 2 to 6.5 kHz | 33.2 | 30.5 | 29.6 |
| Valley, average | 41.1 | 38.3 | 36.8 |
| Valley, 2 to 6.5 kHz | 33.7 | 32.5 | 32.0 |
| Time with music, over an hour | 100% | about 20% | none until a great moment |
| Small sounds a minute, Velaneri / valley | 21 / 14 | 12 / 8 | 10 / 7 |

The recordings flatter nothing: the music in "ambience first" happens to enter during them, so an hour of play is quieter than these 75 seconds. In the valley the falls keep most of the high band, and could go lower.

## 5. The prototypes

### Artwork
Four tones of ground in large torn shapes. Grass, flowers and fallen leaves gather in patches. Crowns are a few dozen leafy clumps lit as one round thing. Rocks have three planes and one cap of moss. Tiles are one colour with broken course lines. Water lies in bands. Scenery is outlined only against open ground, or where one big thing stands in front of another.

### Lighting
Worked out once when a place is built, so it costs nothing while playing. Flat steps with leafy edges: moonlight along the path, the bridge and the door; sun on the road and on Amma's house. No bloom, blur or lens effect.

### Characters
Vinay is 10% larger, on its own switch. The shirt is lifted at night and deepened by day, the trousers go darker, the bag and strap brighter. One dark line runs round the outside only, with a little light along the top that grows as the ground gets darker. Standing still, nobody breathes. Other villagers step back a little. The stranger gets a pale border to her sari and no glow. She is not in these two places, so she is judged on the line-up sheet.

### Cameras
All three move only because he does and need no recentring. They move for a conversation only if somebody would be out of the picture or behind the words.

Real time, 1440 x 900, along the open road in Velaneri. Distances are pixels on the page.

| | Released | A. Stable | B. Wider dead zone | C. Refined follow |
|---|---|---|---|---|
| Drift after walking | 29 px, 0.67 s | none | 6 px, 0.11 s | 12 px, 0.16 s |
| Drift after running | 52 px, 0.67 s | its one move: 522 px, 1.7 s | 16 px, 0.18 s | 24 px, 0.27 s |
| How far the view travels in the same walk | 246 px | 0 | 31 px | 210 px |
| Frames in which it moves, walking | 50% | 0 | 11% | 49% |
| Short steps back and forth | none | none | none | 1 px |
| Beginning a conversation | 174 px | none | none | none |

A conversation still moves the new cameras if somebody would otherwise be hidden.

- **A. Stable.** Best for standing, talking and puzzles. When he nears the edge it moves once, for about 1.7 s, and that one move is faster and longer than anything else here. It finishes even if he has stopped.
- **B. Wider dead zone.** He moves freely in the middle. Towards the rim the view goes with him at his own pace.
- **C. Refined follow.** Closest to the released feel, with less than half of its drift.
- **Reduced motion.** Planned moves become a melt from one framing to the next. With A nothing ever scrolls.

### Sound
Same music, voices and effects. **B, ambience first:** music enters after 14 s in a new place or when the story moves on, stays 46 s, then rests 2.5 to 4 minutes, about 20% of the time. High beds drop by 35 to 84%, small sounds come about 40% less often, every second syllable sounds at half volume. **C, minimal:** no music except at a few great moments.

## 6. Results

Same place, same path, 1440 x 900. "Slow" is the processor held to a quarter of its speed.

| | Valley, released | Valley, revised | Velaneri, released | Velaneri, revised |
|---|---|---|---|---|
| Pixels that differ clearly from a neighbour | 70% | 23% | 69% | 44% |
| Flicker at one spot while running (lower is steadier) | 8.7 | 1.4 | 7.6 | 2.6 |
| Average brightness of the picture, 0 to 255 | 87 | 56 | 121 | 123 |
| Frame time, median / p95 / p99 (ms) | 16.7 / 22.4 / 22.7 | 16.7 / 20.7 / 21.2 | 16.7 / 20.2 / 21.1 | 16.6 / 19.9 / 20.6 |
| Frames over 34 ms | 0 of 218 | 0 of 217 | 0 of 217 | 0 of 217 |
| Slow: median / p95 / p99 (ms) | 16.3 / 41.6 / 43.7 | 16.3 / 34.6 / 37.0 | 16.2 / 31.9 / 34.9 | 16.4 / 28.7 / 29.8 |
| Memory after building (MB) | 27.0 | 23.1 | 20.2 | 20.9 |
| Time until the review is ready (ms, this machine) | 632 | 702 | 671 | 760 |

The valley is darker on purpose, following the reference. Velaneri keeps its daylight.

Vinay's shirt against the ground beside him, as a contrast ratio (released, revised): road 2.2, 2.5. Beside Kavya 3.2, 4.1. Bridge 1.7, 2.6. Night grass 2.1, 2.4. Moonlit grass 1.7, 1.6: no better there, where the dark outline and trousers do the work.

Download: the review adds 14 KB (compressed), fetched only when it is opened. The hooks in the game itself add 3 KB to the start.

Pictures, all from the same camera positions: `docs/review/visual/`.

### Tests

223 tests: every one passes. Nine are new. They check that the review is fetched only when asked for and never touches the player's journey or settings; that each switch changes the picture by itself and changes it back; that clicks land where aimed with every camera; that he never leaves the picture; that the view stops when he does; that the lotus door can still be solved; and that the quiet mixes stay quiet.

## 7. Recommendation

**Revised artwork, lighting on, clearer characters on, Vinay 10% larger, dithering off, camera B, sound B. For reduced motion, camera A with melts.**

B rather than A because A's single large move is the kind of thing some people will dislike, and it happens every few seconds on a long road. A is right for rooms and puzzles, so a later step could use it there. This is a judgement, not a measurement: please try A and B yourself on the Velaneri road.

## 8. Rolled out

Arun approved the recommended set on 26 December 2026. It is in the game for all six chapters and the title, on `development`. Nothing was merged to `main`.

| What | How it is now |
|---|---|
| Artwork | Every place. Trees, rock, tiles, grass, cliffs, floors and dressed stone in broad areas, no dither |
| Light | Each place has its own map, in its own file: brighter on the way, at doors, wheels and gates, darker at the rims |
| Lamps | The edge of lamplight is soft lobes instead of grain. Without that, switching dither off showed rings |
| People | Vinay a tenth larger with a clear outline, a lighter shirt in the dark. Whoever matters in a scene comes next |
| Water | Bright wherever a puzzle or a clue is read from it. The thin line to the lotus carving is clearer than it was |
| Green | The village after the rains is green again in the new style. Until then green stays scarce |
| Camera | The wide one. Reduced Motion: a still view that melts to the next, with no scrolling |
| Sound | Ambience first, everywhere. A piece carries on from place to place, and none is repeated within two and a half minutes |
| Films | Unchanged. The opening, Amma's story and the ending were compared frame by frame with the released game: 91 frames, none different |

Checked on 26 December 2026, in Chromium on a Linux container, not on a physical device:

| Check | Result |
|---|---|
| Regression | 226 tests, all passing |
| Frame rate at 1440 x 900 | 60.0 fps in all 17 places measured, 95th percentile gap 16.8 ms or less |
| Our own work in a frame | Median 0.9 to 3.2 ms, 95th percentile 2.8 to 5.6 ms |
| Memory | 18.6 MB, and 18.7 MB after thirty trips between two places |
| Download before play | 793 KB |

This is the Classic Edition from here on. See `docs/illustrated/`.

The older look stays in the code, because the films are drawn in it and `#visualreview` compares against it.

The plan that was followed:

| Step | What | Check |
|---|---|---|
| 1 | Move the approved camera, characters and sound into the game for every chapter. Small and shared by all places | Full tests, then playtest |
| 2 | Shared painting (trees, rock, tile, water, edges) for every place, each one looked at | Stills, colour and grayscale |
| 3 | Velaneri at dusk, after the water, and after the rains. Green stays scarce until the end | Arun |
| 4 | Chapter II: house, field at night, fork, cave | Arun |
| 5 | Chapter III: passage, gallery, channel, pool. Water must stay the clearest thing, since the puzzles are read from it | Arun, and first-time players |
| 6 | Chapters IV and V: stand, yard, court, gate. A guard's torch must stay unmistakable | Arun |
| 7 | Chapter VI and the title. The films stay as they are | Arun |

Each place needs its own light map and one look at its value plan. The old look can be removed only after step 7.

## 9. Limits

- Measured in headless Chromium on a 4-core cloud machine without a graphics card. No physical laptop, phone or monitor was tested.
- The films were recorded at 25 frames a second in real time. They show timing and composition, not 60 fps smoothness. Judge motion in the review itself.
- Nobody has yet played these. Comfort is an open question until somebody does.
- Phones keep working but were not part of this.

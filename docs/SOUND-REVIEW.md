# Movement, the bus, the longer opening and sound: review notes

Status: approved by Arun, 24 December 2026. New opening lines are still a working draft. The checks below measured the sound and did not judge it by ear. They ran in a cloud browser, not on a physical device.

## Evidence

- [The opening, the village and the house, one take, with sound](review/sound/journey.mp4)
- [The evening, Amma's story, the field, the fork and the river, one take, with sound](review/sound/evening.mp4)
- Stills: [getting down from the bus](review/sound/bus.png), [the longer opening](review/sound/opening.png)
- [How the sound works](AUDIO.md), [credits](../CREDITS.md)

Recorded in real time in a cloud browser at 1280 x 720. That machine has no graphics card, so the recording is less smooth than the game.

## The jitter

**Cause.** The camera moved by whole game pixels, which is three or four screen pixels at a time, while Vinay moved by his own whole pixels. The two took turns, so he trembled against the ground.

**Fix.** The world is still drawn on whole pixels, then the picture slides by the remaining fraction. Vinay and the bus are drawn on surfaces of their own and laid over at their exact place. The pixels keep their shape. Only their position is finer.

**Measured.** Walking, running and diagonally, at three desktop sizes: from one frame to the next, neither the world nor Vinay is ever more than two screen pixels away from the usual step. It is now a test.

## The bus

- Rebuilt to a man's size: a door he fits through, a floor at step height, windows at sitting height, passengers inside.
- It slows evenly, rocks once on its springs, and the door folds open.
- Vinay comes along to the door, takes the rail, goes down two steps, then to the ground, and walks clear before the bus leaves.
- It stops further along the road, so Kavya no longer stands in front of the door.
- About eight and a half seconds from the chapter card until the player has control. It was under eight.

## The opening

131 seconds. It was 54. Skippable and pausable as before, and still pictures with reduced motion.

1. Playing at the tank with Raghava until the light goes. The boat lesson, the stones, the box.
2. At dusk he tells the story: dust, a goddess asleep under the rock, a child who knocks three times and waits, and the river that walked behind her from door to door.
3. Bedtime, and the three knocks on the pipe.
4. The dry years, the map, the forest. Black. "He never came back."
5. The conductor shouts. Vinay wakes on the bus, reads Amma's message, and gets down.

Raghava's story is his own version for a child. Amma's later one, of the king and the banyan, tells more, and the two do not contradict each other.

## Sound, scene by scene

| Scene | Music | Places | Effects and voices |
|---|---|---|---|
| Title | the main tune | wind, crickets, water, an owl | menu |
| Opening | childhood, tale, river, dry | tank, dust, deep rock, rain, the bus | knocks, splash, crack, horn. 20 spoken lines |
| Velaneri | village, fuller once the water runs | birds, goat, cowbell, leaves, the channel by distance | bus, footsteps, the whole water puzzle, six people's voices |
| House and box | house | the room, roof tiles, a drip, the lamp | door, diary, cloth, discs, lid, knocks, plate. Two of Raghava's lines spoken |
| Evening | house, quieter | crickets, owl, a far dog | the well |
| Amma's story | tale, river, dry | lamp, dust, hill, water | sandals, crack, spring, wall. 12 spoken lines |
| Suri's field | night, with a drum while the boars are in | crickets, millet | lantern, hooves, grunts, squeal, crop underfoot |
| The fork | hill, very sparse | wind, drips | knocking that is louder at the right crack, taps, roots |
| Hidden valley | river | river and falls by distance, frogs | footsteps on stone |
| Everywhere | crossing over between scenes | | menus, pages, objectives, chapter cards, pause |

Added to the download: 624 KB of voices and 22 KB of code, zipped. Music, places and effects are made in the browser.

## Not done, and why

- **Kenney packs.** The site could not be reached from the build machine. Nothing turned out to need them.
- **Howler, jsfxr, ZzFXM, BeepBox.** Not used. Reasons in [CREDITS](../CREDITS.md).
- **Judging by ear.** I can measure level, pitch, clicks and timing, not whether it is beautiful. Balance and taste are Arun's.
- **Stepwell, compass, danger underground, endings.** Those scenes do not exist yet.
- **Safari, Firefox, real devices.** Not tried.
- **The promo.** Planned in AUDIO.md, not made.

## Tests

`node tests/run.mjs`: 79 passed, 0 failed, in Chromium. New ones cover:

- Even movement of the world and Vinay at three desktop sizes.
- The bus: he fits the door, stands on every step, never drops, nothing blank.
- Every cue, place, film shot and person has a sound, and no two people sound the same.
- 99 sounds: no click where a loop repeats, nothing clipped, nothing empty.
- Nothing opens before the first press. Music steps back for talk. Mute and faders survive a reload, and the faders can be seen.
- Music and places play in every scene, all 34 spoken lines load, and every other test now also fails if a sound was missing.

`node tests/perf.mjs`, laptop size: about 60 frames a second in every scene and in the opening. The longest single wait was 67 ms, on the title while the village was being built behind it.

Three faults were found and fixed on the way: a rare stop on the title screen (a bat with no wing picture), faders that could not be seen, and a bus drawn with no width.

Tests are not visual approval, and they cannot hear.

## For Arun

1. Is the movement right on your screen?
2. Does getting down from the bus look natural?
3. The opening's length, and Raghava's story.
4. The voices, Raghava's most of all. After Arun's review his was replaced with one natural deep voice, with no pitch change or effects. Would you rather record a person?
5. Music against effects. The faders in Settings show which way to lean.

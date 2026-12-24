# The opening and Grandfather's House: review notes

Status: ready for Arun's review. The words outside the brief are a working draft. No physical device has been tested. Level 3 and the forest level have not been started.

## Evidence

- [The whole journey so far, one take](review/opening/journey.mp4): title, opening, village, Dev, house, box and well, played with real mouse and key events and no cuts
- [The same journey in an upright phone layout](review/opening/journey-phone.mp4), played with touch events
- [Closing and coming back](review/opening/saves.mp4): in the village, in the house with the box half solved, and with a save from the first build
- Stills: [title](review/opening/title.png), [title on a phone](review/opening/title-phone.png), [frames from the opening](review/opening/film.png), [the opening on a phone](review/opening/film-phone.png), [Dev](review/opening/dev.png), [the house](review/opening/house.png), [the box](review/opening/box.png), [the diary](review/opening/journal.png), [phone sideways](review/opening/house-landscape.png)
- [English recording script](recording/OPENING-SCRIPT.md), [timed cues](recording/opening-cues.json) and [subtitle file](recording/opening.srt)

Recordings are real time, without sound, made in a cloud browser. The phone layout is emulated.

## What is new

**Title.** A stepped tank at sunset, a banyan, fireflies, a lamp on the steps and a paper boat on the last of the water. New Journey, Continue (only with a save), Settings, Credits. New Journey asks before replacing a save.

**Opening.** 54 seconds, twelve shots (now 131 seconds, see [the later notes](SOUND-REVIEW.md)), all drawn live by the game's renderer. It can be skipped, paused, and watched again from Settings without touching the save. With reduced motion each shot is a still picture with the same words at the same times. The village is built behind the film, so the bus arrives without a loading screen. The film is framed closer than play so that hands and faces can be read.

**Learning to play.** One small line at a time, worded for whatever the player last used, keyboard or touch. Each disappears for good once done. Order: walk, talk, look, use, run, diary. Nothing waits for them, and Settings turns them off. Kavya waves until Vinay comes over.

**Velaneri.** The new reunion and objective. Someone who goes straight to the board meets Kavya first, then the board turns. The channel now lies empty for a moment before the water comes back, and nobody speaks until it has run its length. The exact lines from the brief are in place.

**Dev.** Walks in from the road with a can after the survey cuts are found. His explanation is reasonable. If Vinay then asks Kavya about it, the diary will hold a second fact that does not quite fit. Nothing in the music, face or labels comments on him.

**Grandfather's House.** Desk, photographs, brass lamp, bookshelf, trunk, bamboo staffs, water pipe, Vinay's old room, the hole in the roof, and a window on the lane. Amma found the diary under the broken tiles. Every object can be looked at, in any order.

**The box.** Three discs with six carvings each, and a line of water running left to right. The diary says: first the boat, then the fork, then check my work. "My work" is the three cuts from the village. Trying the lid says how many pegs drop, so it can also be worked out by feel. Once the discs are right the lid still needs the three taps Vinay and Raghava used at bedtime, which the opening shows and the pipe recalls. Nothing can be failed or lost, and Vinay offers a thought when he puts it down after three, six and nine tries. Inside is half a survey map marking the old well. The compass is not in the box; Vinay notices that it is gone.

**Diary.** The journal. It does not exist until Vinay is given it, and then already holds what he found in the village.

**Going between scenes.** Through doors, with a short fade. Each scene keeps its own state. Progress is saved after every change and when the page is closed. If the next place is not built yet, a small paper boat card shows until it is, and no longer.

**The end of this phase.** The objective is "Go to the old well". Listening at the well gives three lines and a card saying the story stops there for now. This is a placeholder ending, not the start of Level 3.

## Tests

`node tests/run.mjs`: 46 passed, 0 failed, in Chromium.

Two of the 29 earlier tests had to change because the story did. The puzzle test used to end at the hill trail; it now ends when Amma asks Vinay in, and new tests carry on from there. A first-build save that stopped at the hill trail now picks up at Amma. Others only gained the reunion first, a longer wait for the slower reversal, or the "Begin again?" question. No check was removed.

New: title, film timing and words, pause, skip, replay, reduced motion, hints, Dev, house collisions and reach, blank pixels in the house in five window shapes, the box with wrong tries, the diary, every story step saved and restored, damaged saves, interface fit in eleven window shapes, and a word check for spoilers.

Automated tests are not visual approval.

## Performance

Headless Chromium in a cloud container. Slowing its CPU four times is only a rough stand-in for a phone.

| | Laptop, Velaneri as approved | Laptop now | Slowed phone layout, as approved | Slowed phone layout now |
|---|---|---|---|---|
| Frame rate, bus arrival | 60 | 60 | 51 | 50 to 53 |
| Frame rate, running | 60 | 60 | 58 to 59 | 55 to 57 |
| Work per frame running, median / p95 | 1.5 / 5.7 ms | 1.7 / 6.8 ms | 7 / 26 ms | 7 / 28 to 32 ms |
| Village playable after | 0.42 s | 0.55 s | 1.5 s | 1.7 to 2.3 s |
| Title ready after | | 0.31 s | | 0.8 s |
| Frame rate, title and opening | | 60 | | 56 to 60 |
| Frame rate, house | | 60 | | 59 to 60 |
| Download, uncompressed | 170 KB | 307 KB | 170 KB | 307 KB |
| JS heap | 26 to 28 MB | 25 MB in the village, 69 MB after everything | 25 to 30 MB | 30 MB, 36 MB after everything |

The laptop holds 60 everywhere. On the slowed phone the village is a little slower than the approved build, both running and to load, and the arrival is about the same. The bus shadow, layer copying, outlines and prompt were made cheaper, which won back some of what the larger game had cost, not all of it.

From the opening to the village: played straight through on the slowed phone, no frame took longer than 90 ms at the join. Two waits remain there. Pressing New Journey a second or two after the page opens holds the film's first picture for about 1.6 s, and skipping early or stepping through a door before the next place is built takes up to about 3 s on the slowed phone and 1 s on the laptop, fades included. If the wait is long enough to notice, the boat card covers it.

## Known limits

- No physical phone or tablet, Safari or Firefox has been tried.
- On the slowed phone the bus arrival still drops frames, and running is slightly slower than in the approved build. The main cause is the scenery redraw eight times a second landing on the same frame as the bus.
- Silent, as asked. `src/audio.js` announces every cue, including the pipe knocks.
- The lamp lights, stays lit and is remembered. Amma's story of the king and the banyan is only promised.
- Reloading during the water sequence skips to its result, as before.

## For Arun and ChatGPT

1. Is the opening's closer framing right?
2. The Telugu lettering is traced from an open font and should be checked by a Telugu reader.
3. Drafted lines to rewrite or approve: Dev after his three given lines, everything in the house, the diary entries and the hints.
4. Is the three-tap ending of the box clear enough without being told?

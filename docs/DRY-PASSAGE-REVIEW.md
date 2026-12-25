# Review notes: the Dry Passage

Chapter III as far as "You worked it out." On `development` only, waiting for Arun. Tests passing is not visual approval.

## Watch

- [From the stranger's first line to the last, in one take, real time, with sound](review/passage/scene.mp4) (2 min 11 s)
- [The three kinds of water, a fall between two levels, sealed boards and bars](review/passage/water-kinds.mp4)
- [Her manner before and after, side by side, the same keys pressed](review/passage/companion-before-after.mp4) (no sound)

## Play

Finish Chapter II, or press Continue on a save that has. `#riverlab` is a new test room for the kinds of water.

## What was built

1. **The conversation** follows on from Chapter II with no card between. She is "Stranger" until she says "You can call me Nerali." The words are in `src/data/cave-dialogue.js`.
2. **Older saves** that ended Chapter II open in the chamber with "Go back to the stranger". She says "Oh, you're back. It's still badly folded." and goes on. Nothing already heard is repeated.
3. **The Dry Passage**: `src/scenes/passage.js`, words in `src/data/passage-dialogue.js`.
4. **The puzzle**: she stops where her water ends. The channel, the stain on the stone, the marks on the wall and the carving can each be read, in any order and again. The first use of the wheel only looks at it. The second turns it.
5. **Going between places** with her. She arrives with him if she was near, up to six seconds later if she was not. At the door to the valley she stays, says why once, and is there when he returns.

## Help

| Step | What happens |
|---|---|
| 1 | The stain on the dry channel catches the light |
| 2 | Nerali looks along the dry channel |
| 3 | Vinay remarks on the water in the carving |
| 4 | The wheel is marked |

H asks for the next. With Show Hints off none of it happens, not even her look. Nothing depends on sound: the drip behind the gate is also seen to fall.

## Checked

- All 176 tests pass, the earlier ones among them. New ones are in `tests/passage.mjs`.
- Old saves: finished Chapter II, stopped half way through the conversation, damaged records of where she is.
- Closed and opened again at nine moments of the passage, twice in each. All could be finished.
- Every setting of every gate in `#waterlab`, `#riverlab`, `#togetherlab` and the passage, from every place he can reach: there is always a way back to the start.
- Two pretend players finish the whole game, one with keys and one with the mouse.

Two faults were found by this work and mended: open bars stopped water when the gate stood at "shut" (they now never do), and the single-file build left out some names, which broke the passage in that build only.

## Speed

Chromium, 1440 x 900, on a shared machine, 25 December 2026. *Work* is our own time in a frame of 16.7 ms.

| Place | Frames a second | Work, usual | Work, 95 in 100 |
|---|---|---|---|
| Village, running, before | 60.0 | 1.1 ms | 5.0 ms |
| Village, running, now | 60.0 | 1.2 ms | 5.1 ms |
| Chamber, with her | 60.0 | 1.8 ms | 4.1 ms |
| Passage, dry | 60.0 | 1.7 ms | 4.5 ms |
| Passage, water running | 60.0 | 1.7 ms | 4.0 ms |
| `#riverlab` | 60.0 | 3.6 ms | 6.0 ms |

Thirty times between the chamber and the passage: memory in use went from 15.4 to 15.6 MB. The village uses 37.8 MB where it used 33.5, read once each and before any tidying by the browser. The first download is 726 KB, up from 632, because the new place and her rules now belong to the game.

## Limits

- Nothing was tried on a real laptop, phone or tablet, or in Safari or Firefox.
- Nobody has judged the sound by ear.
- She stays at the valley door. The valley's river is not yet water that she can follow.
- The two levels are a rule and a picture. Vinay does not climb between them, and water never rises from the lower.
- Deep water and currents are only in `#riverlab`. The passage has shallow water alone.
- If a current reaches him while he stands in it he is set on the nearest bank. It is quick and plain, with no animation.
- Two arches in the passage lead to later places. The way on is closed for now.

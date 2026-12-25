# Guidance and play: review notes

For Arun, and for ChatGPT as director. On `development` only. The live site has not been touched. Chapter III has not been started.

## What to look at

| | |
|---|---|
| [The audit](GAMEPLAY-AUDIT.md) | Every step and clue in tables, 21 faults and what was done, how help works |
| [full.mp4](review/guidance/full.mp4) | The whole game in one take, New Game to the last line, with sound |
| [stuck.mp4](review/guidance/stuck.mp4) | Skips the opening, ignores Kavya, asks the wrong person, wanders. Help arrives |
| [hints.mp4](review/guidance/hints.mp4) | The four steps, asked for with H, at the knocking rock. Then a wrong crack |
| [people.mp4](review/guidance/people.mp4) | Kavya and Amma before, during and after the water |

In all four recordings a script presses the keys. The full take was made just before one small change: the Diary button inside the box said "Close it" while the diary was open, and now always says "Diary".

## Tests

- 123 passed, none failed: 95 that existed before and 28 new. Two old ones were changed on purpose. The boars test now demands that boars never leave by themselves. The reversal test now demands that nothing is skipped.
- The 28 are pretend players: the whole game with only the keyboard, and with only the mouse. All 39 steps left alone until help arrives. Hints off. The wrong person. Wrong answers. Puzzles out of order. Keys held down. No sound, no motion. The window closed in the middle of ten different discoveries.
- The whole game by keys and by clicks, and most of the talking, use real input. Some of the smaller tests start from a saved step or call an action directly, because walking there first would test something else.
- **These are not people.** Nobody new has played it. No physical device, Safari or Firefox has been tested. I have not judged the sound by ear.

## Performance

Chromium, 1440 x 900, one after the other on the same machine.

| | Before | Now |
|---|---|---|
| Village, running | 60 fps, work 0.9 ms, p95 4.1 | 60 fps, work 1.0 ms, p95 4.3 |
| Field, with boars | 60 fps, 1.6 / 3.9 | 60 fps, 1.6 / 3.8 |
| The fork | 60 fps, 1.7 / 4.0 | 60 fps, 1.6 / 3.9 |
| The valley | 60 fps, 1.6 / 3.9 | 60 fps, 1.6 / 3.8 |
| First playable | 415 ms | 418 ms |
| Download | 591 KB | 625 KB |
| Memory after twelve trips, cave and valley | 10.8 MB | 10.9 MB, level from the third trip |

## Your call

1. **The new lines.** All short, all drafts. Help is in `src/data/guidance.js`, people in each scene's dialogue file.
2. **Suri's help.** Boars no longer leave by themselves. After he has been asked twice, or the player has been at it for two minutes, *Ask Suri to lend a hand* appears. He bangs a plate and the boars drift out. It never starts unless the player chooses it.
3. **The waits.** 20, 45, 75 and 110 seconds. My judgement, not measured on anybody.
4. **The question mark** beside the journal. It is the only new thing on the screen, and it goes when hints are off.

## Known limits

- The boars are the part I am least sure of. Watch somebody new try the last one.
- Help says the same words each time a step is asked for. Reaching step four and asking again repeats step four.
- Reading only the objective is enough to get through most errands. That was so before.

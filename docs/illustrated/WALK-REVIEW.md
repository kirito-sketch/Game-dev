# The painted walk, south-east, tried in the game

26 December 2026, third strip. **Approved by Arun the same day, as the standard for the other directions.** It is not in ordinary play yet: with one direction painted, his walk would change its look each time he turned. The ordinary game still moves the approved picture by code. The painted steps are only in `#steps`: `node tools/serve.mjs`, then `http://127.0.0.1:5173/#steps`. The first two buttons change between the two walks, and between full and quarter speed. He is never mirrored: going any way but south-east he keeps the walk the game has.

**Nothing has to be made again.** Frame 5 could be a little better.

## Measured

In pixels of the picture. The standing foot is counted from its landing, against the ground:

| | After one frame | Two | Three |
|---|---|---|---|
| Frames 1 to 4, across | 0.3 | 0.5 | 0.8 |
| Frames 5 to 8, first strip | 2.3 | 0.0 | 2.3 |
| Frames 5 to 8, second strip | 0.3 | 0.5 | 6.8 |
| Frames 5 to 8, third strip | 0.3 | 0.5 | **0.2** |
| Both halves, third strip, down | 0.4 | 1.7 | 2.1 |

| | Frames 1 to 4 | Frames 5 to 8 |
|---|---|---|
| Head, up from where he lands | 0, 1, 1, 2 | 0, 1, 1, 2 |
| From the back of one boot to the front of the other | 20, 16, 11, 13 | **26**, 17, 14, 13 |

- **From 8 to 1:** his head drops 2, as it does from 4 to 5. The near foot comes down 2 pixels ahead of where it hung, as the far foot does on the other side. Arms and bag lead on.
- **Legs:** they take turns. No frame repeats the legs of another.

## What is left

- **Frame 5.** The back foot is 6 pixels further back than where it stood in frame 4, so that step is wider than the other. It shows at quarter speed and hardly at full speed.
- **Near arm.** The same in 5 and 6, then it drops at once in 7.
- **Down the picture.** The standing foot sinks 2 pixels over each step instead of staying put. Both halves do it alike. It comes from the first brief.

None of these is a reason to wait. If frame 5 is ever painted again, the back foot should come in towards him by about a quarter of the distance between the feet, toe still on the ground.

## What was done to it

- Frames 1 to 7 are the ones from the second strip, not one pixel changed. Of those, 1 to 4 and 6 are still the first strip's.
- Frame 8 is cut from the third strip with `tools/steps.py`, in the colours 5 and 7 were given, and raised by 1 so that his head is as high as in frame 4.
- Before that: 1 and 5 down by 1, 4 up by 1, 7 forward by 1. Only whole frames were moved, and nothing was painted.

The strips as they came are in `assets/illustrated/incoming/`. Next is north-west: see [BATCH-1.md](BATCH-1.md).

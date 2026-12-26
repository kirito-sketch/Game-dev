# The painted walk, south-east, tried in the game

26 December 2026, second strip. **Not in the game yet.** The ordinary game still moves the approved picture by code. The painted steps are only in `#steps`: `node tools/serve.mjs`, then `http://127.0.0.1:5173/#steps`. The first two buttons change between the two walks, and between full and quarter speed. He is never mirrored: going any way but south-east he keeps the walk the game has.

**The limp is gone. Frame 8 has to be made once more**, and the back foot of frame 5 could be better.

## The second strip, frame by frame

| Frame | Legs | Arms | Verdict |
|---|---|---|---|
| 1 to 4 | As approved, the same to the pixel | | Kept |
| 5 | The far foot lands, dark and behind, as asked. The back foot is about 6 pixels further back than where it stood in frame 4 | Near arm forward | Good enough. Better with a shorter step |
| 6 | As approved, the same to the pixel | | Kept |
| 7 | The far leg stands, the near knee comes through in front | Near arm down | Good |
| 8 | The right legs, but the step is far too wide. It looks like a second landing, and the foot he stands on jumps back 6 pixels in one frame | Near arm back, far arm forward: right | **Again** |

## Measured

The standing foot against the ground, in pixels of the picture, counted from the landing:

| | After one frame | Two | Three |
|---|---|---|---|
| Frames 1 to 4, across | 0.3 | 0.5 | 0.8 |
| Frames 5 to 8, first strip | 2.3 | 0.0 | 2.3 |
| Frames 5 to 8, second strip | 0.3 | 0.5 | **6.8** |
| Frames 5 to 8, second strip, down | 0.4 | 1.7 | 0.1 |

- **Legs:** they take turns. No frame repeats the legs of another.
- **Arms:** they go against the legs all the way round. The near arm is the same in 5 and 6, then drops at once in 7.
- **Bag:** the same hip in all eight, within about 2 pixels across. It hangs a little lower in 5 for one frame.
- **From 8 to 1:** the leg and the arms lead on rightly, and the near foot comes down where frame 1 has it. The back foot moves 2 pixels forward and lifts, which is right for a foot leaving the ground. What shows is the wide step before it, and his head dropping 4 pixels as he lands (2 on the other side).

## What was done to it

- Frames 1 to 4 and 6 are the ones from the first strip, not one pixel changed.
- 5, 7 and 8 are cut from the large picture with `tools/steps.py`. The small strip that came with it has purple edges on those three, so it is not used.
- Their colours are brought to the approved picture, as before. They came a little more orange than the others.
- Whole frames moved: 5 down by 1; 7 and 8 forward by 1; 8 up by 3, because it was painted 3 lower than the rest. No leg was moved and nothing was painted.
- The lantern follows the far hand, which can now be seen in 7 and 8.

## To ask for

Give the painter `assets/illustrated/incoming/vinay-walk-se-v2.png`.

> Redraw this 8-frame walking strip. Keep frames 1 to 7 exactly as they are. Replace only frame 8, in the same style, size, spacing and flat magenta background (#ff00ff).
>
> Frame 8 is the moment BEFORE the near foot lands, not the landing. Use the pose of frame 4 with the legs exchanged. The far leg, dark and partly hidden, stands upright and almost straight, its foot flat on the ground directly below his hips. The near leg, lit and in front, has its knee lifted forward and its foot hanging well off the ground, close to the standing leg. The feet are close together. This is not a long step.
>
> Keep the arms of the present frame 8: near arm going back behind the bag, far arm a little forward. His head is as high as in frame 4. Same head, hair, face, shirt and bag.

Worth asking for at the same time, if the painter can do it safely: in frame 5, bring the back foot in towards him by about a quarter of the distance between the feet, toe still on the ground.

No other direction should be made until this one walks well.

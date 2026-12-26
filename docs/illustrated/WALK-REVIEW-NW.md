# The painted walk, north-west, first strip

**Closed.** The second strip is in the game: its small faults (the colour of one arm in three frames, the size of his head) are put right in `tools/art.py`, as Arun asked. What follows is the review of the first strip.

26 December 2026. **Not approved. Three frames have to be made again, and an arm in two more.** It can be seen in `#steps` with the approved south-east walk. South-west and north-east are those two in a mirror.

He looks right from behind: same boy, clothes, bag and size as the front. The legs do not take turns.

## Frame by frame

Going north-west, "in front" is up and to the left in the picture. The near leg is lit, the far leg is dark.

| Frame | Should be | Is | Verdict |
|---|---|---|---|
| 1 | Near foot lands in front | The **far** foot is in front: the legs of frame 5. The near arm is forward too | **Again** |
| 2 | Near leg stands, far foot lifts behind | That. The near arm is still forward | Legs good, **arm again** |
| 3 | Legs pass, near leg stands | That | Good |
| 4 | Near leg stands, far knee in front | The **far** leg stands, near knee in front: the legs of frame 8 | **Again** |
| 5 | Far foot lands in front | That | Good |
| 6 | Far leg stands, near foot lifts behind | The near leg still stands | Not used: frame 7 takes its place |
| 7 | Far leg stands, near leg passes | The far foot stands in front, the near heel lifts behind: what frame 6 should be | **Moves to 6. A new 7 is needed** |
| 8 | Far leg stands, near knee in front | That. The near arm is forward and should be going back | Legs good, **arm again** |

## Measured

- **Legs:** frames 1 and 5 are 54 apart and frames 4 and 8 are 66, where two different steps are over 100. So the far foot lands twice and the near foot never lands in front.
- **Foot sliding:** the lowest foot should go 2.7 pixels to the right in each frame until the other lands. From 1 to 2 it jumps 6 to the left, and from 6 to 7 it goes 4 to the left. From 2 to 3 it lags by 2.7, from 5 to 6 by 3.7. Moving whole frames cannot mend this: the feet belong to the wrong legs.
- **Arms:** the near arm goes from forward to straight down and never back. It swings twice in a step where it should swing once.
- **Head:** level. After moving whole frames it goes 0, 1, 1, 2, 0, 1, 1, 2, as in the approved walk.
- **Bag:** on the same hip in all eight, within a pixel or two. The far arm covers it in 4, 5 and 8.

## What was done to it

Cut, coloured and set on the ground as the south-east strip was. Whole frames moved up or down only: 1 down by 2, 5 down by 1, and 4, 7 and 8 up by 1. Nothing was painted.

## Stopping and turning

- Turns are clean in all four directions: the step goes on where it was, and the lantern changes sides with him.
- **As he stops he gets a little smaller.** His hair is 22 to 24 pixels wide in both painted walks, and 20 or 21 in the standing pictures. The south-east walk does this too, and I did not say so before. New standing pictures painted at the size of the walk would cure it. Making the walk smaller would not: his height is already the same.
- He holds his last step for about a tenth of a second before he stands. That can be put right in code once the pictures are there.

## To ask for

Give the painter `assets/illustrated/incoming/vinay-walk-nw.png` and `assets/illustrated/incoming/vinay-walk-se-v3.png`.

> Redraw this 8-frame walking strip of the boy seen from behind, walking up and to the left. Keep frames 3, 5 and 6 exactly as they are. Change only frames 1, 2, 4, 7 and 8, in the same style, size, spacing and flat magenta background (#ff00ff).
>
> His LIT leg is the one nearer to us, on the left of his body. His DARK leg is the farther one, on the right of his body under the bag. "In front" means towards the left edge of the picture. "Behind" means towards the right edge.
>
> Frame 1, new legs and arms: the opposite of frame 5. The LIT leg reaches out in front, its boot flat on the ground at the LEFT, toe pointing left. The DARK leg trails behind, its boot at the RIGHT, only the toe on the ground. The lit leg must not be the one at the right. Both soles are at about the same height in the picture. The step is short: about a third of his height from boot to boot. The near arm, on the left, swings back: its hand is beside his hip, over the trousers, not out to the left.
>
> Frame 2, legs unchanged. Only the near arm changes: its hand hangs beside the hip, slightly behind, not out to the left.
>
> Frame 4, new legs: the opposite of frame 8. The LIT leg stands straight under him, its boot flat on the ground, fully seen. The DARK knee is lifted in front, so that only a dark knee and shin show at the left of the lit leg, the boot well off the ground. Arms unchanged.
>
> Frame 7, new legs: the DARK leg stands straight under him, its boot flat on the ground. The LIT leg swings past in front of it and covers most of it, the knee bent, the boot just off the ground beside the standing ankle. Near arm straight down.
>
> Frame 8, legs unchanged. Only the near arm changes: straight down, starting to go back, not out to the left.
>
> Check before finishing: the lit boot is on the ground in 1, 2, 3 and 4. The dark boot is on the ground in 5, 6, 7 and 8. Frame 1 and frame 5 must not have the same legs. Frame 4 and frame 8 must not have the same legs.

Frame 6 is asked for as it is only so that the painter leaves it alone. The present frame 7 is put in its place here.

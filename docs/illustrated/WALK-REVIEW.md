# The first painted walk: south-east, tried in the game

26 December 2026. **Not in the game yet.** The ordinary game still moves the approved picture by code. The painted steps are only in `#steps`: `node tools/serve.mjs`, then `http://127.0.0.1:5173/#steps`. Its first two buttons change between the two walks and between full and quarter speed.

**Frames 5, 7 and 8 have to be made again.** 1, 2, 3, 4 and 6 are good.

## Frame by frame

| Frame | Legs | Arms | Verdict |
|---|---|---|---|
| 1 | Near foot lands in front, far foot behind | Near arm back, far arm forward | Good |
| 2 | Near leg stands, far foot lifts behind | Coming down | Good |
| 3 | Legs pass | Straight down | Good |
| 4 | Far knee comes forward | Straight down | Good |
| 5 | The foot that lands is again on the near leg: lit, and in front of the other. It should be the far one | Near arm forward, as it should be | **Again** |
| 6 | Far leg stands, near foot lifts behind | Near arm forward | Good |
| 7 | The legs of frame 2 once more: the near leg stands, the far one is behind. The standing foot jumps forward | Arm has not moved since frame 5 | **Again** |
| 8 | The legs of frame 4 once more | Arm still across his belly, then all the way back in frame 1 | **Again** |

So he limps: the same leg lands twice, and in between he changes legs for one frame.

## Measured

Difference between two pairs of legs, where 0 is the same and two different steps are over 120: frames 2 and 7 are 57 apart, frames 4 and 8 are 61.

The standing foot, against the ground, in pixels of the picture:

| | After one frame | Two | Three |
|---|---|---|---|
| Frames 1 to 4, across | 0.3 | 0.5 | 0.8 |
| Frames 5 to 8, across | 2.3 | 0.0 | 2.3 |
| Both halves, down | 0.4 | 1.7 | 2.1 |

The first half hardly slips at all. The slip downwards is the fault of the first brief, which asked for the feet on one line. He walks down the picture as well as across it, so the standing foot has to climb a little. The brief is corrected.

## What was done to it

- Magenta taken out, with the tint it leaves on the edges. Eight figures cut, all brought down by one scale, 64 high. Frames of 64 x 88, near boot at 84, anchor 32, 80, as the standing picture has it.
- **Colours brought to the approved picture.** The strip came lighter: hair, skin and shirt would have jumped in tone each time he stopped. Only the middle tone of each stuff was moved. The strip as it came is kept in `assets/illustrated/incoming/`.
- Whole frames moved by one pixel: 5, 7 and 8 back; 1 and 5 down, 4 and 8 up, so that he sinks as a foot lands and rises between.
- The frame depends on the ground covered: 1.55 units for all eight. A foot lands when the step is heard.
- Nothing was painted, and no leg was moved. That is for new artwork.

The bag stays on the same hip in all eight. His lantern hangs from the far hand, and goes behind him while that hand is hidden.

## The bridge

The bridge runs from south-west to north-east. South-east goes across it, not along it. For the film he comes down the bridge south-west with this strip **in a mirror**, so his bag is on the wrong side there. The meadow shows the true direction. The game will never mirror him.

## To ask for

Give the painter the strip as it came and `assets/illustrated/valley/vinay-se.png`.

> Redraw this 8-frame walking strip. Keep frames 1, 2, 3, 4 and 6 exactly as they are. Replace only frames 5, 7 and 8, in the same style, size, spacing and flat magenta background (#ff00ff).
>
> His near leg is on the side of the bag. His far leg is behind it, darker, and partly hidden by the near leg. In frames 5 to 8 it is the FAR leg that carries him.
>
> Frame 5: the far foot lands in front, heel first, the far leg darker and passing behind the near thigh. The near leg is stretched out behind him, its toe still on the ground. Near arm forward, bent a little, the hand in front of the belt and not flat across the belly.
>
> Frame 7: the far leg stands straight under him, darker, half hidden. The near leg swings past in front of it, knee bent, the foot just off the ground beside the standing ankle. Near arm hanging straight down.
>
> Frame 8: the far leg still stands, now a little behind him. The near leg is in front, lit, knee lifted forward, foot off the ground, about to land. Near arm going back, behind the bag.
>
> Frame 8 must lead into frame 1, where the near foot lands. Same head, hair, face, shirt and bag in every frame.

If only the whole strip can be made again, use the corrected prompt in [BATCH-1.md](BATCH-1.md). No other direction should be made until this one walks well.

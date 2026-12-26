# Batch 1: pictures to make first

For whoever paints them. The Hidden Valley, as approved, is the standard. Every other size is in [ASSET-PRODUCTION-LIST.md](ASSET-PRODUCTION-LIST.md).

## Step 1: one row, to see if it holds

**Vinay walking, facing south-east, 8 frames.** Nothing else until this one has been tried in the game. **Done: Arun approved the third strip on 26 December 2026.** See [WALK-REVIEW.md](WALK-REVIEW.md). The prompt below has been corrected since. If the face, the hair or the bag drift from frame to frame, it is better to know now than after 32 frames.

Give the painter these with the request: `assets/illustrated/valley/vinay-se.png` and the other three directions, and `docs/illustrated/valley.webp`.

> Pixel art animation strip for a 2D isometric game. The same boy as in the reference picture, exactly: same height, proportions, tousled black hair, face, mustard shirt with rolled sleeves, brown cross-body bag and strap, dark trousers, brown boots. A walk cycle of 8 frames in one row, facing the same way as the reference, seen from the same high three-quarter angle. Two legs that take turns: his near leg is the one on the side of the bag, his far leg is behind it, darker, and partly hidden by it. Frame 1 the near foot lands in front, the far foot behind. Frames 2, 3 and 4 the near leg stands and the far leg swings through from behind to the front. Frame 5 the far foot lands in front, the near foot behind. Frames 6, 7 and 8 the far leg stands and the near leg swings through from behind to the front. The arms go against the legs: the near arm is back in frame 1, straight down in frames 3 and 7, forward in frame 5. Calm walk, small arm swing, head level. The bag stays on the same side and moves a little late. He walks on the spot: every frame has the hips in the same place across, and he walks down and to the right across the picture, so the standing foot slides back up and to the left, one step up for every two across. Hard pixel edges, few colours, no outline, no glow, no shadow on the ground, no lantern, no text, no frame numbers. Plain flat magenta background (#ff00ff). Equal spacing between frames.

## Step 2: north-west, seen from behind

**Vinay walking, facing north-west, 8 frames.** It is needed whatever is decided below.

Give the painter `assets/illustrated/valley/vinay-nw.png` as the reference for this direction, and `assets/illustrated/incoming/vinay-walk-se-v3.png` as the reference for the movement.

> Pixel art animation strip for a 2D isometric game. The same boy as in the first reference picture, exactly, seen from behind as he is there: same height, proportions, tousled black hair, mustard shirt with rolled sleeves, brown bag and strap, dark trousers, brown boots. He walks away from us, up and to the left across the picture. The second reference is the approved walk from the front: match its timing, its calm, its small arm swing and its size.
>
> A walk cycle of 8 frames in one row. His near leg is on the left of the picture, lit. His far leg is on the right, under the bag, darker and partly hidden. In front of him means up and to the left.
>
> Frame 1: the near foot lands in front, the far foot is behind. Frame 2: the near leg stands, the far foot lifts. Frame 3: the far leg passes the near one, feet together. Frame 4: the near leg stands upright, the far knee is lifted in front, the feet still close together.
> Frame 5: the far foot lands in front, the near foot is behind. Frame 6: the far leg stands, the near foot lifts. Frame 7: the near leg passes the far one, feet together. Frame 8: the far leg stands upright, the near knee is lifted in front, the feet still close together.
>
> Frames 5 to 8 are frames 1 to 4 with the legs exchanged. No frame may repeat the legs of another. The steps in frames 1 and 5 are equally long and short: from the back of one boot to the front of the other is about a third of his height, never more. In frames 4 and 8 the foot in the air has not landed yet.
>
> The arms go against the legs and move a little in every frame: the near arm is back in frame 1, straight down in frame 3, forward in frame 5, halfway down in frame 6, straight down in frame 7, going back in frame 8.
>
> He walks on the spot: the hips stay in the same place across in every frame, and the standing foot slides down and to the right, one step down for every two across. The head is the same size throughout, lowest in frames 1 and 5, highest in frames 4 and 8, by a very little. The bag stays on the right of the picture and moves a little late.
>
> Hard pixel edges, few colours, no outline, no glow, no shadow on the ground, no lantern, no text, no frame numbers. Plain flat magenta background (#ff00ff). Equal spacing between frames.

Name it `vinay-walk-nw.png`.

### The question for Arun: the other two

The approved standing pictures are mirrors of each other, almost to the pixel: south-west is south-east turned round, and north-east is north-west. So his bag is on his right hip going south-east and north-west, and on his left hip going the other two ways. It has been like that in the game since they were put in. This page used to say that he must never be mirrored because of the bag. That was a mistake.

- **Mirror them.** South-west from south-east, north-east from north-west. It agrees with the approved standing pictures, and nothing more has to be painted. The bag goes on changing hip as he turns.
- **Paint them.** The bag stays on his right hip. That takes two more walks, two new standing pictures, and twice as many pictures for everything he does later.

## Step 3: the rest of him

| Sheet | Frames | Directions | Notes |
|---|---|---|---|
| `vinay-run` | 8 | four | leans forward, both feet off the ground twice |
| `vinay-crouch` | 6 | four | both hands to the ground in front of him; played backwards to stand up |
| `vinay-reach` | 6 | four | both hands to a wall at chest height |
| `vinay-carry-idle` | 4 | four | both arms holding something the size of a loaf at his waist, which is **not** painted |
| `vinay-carry-walk` | 8 | four | the same arms, walking legs |

Whether these are four pictures or two follows from the question in step 2.

## Step 4: what finishes the valley

| Picture | Size | Why |
|---|---|---|
| `root-arch`, back half and front half | 86 x 119 | ours is thin beside the painting |
| `river-stones`, 6 | 32 x 30 | one group of boulders is repeated everywhere |
| `cliff-left`, `cliff-right`, 4 each | 42 x 100 | must join themselves left and right |
| `slab-bridge`: a span, a pier, an end | 74 x 48 | ours is built from blocks |
| `tree-forest`, 3 crowns | 58 x 167 | to frame both sides |
| `fall-strands`, 8 frames, 3 widths | 28 x 69 | must join top to bottom |

## How to send them

- In the game a frame of Vinay is 64 x 88, his feet at 32, 80, and he is 64 high from hair to boot.
- Painting programs seldom hit an exact pixel grid. Send the picture as large as it was made, uncut and not made smaller. Cutting, removing the background, bringing it to size and lining up the feet are done on our side.
- One subject in a picture, on flat magenta, with space round it.
- A walk covers 1.55 units of ground in 8 frames, about 22 pixels across and 11 down. The game moves him by the distance walked, so the feet do not slide if the stride is near that: the standing foot goes back about 2.7 pixels across and 1.4 up in each frame. `python3 tools/steps.py` cuts a strip and measures this.
- Name it as in the tables, with the direction: `vinay-walk-se.png`. Put it in `assets/illustrated/incoming/` on `development`, or attach it to the chat.

## How each one is judged

Beside the approved standing picture: same height, same face, same colours, bag on the same side. Then in the game, walking the length of the bridge and back, in colour and in gray. A picture that fails is asked for again. It is not repaired by hand, and nothing is made up to fill a gap.

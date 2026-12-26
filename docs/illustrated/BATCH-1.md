# Batch 1: pictures to make first

For whoever paints them. The Hidden Valley, as approved, is the standard. Every other size is in [ASSET-PRODUCTION-LIST.md](ASSET-PRODUCTION-LIST.md).

## Step 1: one row, to see if it holds

**Vinay walking, facing south-east, 8 frames.** Nothing else until this one has been tried in the game. If the face, the hair or the bag drift from frame to frame, it is better to know now than after 32 frames.

Give the painter these with the request: `assets/illustrated/valley/vinay-se.png` and the other three directions, and `docs/illustrated/valley.webp`.

> Pixel art animation strip for a 2D isometric game. The same boy as in the reference picture, exactly: same height, proportions, tousled black hair, face, mustard shirt with rolled sleeves, brown cross-body bag and strap, dark trousers, brown boots. A walk cycle of 8 frames in one row, facing the same way as the reference, seen from the same high three-quarter angle. Order: left foot lands, weight goes down, legs pass, body rises, right foot lands, weight goes down, legs pass, body rises. Calm walk, small arm swing, head level. The bag stays on the same side and moves a little late. He walks on the spot: every frame has the hips in the same place across, and the foot on the ground sits on the same line. Hard pixel edges, few colours, no outline, no glow, no shadow on the ground, no lantern, no text, no frame numbers. Plain flat magenta background (#ff00ff). Equal spacing between frames.

## Step 2: the rest of him

| Sheet | Frames | Directions | Notes |
|---|---|---|---|
| `vinay-walk` | 8 | the other three | same prompt, with that direction's picture as the reference |
| `vinay-run` | 8 | four | leans forward, both feet off the ground twice |
| `vinay-crouch` | 6 | four | both hands to the ground in front of him; played backwards to stand up |
| `vinay-reach` | 6 | four | both hands to a wall at chest height |
| `vinay-carry-idle` | 4 | four | both arms holding something the size of a loaf at his waist, which is **not** painted |
| `vinay-carry-walk` | 8 | four | the same arms, walking legs |

The four directions are four pictures. Never mirror one: his bag would change sides.

## Step 3: what finishes the valley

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
- A walk covers 1.55 units of ground in 8 frames, about 22 pixels across and 11 down. The game moves him by the distance walked, so the feet do not slide if the stride is near that.
- Name it as in the tables, with the direction: `vinay-walk-se.png`. Put it in `assets/illustrated/incoming/` on `development`, or attach it to the chat.

## How each one is judged

Beside the approved standing picture: same height, same face, same colours, bag on the same side. Then in the game, walking the length of the bridge and back, in colour and in gray. A picture that fails is asked for again. It is not repaired by hand, and nothing is made up to fill a gap.

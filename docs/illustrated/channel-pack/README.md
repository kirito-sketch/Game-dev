# Quiet channel • Chapter I art kit
1280 × 720 picture, no scaling inside the world. Authoring reference: approved courtyard and opening film. Vinay's already approved 94 px walk/stand assets stay unchanged. No culprit, equipment or explanation appears here.

## Placement
Use projected screen coordinates, upper left origin. Layer all foreground PNGs at 0,0. Sort by ascending baseline in layers.json and insert actor using foot Y. Baselines are estimated at the higher end of the ground contact. Draw the water states before foreground layers and actor. The channel bed, basin and upper path are blocked; the walkable route follows the lower bank. Green is only the return to the house. Spawn (60,695), return trigger around (24,700). The player may walk as far as the right bank curve. The far path and hillside are scenery. Red is the working area, suggested anchor (691,508). The artwork keeps the three slanting joints in the bed; marks.png adds the three engraved marks on the near wall.

| File | Placement |
|---|---|
| leaves-packed.png, 76 × 38 | (698,448) |
| leaves-half.png, 44 × 24 | (708,462) |
| leaves-clear.png | same origin as packed; transparent |
| leaves-handful.png, 16 × 10 | optional hand prop, not during action frames (already painted in) |
| leaves-bank.png, 32 × 18 | (710,504) after clearing |
| vinay-clear-leaves.png | 6 × 96 × 128, feet (48,116), left to right |
| water-low.png | initial water upstream of the basin, full canvas |
| water-full.png | released water in channel and basin, full canvas |
| wet-line.png | overlay beneath water, full canvas |

Action 1 stance, 2 bend, 3 reach, 4 pull, 5 rise, 6 stand holding. Frame 3 includes ground leaves; hide static clump briefly to avoid duplicates. Frame 4 onwards includes held leaves; do not also draw the hand prop. Use 110–150 ms per frame, linger at reach/pull for readability. In-game check alignment against wall and adjust action anchor if necessary; no snapping through masonry. Old walk frames are preserved. If the interaction feels too distant, adjust the approach within the red area and leaf origin together.

Mask colours are exact RGB from the art brief, height zero. All white/green/red pixels connected in offline check. Layer cuts, placement and water edges still require actual gameplay review. The water mask defines maximum extent, the low-state alpha its initial filled area. Main stream flow down-left, side pool still.

## Puzzle
Inspect stone's damp line; trace it upstream to the blockage. Clear it in two deliberate actions (packed → half → clear). Show water recover with the full art, then disappear from upstream first. Let player return to the courtyard and see its trickle before it dies; do not time-lock player. The unresolved mystery is upstream. No new interface panel or gate puzzle. Use text only, with sound changes and visual water state as primary feedback.

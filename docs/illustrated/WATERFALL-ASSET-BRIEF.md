# Art brief · walking inside the painted places

> **Figure size, approved by Arun on 28 December 2026: Vinay is 94 px tall in these places**, not 64, which was too small beside a door of 100. The table below has the new sizes. The game as it is now, and the landing already approved, keep the picture they have.

For ChatGPT, 28 December 2026. **Specification only. Nothing here is built.** Contains story spoilers.

Arun decided: Vinay walks inside the painted environments. The film and `docs/illustrated/koneru-opening/` set the look, not the older village. The quiet waterfall story is approved. Building waits for this art and for Arun.

"Pixel" below always means one picture pixel, shown at one size everywhere. "Proposed" marks what Arun or ChatGPT may still change.

## 1. Canvas

| | Pixels |
|---|---|
| Every place | **1280 x 720**, opaque PNG |
| The supplied composition inside it | 832 x 468, its top left at (224, 126) |
| What a 16:9 window shows at once | 642 x 362 |
| What a very wide window shows | up to 882 x 362 |

- Repaint `arrival.png` and `home.png` at the 832 x 468 size (1.73 times the supplied one) and **continue the scenery outwards** to 1280 x 720. Do not enlarge the old file: that makes pixels of two sizes.
- At this size the approved Vinay stands exactly as tall in the picture as in `proof.png`.
- Nothing needed for the puzzle within 40 pixels of the canvas edge. No text, frame, watermark, person, bus, or loose pot in the background.
- Hard pixels, no blur, no soft scaling. Same camera angle and horizon in all places. Desktop windows only.

## 2. Characters and feet

| Who | Cell | Feet at | Height |
|---|---|---|---|
| Vinay, walking and standing | 96 x 128 | (48, 116) | 94 |
| Adults | 96 x 128 | (48, 116) | 88 to 98 |
| Children | 72 x 96 | (36, 88), proposed | 62 to 70 |

- Vinay is painted again at 94 px from the approved picture (25 x 64): the same person and colours, in hard pixels the size of the background's, not the small picture enlarged. Every new pose keeps **his** head, hair, face and bag. The four supplied landing poses have a smaller head, so they need repainting to match.
- Feet are where the weight meets the ground, between the shoes. That point never moves inside a cell.
- Doors about 100 pixels high, steps about 10 high, a seat about 28.

## 3. Where he can walk

One PNG for each place, 1280 x 720, no smoothing, exactly these colours:

| Colour | Meaning |
|---|---|
| White `#ffffff` | Ground he can walk on |
| Black `#000000` | Blocked |
| Blue `#0000ff` | Water, blocked |
| Green `#00ff00` | A way out to another place |
| Red `#ff0000` | Where he stands to use something |

- Paint where his **feet** may go, not where his body may be seen.
- Every way at least 40 pixels wide and 24 deep. No dead ends narrower than that, no single stray pixels.
- All white, green and red in a place must join up. Stop him with things that belong there: wall, root, parapet, water.
- Raised ground (verandah, steps, bridge) goes in a second PNG: grey 0 for ground level, one grey value for each pixel of height.

## 4. Background and foreground

For each place: `background.png`, then every thing he can pass **behind** as its own transparent PNG on the full 1280 x 720 canvas, already in position. Paint the background complete underneath.

- With each: one **base line**, the y where it meets the ground. Feet above that line are behind it, feet below are in front.
- A long slanting thing (parapet, channel wall) is cut into parts no wider than 96 pixels, each with its own line.
- **Bus stop:** stall awning and post, stall front, bench, banyan trunk and hanging roots, bridge parapet, front foliage left and right.
- **House and waterfall:** three verandah pillars, verandah edge, banana plant, pool rim, spout wall, front leaves, low branch.
- **Channel:** near channel wall, tree trunks, roots, front foliage.
- Front foliage never covers something he needs. No more than a fifth of the ground in view.

## 5. Water

Paint **dry** beds in every background. For each place with water, on the full canvas:

1. `water-mask.png`: white where water can be, black elsewhere.
2. `water-flow.png`: same shape. Red to the right, green down-right, blue down, yellow down-left, white still.
3. `water-full.png` and `water-low.png`: transparent, still pictures of the water at its best and as a trickle.
4. `wet-line.png`: transparent, the old stain and the green line on the stone.
5. Falling water and foam: 6 frames that repeat, for the spout (full), the spout (trickle) and the landing splash. Same cell for all six.

The code moves the surface and the glints. It does not invent the shapes.

| Step | Bus stop stream | Channel | House waterfall |
|---|---|---|---|
| Arriving | Full, always | Blocked: still pool above the leaves, dry below | Silent. Wet line, leaves, still pool |
| Clearing | Full | Leaves in 3 stages: packed, half, clear | Silent |
| Released | Full | Flows | Trickle and a few drops of sound |
| After | Full | Empties from the top down | Silent again, stone newly dark |
| End of the story | Full | Full | Full, as in the film |

- Leaf clump: 3 stages on one canvas, one handful to hold, one small heap for the bank.
- Proposed: the trickle lasts until he has reached the waterfall and heard it. It is never a race.
- What stops it is out of sight, further up. Paint no pipe, pump, tanker, badge or person that explains it.

## 6. Characters to paint

In a strip, 8 frames to a walk, feet planted, with the number of pixels travelled in one full cycle. Each walk needs a standing frame in the same direction.

| Order | What | Frames |
|---|---|---|
| 1 | Vinay walks to the right (mirrored for left, approved by Arun on 28 December 2026) | 8 + 1 |
| 2 | Vinay walks towards us | 8 + 1 |
| 3 | Vinay walks away | 8 + 1 |
| 4 | Landing, approved head: reach, step down, land, stand, listen | 5, cell 64 x 88 |
| 5 | Vinay crouches, reaches, pulls leaves, stands up, to the right | 6 |
| 6 | Vinay listening, head turned | 1 each: right, away |
| 7 | Amma on the verandah: sits, looks up, listens | 3 |
| 8 | Kavya walks to the right | 8 + 1 |

The film's young Vinay and Raghava are not needed: that memory is told, not walked.

## 7. Light and shadow

- Late morning sun from the **upper left**. Dappled light on open ground, cool shade under trees. The house a little quieter than the bus stop.
- Paint into the background only the shadows of things that never move. **No shadow** in sprites, bus, leaf clump or foreground files, and none left on the ground where they stood.
- The code draws a soft oval under each person, bus and loose thing. Supply its colour once for sun and once for shade.
- Keep white (walkable) ground in the middle greys and calm. In grayscale Vinay must be the clearest thing on it. The puzzle's leaves and wet line come next.
- Sprites are lit evenly from the upper left. They are not recoloured by place.

## 8. How the places join

```text
Bus stop  --right-->  Village lane  --right-->  House and waterfall  --up, behind the wall-->  Quiet channel
```

| Place | In and out | Must show |
|---|---|---|
| **Bus stop** | Starts by the bus. Out on the right, past the stall | Living stream under the bridge |
| **Village lane** (new) | In left, out right | Homes, one covered line of the channel, daily water use. No clue to a culprit |
| **House and waterfall** | In from the lane at lower left. Out at the upper right, beside the spout wall | Verandah with Amma, spout, dry stone, pool |
| **Quiet channel** (new) | In at lower left, back the same way | The film's stone channel, the leaf blockage, the line going on uphill out of reach |

- He leaves one place on the side from which he enters the next. The ways out are green in the walk mask, at least 40 pixels wide.
- The channel must be readable as one line through all of them: same stone, same width, same three slanting cuts.
- Proposed: the house door stays shut in this part. The rooms inside still have the older look and need their own art later.

## 9. What can be used again

| Asset | Use |
|---|---|
| `opening.mp4` | As it is. Needs a copy without the star mark before release |
| `arrival.png`, `home.png`, `proof.png` | As composition and colour targets, not final files |
| `bus.png` | Repaint at 319 x 163 with **door shut** and **door open**, same canvas. Place at (390, 297) |
| Vinay, 25 x 64, four directions | Final |
| Vinay's walk, lower right and upper left, with approved mirrors | Final. For slanting ways |
| Amma, Kavya, Lali, Chinna, tea seller, standing | Usable. Check beside the new backgrounds |
| `spring` pack: banana, wet rocks, bank reeds, parapet, high water marker, dry debris, clay and brass pots | Usable as loose things if they match. Paint new ones where they do not |
| Older village, valley and house backgrounds | Not used here |

Where Vinay lands, on the big canvas: feet at (650, 481).

## 10. What takes the place of the boat

**Arun decided on 28 December 2026: a stitched leaf cup replaces the paper boat, all through the story.** The campaign on the live site keeps it until the new opening joins the rest.

The new thing must be: made by Vinay with a fault only he makes, able to float, small enough for one hand, and something a person could have made four hundred years ago, because it is also carved in stone.

**The stitched leaf cup.** Leaves pinned into a bowl with slivers of stick, as people make for food. Thatha taught him, and Vinay's last stitch is always crooked. It comes out of the same leaves he clears from the channel, it needs no paper or receipt, and it belongs beside old water better than paper does. It is an everyday thing, not a sacred one.

| Where | With the boat, as built | With the leaf cup. The words are drafts for ChatGPT |
|---|---|---|
| I, opening | Folded from a receipt, floated on the trickle | Pinned from the cleared leaves, set on the trickle, carried off before the water dies |
| I, house | Diary: "First the boat. Then the fork. Then check my work." | The page draws a leaf cup. The line needs new words. The disc is already going |
| II, field | "Our boat turned up in the drain again." Vinay quotes the diary | Kavya saw the cup in the drain. The quote follows the new line |
| II, cave | The stranger holds it: Kavya's star, his crooked fold | She holds the cup. Its crooked stitch, and a twist of Kavya's red thread, tell him whose it is |
| III, pool | It shows which way the water goes. She stays with it | The same |
| V, court | The carved woman mends a boat. He recognises her | She mends a leaf cup, one foot over the other |
| VI | "Bring a boat", the boat freed in the meadow, boats on the channel, the last pictures | "Bring a cup. Stitch it better than he does." The rest the same |

For the code, later: older saves hold a clue and a step called `boat`. Those names stay inside, so that every journey still opens.

**Art, after the first check below:** floating, 20 x 14, seen from above at the scene's angle, whole and torn. Held in one hand, 12 x 10. Close up in his hands, 320 x 180. The journal drawing, 56 x 36. The carved woman in Chapter V, repainted at her present 62 x 63.

## To deliver

Folders `bus-stop/`, `lane/`, `house/`, `channel/`, `people/`, `things/`, with file names as above, in `docs/illustrated/waterfall-pack/` on `development`. A small text file in each gives base lines, travel per walk cycle and anything that differs from this brief.

**Paint first, for one check before the rest:** the house background, its foreground files, its walk mask, and Vinay walking to the right. If those four work together, the other places follow the same pattern.

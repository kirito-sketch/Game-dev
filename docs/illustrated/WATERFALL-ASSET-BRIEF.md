# Art brief · walking inside the painted places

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
| Vinay, walking and standing | 64 x 88 | (32, 80) | 64 |
| Adults | 64 x 88 | (32, 80) | 60 to 68 |
| Children | 48 x 64 | (24, 58), proposed | 42 to 48 |

- The approved Vinay picture (25 x 64) is not recoloured, rescaled or outlined. Every new pose keeps **his** head, hair, face and bag. The four supplied landing poses have a smaller head, so they need repainting to match.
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
| 1 | Vinay walks to the right (mirrored for left, if Arun agrees) | 8 + 1 |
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

## 10. What the boat was holding up

Kavya's blue receipt boat leaves the opening. Nothing in the campaign on the live site changes yet. When the new opening joins the rest, these need an answer:

| Where | What depends on it |
|---|---|
| I, house | The diary page draws a boat. "First the boat. Then the fork. Then check my work." One of three box discs is a boat (the discs already go in `MIGRATION.md`) |
| I, journal and saves | Clue `boat`, step `boat`. Older saves must still open |
| II, field | Kavya: "Our boat turned up in the drain again." Vinay quotes the diary line |
| II, cave | Meeting the stranger: the boat in her hands, Kavya's star, his crooked fold. **The heaviest one** |
| III, pool | A boat shows which way the water goes. She stays with it |
| V, court | The carved woman is mending a boat. **This is how he recognises her** |
| VI | Her goodbye ("Bring a boat"), the boat freed in the meadow, boats on the village channel, the last pictures |

Together they need one small thing that Vinay made, that floats, that proves the water is joined, and that she can hold in Chapter II and mend in stone in Chapter V.

**Suggestion:** take the boat out of the puzzle, not out of the story. Late in Chapter I, away from the waterfall, Kavya and Vinay fold one and lose it in the living stream. Everything after that stands, and only the diary line needs new words. The other way is a new object in all seven places.

## To deliver

Folders `bus-stop/`, `lane/`, `house/`, `channel/`, `people/`, `things/`, with file names as above, in `docs/illustrated/waterfall-pack/` on `development`. A small text file in each gives base lines, travel per walk cycle and anything that differs from this brief.

**Paint first, for one check before the rest:** the house background, its foreground files, its walk mask, and Vinay walking to the right. If those four work together, the other places follow the same pattern.

## Two answers needed

1. **Arun:** may the walk to the right be mirrored for the left? His bag would change sides, as in the mirrors already approved.
2. **Arun and ChatGPT:** does the boat move to later in Chapter I, or does something else take its place?

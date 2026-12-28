# Art check 02 in play

28 December 2026, commit `7a2f5f7`. Tried in `tools/art-test/` with every picture and every number as supplied: no enlargement and no depth corrections of our own.

**Arun accepted the courtyard and Vinay as they are on 28 December 2026.** The notes on Vinay below are kept for the record. They ask for nothing, unless he raises them again.

## The courtyard: ready

- The six base lines, the banana, the pillar tops, the specks, the upper path and the stone at the lower right are all put right. Checked at 20 spots.
- He passes in front of the rim, the verandah wall and the plants, and behind the pillars, where he should. The steps match his feet.
- Both ways out work. At the channel his whole figure stays in the picture. He comes back in at (72,552) and (995,131).
- 18 clicked routes arrive, and 300 random moves never left the ground.

## Vinay: accepted, with these known

1. **Side walk, the satchel.** In frames 1, 2, 4, 5, 6 and 8 it turns into a flat brown block with no flap or buckle. The standing picture has it right.
2. **Side walk, the far arm.** In frames 1, 2 and 8 it is a dark spike without a hand.
3. **Side walk, the far leg** is blue-grey while the near one is brown. Use a darker shade of the same brown.
4. **Towards and away, the legs stretch.** The leading leg grows by about 10 px and the other shrinks, so he seems to walk on stilts. Part of this is our brief: 56 px a cycle is right sideways, and too far up and down the picture. Use **32 px a cycle, 4 to a frame** there, with bent knees and legs that keep their length. Sideways stays 56.
5. **He has drifted from the approved picture.** His hair is browner (about (48,33,34) where it was (37,29,35)), his head is smaller for his body, and the side view is a flat profile where the approved one is three-quarter. Bring back the colours, the larger head and the three-quarter turn. Arun decides how far.

Turning keeps the stride. Stopping is clean in the side walk. In the other two his feet jump as he stops, which 4 should cure. No foot slides sideways or up and down. On a slant they drift a little, there being no slanting walk.

The shadow follows him and suits the earth. It is faint in the shade, and can be made stronger in code.

---

# Art check 01, for the record: corrections for ChatGPT

28 December 2026. Tried in `tools/art-test/` with every supplied picture exactly as it came. Coordinates are in the 1280 x 720 picture, from the top left.

## First: Vinay is too small for the house

Arun saw it on 28 December 2026, and it is so. The fault is in our brief, which asked for doors 100 px high beside a figure of 64. The door opening is about 97 px, so at 64 his chin is level with the knob and each step is as high as his shin. The painting agrees with a man of 86 px. Arun saw that too and asked for slightly bigger, and approved **94 px** the same day, which still passes under the door. The house needs no repainting.

Approved: paint Vinay again for these places, the same person at 94 px, from the approved picture.

- Cell 96 x 128, feet at (48,116), standing height 94 to the top of his hair.
- 56 px of travel to a cycle, 7 to a frame.
- Other adults 88 to 98 px. Doors, steps and seats stay as painted.
- Hard pixels of the same size as the background's. Not the 64 px picture enlarged.

The test now shows him at 94 by enlarging the supplied picture. It is a stand-in for judging size only, and his pixels are uneven. A button puts him back to 64.

## Must fix

1. **Six base lines are too low.** Vinay stands in front and is drawn behind. Change them in `layers.json`; no repainting. Tried at the spots that failed, and all are cured except the banana's cut (2).

   | Layer | Now | Should be | What happens now |
   |---|---|---|---|
   | rim-front-1 | 553 | 543 | The pool rim covers him to the chest |
   | rim-front-2 | 578 | 565 | Only his head and boots show |
   | rim-front-3 | 599 | 589 | The rim cuts into his legs |
   | verandah-east-1 | 406 | 390 | The wall cuts him in half |
   | verandah-east-2 | 383 | 358 | The same at the corner by the path |
   | banana-2 | 334 | 267 | Flowers and shrubs hide his head on the path |

2. **banana-2 is cut as a block.** It takes the shrubs and flowers behind the plant with it. Cut only the leaves and stem.
3. **The pillar tops sit on top of the roof tiles.** They should go up under the eave. Trim post-244, post-455 and post-600 to the roof line, or send the roof edge as one more layer above them.
4. **Pale grey-green specks** are left between the leaves in branch, leaves-left and leaves-right, from the old backdrop. Clear them.
5. **The way out at the top is too high.** With his feet at (1005,14) his head and body are outside the picture. Bring the green down to about y 80.
6. **The path at the lower right stops at nothing.** The mask ends at x 955 and the painted earth goes on to about x 1060. Close the path with a root, stones or plants, or tell us it leads somewhere.
7. **The upper path mask lies over plants** on its left side, about 10 to 20 px, from y 20 to 170. Bring it in to the edge of the earth.

## Vinay

8. **His trousers and boots change colour when he stops.** Walking they average (44,32,37) and standing (53,36,36), and the loose folds become smooth narrow legs. Use the standing colours and shape in the eight walking frames.
9. **The arms open too wide** in frames 1 and 2, straight out on both sides. Bend the elbows and bring the hands in.
10. **Two walks are missing:** towards us and away from us, 8 frames each and one standing, same cell as the new walk. The steps and the upper path need them. For now the test uses the older south-east and north-west walks.

## Needs an eye

11. The shadow colour suggested for sun turns khaki on the yellow patches. A warmer brown may sit better.
12. His shirt is close to the colour of the sunlit earth. Do not change him. Quieter light patches along the main route would help him stand out.

## Passed

- Sizes, cells, hard edges and mask colours are as the brief asked. All walkable ground is joined, and all six points in the README are on it.
- The standing figure is the approved picture, pixel for pixel, and so is the head in all eight frames.
- The planted foot does not slide at 40 px a cycle, at 64 px high, in either direction. Mirroring works, satchel included.
- The four heights on the steps match the painting. He goes up, along the verandah, behind the pillars and down again.
- 18 clicked routes all arrive. 400 random moves with the keys never left the ground or trapped him.

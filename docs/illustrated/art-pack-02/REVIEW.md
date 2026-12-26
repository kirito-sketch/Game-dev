# Art pack 02, looked at against the game

26 December 2026. [The guide](README.md) · [Migration plan](../../MIGRATION.md) · [Art still needed](../ART-UPSTREAM-02.md). Nothing from this pack is in the game yet.

**The pack fits the approved look and the game's projection. The props can be used as they are. The basin cannot yet be the well he walks down: it is too shallow for the story.**

![The painted basin and an eleven-step block-out on the same footprint](scale-check.webp)

## What is right

- All 37 pictures have hard edges and clear backgrounds, and the sizes agree with `manifest.json`.
- The ground diamonds are 2 to 1, which is exactly how the game sees the ground, so nothing has to be bent.
- Stone, moss and warm rim belong with the Hidden Valley. Vinay stays clearer than the props beside him.
- The guide is right about order and restraint: compare first, flush once, no puzzle that runs out, green in both visits, Suri's dam kept elsewhere.
- `preview.html` asks for nothing from outside.

## What does not fit yet

| | Found | What it means | Suggested |
|---|---|---|---|
| 1 | At low water the surface lies 33 pixels below the rim, about half of Vinay, and about six steps down. | Lali counts eleven. The concept painting shows a deep public well, and the sprite reads as a tank. | Eleven steps of 7.5 pixels, 83 deep, on the same 640 x 328 footprint. Every step can still be seen and stood on. |
| 2 | Low, refilling and restored water differ by 17 pixels, about three steps. | The change the whole story leads to would be small. | Water that rises through all eleven. Built in the engine, it can stop at any step. |
| 3 | The rim is 23 units a side. He can walk in 29 x 21 today. | It cannot be put into Velaneri as Velaneri is. | A larger village. Shrinking the picture would break the rule of one pixel size. |
| 4 | The basin is one flat picture. | He could not walk behind its near rim or be cut by it, and shadows and lamps would not know its depth. | Real steps in the engine, dressed with this stone. The painting stays as the guide for colour and wear. |
| 5 | Full wells and water overlays are both supplied. | Two ways to do one thing. | Neither, if the steps are built. Their water edge and colours are the guide. |
| 6 | The mandapa is empty and there is one. The painting has two, with figures, an animal-headed spout and lamps. | The sprite kit is plainer than the painting that sells it. | Fine for the block-out. See the art list. |
| 7 | The boat's star and the slate's marks. | They must be exact at a small size. | Drawn in code, as both documents ask. |
| 8 | The notched weir is small beside the stream shown on the level map. | It works as something seen over the rim, not as the dam he works on. | Use it for the view. Suri's dam is on the list. |

The figures in 1 and 2 were measured from the middle of the painted water. The number of steps was counted by eye.

## Picture by picture

| Use as supplied | Use after a test in the scene | Guide only |
|---|---|---|
| banyan, palmyra, banana, wild jasmine, bank reeds, lotus pads, wet rocks, clay pots, brass pots, reed basket, turn slate, high water marker, low parapet, lotus pillar, dry debris, silt, cut stone, stone grate, brass cup | mandapa, landing, stair flight, dry spout, side channel, stone pocket, spill trough, notched weir, carry pole (needs two people under it), fall, whitewater and ripple (still pictures beside moving water) | the three stepwells, the two waters, blue boat |

That is 19, 12 and 6.

Only what a scene uses would be cut into a pack, as with art pack 01. The zip and the concept painting are never fetched by the game.

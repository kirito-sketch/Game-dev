# What the Illustrated Edition still needs

Made by `tools/inventory.mjs`, with `assets-needed.json` beside it for tools. Change the list there, not here. It holds 14 assets and 214 single pictures. Every place is painted: what came in art pack 01, and what became of it, is in [ART-REPORT.md](ART-REPORT.md). Nothing on this list stops anybody from playing.

What helps most, in this order: Vinay running, then crouching, reaching and carrying, then the bus from the other side with a door that opens.

## For every picture

- One pixel of the picture is one pixel of the Illustrated Edition. A world unit is 20 of them, and Vinay stands 64 high. Paint at the size given; never enlarge a smaller one.
- PNG, transparent, with hard edges: each pixel is there or it is not. No glow, no soft edge, no baked shadow on the ground. The game lays shadows and lamplight itself.
- The view is the game's own: from above at 30 degrees, with the front face looking down-left and the side face down-right. The pillars, arch and slab so far were straight front views, which the game shears on to the wall. That works for flat things on a wall and nothing else.
- The anchor is counted from the upper left, and stands at the middle of the foot. Sizes follow from the world sizes in the code, so an outline may reach a few pixels past them but the foot may not.
- The footprint is what already stops him in the scene. The picture must not look wider at the ground than that.
- Few colours in broad areas, one light edge, dark towards the ground. Compare with `boulders.png` and `fern.png`, and look at it once in gray.
- Vinay is painted south-east and north-west. The game mirrors those for south-west and north-east, as Arun decided on 26 December 2026. Other people and animals need two, and the game mirrors them.

## Vinay in motion

Same boy, clothes, bag and height as the approved standing pictures (64 px from hair to boot). Every sheet: one row per direction, the same leg order in each, the standing foot moving back against the way he walks (about 2.7 pixels across and 1.4 up or down a frame when walking), hand position marked in a second file or a note so the lantern can be hung there.

Light: high and warm from the upper left, cool shadow falling to the lower right.

| Name | | Where | For | Size | Anchor | Footprint | Frames | Variants | Layer | Stands in for it now |
|---|---|---|---|---|---|---|---|---|---|---|
| `vinay-run` | P0 | everywhere | running | 64 x 88 | 32, 80 | none | 8 at 17 | 1 | character | the same, leaning |
| `vinay-idle` | P0 | everywhere | breathing, and one glance aside | 64 x 88 | 32, 80 | none | 6 at 6 | 1 | character | a single still picture |
| `vinay-crouch` | P0 | everywhere | going down to something on the ground, and up again | 64 x 88 | 32, 80 | none | 6 at 12 | 1 | character | body lowered and legs shortened in code |
| `vinay-reach` | P0 | everywhere | working at a wall, a door or a gate with both hands | 64 x 88 | 32, 80 | none | 6 at 10 | 1 | character | forearms turned at the elbow in code |
| `vinay-carry-idle` | P0 | everywhere | standing with something held in both arms | 64 x 88 | 32, 80 | none | 4 at 6 | 1 | character | forearms turned in code |
| `vinay-carry-walk` | P0 | everywhere | walking with something held in both arms | 64 x 88 | 32, 80 | none | 8 at 16 | 1 | character | forearms turned in code |
| `vinay-turn-wheel` | P0 | everywhere | turning a gate wheel | 64 x 88 | 32, 80 | none | 8 at 10 | 1 | character | grip pose of the jointed figure |
| `vinay-push` | P0 | everywhere | leaning on a pillar or a slab | 64 x 88 | 32, 80 | none | 6 at 10 | 1 | character | reach and crouch pose |
| `vinay-wade` | P0 | everywhere | walking in water to the knee | 64 x 88 | 32, 80 | none | 8 at 9 | 1 | character | walk, cut at the water |
| `vinay-point` | P0 | everywhere | pointing | 64 x 88 | 32, 80 | none | 3 at 10 | 1 | character | point pose |
| `vinay-staff` | P0 | everywhere | holding a bamboo staff: ready, guard, step aside, push | 64 x 88 | 32, 80 | none | 16 at 12 | 1 | character | staff poses in spar.js |
| `vinay-board` | P0 | everywhere | getting down from the bus | 64 x 88 | 32, 80 | none | 6 at 10 | 1 | character | riding pose |

## Velaneri

velaneri.webp sets the look: red earth, lime wash, clay tiles. The dry village and the green one share buildings; only plants, ground and channel change.

Light: high and warm from the upper left, cool shadow falling to the lower right.

| Name | | Where | For | Size | Anchor | Footprint | Frames | Variants | Layer | Stands in for it now |
|---|---|---|---|---|---|---|---|---|---|---|
| `bus` | P1 | velaneri | the country bus: door shut and open | 170 x 155 | 85, 113 | 9 x 3 | 2 | 2 | rider | props.busSprite |

## Pictures in dialogue and diary

Shown at 56 x 36 now, small and square-edged. Repaint at twice that.

Light: high and warm from the upper left, cool shadow falling to the lower right.

| Name | | Where | For | Size | Anchor | Footprint | Frames | Variants | Layer | Stands in for it now |
|---|---|---|---|---|---|---|---|---|---|---|
| `diary-pictures` | P3 | everywhere | the small pictures beside dialogue and in the diary, one for each subject in pictures.js | 112 x 72 | 0, 0 | none | 1 | 40 | interface | pictures.js |

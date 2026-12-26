# What the Illustrated Edition still needs

Made by `tools/inventory.mjs`, with `assets-needed.json` beside it for tools. Change the list there, not here. It holds 132 assets and 2050 single pictures, for the 17 places that are not painted yet and for what the Hidden Valley still lacks. The last chapters are named by place only; read `docs/STORY.md` before painting for them.

## Order

| | What | How much |
|---|---|---|
| P0 | Vinay in motion, and the things he uses | 38 assets, 558 pictures |
| P1 | Places and buildings, and the woman under the hill, who goes with him | 65 assets, 319 pictures |
| P2 | Other people and animals | 15 assets, 940 pictures |
| P3 | Small things and polish | 14 assets, 233 pictures |

What to ask for first, ready to hand over: [BATCH-1.md](BATCH-1.md). Paint `vinay-walk` first. It is the largest gain in the whole game, because it is on the screen all the time and today his walk is the standing picture taken apart and moved by code. After that, the collections **Forest** and **Rock** finish the valley and nearly all of Chapters II and III.

## For every picture

- One pixel of the picture is one pixel of the Illustrated Edition. A world unit is 20 of them, and Vinay stands 64 high. Paint at the size given; never enlarge a smaller one.
- PNG, transparent, with hard edges: each pixel is there or it is not. No glow, no soft edge, no baked shadow on the ground. The game lays shadows and lamplight itself.
- The view is the game's own: from above at 30 degrees, with the front face looking down-left and the side face down-right. The pillars, arch and slab so far were straight front views, which the game shears on to the wall. That works for flat things on a wall and nothing else.
- The anchor is counted from the upper left, and stands at the middle of the foot. Sizes follow from the world sizes in the code, so an outline may reach a few pixels past them but the foot may not.
- The footprint is what already stops him in the scene. The picture must not look wider at the ground than that.
- Few colours in broad areas, one light edge, dark towards the ground. Compare with `boulders.png` and `fern.png`, and look at it once in gray.
- Vinay is counted here as painted in all four directions. Whether south-west and north-east are painted or mirrored is for Arun to say: the approved standing pictures are mirrors of each other, so his bag changes hip there. See BATCH-1.md. Other people and animals need two, and the game mirrors them.

## Vinay in motion

Same boy, clothes, bag and height as the approved standing pictures (64 px from hair to boot). Every sheet: one row per direction, the same leg order in each, the standing foot moving back against the way he walks (about 2.7 pixels across and 1.4 up or down a frame when walking), hand position marked in a second file or a note so the lantern can be hung there.

Light: high and warm from the upper left, cool shadow falling to the lower right.

| Name | | Where | For | Size | Anchor | Footprint | Frames | Variants | Layer | Stands in for it now |
|---|---|---|---|---|---|---|---|---|---|---|
| `vinay-walk` | P0 | everywhere | walking | 64 x 88 | 32, 80 | none | 8 at 16 | 1 | character | legs cut from the standing picture in presentation/illustrated/hero.js |
| `vinay-run` | P0 | everywhere | running | 64 x 88 | 32, 80 | none | 8 at 17 | 1 | character | the same, leaning |
| `vinay-idle` | P0 | everywhere | breathing, and one glance aside | 64 x 88 | 32, 80 | none | 6 at 6 | 1 | character | a single still picture |
| `vinay-walk-lantern` | P0 | everywhere | walking with the right arm held still for a lantern | 64 x 88 | 32, 80 | none | 8 at 16 | 1 | character | swing of one arm reduced in code |
| `vinay-crouch` | P0 | everywhere | going down to something on the ground, and up again | 64 x 88 | 32, 80 | none | 6 at 12 | 1 | character | body lowered and legs shortened in code |
| `vinay-reach` | P0 | everywhere | working at a wall, a door or a gate with both hands | 64 x 88 | 32, 80 | none | 6 at 10 | 1 | character | forearms turned at the elbow in code |
| `vinay-carry-idle` | P0 | everywhere | standing with something held in both arms | 64 x 88 | 32, 80 | none | 4 at 6 | 1 | character | forearms turned in code |
| `vinay-carry-walk` | P0 | everywhere | walking with something held in both arms | 64 x 88 | 32, 80 | none | 8 at 16 | 1 | character | forearms turned in code |
| `vinay-talk` | P0 | everywhere | one hand moving as he speaks | 64 x 88 | 32, 80 | none | 6 at 8 | 1 | character | forearm turned in code |
| `vinay-turn-wheel` | P0 | everywhere | turning a gate wheel | 64 x 88 | 32, 80 | none | 8 at 10 | 1 | character | grip pose of the jointed figure |
| `vinay-push` | P0 | everywhere | leaning on a pillar or a slab | 64 x 88 | 32, 80 | none | 6 at 10 | 1 | character | reach and crouch pose |
| `vinay-wade` | P0 | everywhere | walking in water to the knee | 64 x 88 | 32, 80 | none | 8 at 9 | 1 | character | walk, cut at the water |
| `vinay-sit` | P0 | everywhere | sitting on a step, a cot or a bench | 64 x 88 | 32, 80 | none | 2 at 2 | 1 | character | sit pose of the jointed figure |
| `vinay-point` | P0 | everywhere | pointing | 64 x 88 | 32, 80 | none | 3 at 10 | 1 | character | point pose |
| `vinay-staff` | P0 | everywhere | holding a bamboo staff: ready, guard, step aside, push | 64 x 88 | 32, 80 | none | 16 at 12 | 1 | character | staff poses in spar.js |
| `vinay-board` | P0 | everywhere | getting down from the bus | 64 x 88 | 32, 80 | none | 6 at 10 | 1 | character | riding pose |
| `vinay-small` | P2 | lesson, house | as a boy: stand, walk, staff | 48 x 64 | 24, 58 | none | 22 at 12 | 1 | character | PEOPLE.vinayBoy |

## The people

Each needs a silhouette of its own at 64 px. Frames: idle 4, walk 8, talk 6, and what is named. Clothes stay as they are now in src/config.js, which Arun approved.

Light: high and warm from the upper left, cool shadow falling to the lower right.

| Name | | Where | For | Size | Anchor | Footprint | Frames | Variants | Layer | Stands in for it now |
|---|---|---|---|---|---|---|---|---|---|---|
| `person-stranger` | P1 | cave, passage, gallery, divide, pool, court, gate, home | the woman under the hill: idle, walk, wade, kneel at the water, hold out an arm, look back | 64 x 88 | 32, 80 | none | 40 at 10 | 1 | character | PEOPLE.stranger |
| `person-kavya` | P2 | velaneri, house, village, meadow | idle, walk, talk, point, hold a paper boat | 64 x 88 | 32, 80 | none | 32 at 10 | 1 | character | PEOPLE.kavya |
| `person-amma` | P2 | velaneri, house, village, home | idle, walk, talk, sit, bow over a pot | 64 x 88 | 32, 80 | none | 28 at 10 | 1 | character | PEOPLE.amma |
| `person-dev` | P2 | velaneri, stand, gate, village | idle, walk, talk, hold a can. As friendly as anybody | 64 x 88 | 32, 80 | none | 26 at 10 | 1 | character | PEOPLE.dev |
| `person-suri` | P2 | field, village | idle, walk, talk, beat a steel plate | 64 x 88 | 32, 80 | none | 26 at 10 | 1 | character | PEOPLE.suri |
| `person-children` | P2 | field, village, meadow | two children: idle, walk, run, talk, wave | 48 x 64 | 24, 58 | none | 48 at 10 | 2 | character | PEOPLE.lali, chinna |
| `person-grandfather` | P2 | lesson | in a memory: idle, walk, staff | 64 x 88 | 32, 80 | none | 28 at 10 | 1 | character | PEOPLE.raghava |
| `person-tea-seller` | P2 | velaneri, village | idle, talk, pour | 64 x 88 | 32, 80 | none | 14 at 10 | 1 | character | PEOPLE.teaSeller |
| `person-pot-woman` | P2 | velaneri, village | idle, walk, talk, with a pot on her hip | 64 x 88 | 32, 80 | none | 20 at 10 | 1 | character | PEOPLE.potWoman |
| `person-watchman` | P2 | yard, gate | idle, walk with a torch, look round, stagger, sit down | 64 x 88 | 32, 80 | none | 34 at 10 | 2 | character | PEOPLE.guards in patrol.js |
| `person-drivers` | P2 | stand, yard | idle, talk, lean on a tanker | 64 x 88 | 32, 80 | none | 14 at 10 | 3 | character | PEOPLE.driver looks in stand.js |
| `person-villagers` | P3 | village, meadow, velaneri | idle and walk, for the edges of a crowd | 64 x 88 | 32, 80 | none | 12 at 10 | 4 | character | PEOPLE.farmer, neighbour |

## Things he uses

These are seen first after Vinay, so they keep a clear outline and the warmest light. Moving parts are separate pictures.

Light: dim and even, faint from above, no lamp painted in; or warm from the window at the upper left; or high and warm from the upper left, cool shadow falling to the lower right; or dim and cool from the upper left, no lamp painted in (the game adds lamplight).

| Name | | Where | For | Size | Anchor | Footprint | Frames | Variants | Layer | Stands in for it now |
|---|---|---|---|---|---|---|---|---|---|---|
| `stone-round` | P0 | valley | the round stone, to carry | 16 x 15 | 8, 11 | 0.5 x 0.5 | 1 | 1 | depth-sorted | drawStone round |
| `stone-thick` | P0 | valley | the thick stone, to carry | 16 x 15 | 8, 11 | 0.6 x 0.5 | 1 | 1 | depth-sorted | drawStone thick |
| `stone-flat` | P0 | valley | the thin flat stone, to carry and to wedge | 18 x 12 | 9, 8 | 0.7 x 0.5 | 1 | 1 | depth-sorted | drawStone flat |
| `compass` | P0 | valley, cave, passage, gallery, divide, pool, court, gate, home | brass compass: on edge, lying, and in a hand | 12 x 13 | 6, 10 | none | 1 | 3 | depth-sorted | BRASS disc in valley.js |
| `lotus-slab-raised` | P0 | valley | the lotus slab lit from below its edge, with a finished lower edge | 37 x 76 | 18, 75 | 2.6 x 0 | 1 | 1 | depth-sorted | lotus.png scaled to 74 percent |
| `gate-frame` | P0 | passage, gallery, divide, pool, yard, court | stone frame of a sluice, with grooves | 32 x 49 | 16, 41 | 1.7 x 0.5 | 1 | 1 | depth-sorted | waterworks.gateFrame |
| `gate-board` | P0 | passage, gallery, divide, pool, yard, court | the board that slides in it, wet at the foot | 20 x 32 | 10, 27 | none | 1 | 1 | depth-sorted | waterworks.gateBoard |
| `wheel-stone` | P0 | passage, gallery, divide, pool | a stone wheel on a post, eight positions in one eighth turn | 20 x 36 | 10, 31 | 1 x 0.4 | 8 | 1 | depth-sorted | waterworks.wheelPost |
| `wheel-iron` | P0 | yard, court, divide | an iron wheel on a stem, eight positions | 20 x 34 | 10, 29 | 0.9 x 0.4 | 8 | 1 | depth-sorted | waterworks.ironWheel |
| `great-drum` | P0 | gallery | the drum the race turns: sixteen positions | 86 x 102 | 43, 81 | 3 x 3 | 16 | 1 | depth-sorted | gallery.js drum |
| `turning-pillar` | P0 | court | a pillar that turns, four carved sides and between | 38 x 95 | 19, 86 | 1.3 x 1.3 | 12 | 3 | depth-sorted | carving.turning |
| `brass-lever` | P0 | court, gate | a lever: up, half way, down | 14 x 28 | 7, 25 | 0.5 x 0.4 | 5 | 1 | depth-sorted | carving brassLever |
| `latch` | P0 | gate | a stone latch: shut, lifting, open | 18 x 25 | 9, 21 | 0.8 x 0.4 | 5 | 2 | depth-sorted | gate.js latches |
| `puzzle-box` | P0 | house, home | the box with three discs, on a table | 18 x 17 | 9, 13 | none | 1 | 2 | depth-sorted | interior.puzzleBox |
| `puzzle-box-close` | P0 | house | the box close up: body, lid, and three discs of eight signs | 336 x 184 | 168, 183 | none | 5 | 1 | close-up | box.js |
| `paper-boat` | P0 | velaneri, cave, pool, village, meadow | a blue paper boat, eight headings, easy to see on red earth and on dark water | 14 x 14 | 7, 11 | none | 8 | 1 | depth-sorted | props.paperBoat |
| `valve` | P0 | velaneri, village | the channel's valve and its stone: choked, brushed, open | 20 x 23 | 10, 18 | 0.8 x 0.6 | 1 | 3 | depth-sorted | velaneri.drawValve |
| `boards` | P0 | velaneri, village | the wooden board across the channel, in each place it can stand | 20 x 23 | 10, 18 | none | 1 | 3 | depth-sorted | velaneri.drawBoard |
| `trapdoor` | P0 | yard | the plate that goes down: shut, open | 38 x 22 | 19, 13 | 1.4 x 1.2 | 1 | 2 | depth-sorted | depot.hatch |
| `staff` | P0 | house, lesson, yard, gate | a bamboo staff, leaning and lying | 6 x 45 | 3, 44 | none | 1 | 2 | depth-sorted | interior.staffs, depot.staff |
| `pot-buried` | P0 | home | an old clay pot: in the wall, in his hands, set down | 18 x 21 | 9, 17 | 0.6 x 0.6 | 1 | 3 | depth-sorted | props.pot in home.js |
| `lantern-shelf` | P0 | house, field | the lantern standing by itself, lit and unlit | 10 x 15 | 5, 13 | none | 1 | 2 | depth-sorted | props.lantern |

## Forest

Shared by every place out of doors on the hill. Paint broad leaf masses first and the few bright leaves last.

Light: dim and cool from the upper left, no lamp painted in (the game adds lamplight).

| Name | | Where | For | Size | Anchor | Footprint | Frames | Variants | Layer | Stands in for it now |
|---|---|---|---|---|---|---|---|---|---|---|
| `banyan-old` | P1 | fork, valley, title | a second banyan, wider, with a hollow | 86 x 216 | 43, 195 | 2 x 2 | 1 | 1 | depth-sorted | night countryside trees |
| `tree-forest` | P1 | field, fork, valley | tall trees for behind: three crowns | 58 x 167 | 29, 153 | 0.8 x 0.8 | 1 | 3 | depth-sorted | countryside.kindOf trees |
| `root-arch` | P1 | fork, valley | roots wound into an arch he walks through, back half and front half apart | 86 x 119 | 43, 98 | none | 1 | 2 | depth-sorted | capsules in illustrated/valley.js |
| `root-curtain` | P1 | fork, valley, passage | hanging roots: closed, parted | 50 x 94 | 25, 82 | none | 4 | 2 | depth-sorted | terrain.hanging |
| `fern-small` | P1 | fork, valley, cave, passage | low ferns without flowers | 34 x 33 | 17, 25 | none | 1 | 3 | depth-sorted | fern.png cut down |
| `broadleaf` | P1 | valley, fork | taro and turmeric leaves | 44 x 49 | 22, 38 | none | 1 | 3 | depth-sorted | banana.png |
| `foreground-leaves` | P1 | valley, fork, field | dark leaves close to us, cut off at the bottom edge | 72 x 88 | 36, 70 | none | 1 | 4 | foreground | fern.png and banana.png darkened |
| `moss-hangings` | P3 | valley, cave, passage | moss for the lip of a wall, in lengths that join | 28 x 17 | 14, 16 | none | 1 | 4 | depth-sorted | painted in code |
| `leaves-fallen` | P3 | fork, valley, field | fallen leaves in twos and threes | 24 x 13 | 12, 7 | none | 1 | 5 | ground | none |

## Rock and cut stone

The boulders and the broken wall already supplied set the look. These let a hill or a hall be built without seams.

Light: dim and even, faint from above, no lamp painted in.

| Name | | Where | For | Size | Anchor | Footprint | Frames | Variants | Layer | Stands in for it now |
|---|---|---|---|---|---|---|---|---|---|---|
| `cliff-left` | P1 | fork, valley, cave, passage | rock face looking down-left, 3 units wide, joins itself left and right | 42 x 100 | 21, 99 | 3 x 0 | 1 | 4 | depth-sorted | paint.cliff, terrain.rockFace |
| `cliff-right` | P1 | fork, valley, cave, passage | rock face looking down-right, joins itself | 42 x 100 | 21, 99 | 3 x 0 | 1 | 4 | depth-sorted | paint.cliff, terrain.rockFace |
| `cliff-top` | P1 | fork, valley | the grown edge along the top of a cliff | 58 x 43 | 29, 29 | none | 1 | 3 | depth-sorted | terrain.mossy |
| `river-stones` | P1 | valley, cave, fork | single stones for a water's edge, dry above and wet below | 32 x 30 | 16, 22 | 1.2 x 1 | 1 | 6 | depth-sorted | cut out of boulders.png and wall.png |
| `granite-block` | P1 | passage, gallery, divide, pool, court, gate | dressed blocks: long, square, corner, broken | 44 x 39 | 22, 28 | 2 x 1 | 1 | 4 | depth-sorted | granite.wall |
| `granite-wall` | P1 | passage, gallery, divide, pool, court, gate | wall of courses, 4 units wide, joins itself | 57 x 80 | 28, 79 | 4 x 0 | 1 | 3 | depth-sorted | granite.wall |
| `granite-pillar` | P1 | passage, gallery, court, gate | octagonal pillar on a square foot: whole, chipped, fallen | 34 x 97 | 17, 89 | 1.2 x 1.2 | 1 | 3 | depth-sorted | granite.pillar |
| `granite-doorway` | P1 | passage, gallery, divide, pool, court | plain stone doorway | 42 x 76 | 21, 75 | 3 x 0.8 | 1 | 1 | depth-sorted | granite.surround |
| `broken-arch` | P1 | passage | the arch the channel goes under, back and front apart | 86 x 123 | 43, 102 | 5 x 1 | 1 | 1 | depth-sorted | passage.js arch |
| `floor-slabs` | P1 | passage, gallery, divide, pool, court, gate | stone floor, calm in the middle of each slab | 114 x 57 | 57, 29 | none | 1 | 2 | ground | terrain.slab |
| `steps-stone` | P1 | court, title, passage | a flight of tank steps, 4 wide by 5 deep, joins itself | 100 x 85 | 50, 60 | 4 x 3 | 1 | 2 | depth-sorted | title.js and court.js steps |
| `slab-bridge` | P1 | valley, divide, passage | granite slab bridge: a span, a pier, an end | 74 x 48 | 37, 30 | 3 x 2.2 | 1 | 3 | depth-sorted | blocks in illustrated/valley.js, waterworks.slabBridge |
| `channel-lining` | P1 | passage, gallery, divide, pool, court | the two walls and floor of a cut channel | 64 x 45 | 32, 29 | 3 x 1.4 | 1 | 3 | depth-sorted | waterworks.makeBed |
| `trough` | P1 | gallery, divide, pool | stone trough and spout | 34 x 31 | 17, 23 | 1.6 x 0.8 | 1 | 2 | depth-sorted | waterworks.trough |
| `stepping-stones` | P1 | divide, cave | stones to cross on: dry, awash | 26 x 18 | 13, 12 | none | 1 | 4 | depth-sorted | waterworks.steppingStone |

## Carved stone

Kakatiya and Vijayanagara work, worn by water. One maker's hand throughout, and no invented script.

Light: dim and even, faint from above, no lamp painted in.

| Name | | Where | For | Size | Anchor | Footprint | Frames | Variants | Layer | Stands in for it now |
|---|---|---|---|---|---|---|---|---|---|---|
| `relief-yali` | P1 | court | yali bracket | 30 x 46 | 15, 39 | 1.4 x 0.6 | 1 | 2 | depth-sorted | carving.yali |
| `relief-elephants` | P1 | court, gate | band of elephants, joins itself | 42 x 14 | 21, 13 | 3 x 0 | 1 | 1 | depth-sorted | carving elephants |
| `relief-signs` | P1 | court, gate, passage | the eight signs, as in pictures.js: lit, unlit | 11 x 14 | 5, 13 | 0.8 x 0 | 1 | 16 | depth-sorted | carving.sign |
| `shrine` | P1 | court | small shrine with a lamp niche | 52 x 88 | 26, 75 | 2 x 1.6 | 1 | 1 | depth-sorted | carving.shrine |
| `relief-figures` | P1 | court | the carving in Chapter V. Read STORY.md before painting it | 48 x 52 | 24, 51 | 3.4 x 0 | 1 | 1 | depth-sorted | court.js relief |
| `relief-gate` | P1 | gate | the old gate with its relief, two leaves | 57 x 83 | 28, 82 | 4 x 0.6 | 1 | 2 | depth-sorted | gate.js |
| `bronze-lamp` | P3 | court, gate, title | a standing lamp, unlit | 16 x 35 | 8, 31 | 0.5 x 0.5 | 1 | 1 | depth-sorted | none |

## Velaneri

velaneri.webp sets the look: red earth, lime wash, clay tiles. The dry village and the green one share buildings; only plants, ground and channel change.

Light: high and warm from the upper left, cool shadow falling to the lower right.

| Name | | Where | For | Size | Anchor | Footprint | Frames | Variants | Layer | Stands in for it now |
|---|---|---|---|---|---|---|---|---|---|---|
| `house-tiled` | P1 | velaneri, village, stand, field, meadow | tiled houses with a raised porch: four, and each from the back | 156 x 165 | 78, 126 | 6 x 5 | 1 | 8 | depth-sorted | countryside.house, props.roof |
| `house-grandfather` | P1 | velaneri, village, meadow | Grandfather's House from the lane and from the fields | 198 x 196 | 99, 147 | 8 x 6 | 1 | 2 | depth-sorted | velaneri.js, meadow.js house |
| `house-door` | P1 | velaneri, village | the painted door: shut, open | 20 x 45 | 10, 44 | 1.4 x 0 | 1 | 2 | depth-sorted | props.door |
| `well` | P1 | velaneri, village | the village well with its pulley | 64 x 84 | 32, 68 | 2.2 x 2.2 | 1 | 1 | depth-sorted | props.well |
| `neem` | P1 | velaneri, village, meadow | the neem: dry, green. Trunk and crown apart so the crown can stir | 86 x 199 | 43, 178 | 1 x 1 | 4 | 2 | depth-sorted | props.neem |
| `tea-stall` | P1 | velaneri, village | tea stall with awning | 84 x 100 | 42, 79 | 3.4 x 2.4 | 1 | 1 | depth-sorted | props.teaStall |
| `water-tank` | P1 | velaneri, village | the concrete tank with the Vardhana mark | 74 x 113 | 37, 95 | 2.6 x 2.6 | 1 | 1 | depth-sorted | props.tank |
| `channel-dry` | P1 | velaneri, village, meadow | the village channel, dry and running, straight and bent | 60 x 39 | 30, 24 | 3 x 1.2 | 1 | 6 | depth-sorted | velaneri.js channel |
| `wall-lane` | P1 | velaneri, village, stand, field, meadow | low lane wall, end and corner | 50 x 44 | 25, 32 | 3 x 0.5 | 1 | 4 | depth-sorted | countryside.wall |
| `earth-red` | P1 | velaneri, village, stand, field, meadow | red earth: open ground, trodden way, edge of grass | 170 x 85 | 85, 43 | none | 1 | 3 | ground | look/paint.js |
| `tree-country` | P1 | velaneri, village, stand, field, meadow | palmyra, tamarind and thorn: dry and green | 58 x 167 | 29, 153 | 0.7 x 0.7 | 1 | 6 | depth-sorted | countryside.kindOf |
| `shrub-country` | P1 | velaneri, village, stand, field, meadow | shrubs: dry and green | 38 x 36 | 19, 27 | 1.4 x 1.2 | 1 | 6 | depth-sorted | props.shrub |
| `fence` | P1 | velaneri, field, stand, meadow | thorn, slab and bamboo fence, and the bamboo gate | 34 x 36 | 17, 28 | 2 x 0.3 | 1 | 4 | depth-sorted | countryside.fence, slabFence, bambooGate |
| `bus` | P1 | velaneri | the country bus: door shut and open | 170 x 155 | 85, 113 | 9 x 3 | 2 | 2 | rider | props.busSprite |
| `poles-wires` | P1 | velaneri, stand, yard | electric poles; the wires stay in code | 12 x 127 | 6, 124 | 0.4 x 0.4 | 1 | 2 | depth-sorted | countryside.pole |
| `yard-things` | P3 | velaneri, village, meadow | clay pots, steel pots, bench, bicycle, washing, cart, milestone | 40 x 48 | 20, 38 | 1.8 x 1 | 1 | 9 | depth-sorted | props.pot, bench, bicycle, cloth; countryside.cart, milestone |
| `muggu` | P3 | velaneri, village, house | muggu in rice flour on a threshold | 46 x 23 | 23, 12 | none | 1 | 3 | ground | velaneri.js |
| `haystack` | P3 | velaneri, field, meadow, house | haystack | 68 x 76 | 34, 59 | 2.4 x 2.4 | 1 | 1 | depth-sorted | countryside.haystack |

## Grandfather's House, inside

Seen with the roof lifted off. Lit by one window by day and one lamp by night, so paint them in plain daylight and let the game do the night.

Light: warm from the window at the upper left.

| Name | | Where | For | Size | Anchor | Footprint | Frames | Variants | Layer | Stands in for it now |
|---|---|---|---|---|---|---|---|---|---|---|
| `wall-lime` | P1 | house, home | lime-washed wall, 3 wide, with a stain and without; the opened place by the window | 42 x 59 | 21, 58 | 3 x 0 | 1 | 4 | depth-sorted | props.plaster |
| `window-barred` | P1 | house, home | barred window, open and shut | 20 x 28 | 10, 27 | 1.4 x 0 | 1 | 2 | depth-sorted | props.windowBars |
| `floor-oxide` | P1 | house, home | red oxide floor, worn along the way he walks | 114 x 57 | 57, 29 | none | 1 | 1 | ground | house.js floor |
| `desk-grandfather` | P1 | house, home | desk with papers, drawer shut and open | 52 x 50 | 26, 37 | 2.4 x 1.2 | 1 | 2 | depth-sorted | interior.desk |
| `bookshelf` | P1 | house, home | bookshelf | 38 x 67 | 19, 58 | 2 x 0.6 | 1 | 1 | depth-sorted | interior.bookshelf |
| `cot` | P1 | house, home | rope cot | 58 x 44 | 29, 30 | 2.6 x 1.4 | 1 | 1 | depth-sorted | interior.cot |
| `trunk` | P1 | house, home | tin trunk: shut, open | 32 x 30 | 16, 22 | 1.4 x 0.8 | 1 | 2 | depth-sorted | interior.trunk |
| `room-things` | P3 | house, home | chair, low table, mat, photographs, calendar, oil lamp, parcel, tiles, rubble | 30 x 32 | 15, 25 | 1.2 x 0.8 | 1 | 10 | depth-sorted | interior.chair to interior.calendar |

## The night field

Dark, with one warm lamp on the platform.

Light: dim and cool from the upper left, no lamp painted in (the game adds lamplight); or high and warm from the upper left, cool shadow falling to the lower right.

| Name | | Where | For | Size | Anchor | Footprint | Frames | Variants | Layer | Stands in for it now |
|---|---|---|---|---|---|---|---|---|---|---|
| `millet` | P1 | field | standing millet in clumps, still and parting | 30 x 53 | 15, 46 | none | 3 | 4 | depth-sorted | night.millet |
| `watch-platform` | P1 | field | platform on poles with a ladder | 86 x 130 | 43, 109 | 3 x 3 | 1 | 1 | depth-sorted | night.platform |
| `boar` | P2 | field, fork | boar: stand, root, trot. Two directions, mirrored | 34 x 38 | 17, 30 | 1.6 x 0.8 | 18 at 10 | 2 | character | night.boar |
| `paddy` | P1 | meadow | rice in a flooded field: seedlings, grown | 58 x 46 | 29, 32 | none | 2 | 4 | depth-sorted | meadow.js rice |
| `field-bund` | P1 | meadow, field | raised earth edge between fields | 54 x 34 | 27, 21 | 3 x 0.8 | 1 | 3 | depth-sorted | terrain.carved |

## The company's things

Plain working machinery, used and looked after. Nothing about it should look wicked.

Light: dim and cool from the upper left, no lamp painted in (the game adds lamplight).

| Name | | Where | For | Size | Anchor | Footprint | Frames | Variants | Layer | Stands in for it now |
|---|---|---|---|---|---|---|---|---|---|---|
| `tanker` | P1 | stand, yard, village | water tanker: parked, filling, from both sides | 156 x 148 | 78, 109 | 8 x 3 | 1 | 3 | depth-sorted | depot.tanker |
| `pump-motor` | P1 | court | pump and motor bolted to old stone: still, running | 58 x 63 | 29, 49 | 2.4 x 1.6 | 3 | 2 | depth-sorted | carving.motor |
| `pipe` | P1 | yard, court, gate, stand | pipe: straight, elbow, tee, valve, bracket | 54 x 39 | 27, 26 | 3 x 0.7 | 1 | 6 | depth-sorted | carving.pipe, depot.pipes |
| `tin-shed` | P1 | stand, yard | tin hut with a lit window | 100 x 109 | 50, 84 | 4 x 3 | 1 | 2 | depth-sorted | depot.tinShed |
| `fence-wire` | P1 | yard | wire fence and gate | 44 x 61 | 22, 50 | 3 x 0.1 | 1 | 3 | depth-sorted | depot.wire |
| `lamp-post` | P1 | yard, stand | yard lamp: on, off | 12 x 93 | 6, 90 | 0.4 x 0.4 | 1 | 2 | depth-sorted | depot.lampPost |
| `depot-things` | P3 | stand, yard | drums, crates, gauge, stencilled boards, blue plastic sheet on poles | 38 x 43 | 19, 34 | 1.6 x 1 | 1 | 8 | depth-sorted | depot.drums, crates, gauge, stencil |

## Animals

Small, slow and few.

Light: high and warm from the upper left, cool shadow falling to the lower right.

| Name | | Where | For | Size | Anchor | Footprint | Frames | Variants | Layer | Stands in for it now |
|---|---|---|---|---|---|---|---|---|---|---|
| `buffalo` | P2 | velaneri, meadow | buffalo: stand, chew, tail | 50 x 59 | 25, 47 | 2.4 x 1 | 6 at 6 | 1 | depth-sorted | countryside.buffalo |
| `goat` | P2 | velaneri, village, meadow | goat: stand, graze, walk | 26 x 34 | 13, 28 | 1.2 x 0.6 | 10 at 8 | 1 | depth-sorted | countryside.goat |
| `hens-crows` | P3 | velaneri, village, stand | hen, crow, mynah: stand, peck, fly | 16 x 18 | 8, 14 | none | 10 at 8 | 3 | depth-sorted | countryside.hen, crow; birds |
| `dog-sleeping` | P2 | velaneri, village | the sleeping dog: breathe, lift an ear | 30 x 23 | 15, 16 | 1.3 x 0.7 | 4 at 3 | 1 | depth-sorted | props.sleepingDog |
| `bats` | P3 | cave, passage | bats: hang, fly | 14 x 14 | 7, 11 | none | 4 at 12 | 1 | depth-sorted | effects bats |

## Distance

Painted once behind each place, low in contrast, never the brightest thing. No parallax.

Light: high and warm from the upper left, cool shadow falling to the lower right; or dim and cool from the upper left, no lamp painted in (the game adds lamplight); or dim and even, faint from above, no lamp painted in.

| Name | | Where | For | Size | Anchor | Footprint | Frames | Variants | Layer | Stands in for it now |
|---|---|---|---|---|---|---|---|---|---|---|
| `hills-day` | P1 | velaneri, village, meadow, stand | the bare hill and the fields under it | 640 x 200 | 320, 199 | none | 1 | 2 | distance | countryside.js |
| `hills-night` | P1 | field, fork, yard | the same hill by night | 640 x 200 | 320, 199 | none | 1 | 1 | distance | field.js |
| `cave-depth` | P1 | cave, passage, gallery, divide, pool, court, gate | dark galleries going back, to fade into black | 480 x 200 | 240, 199 | none | 1 | 3 | distance | black |

## Water and effects

The simulation stays in code. These would only replace the marks it draws with.

Light: dim and even, faint from above, no lamp painted in.

| Name | | Where | For | Size | Anchor | Footprint | Frames | Variants | Layer | Stands in for it now |
|---|---|---|---|---|---|---|---|---|---|---|
| `fall-strands` | P1 | valley, cave, pool | falling water in strands, a loop that joins top to bottom | 28 x 69 | 14, 68 | none | 8 at 10 | 3 | effect | falls() in illustrated/valley.js |
| `foam` | P3 | valley, cave, pool, divide | foam where water lands: a loop | 50 x 26 | 25, 14 | none | 8 at 8 | 2 | effect | foam in code |
| `lamp-flames` | P3 | house, field, court, title | small flame: a loop | 6 x 10 | 3, 9 | none | 6 at 10 | 1 | effect | effects flame |

## Pictures in dialogue and diary

Shown at 56 x 36 now, small and square-edged. Repaint at twice that.

Light: high and warm from the upper left, cool shadow falling to the lower right.

| Name | | Where | For | Size | Anchor | Footprint | Frames | Variants | Layer | Stands in for it now |
|---|---|---|---|---|---|---|---|---|---|---|
| `diary-pictures` | P3 | everywhere | the small pictures beside dialogue and in the diary, one for each subject in pictures.js | 112 x 72 | 0, 0 | none | 1 | 40 | interface | pictures.js |

## By chapter

**Chapter I**

- `velaneri`: person-kavya, person-amma, person-dev, person-tea-seller, person-pot-woman, person-villagers, paper-boat, valve, boards, house-tiled, house-grandfather, house-door, well, neem, tea-stall, water-tank, channel-dry, wall-lane, earth-red, tree-country, shrub-country, fence, bus, poles-wires, yard-things, muggu, haystack, buffalo, goat, hens-crows, dog-sleeping, hills-day
- `house`: vinay-small, person-kavya, person-amma, puzzle-box, puzzle-box-close, staff, lantern-shelf, muggu, haystack, wall-lime, window-barred, floor-oxide, desk-grandfather, bookshelf, cot, trunk, room-things, lamp-flames

**Chapter II**

- `field`: person-suri, person-children, lantern-shelf, tree-forest, foreground-leaves, leaves-fallen, house-tiled, wall-lane, earth-red, tree-country, shrub-country, fence, haystack, millet, watch-platform, boar, field-bund, hills-night, lamp-flames
- `fork`: banyan-old, tree-forest, root-arch, root-curtain, fern-small, broadleaf, foreground-leaves, leaves-fallen, cliff-left, cliff-right, cliff-top, river-stones, boar, hills-night
- `valley` (painted, still wanting): stone-round, stone-thick, stone-flat, compass, lotus-slab-raised, banyan-old, tree-forest, root-arch, root-curtain, fern-small, broadleaf, foreground-leaves, moss-hangings, leaves-fallen, cliff-left, cliff-right, cliff-top, river-stones, slab-bridge, fall-strands, foam
- `cave`: person-stranger, compass, paper-boat, fern-small, moss-hangings, cliff-left, cliff-right, river-stones, stepping-stones, bats, cave-depth, fall-strands, foam

**Chapter III**

- `passage`: person-stranger, compass, gate-frame, gate-board, wheel-stone, root-curtain, fern-small, moss-hangings, cliff-left, cliff-right, granite-block, granite-wall, granite-pillar, granite-doorway, broken-arch, floor-slabs, steps-stone, slab-bridge, channel-lining, relief-signs, bats, cave-depth
- `gallery`: person-stranger, compass, gate-frame, gate-board, wheel-stone, great-drum, granite-block, granite-wall, granite-pillar, granite-doorway, floor-slabs, channel-lining, trough, cave-depth
- `divide`: person-stranger, compass, gate-frame, gate-board, wheel-stone, wheel-iron, granite-block, granite-wall, granite-doorway, floor-slabs, slab-bridge, channel-lining, trough, stepping-stones, cave-depth, foam
- `pool`: person-stranger, compass, gate-frame, gate-board, wheel-stone, paper-boat, granite-block, granite-wall, granite-doorway, floor-slabs, channel-lining, trough, cave-depth, fall-strands, foam

**Chapter IV**

- `stand`: person-dev, person-drivers, house-tiled, wall-lane, earth-red, tree-country, shrub-country, fence, poles-wires, tanker, pipe, tin-shed, lamp-post, depot-things, hens-crows, hills-day
- `yard`: person-watchman, person-drivers, gate-frame, gate-board, wheel-iron, trapdoor, staff, poles-wires, tanker, pipe, tin-shed, fence-wire, lamp-post, depot-things, hills-night
- `lesson`: vinay-small, person-grandfather, staff

**Chapter V**

- `court`: person-stranger, compass, gate-frame, gate-board, wheel-iron, turning-pillar, brass-lever, granite-block, granite-wall, granite-pillar, granite-doorway, floor-slabs, steps-stone, channel-lining, relief-yali, relief-elephants, relief-signs, shrine, relief-figures, bronze-lamp, pump-motor, pipe, cave-depth, lamp-flames
- `gate`: person-stranger, person-dev, person-watchman, compass, brass-lever, latch, staff, granite-block, granite-wall, granite-pillar, floor-slabs, relief-elephants, relief-signs, relief-gate, bronze-lamp, pipe, cave-depth

**Chapter VI**

- `village`: person-kavya, person-amma, person-dev, person-suri, person-children, person-tea-seller, person-pot-woman, person-villagers, paper-boat, valve, boards, house-tiled, house-grandfather, house-door, well, neem, tea-stall, water-tank, channel-dry, wall-lane, earth-red, tree-country, shrub-country, yard-things, muggu, tanker, goat, hens-crows, dog-sleeping, hills-day
- `meadow`: person-kavya, person-children, person-villagers, paper-boat, house-tiled, house-grandfather, neem, channel-dry, wall-lane, earth-red, tree-country, shrub-country, fence, yard-things, haystack, paddy, field-bund, buffalo, goat, hills-day
- `home`: person-stranger, person-amma, compass, puzzle-box, pot-buried, wall-lime, window-barred, floor-oxide, desk-grandfather, bookshelf, cot, trunk, room-things

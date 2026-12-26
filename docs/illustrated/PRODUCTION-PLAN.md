# Finishing the Illustrated Edition: the plan

Approved by Arun and carried out on 26 December 2026: [MILESTONE-1.md](MILESTONE-1.md). It replaces painting frame by frame. The old list (`ASSET-PRODUCTION-LIST.md`) asks for 132 assets, 1,788 single pictures. This plan needs about 70.

## Where the 1,788 go

| How | Assets | Pictures on the old list | New pictures to paint |
|---|---|---|---|
| Drawn by the game's own code in the painted look | 66 | 409 | 0 |
| Vinay's other movements, from pictures we have | 14 | 198 | 0 |
| Reused: mirrored, recoloured or cut from what we have | 13 | 135 | 0 |
| A few pictures, then code does the rest | 39 | 1,046 | 70 |
| **All** | **132** | **1,788** | **70** |

Of the 70, 31 are people, 5 are animals and 34 are scenery. If scenery art is late, those things stay drawn by code and nothing is blocked.

## What was tried

In a scratch copy, one small shared file put every unpainted place into the painted look. 16 of 17 opened. The Chapter VI village did not: it shares Velaneri's drawing under another name, and only needs connecting. Nothing of this is in the game yet.

It works for ground, houses, stone, water, trees and machines. It also showed what must be put right:

- Boulders come out speckled, and tree crowns too thin.
- In Velaneri some things are missing or sunk into the ground (Kavya, the tank, a fence).
- Vinay is too dark at night away from a lamp.
- Everybody but Vinay is still the Classic figure. This is the largest gap, and code cannot close it.

## The reusable parts

1. **One place kit.** Any place becomes Illustrated from its Classic layout, with its own light and a few painted pieces. No place is built twice.
2. **One puppet for everybody.** Vinay's picture is already taken apart at the hips, knees, shoulders and elbows and moved by code. The same is made to work for anyone from two pictures, front and back. The other two directions are mirrored. It gives idle, walk, run, talk, point, reach, carry, crouch, wade, push and staff.
3. **Painted walks where they matter.** Vinay keeps the approved south-east walk. No other character gets painted walking frames unless the puppet plainly fails.
4. **Walking and standing the same size.** The walking frames take the head of the approved standing picture. His face then never changes size when he stops, and nothing is painted.
5. **Colour changes.** Dry to green, day to night, and different clothes for people in a crowd.

## What to paint

**People, 31.** Each: standing, arms a little away from the body, legs a little apart, nothing in the hands. One picture facing down and right, one from behind facing up and left. Same style and scale as the approved Vinay.

| Who | Pictures |
|---|---|
| The stranger | 4: two standing, two kneeling |
| Amma | 3: two standing, one sitting |
| Two children | 4 |
| Kavya, Dev, Suri, Grandfather, tea seller, woman with a pot, watchman, driver, Vinay as a boy | 2 each, 18 in all |
| Vinay sitting | 2 |

Second watchman, other drivers and villagers are recoloured from these.

**Animals, 5.** Boar (front and back), buffalo, goat, dog.

**Scenery, 34.** Trees 7 (3 forest, 1 neem, 3 country), shrubs 2, river stones 6, root arch 2, hills 1, tea stall, well, shrine, yali, elephant band, the Chapter V carving, the old gate, pillar, bronze lamp, desk, bookshelf, puzzle box close up 2, tanker, pump, compass.

## Milestones

Arun looks three times, at whole parts of the game.

| | What Arun plays | New art needed |
|---|---|---|
| **1. The whole world** | All six chapters in the painted look, start to finish. Vinay walking, standing and working at one size. Others still Classic, and the game says so | None |
| **2. Everybody** | The same, with every person and animal illustrated and moving, the two fights included | 36 |
| **3. Finished** | Painted centrepieces, light and contrast pass for each chapter, speed checked. Then: make Illustrated the default, or not | 34 |

ChatGPT can paint the people while milestone 1 is being built.

After each: every test, a playthrough from beginning to end in both editions, and Classic compared with the checkpoint, which must be identical.

## When to ask for art again

Only if it is plain at normal speed and size, and code cannot mend it: a wrong leg, a missing limb, a different face, a jump of the head. Everything else goes below.

## Polish backlog

Nothing here holds up a milestone.

| What | Note |
|---|---|
| North-west walk: arms in frames 1, 2 and 8 have another skin colour | To be matched in code in milestone 1 |
| North-west walk: small slide of the standing foot | Moved in code as far as it goes |
| Rocks in the valley repeat | River stones, milestone 3 |
| Right bank of the valley is busy near the door | Light pass, milestone 3 |
| Dark edges of the falls speckle close up | Milestone 3 |
| 40 small diary pictures stay as they are | Repaint only if Arun wants it |

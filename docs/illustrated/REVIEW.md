# The Illustrated Edition: Hidden Valley

December 2026, on `development`. **The valley was approved by Arun on 26 December 2026** as the standard for the other places. Not released. The numbers say what the machine did. They are not a judgement of the picture or of comfort.

## Try it

`node tools/serve.mjs`, open `http://127.0.0.1:5173`. Art Style is on the title and in Settings, and G turns between the editions while playing. The valley is in Chapter II; `/#compare` goes straight to it with both editions side by side.

This is the review of the valley alone. The other places followed: [MILESTONE-1.md](MILESTONE-1.md).

## What is painted

- All thirteen supplied pictures are used: arch, lotus, wall, marker, boulders, banyan, fern, banana, lantern and Vinay in four directions.
- Ground, path, rock face, moss, bridge, water and waterfall are painted in code in the same colours, because no pictures for them were supplied.
- The bridge, falls, door, compass, three stones, paths, edges and puzzle are where they were.

**Vinay is the supplied picture itself**, at its own height, 25 x 64, with no recolouring, light edge or outline. A test compares every pixel, in all four directions, with the file. When he walks, that same picture is taken apart at the hips, knees, shoulders and elbows, and moved, so he steps rather than slides. It is not a substitute for painted frames: joints can be seen when he runs, and turning goes from one picture to the next with nothing between.

![Classic and Illustrated at the near bank, on the bridge and at the door](review/classic-and-illustrated.webp)

## Beside the approved picture (`valley.webp`)

| | Honest comparison |
|---|---|
| Reached | Vinay, door, wall and leaves are the same art. Turquoise water, warm bridge, dark near corners, one clear way to the door |
| Closer than Classic, not there | Trees frame the picture on fewer sides. The root arch is thinner than the great wound roots in the painting. Rocks repeat: there is one group of boulders, cut into pieces |
| Not reached | The painting's bridge, bank and falls were each drawn as one piece. Ours are built from parts, and their edges are more regular. The ground is flatter |
| Weaker than the painting | The heap of rock on the right bank is busy, and competes with the door. The dark edges of the falls look speckled close up |
| To decide | Checked in gray, Vinay stands out less than in Classic when dark water is behind him. He is left exactly as approved. If it troubles players, the answer is lighter water or a stronger lamp behind him, not a change to him |
| On purpose | The camera, the layout and the framing are the game's. The painting's were not copied |

What would close most of the gap: `vinay-walk`, `slab-bridge`, `cliff-left`, `cliff-right`, `river-stones`, `root-arch`, `tree-forest` and `fall-strands` in [the production list](ASSET-PRODUCTION-LIST.md).

## Comfort

| Asked for | What is done |
|---|---|
| No flash, zoom or shake | One frame melts into the other in a fifth of a second. The view does not move. With Reduced Motion it is immediate |
| No parallax | None, not even behind the falls |
| Calm ground | One leafy edge between broad areas. No dither and no speckle on what he walks on |
| Few moving things | Water, falls, a few fireflies. Leaves stir as in Classic. No bloom, blur or glow |
| No trembling | The view slides exactly as in Classic, and Vinay is laid over at his exact place |

Sixty frames a second does not prove comfort. That is for Arun and for playtesters, with a long walk along the bridge and back in each edition.

## Speed, size and memory

Chromium on one Linux machine, 1440 x 900, walking about the valley. Simulated only: no physical device has been measured.

| | Classic before (`5021a26`) | Classic now | Illustrated |
|---|---|---|---|
| Frames a second | 60.0 | 60.0 | 59.9 |
| Time between frames, 95th and 99th in a hundred | 16.7, 16.8 ms | 16.7, 16.8 ms | 16.8, 16.8 ms |
| Work in a frame, middle, 95th, 99th | 1.2, 5.0, 5.7 ms | 1.2, 5.1, 5.5 ms | 2.4, 6.8, 9.9 ms |
| Highest script memory while walking | 51 MB | 54 MB | 68 MB |
| Downloaded, uncompressed, to stand in the valley | 793 KB | 820 KB | 996 KB |

| Machine slowed to a quarter | Classic | Illustrated |
|---|---|---|
| Frames a second | 59.4 | 57.5 |
| Between frames, 95th and 99th | 16.7, 16.8 ms | 16.8, 33.4 ms |

| Switching | |
|---|---|
| What Illustrated adds to the download, once, only when asked for | 176 KB in 19 files |
| First switch, download and building included | 1.5 to 2.1 s, with the game going on in Classic |
| Every later one | 1 to 16 ms, then a melt of 200 ms |
| Script memory after 40 more switches | 15.4 to 15.5 MB |

A Classic player downloads none of the pictures of the valley. Choosing in the Art Style window fetches the two small ones shown there, 81 KB. `#compare` draws both editions in every frame and still holds 60: 8 ms of work in the middle frame, 11.7 ms at the 95th.

## Tests

All 243 pass, 17 of them new, about the editions and `#compare`.

| Asked for | Checked |
|---|---|
| Switching while standing, walking, running, repeatedly, in the puzzle, carrying a stone, during dialogue, with water moving | He ends in the same place, on the same letter, in the same ripple, as in a game where nobody switched |
| Click to walk, passing behind and in front | The same spot of ground in both. His feet are never cut off |
| Reload, old saves | The choice is remembered. Old saves open, and a save never mentions it |
| Pictures that do not come, quick presses while loading | Says so, stays Classic, tries again. The last press wins |
| A place not painted | Shown as Classic and named so |
| Reduced Motion | Immediate |
| Memory | The same before and after sixty switches and after going away |
| Built in the background | The same picture as when the game is opened in that edition |

Classic was compared with `5021a26` in 26 views of all the places, and in the opening and ending films. The films are identical. In the views the only differences are in things that move with the clock (a lantern, a wheel), and the old build differs from itself there in the same way.

Not done: physical devices, Safari, Firefox, first-time players.

## What is missing

Everything is in [ASSET-PRODUCTION-LIST.md](ASSET-PRODUCTION-LIST.md) and `assets-needed.json`. In the valley itself: Vinay's movement (walk, run, crouch, reach, carry), the three stones and the compass as pictures (they are still drawn in code), the raised lotus slab with a finished lower edge, and rock, roots and trees in more than one shape.

The two small pictures in the art style choice show the valley, which is in Chapter II. A new player sees that place before getting there. It gives nothing of the story away, but it can be changed to Velaneri once Velaneri is painted.

# The Illustrated Edition, all six chapters

26 December 2026, on `development`. **Waiting for Arun's review.** It shows the campaign as it was before Upstream 02. Not released, and new players still start in Classic. The numbers say what one machine did. They are not a judgement of the picture or of comfort.

## Try it

`node tools/serve.mjs`, open `http://127.0.0.1:5173`, choose Illustrated under Art Style on the title. G turns between the editions at any time.

## What is new

- **Every place is painted**: all eighteen, and the village after the rains. The Hidden Valley's scenery is as approved, to the pixel.
- **Sixteen people**, each from two paintings, on one set of joints: they walk, talk, point, wave, reach, carry, crouch, bow and sit. Buffalo, goats, hens, crows, the dog and the boars are painted, and move a little.
- **Vinay walks in painted frames**, in all four directions, with the head of his approved standing picture. Running, carrying, reaching, wading and guarding still take that picture apart.
- **The halls stand in something**: a flooded cistern with great pillars, rock close by, and arches and stairs almost lost in the dark. It keeps still, stays dimmer than anything near him, and nothing in it looks like a way on.
- **Classic is unchanged.** Every place and moments from the opening film were compared with the version before this work, and every pixel is the same. The title and the two later films were not part of that comparison.

How the 165 supplied pictures were used: [ART-REPORT.md](ART-REPORT.md).

## Classic and Illustrated, every place

| Chapter | Pictures |
|---|---|
| I | [Velaneri, Grandfather's House](milestone-1/chapter-1.webp) |
| II | [Suri's field, the fork, the Hidden Valley, the lotus chamber](milestone-1/chapter-2.webp) |
| III | [Dry Passage, turning gallery, divided channel, memory pool](milestone-1/chapter-3.webp) |
| IV | [Bus stand, pump yard, the lesson](milestone-1/chapter-4.webp) |
| V | [The court, the last gate](milestone-1/chapter-5.webp) |
| VI | [The village, after the rains, the fields, the last house](milestone-1/chapter-6.webp) |

The pictures of Chapters V and VI show where the story goes.

## Speed

Chromium without a screen, on one Linux machine, 1440 x 900, walking about in each place, Illustrated. **Simulated only. No physical device, and neither Safari nor Firefox, has been tried.**

| Place | Frames a second | Between frames, 95th and 99th in a hundred, ms | Work in a frame, middle, 95th, 99th, ms | Fetched to stand there, KB | Script memory, MB |
|---|---|---|---|---|---|
| velaneri | 58.4 | 16.8, 33.3 | 7.0, 10.6, 31.1 | 1231 | 82 |
| house | 60.0 | 16.8, 16.8 | 2.1, 7.8, 10.0 | 1137 | 48 |
| field | 60.0 | 16.8, 16.8 | 8.2, 10.4, 11.4 | 1231 | 48 |
| fork | 60.0 | 16.8, 16.8 | 7.4, 14.0, 21.6 | 1269 | 48 |
| valley | 59.5 | 16.7, 16.8 | 7.5, 11.7, 22.0 | 1082 | 58 |
| cave | 59.5 | 16.8, 16.8 | 10.2, 15.1, 23.8 | 1381 | 48 |
| passage | 60.0 | 16.8, 16.8 | 9.9, 11.0, 13.8 | 1381 | 65 |
| gallery | 60.0 | 16.7, 16.8 | 10.4, 11.5, 14.9 | 1471 | 82 |
| divide | 60.0 | 16.8, 16.8 | 9.8, 11.2, 14.6 | 1471 | 82 |
| pool | 59.5 | 16.8, 16.8 | 9.6, 11.0, 11.3 | 1495 | 73 |
| stand | 60.0 | 16.8, 16.8 | 6.6, 10.3, 11.3 | 1424 | 61 |
| yard | 60.0 | 16.7, 16.8 | 7.9, 10.7, 11.5 | 1424 | 61 |
| lesson | 59.5 | 16.7, 16.8 | 6.6, 14.7, 31.5 | 1424 | 58 |
| court | 60.0 | 16.7, 16.8 | 9.6, 14.5, 17.7 | 1664 | 98 |
| gate | 60.0 | 16.7, 16.8 | 8.1, 10.9, 15.4 | 1639 | 78 |
| village | 59.5 | 16.8, 16.8 | 7.1, 10.2, 22.4 | 1527 | 73 |
| meadow | 60.0 | 16.8, 16.8 | 7.0, 9.4, 11.2 | 1544 | 98 |
| home | 60.0 | 16.7, 16.8 | 6.0, 10.2, 15.3 | 1433 | 48 |
| restored | 59.0 | 16.8, 33.3 | 7.4, 9.8, 23.0 | 1544 | 61 |

The same, on that machine slowed to a quarter:

| Place | Classic, frames a second | Illustrated |
|---|---|---|
| Velaneri | 53 | 44 |
| Hidden Valley | 56 | 52 |
| Dry Passage | 56 | 27 |
| Memory pool | 58 | 27 |
| Last gate | 59 | 36 |
| After the rains | 57 | 42 |

So a slow computer will feel the painted halls. Four times as many pixels are lit there. The lamps that stand still are now worked out once and kept, which took the last gate from 21 to 36 with the same picture to the pixel. Part of what is left is the next place being built while he stands still.

## Tests

The whole suite, 248 tests, on the tree of commit `5bd74ed`: **246 passed and 2 failed**. Both failures ran out of time waiting for pictures while three parts of the suite shared the machine ("if the paintings do not come" and "quick presses while it is still loading"). Run by themselves, both pass, in 3.7 and 4.5 seconds. They have not been seen to pass inside a full run on that tree.

## Left to polish

None of these stops anybody from playing. The most visible first.

1. The halls are slow on a slow computer: see Speed.
1. People other than Vinay have two paintings each, so a walk close to the camera shows that a skirt and its feet are moved, not painted.
1. Vinay changes from painted frames to the jointed picture as he starts to run.
1. The bus, the gates, wheels, levers and pipes are drawn in code in the painted colours, and look plainer than what stands round them.
1. Roots on the hall walls are smoother than the painted ones.
1. Meadow and fork have large calm areas of ground that could carry one or two more painted things.
1. The paper boat, the box and the papers seen close up are the same in both editions.
1. The title and the films are Classic in both, as decided.

What to paint next: [ASSET-PRODUCTION-LIST.md](ASSET-PRODUCTION-LIST.md).

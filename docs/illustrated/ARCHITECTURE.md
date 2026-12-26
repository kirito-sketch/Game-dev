# One game, two editions

**Classic** is drawn wholly in code. **Illustrated** is painted. There is one world, one Vinay, one camera, one clock, one journey. Only the drawing has two versions, and G turns from one to the other.

## Who does what

| File | Job |
|---|---|
| `src/presentation/art-style.js` | What the player wants, which places are painted, what has been fetched. Knows nothing of the journey |
| `src/presentation/asset-loader.js` | Fetches a place's pictures as one pack, checks their sizes, keeps them as plain colours, lets them go |
| `src/presentation/selector.js` | The two pictures to choose from, on the title and in Settings |
| `src/presentation/compare.js` | `#compare`. See [COMPARE.md](COMPARE.md) |
| `src/presentation/illustrated/valley.js` | The Hidden Valley, painted |
| `src/presentation/illustrated/places.js` | The other seventeen places, each from its Classic layout, its own light and the packs it names |
| `src/presentation/illustrated/country.js` | What those places share: painted trees, bushes and rocks, ground, stone, water, moss, and the depth under and round the halls |
| `src/presentation/illustrated/things.js` | Buildings, furniture, machines and animals. A name here is the name of the function that would have drawn it in Classic |
| `src/presentation/illustrated/cast.js` | Everybody but Vinay: one set of joints for sixteen people, from two pictures each |
| `src/presentation/illustrated/hero.js` | Vinay, from the approved picture, and his painted walk |
| `src/presentation/illustrated/paint.js`, `sprites.js`, `look.js` | Painted ground, rock and moss; laying a picture into the depth of the scene; the look they share |
| `src/presentation/steps.js`, `assets/illustrated/trial/` | `#steps`: a painted walk on trial beside the jointed one. Never fetched in ordinary play. `tools/steps.py` cuts the strips, and `incoming/` holds them as they came |
| `src/data/presentation.js` | Every word about the editions |
| `assets/illustrated/` | The packs: one sheet and one `manifest.json` each, with place, size, anchor and name. The valley keeps its single files |
| `tools/art.py` | Cuts the packs from the original paintings in `docs/illustrated/art-pack-01/`, which are never fetched |
| `tools/art-report.py` | Writes [ART-REPORT.md](ART-REPORT.md): used, not used and why, missing |

A place in `src/scenes/` keeps its colliders, route grid, entries, story and puzzle. The Illustrated file for it only gives a second way to build the scenery, the people, the small effects and the light. It has no colliders and no story, so it cannot change either.

## How it is drawn

The Illustrated Edition uses the same renderer at twice the density: `LOOK.fine` is 2, so each game pixel holds four painted ones. The camera, the walking and the pages' distances stay in game pixels, so both are framed alike. A painted picture is written pixel by pixel with a depth of its own, so Vinay passes behind a rock and in front of a post as he does in Classic. Nothing is smoothed or scaled. There is no parallax.

## How it is switched

1. G, or a choice in Settings, changes only the wish. It is kept in the browser as `koneru:art-style:v1`, apart from the save, which never mentions it.
2. The place's file and pictures are fetched if they are not there yet. What is on show stays, and the game goes on.
3. The other scenery is built behind it, at most 7 ms in each frame.
4. When everything in view is ready, one frame changes over and the old one melts away in a fifth of a second. With Reduced Motion it is immediate.

Pressing G again on the way changes the wish, and whatever is no longer wanted is dropped. If the pictures do not come, it says so, stays Classic, and tries again when asked. The note says so: Classic is never passed off as Illustrated. The films and the title are Classic always.

## How a thing is painted

`src/look.js` has `own(name, ...)`. The function that draws a thing in Classic asks it first, and if the look has a picture for that name, the picture is stood in the same place at the same size, with a depth for every pixel, and nothing more is drawn. If it has none, or says no, the thing is drawn by code in the painted colours. So a missing picture never leaves a hole, and Classic never asks for one.

People go the same way: `drawPerson` asks for `person`. `cast.js` cuts the picture at the hips, elbows and feet, puts one pose together, and keeps it. Feet stay where they are put down. The joints, the timing and the story are those of Classic.

Vinay walks in eight painted frames, chosen by the ground he has covered. South-west and north-east are mirrored. Running, carrying, reaching, wading and guarding still take his standing picture apart.

## Adding a picture

1. Name it in `THINGS` or `CAST` in `tools/art.py`: which painting, how wide, where its foot is. Run `python3 -B tools/art.py <pack>`.
2. Use it in `things.js` under the name of the Classic function, and add `if (own('name', ...)) return;` as the first line of that function. For a thing only the painted edition has, add a line to `SCENERY` in the scene's file, out of reach.
3. A place names the packs it needs in `export const ART`. Every place also has `valley` and `vinay`.
4. Run `python3 -B tools/art-report.py`, `node tools/preload.mjs` and the `editions` tests.

Anything kept from one frame to the next must depend on the look and its density, or one edition will show in the other. Tests open the valley in each edition and compare it with the one built in the background, and open every place painted.

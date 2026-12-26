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
| `src/presentation/illustrated/hero.js` | Vinay, from the approved picture |
| `src/presentation/illustrated/paint.js`, `sprites.js`, `look.js` | Painted ground, rock and moss; laying a picture into the depth of the scene; the look they share |
| `src/presentation/steps.js`, `assets/illustrated/trial/` | `#steps`: a painted walk on trial beside the one the game has. Never fetched in ordinary play. `tools/steps.py` cuts the strips, and `incoming/` holds them as they came |
| `src/data/presentation.js` | Every word about the editions |
| `assets/illustrated/valley/`, `ui/` | The pictures, with `manifest.json`: size, anchor, name |

A place in `src/scenes/` keeps its colliders, route grid, entries, story and puzzle. The Illustrated file for it only gives a second way to build the scenery, the people, the small effects and the light. It has no colliders and no story, so it cannot change either.

## How it is drawn

The Illustrated Edition uses the same renderer at twice the density: `LOOK.fine` is 2, so each game pixel holds four painted ones. The camera, the walking and the pages' distances stay in game pixels, so both are framed alike. A painted picture is written pixel by pixel with a depth of its own, so Vinay passes behind a rock and in front of a post as he does in Classic. Nothing is smoothed or scaled. There is no parallax.

## How it is switched

1. G, or a choice in Settings, changes only the wish. It is kept in the browser as `koneru:art-style:v1`, apart from the save, which never mentions it.
2. The place's file and pictures are fetched if they are not there yet. What is on show stays, and the game goes on.
3. The other scenery is built behind it, at most 7 ms in each frame.
4. When everything in view is ready, one frame changes over and the old one melts away in a fifth of a second. With Reduced Motion it is immediate.

Pressing G again on the way changes the wish, and whatever is no longer wanted is dropped. If the pictures do not come, it says so, stays Classic, and tries again when asked. In a place that is not painted yet the note says so: Classic is never passed off as Illustrated. The films and the title are Classic always.

## Adding a painted place

1. Put its pictures in `assets/illustrated/<place>/` with a `manifest.json` like the valley's. Sizes and anchors are in [the production list](ASSET-PRODUCTION-LIST.md).
2. Write `src/presentation/illustrated/<place>.js` with `dress()`, which waits for the pack and returns what the valley's returns.
3. Add one line to `PAINTED` in `art-style.js`.
4. Add the folder to `tools/bundle.mjs`, and run the `editions` tests.

Keep procedural drawing wherever a picture does not line up with the ground. Anything kept from one frame to the next must depend on the look and its density, or one edition will show in the other. A test opens the valley in each edition and compares it with the one built in the background.

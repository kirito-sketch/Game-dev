# Chapter I · Homecoming

Built on `development`, 28 December 2026, from [NEXT-CHAPTER-I.md](illustrated/NEXT-CHAPTER-I.md). Not released. The live site keeps the earlier chapter until Arun approves.

## What is played

| Place | What happens |
|---|---|
| Film, 46 s | The supplied film with its own sound. Skip, pause, mute and captions work. Fetched only on New Game |
| Landing | As approved. The chapter card follows it |
| Bus stop | The bus goes when it is out of sight. The tea seller, if he likes. The road runs on to the right |
| Village lane | Kavya, and the leaf cups he stitches badly. A dry channel, a cut slab he may look at. Over the bridge to the house |
| Courtyard | Amma asks him to listen. There is nothing to hear. The damp stain under the wall leads him up behind the house |
| Quiet channel | Leaves lie right across the bed, in the stone slot by the path, and hold the water above them. He looks, pulls them out in two goes (a little gets through after the first), stitches a cup and lets it go. The water runs, then drops from the top end |
| Courtyard again | The waterfall comes back, thin, for as long as he needs to reach it. He hears it with Amma. It stops |
| Evening indoors | The diary, the torn page, three knocks on the box, half a map, the lamp, Amma's story, Suri's plate |
| Chapter II | Out of the door, into the millet field |

Nothing is timed. The channel cannot be solved wrongly, only left; every step can be closed and opened again. Why the water stops is not said, and nobody says they know.

## How it is made

- A painted place is a **room**: `src/rooms/room.js`. The world is laid over a 1280 x 720 picture, one place in the world to one spot in the picture, so prompts, routes, saves, help and sound are the ones the rest of the game uses.
- `tools/rooms.py` cuts every picture in `assets/illustrated/chapter-one/` from the supplied paintings in `docs/illustrated/`. The walking masks and foreground layers of the bus stop and the lane were made there, from the paintings. Nothing was repainted.
- Vinay is the approved 94 pixel walk. His left is his right, mirrored.
- Words: `src/data/chapter-one.js` and `src/data/evening-dialogue.js`.
- `#upstream` is the same game with a journey of its own.
- Chapter I as released is kept in `src/released.js`, for the older tests and `#visualreview`. The game does not load it.

## Saves

A journey that was still in the old village or the old evening begins the day again at the bus stop, with its settings and hints kept. A copy of it is left under `koneru:save:v2:before`. A journey that has reached Suri's field or further goes on where it was; its paper boat is a leaf cup from then on.

## The leaf cup, later on

The paper boat is gone from the words and pictures of every chapter: the field, the cave, the memory pool, the carving, the village board, the fields, the last film, the title, the diary, the travel card. In the older places it is drawn in code (`leafCup` in `src/props.js`); close up in the cave the Illustrated Edition shows the supplied picture.

## Open, before release

1. **The film.** It has a small four-pointed mark at the lower right in every scene, which looks like the generator's own. The rights to its pictures, music and voice are not confirmed. A clean, licensed copy can take its place without a change in the code: `assets/illustrated/opening/opening.mp4`. With `FILM_CLEARED` set to false in `src/main.js`, New Game begins at the landing.
2. **Two looks.** The house indoors and everything from Chapter II on is in the earlier, smaller look, and the later country is still dry. Chapter VI comes back to the old village, with its board.
3. **Classic** has no drawing of the four painted places. A Classic player sees them painted, with a line that says so.
4. Vinay is smaller in the approved landing than at the bus stop. The dip to dark is between them.
5. Not supplied, so not shown: Kavya walking, Amma listening, the Chapter V carving with a cup.
6. The tune has been checked for length, level and joins, not listened to by a person here.
7. Not tested on Safari, Firefox, a real phone or a slow connection.

## Changed after Arun played it, 28 December 2026

- The small notes under everybody's words are gone, in every chapter. Spoken lines stay.
- In the supplied layout the leaves sat on the rim of the basin, outside the stream, and the water stopped short of the cave, the basin and the walls. `tools/rooms.py` (`BED`, `SILL`, `stream`) now lays the supplied water over the whole stone bed, folding its own pattern over where it had none, and splits it at the slot where the leaves lie. The supplied leaves are used as they are, several of them together. When it empties, the level sinks from the top end; it is never cut across.
- Released on 28 December 2026 without the film, at Arun's word. New Game begins at the landing. `.vercelignore` keeps the film off the live site. When a clean copy comes: replace the file, take that line out, and set `FILM_CLEARED` in `src/main.js` to true.
- Later the same day Arun asked for the film on the live site as it is. Its mark is still visible and its rights are still not confirmed in writing. To take it off again: set `FILM_CLEARED` to false and put the film's path in `.vercelignore`.

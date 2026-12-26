# Performance

Measured on 26 December 2026 in Chromium on one Linux machine, window 1440 x 900, walking about. "Slow" is the same machine with its processor held to a quarter of its speed. No physical device has been measured.

| Place, slow machine | Released on 25 December | Now |
|---|---|---|
| The court (Chapter V) | 19 fps | 50 fps |
| The divided channel (Chapter III) | 33 fps | 55 fps |
| Under the lotus door (Chapter II) | 42 fps | 56 fps |
| The hidden river (Chapter II) | 49 fps | 53 fps |
| The fields (Chapter VI) | 52 fps | 59 fps |
| The pump yard (Chapter IV) | 57 fps | 59 fps |
| Velaneri (Chapter I) | 58 fps | 59 fps |

On the machine at full speed every place measured already ran at about 60 and still does.

| Title ready, HTTP/2 and compressed | Before | Now |
|---|---|---|
| 40 ms there and back | 0.55 s | 0.49 s |
| 150 ms there and back | 1.05 s | 0.71 s |
| 150 ms, slow machine | 1.48 s | 1.15 s |

## What was done

- **Lamplight** (`grade` in `renderer.js`): the shape of a lamp that stands still is kept, tables are only refilled when a colour changes.
- **Still things** (`R.still`): pillars, wheels, doors, dials and the great drum are drawn once and laid down again until they move.
- **Colours** (`rampOf`): each carries its own shades.
- **Rice water and river mist**: what never changes about a spot is worked out once.
- **Loading** (`tools/preload.mjs`): the page names the 74 files the title needs, so they come together. No later chapter is among them.

The picture did not change: 756 frames in 21 places and 67 frames of the opening and the ending were compared with the released game, and every pixel was the same.

## What is left

The scenery (plants, cloth, water, animals) is drawn again eight times a second. On a slow machine that one frame takes 20 to 30 ms and can drop a frame. Spreading it over several frames is possible but touches how everything is layered, so it was left alone.

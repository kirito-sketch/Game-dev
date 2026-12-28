# The new opening, behind #upstream

A trial, on `development` only. It keeps its own journey and its own choice of look, under `koneru:upstream:`. The campaign, its saves and its films are not touched by it. Open the game with `#upstream` at the end of the address.

## First checkpoint · film to first steps, 28 December 2026

**Approved by Arun on 28 December 2026**, from New Game to the first steps. This is not approval to release it: the mark on the film, the rights and the three days are still open. Made from `docs/illustrated/koneru-opening/`, following its README. Nothing in the pictures, the film or its sound was changed.

| Moment | What happens |
|---|---|
| New Game | `opening.mp4` is fetched and played, with its own sound. Nothing of it is fetched before that |
| 0 to 46 s | The film, the captions in it and the title. Skip, pause, M, the music slider and a hidden tab all reach it |
| Then 3.3 s | `arrival.png` with the bus, still. Vinay lands, stands, listens. One footstep, no music |
| A dip to dark | The village, with the bus parked and its door shut. He stands in the same spot of the window |
| Control | Once. Kavya speaks while he can already walk. No music plays over the first steps |

- Continue goes straight to where he was.
- After Skip, Kavya's first line says why he came: three days, and still no word.
- Classic, and anybody whose film does not come or stops for eight seconds, reads the same six lines on the dark, from where the film had got to. If the painted stop does not come he is simply beside the bus.
- With Reduced Motion he is standing at once, and the pictures are cut, not faded. The film itself plays as it is.
- The parked bus goes the first time it is out of sight. It never drives.

### Left out, and why

- `vinay-0.png`, the exit pose. The bus has only a shut door, and the README says never to pass him through it.
- `home.png`. It is the target for the next review.
- The sound of the older opening: its voices, the title music, the chapter sting and the chapter card.
- `memory.js`, the twenty seconds of knocking drawn in code. This film takes its place. It is in the history at `69c4bc7`.

### For ChatGPT

- The landing sprites are 37 pixels tall and are shown about one and three quarter times as coarse as the village. The approved Vinay has a larger head and hair, so his height matches but his head does not.
- The bus, the stall and the road of the painting are not those of the village. The dip to dark hides it. One of the two has to change before the painting can be walked on.
- An open door for the bus, on the same 184 x 94 canvas, would let the exit pose be used.
- The film has a small four-pointed mark at the lower right in every scene. It looks like the generator's own. It needs a clean source before release, with the rights the README asks to be checked.
- "Three days" is draft copy, and is now in Kavya's line as well.

### What the brief changes next, not built yet

The living stream by the stop, Amma's memory of how Raghava slept to the waterfall, the quiet channel, the wet line and the leaf blockage. These take the place of the earlier tank, board and receipt boat. What can be played after the first steps is still the earlier block-out and is not up for review.

Arun approved this direction on 28 December 2026, and decided that Vinay will walk inside the painted places. Building waits for the art asked for in [WATERFALL-ASSET-BRIEF.md](illustrated/WATERFALL-ASSET-BRIEF.md).

## Where it is

`src/upstream/film.js` (the film and the captions), `arrival.js` (the landing and the parked bus), `index.js` (how it plugs in), words in `src/data/upstream.js`, pictures and film in `assets/illustrated/opening/`, tests in `tests/upstream.mjs` ("new film").

### Checked

The whole test list, 261: 256 passed at once, 5 ran out of time while the machine was busy and passed by themselves. Film skipped in each of its seven scenes, reload in the arrival, mute, pause, hidden tab, missing film, missing pictures, old saves, both editions, reduced motion, four window sizes. In the recording the first steps ran at 60 frames a second on the build machine. **Not tested:** Safari, Firefox, a phone, a slow connection.

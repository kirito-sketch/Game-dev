# Third-party notices

## Pixel Plays

Source: https://github.com/amirmushichge/pixel-plays (Cricket by Varun Vachhar, engine by Amir Mushich)

Adapted code in this repository:

| Here | From | What |
|---|---|---|
| `src/renderer.js` | `engine.js` | Projection, depth buffer, colour ramps, Bayer dither, sphere, capsule and box rasterising, projected shadows, occlusion, outlines |
| `src/renderer.js`, `src/scenes/velaneri.js` | `engine.js` | Captured leaf sprites, stepped wind and grass sway |
| `src/characters.js` | `cricket/index.html` | Two-bone limb solver and the distance-driven gait idea |
| `src/props.js` | `cricket/index.html`, `laundry/index.html` | Techniques for wall faces, bicycle line drawing and cloth waves, rewritten |
| `src/countryside.js`, `src/title.js` | `engine.js` | Captured leaf sprites, reused for the tree kinds and the banyan |
| `src/stage.js` | `engine.js` | Leaf sway and grass gusts, moved here from the village scene |
| `src/camera.js` | `engine.js` | Whole-pixel canvas scaling, extended to fill the window |

The font in `assets/font/` is original, drawn in `tools/font.py`.

No games, characters, scene layouts, images or music from Pixel Plays are included. The `.mp3` files in that
project are not MIT licensed and were not downloaded into this repository.

## Ramaraja

The Telugu name on the title screen (`src/data/lettering.js`) is a small bitmap traced from the word కోనేరు set in
Ramaraja, Copyright (c) 2012 Silicon Andhra, with Reserved Font Name 'Crimson' (Copyright (c) 2010, Sebastian Kosch),
SIL Open Font License 1.1, https://openfontlicense.org. The font file itself is not included.

## Licence for the Pixel Plays code

MIT License

Copyright (c) 2026 Amir Mushich

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

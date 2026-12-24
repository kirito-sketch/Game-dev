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
| `src/terrain.js`, `src/night.js`, `src/film/old-places.js` | `engine.js` | The same surface, dither and depth techniques, used for rivers, rock, millet and the story's places |
| `src/camera.js` | `engine.js` | Whole-pixel canvas scaling, extended to fill the window |

The font in `assets/font/` is original, drawn in `tools/font.py`.

No games, characters, scene layouts, images or music from Pixel Plays are included. The `.mp3` files in that
project are not MIT licensed and were not downloaded into this repository.

## PixelFX

Source: https://github.com/patch-gg/pixelfx (commit 5294518), including its adaptations of Sprite Fusion VFX by Hugo Duprez.

`src/effects.js` adapts how these effects move, rewritten for this renderer's world units, depth buffer, dither and colours:
ripples, splash, drip, waterfall, candle flame, fireflies, drifting fog, god rays, falling leaves, bat wing frames, landing dust,
and the ripple rings again for the knocking in rock. No effect files, sprites, fonts or demo pages were copied. The Patch Pixel
font is not covered by that licence and is not used.

## ZzFX

Source: https://github.com/KilledByAPixel/ZzFX (npm package `zzfx` 1.4.0)

The sample builder `zz()` in `src/sound/synth.js` is adapted from ZzFX: named settings instead of a list, no randomness of its own,
32 kHz. Everything round it (plucked strings, reeds, flutes, drums, noise, rooms, loops, the score) is original. No ZzFX example sounds are used.

## Kokoro-82M

Source: https://huggingface.co/hexgrad/Kokoro-82M, run through https://github.com/thewh1teagle/kokoro-onnx 0.6.1 (MIT).
The model and its voices are under the Apache License 2.0, https://www.apache.org/licenses/LICENSE-2.0.

The files in `assets/audio/voice/` are speech made offline with it by `tools/voices.py`. The model, its voices and its
code are not included here. The voices are its stock voices, alone or blended, and imitate nobody.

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

## Licence for the PixelFX code

MIT License

Copyright (c) 2026 Patch
Copyright (c) 2026 Hugo Duprez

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

## Licence for the ZzFX code

MIT License

Copyright (c) 2019 Frank Force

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

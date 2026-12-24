# KONERU: The Hidden Trail

A small isometric pixel-art adventure for the browser. The visual benchmark is [Pixel Plays](https://github.com/amirmushichge/pixel-plays): one handcrafted miniature place on warm off-white paper, drawn by a software rasteriser at 360 x 280.

Arun owns creative approval. ChatGPT works as game director, writer and story collaborator. Claude builds and tests.

## Direction, approved December 2026

The earlier Three.js forest benchmark is discontinued. `docs/archive/CLAUDE-threejs-brief.md`, `docs/RENDERING.md`, `docs/CLAUDE-START.md`, the `koneru-rendering` skill and `assets/crossing/` are kept for history only. Do not build from them, and do not return to Three.js, GLB models, rigs, shaders or a free camera without Arun's explicit approval.

## Rules

- Work on `development`. No merge to main, no production deployment, no paid services or credits, no secrets in commits.
- `kirito-sketch/koneru-gmae` is read-only. Never push there.
- Plain JavaScript modules and Canvas. No runtime dependencies and no build step.
- Everything on screen comes from the same renderer. No image assets, no pixel filter over 3D.
- The camera is fixed. One scene fits one screen.
- Keep the Pixel Plays MIT notice in `THIRD_PARTY_NOTICES.md` current when adapting more code. Never copy its games, scenes or music.
- Interface: objective, contextual prompt, dialogue, pause, restart. Every visible control works.
- Stop for Arun's review at the end of each milestone. Tests never count as visual approval.

## Story

`docs/STORY.md` is the full draft with ending spoilers, `docs/OPENING.md` the opening beats. Raghava's death is learned only in the final confrontation. Never hint at it in dialogue, saves, comments shipped to the browser, menus or file names in the runtime. Living characters speak of him in the present tense.

## Map of the code

| File | Job |
|---|---|
| `src/config.js` | Palettes, character looks, view, speeds |
| `src/renderer.js` | Projection, depth, ramps, dither, shadows, outlines, cached layers |
| `src/props.js` | Reusable village objects |
| `src/characters.js` | Bodies, gait and poses |
| `src/scenes/velaneri.js` | Layout, terrain, water pixels, ambient life, colliders |
| `src/story.js` | Puzzle state, sequences, dialogue, interactive spots |
| `src/movement.js` | Collision and click-to-walk routes |
| `src/input.js`, `src/ui.js`, `src/save.js`, `src/audio.js` | Input, interface, local save, sound cues (silent for now) |
| `src/main.js` | Loop, arrival, player, menus |

Three layers keep it fast: the static scene is baked once, plants, water and cloth redraw at 8 fps, and people, boat and bus draw every frame.

A new scene is a file in `src/scenes/` with the same exports as `velaneri.js`, plus its story file. `src/main.js` and `src/story.js` still import Velaneri directly. Add a scene switch when scene two exists.

## Commands

```bash
node tools/serve.mjs
node tests/run.mjs
node tests/perf.mjs
node tools/bundle.mjs
```

The tests need Playwright with Chromium on the module path. The game itself needs nothing installed.

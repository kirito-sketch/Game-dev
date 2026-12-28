# KONERU: The Hidden Trail

A small isometric pixel-art adventure for the browser. The visual benchmark is [Pixel Plays](https://github.com/amirmushichge/pixel-plays): handcrafted miniature places drawn by a software rasteriser. KONERU fills the whole window with its world and follows Vinay through it.

Arun owns creative approval. ChatGPT works as game director, writer and story collaborator. Claude builds and tests.

## Current narrative · Upstream 02

Read docs/STORY.md, docs/OPENING.md, docs/UPSTREAM.md, docs/PRODUCTION.md and checkpoint 22 before story or layout work. These govern new design. Older reviews, recorded scripts, code maps and tests describe the prior build. Preserve release safeguards, existing work and edition rules. The design handoff does not authorise deployment. `docs/MIGRATION.md` is the plan for getting there. Chapter I is rebuilt on `development` (`docs/CHAPTER-ONE.md`) and waits for Arun's approval to release; the later chapters are as they were, with the leaf cup in place of the paper boat. The rules below still describe the campaign as built. Where they differ from Upstream 02 (the dry country, for one), the plan says what changes.

## Direction, approved December 2026

The earlier Three.js forest benchmark is discontinued. `docs/archive/CLAUDE-threejs-brief.md`, `docs/RENDERING.md`, `docs/CLAUDE-START.md`, the `koneru-rendering` skill and `assets/crossing/` are kept for history only. Do not build from them, and do not return to Three.js, GLB models, rigs, shaders or a free camera without Arun's explicit approval.

## Rules

- Work on `development`. `main` is the live site, so merge to it only when Arun asks for that release. No paid services or credits, no secrets in commits.
- `kirito-sketch/koneru-gmae` is read-only. Never push there.
- Plain JavaScript modules and Canvas. No runtime dependencies and no build step.
- Desktop only for now. Keep what exists for phones and tablets working, but do not extend it.
- Illustrated is the look of the game, and what a new player gets, since Arun asked for it on the live site on 26 December 2026 (`FIRST` in `src/presentation/art-style.js`). Classic is one key or one menu choice away and stays exactly as it is: do not begin redesigning its characters until Arun asks. Read `docs/ART-DIRECTION.md`.
- There are two editions of one game. **Classic** is drawn wholly in code and stays as it is. **Illustrated** is painted, and only it may use pictures, all of them in `assets/illustrated/`. Both come from the same renderer, with one world, one save, one set of colliders and puzzles. An edition never has rules of its own. No pixel filter over 3D. Read `docs/illustrated/ARCHITECTURE.md` before touching either.
- Never pass Classic off as Illustrated: a place whose pictures did not come says so. Every place is painted. Chapter I's four painted places have no Classic drawing: a Classic player sees them painted, and is told so once each visit. The title and the films are still drawn as in Classic. Do not invent missing final artwork; add it to `tools/inventory.mjs`. A Classic player downloads nothing of the other edition.
- In the Illustrated Edition Vinay is the approved picture itself, pixel for pixel and at its own height (25 x 64). Never recolour, rescale or outline him. The new painted places are the one exception, approved on 28 December 2026: there he is ChatGPT's own painting of him at 94 pixels (`docs/illustrated/waterfall-pack/people/`), accepted as it is. He walks in painted frames, with the head of that picture; all his other movement takes the picture apart.
- The camera angle is fixed. It follows Vinay with a wide dead zone, and does nothing while he moves inside it. With Reduced Motion on it never scrolls: it keeps still, and one framing melts into the next. No rotation, no zoom. The world is drawn on whole pixels and the finished picture is slid by the rest, so it glides. Vinay and the bus are drawn on surfaces of their own (`R.ride`) and laid over at their exact place, so nothing trembles. The opening film alone is framed closer, with one size of pixel throughout.
- Play and the title are drawn in the look Arun approved on 26 December 2026: broad colour areas, detail in few places, no dither, light that leads to what matters, Vinay clearest of all. The films keep the older look, to the pixel. Never let one leak into the other: a place is built in the look it belongs to (`R.wearing`), and anything kept between frames must depend on the look.
- What is seen first, in this order: Vinay, things he can use, whoever is speaking or going with him, water that matters, the way, buildings, plants, distance. A new place is checked in grayscale and beside its neighbours. Never reach it with a dark sheet over everything.
- The world fills every window. No paper, no floating map, no blank pixel at any reachable position. Extend the scenery, never stretch it.
- Stop the player with things that belong there (walls, fences, water, a line of dialogue at the road's end) before an invisible edge.
- Dialogue and prompts live in `src/data/`, not in code. All current text is a working draft.
- Keep the Pixel Plays MIT notice in `THIRD_PARTY_NOTICES.md` current when adapting more code. Never copy its games, scenes or music.
- The country is dry until the water returns for good. Keep green scarce so that change can be seen.
- The whole campaign is built, from the opening to the credits, and was released on 25 December 2026. Read `docs/PRODUCTION.md` before touching it: it holds what was decided and what is left.
- Fighting is guard, step aside, push. One key and walking, no health, no game over. A miss costs ground and earns more time to answer. Nobody dies in it.
- What cannot be known yet must not be readable yet. Each later chapter, words included, is fetched only when the story comes near it (`src/chapters/`). Nothing shared may name what happens in the last ones.
- No setting of any gate may trap Vinay. A new place with water goes into the "no way to be trapped" test.
- Raghava's compass is found under the lotus door. Never put it anywhere earlier. Never hint who Nerali is before the carving in Chapter V. She is "Stranger" on screen until she says "You can call me Nerali." In code she stays the stranger: her name is only in `src/data/` and where a speaker's name is needed.
- Help goes from the place, to what is seen, to what to try, to a mark, one step at a time. Never time a puzzle out. Show Hints off means none of it, anywhere.
- Dev is liked and trusted. No music, expression or label that gives him away.
- Interface: title menu, objective, contextual prompt, one small hint at a time, dialogue, journal once the diary is found, pause, settings. Every visible control works.
- Sound is made in code, from sources that are CC0, MIT, Apache 2.0 or Unlicense only. Every third-party thing goes in `CREDITS.md`. The one music file is the village morning tune, made for the game. Never use Arun's local sound package or Pixel Plays' music. Spoken lines only for the films and Raghava's remembered words.
- Stop for Arun's review at the end of each milestone. Tests never count as visual approval.

## Story

`docs/STORY.md` is the current story with ending spoilers, `docs/OPENING.md` the opening beats. Raghava's death is learned only in the final confrontation. Never hint at it in dialogue, saves, comments shipped to the browser, menus or file names in the runtime. Living characters speak of him in the present tense.

## Map of the code

| File | Job |
|---|---|
| `src/main.js` | Title, opening and play; the list of scenes; going between them; walking and interacting; menus |
| `src/stage.js` | A place: baked sections, sorted objects, trees, grass. Every place is made with it |
| `src/scenes/velaneri.js`, `velaneri-story.js` | The village of the released Chapter I. Chapter VI still stands in it |
| `src/scenes/house.js`, `house-story.js` | Grandfather's House, and what happened there in the released Chapter I |
| `src/scenes/arrival.js` | The bus and the birds |
| `src/title.js` | The stepped tank at sunset |
| `src/scenes/field.js`, `fork.js`, `valley.js`, each with a `-story.js` | Chapter II: Suri's field at night, the fork in the hill, the hidden river |
| `src/scenes/cave.js`, `cave-story.js` | Under the lotus door: the chamber, the page, the stranger |
| `src/scenes/passage.js`, `passage-story.js` | Chapter III: the Dry Passage, and the first puzzle |
| `src/pages.js` | The torn page and the survey, laid out by hand |
| `src/closeup.js`, `jobs.js` | Small pictures over the scene (the boat, the compass); actions that take a moment |
| `src/film/film.js`, `cast.js` | Plays any reel of shots; the people in them |
| `src/film/opening.js`, `places.js` | The opening's shots, and the two places only it visits |
| `src/film/folklore.js`, `old-places.js` | Amma's story of the king and the banyan, and its two places |
| `src/effects.js` | Water rings, drips, flames, fireflies, mist, dust, leaves, bats, falling water. Adapted from PixelFX |
| `src/night.js`, `terrain.js` | Lantern light, boars, prints, millet; ground cut below the level, rivers, rock faces, hanging roots |
| `src/box.js` | The puzzle box, close up |
| `src/journal.js`, `pictures.js` | The diary, and the small drawings used there and in dialogue |
| `src/guide.js` | Help: the four steps, whether he is getting anywhere, notes about the controls |
| `src/presentation/`, `src/data/presentation.js` | The two editions: which is wanted, fetching the pictures, the choice in the menus, `#compare`, `#steps` (a painted walk on trial), and in `illustrated/` every place painted: `cast.js` for people, `things.js` for what they use, `country.js` for ground, plants, stone and depth. A thing asks `own()` in `look.js` whether the look draws it. G turns between them. See `docs/illustrated/ARCHITECTURE.md` |
| `src/playtest.js`, `playtest-count.js`, `notes.js` | `#playtest`, for watching first-time players. Fetched only when asked for, local only. See `docs/PLAYTEST.md` |
| `src/water.js`, `waterworks.js` | Water that runs through channels and gates: the rules, and the look |
| `src/companion.js` | Somebody who goes along with Vinay, wherever her water reaches, and from place to place |
| `src/alongside.js` | Puts her, her reflection and her sounds into a place. Used by every story she is in |
| `src/chapters/` | Chapters III to VI: their scenes, diary pictures and names, fetched as the story nears them |
| `src/tale.js` | What every later story shares: steps, saved state, scenes told beat by beat, asking her for help |
| `src/hall.js`, `granite.js`, `carving.js`, `depot.js` | Stone halls cut into the hill; dressed stone; the signs, pillars and shrine; pumps, tankers and yard things |
| `src/desk.js`, `books.js`, `permit.js`, `survey.js` | Papers close up: the frame, the delivery books, the order in the drawer, the survey and the compass |
| `src/patrol.js`, `spar.js` | A watchman with a torch; guard, step aside and push |
| `src/share.js` | The village board once there is water for both sides, and paper boats that sail by themselves |
| `src/scenes/gallery.js`, `divide.js`, `pool.js` | Chapter III after the passage: the turning gallery, the divided channel, the memory pool |
| `src/scenes/stand.js`, `yard.js`, `lesson.js` | Chapter IV: the bus stand, the pump yard after dark, a lesson he remembers |
| `src/scenes/court.js`, `gate.js` | Chapter V: the court under the pumps, the last gate |
| `src/scenes/village.js`, `meadow.js`, `home.js` | Chapter VI: Velaneri again (and after the rains), the fields, the last house |
| `src/film/ending.js`, `src/finale.js`, `src/data/ending.js` | The last pictures; the name, the credits and where to go from there; their words |
| `src/lab/`, `src/data/lab.js` | `#waterlab`, `#riverlab`, `#companionlab`, `#togetherlab`: rooms for trying those. Fetched only when asked for, own save. See `docs/CHAPTER-3-PROTOTYPES.md` |
| `src/look.js` | What the current look is, as hooks. `AS_FILMED` has them all empty, which is how the films are drawn |
| `src/look/index.js` | Which look the title, play and the films wear, by day and by night; the melt used for Reduced Motion |
| `src/look/paint.js`, `light.js`, `people.js` | How trees, rock, tiles, water and ground are painted; the light each place stands in; clearer people |
| `src/look/cameras.js`, `mixes.js` | How the view follows; how often music is heard and how much room sounds leave each other |
| `src/rooms/` | Chapter I's painted places: `room.js` (a picture he walks in, with its masks), `places.js` (the four), `stories.js` (what happens), `tale.js`, `water.js`, `cup.js`. Pictures in `assets/illustrated/chapter-one/`, cut by `tools/rooms.py`. See `docs/CHAPTER-ONE.md` |
| `src/data/chapter-one.js`, `evening-dialogue.js` | Every word of Chapter I |
| `src/film/homecoming.js`, `src/scenes/landing.js` | The opening film, and the approved landing |
| `src/scenes/evening-story.js` | The evening in Grandfather's House, up to Suri |
| `src/released.js` | Chapter I as released in December 2026: `/?released&test`, and `#visualreview`. Most older tests play it |
| `tools/art-test/` | The first painted place on trial, on its own page and apart from the game: serve, then open `/tools/art-test/`. What it found is in `docs/illustrated/waterfall-pack/REVIEW.md` |
| `src/review/`, `src/data/review.js` | `#visualreview`: Velaneri and the Hidden Valley, every change on its own switch, beside how it was released. Fetched only when asked for, own save. See `docs/VISUAL-REVIEW.md` |
| `src/save.js` | The journey, settings, and carrying over first-build saves |
| `src/renderer.js` | Projection, depth, ramps, dither, shadows, outlines, cached layers, lamplight, dissolves |
| `src/camera.js` | Window to view size, dead zone, following, world limits |
| `src/props.js`, `countryside.js`, `interior.js` | Reusable things: village, country, indoors |
| `src/characters.js` | Bodies, gait and poses |
| `src/config.js` | Palettes (dry and green), character looks, view, speeds |
| `src/movement.js` | Collision and click-to-walk routes |
| `src/input.js`, `ui.js`, `calm.js`, `audio.js` | Input, interface, reduced motion, the cues that announce what happens |
| `src/sound/` | What is heard. `index.js` decides, `engine.js` plays, `synth.js` makes, and `music.js`, `places.js`, `effects.js`, `voices.js` hold the settings. See `docs/AUDIO.md` |
| `assets/audio/voice/` | The spoken lines, made by `tools/voices.py` |
| `src/data/` | Every word: dialogue for each scene, `guidance.js` (help, its waits, and the lines on Continue), `opening.js` and `story.js` (lines and timing), `journal.js`, `interface.js`. `chapter-*.js` hold the later names, diary entries and heard lines |

Three layers keep it fast. A place is baked once in small sections, nearest first, the rest in spare time. Plants, water, cloth and animals in view redraw at 8 fps. People, boat and bus draw every frame. Something solid that seldom moves (a pillar, a wheel, a door) is drawn through `R.still(key, sign, draw)`, which lays the same pixels down again until `sign` changes: put everything its look depends on into `sign`. `R.remember(rect, rule)` keeps what a rule says about each spot of ground.

The Illustrated Edition is drawn at twice the density (`LOOK.fine`, `R.FINE`). The camera, input and colliders stay in game pixels or world units. Read `R.S`, `R.OX`, `R.OY` and `R.FINE` through the namespace, and multiply a length given in pixels by `R.FINE`.

All drawing uses world pixels, which can be negative, so use `Math.floor` and never `| 0`. Dither and noise are anchored to world pixels so nothing shimmers when the view moves. Read `R.pix`, `R.zb`, `R.W` and the rest through the namespace each time, because they change with the layer being drawn.

### Adding a scene

1. A place file in `src/scenes/` that exports `open()`, `people()`, `colliders`, `inBounds`, `turnBack`, `GRID`, `ENTRIES` and `drawActors`, with `light` if it needs lamplight, `over` for small effects before it, and `NIGHT = true` if it is dark there, so that Vinay's shirt is lighter. Give `makeStage` a `lit` made with `lay()` from `src/look/light.js`: pools of light on the way, the doors and what can be used, falling off to the rims. Keep it in the place's own file. Its rectangle must be at least 512 x 432 game pixels so that no window shows a blank.
2. A story file whose `makeStory` returns `S`, `things`, `available`, `update`, `restore`, `snapshot`, `objective`, `busy`, `focus` and `clue`. `clue()` names what he is looking for, as a key in `src/data/guidance.js`, or null while anything plays. Add `begin` if someone speaks first, `turnBack` for its own lines at the edges, `ahead` if the next place depends on the step, `spot(key)` if the help points somewhere special, `evidence(key)` if the place itself can show the way (return true if that replaces the glint), and `arrive(skipped)` or `resume()` for what is said on coming in or on Continue. Each thing has a `kind`: talk, look or use. If she can be there, the place also exports `HERS` (where she steps in, for each entry) and `sights` (what may catch her eye), and the story returns `companion` and `company()`. `helped(step, key)` is called when a step of help is given.
3. Its sound: an entry in `PLACES` in `src/sound/places.js`, one in `CUES` for each new cue, one in `VOICES` for each new person. The tests fail without them.
4. One line in `SCENES` in `src/main.js`, naming the scenes beside it, or for Chapters III to VI in that chapter's file in `src/chapters/`. Later stories start from `makeTale`.

Stories reach the rest of the game only through what they are given: `finish()` for the end of everything, `go(scene, entry)`, `learn(clue)`, `tell(scene, patch)`, `persist()`, `giveJournal()`, `watch(then)` for Amma's story, `chapter(card)`, `take(item)` and `has(item)` for what he carries, `tried(secs)` when he gets it wrong, `struggle()` for how far the help has got, `point(person, place, wait)` for an arm held out, `knows(scene)` for what another place has saved. A clue is learned and a step moves on only after the last line about it, or closing the game would skip it. A story may add `solids()` for things that move. Saves happen by themselves. There is one journey for each browser: no slots, accounts or servers.

A film's words and times live only in `src/data/opening.js`, `story.js` and `ending.js`. Run `node tools/cues.mjs` after changing them, and `tools/voices.py` for the lines that changed. A dialogue line may name its mood in its fourth place: happy, sad, surprised or angry.

## Commands

```bash
node tools/serve.mjs
node tests/run.mjs            # or a word from a test's name; PART=1/3 PORT=5301 runs a third
node tests/run.mjs "chapter one"   # the present Chapter I; "new film" for its film and landing
node tests/run.mjs player     # only the pretend players, in tests/player.mjs; tests/walk.mjs plays the whole game
node tests/perf.mjs
node tools/bundle.mjs           # with --review: #visualreview in one file
node tools/preload.mjs        # after adding or removing an import: the list of files in index.html
node tools/cues.mjs
node tools/thumbnails.mjs     # the two pictures in the art style choice, after either valley changes
python3 tools/steps.py assets/illustrated/incoming/<strip>.png vinay-se   # cuts a painted walk for #steps, and measures it
python3 -B tools/art.py             # cuts the packs from the paintings in docs/illustrated/art-pack-01 (or name one pack)
python3 -B tools/rooms.py            # cuts Chapter I's places from the paintings in docs/illustrated
python3 -B tools/art-report.py      # what is used, what is not and why, what is missing
node tools/inventory.mjs      # the list of pictures still to be painted
python3 tools/font.py
```

The tests need Playwright with Chromium on the module path. The font script needs `fonttools` and `brotli`, and only runs when a letter changes. The game itself needs nothing installed.

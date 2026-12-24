# KONERU • The Hidden Trail

Work on development in the new kirito-sketch/Game-dev repository. The old kirito-sketch/koneru-gmae project is read-only reference. Preserve its history, saves and assets. Never push into that project. No paid services, trials, external generation, new subscriptions, production deployment or merge to main. Use the existing free toolchain. No secrets in commits.

## Current decision

Technical feasibility only. The visual direction is approved, the implementation is open. Inspect docs/reference/bridge.png first. This is the visual target, not a game screenshot. Follow [the rendering brief](docs/RENDERING.md) for the three variants, test protocol and acceptance criteria. Track verified work in docs/CHECKLIST.md. This brief supersedes earlier visual or production plans. Read the three project skills in .claude/skills. They are optional workflows, not runtime dependencies.

## Story context

The target is a standalone browser puzzle adventure of about one hour. Present-day Velaneri in rural South India faces a water shortage. Vinay returns from Hyderabad by bus. Lakshmi Amma, his grandmother, recounts a river legend. A night patrol, wet trail and cave bring him clues about his missing grandfather Raghava. The forest crossing leads to the cave in Act II. The full spoiler draft is in docs/STORY.md. Keep it outside the runtime bundle.

Read docs/STORY.md for continuity and docs/OPENING.md for a later paper test. Treat the story as a working draft. Use assets/crossing/README.md and assets/crossing/layout.json for this trial. Run python3 tools/check_assets.py before starting. The old diary prologue, 15 levels and earlier production art are experiments. No story rewrite in this task.

## Build one real scene

Start with a clean lightweight browser project using Three.js. Python may process assets offline. If available, inspect the old engine, post effects, camera, water, movement, hero, input and tests. Reuse useful project-owned parts selectively and record origin and licence. Do not depend on the old repo being available at runtime. If inaccessible, proceed independently. No full migration.
 
Build one original South Indian forest crossing with Vinay, an elevated three-quarter camera, mossy granite bridge, cool translucent river over stones, two falls, layered tropical foliage, warm light, distance haze and a faintly glowing lotus cave. Preserve clear walking space and the proportions of the approved composition. Avoid a flat backdrop. Test a low-resolution world pass with crisp scaling and a separate sharp HUD. A pixel filter alone is insufficient. Keep a switch for comparison at native resolution.

Spawn Vinay on the left bank facing the path. Let the player immediately walk, run, stop, turn, cross both ways and reach the cave. Give him weight, stable limbs, foot contact and a restrained satchel. Test the old rig if practical. Keep the bridge deck and banks walkable, rails and obstacles solid. Support keyboard and touch, pause and reduced motion. Keep the objective “Follow the wet trail” and a contextual cave interaction ending the demo with an option to return. No dead buttons. No new levels, dialogue, voice, music, combat or inventory systems. No paid assets.

## Evidence before review

Run the project and fix failures. Deliver a runnable preview or local instructions, a real-time movement recording if possible, matching comparison stills, test results and measured performance. Include cold load, frame times, triangle counts and draw calls. Test a laptop viewport and a phone layout. Mark actual device tests separately. If a tool is unavailable report the limitation. Record what is reusable and what must change. Update docs/CHECKLIST.md and stop for Arun’s review. Do not claim visual approval from automated tests.

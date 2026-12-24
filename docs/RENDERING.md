> **Superseded, December 2026.** KONERU is now an isometric pixel-art game drawn in Canvas. Kept for history. See [CLAUDE.md](../CLAUDE.md).

# Forest crossing · Review 01

**Decision for Arun** — Which rendering treatment best matches [the approved concept](reference/bridge.png) while Vinay moves? This scene tests visual direction and controls. Approval for full production is separate.

## Build one place

1. Frame the approach from the left bank. A damp trail leads through a shaded foreground to a sunlit diagonal granite bridge. Two small falls feed a blue-green river. On the far bank, roots wrap around a lotus doorway with a faint light inside. Keep a clear silhouette around Vinay. The viewer should see the destination before reading the objective.
2. Compare elevated orthographic and long-lens perspective cameras at a similar character size. Choose one before comparing materials. Keep yaw stable, let the camera follow gently and check the view on portrait and landscape screens. No automatic orbit. Respect Reduced Motion.
3. Load the [crossing kit](../assets/crossing/README.md). Use layout.json for atlas anchors, deck and doorway dimensions. Model the banks around the ends of the deck. Use separate simple colliders for the walkable surface, rails, posts, trunks and large rocks. Check corners under diagonal input. Choose one collision convention so a pre-shrunk centre bound never has the player radius subtracted a second time.
4. Reuse a suitable project-owned Vinay rig if available. Keep his dark curls, olive shirt, brown trousers and satchel readable. If blocked, use an articulated stand-in and state what remains. Test a full stride, a reversal, stopping on the bridge and turning at the cave. Anchor feet during stance. Do not retime movement between variants.
5. Give control immediately. Show “Follow the wet trail”. Support WASD or arrows, Shift to run, E to interact and Escape to pause, with visible touch equivalents. At the threshold show “Inspect the lotus”. Reveal the three cuts nearby, then allow the player to step back and return. No inventory, dialogue or story progression. Every visible control must work.
6. Render actual 3D depth, parallax, occlusion and moving water. The concept and Blender inspection render belong outside the playable scene. Keep docs, reference paintings, tests and research catalogue out of the production asset bundle.

## Compare one variable at a time

Use one scene graph and one controller. In a review mode such as #review, expose accessible A/B/C controls, world resolution, named camera bookmarks and a repeatable traversal. Keep ordinary play uncluttered. Switching style must retain position and puzzle state. Reuse render targets and dispose replaced resources.

| Variant | Change | Preserve |
|---|---|---|
| A · Three.js baseline | Standard lit materials, conventional smooth shading, no art ramp or dither. Give it the same care as B. | Same textures, objects, exposure, sun, shadows, path, time, character and water behaviour |
| B · Painterly, starting selection | Art-direct diffuse colours by material. Cooler shade, warm exposed edges, quiet distant shapes, natural variation in ground and crowns. | Continuous gradients on faces, depth haze and water |
| C · Painterly pixel | Start from B. Add soft tonal bands to selected terrain and stone. Make subtle ordered dithering independently switchable. | Clean silhouettes, character, water, sky and interface free of dither |

First compare all three at the same internal resolution, using 640 × 360 for landscape. Then compare 480 × 270, 640 × 360, 960 × 540 and native on the leading treatment. Adapt dimensions to the viewport aspect without stretching. Keep the HUD at display resolution. Test nearest scaling and inspect slow diagonal movement for shimmer. Lock adaptive resolution during measurements. Capture identical simulation timestamps, including wind, for stills. A lower resolution by itself does not constitute C.

## Art direction in the renderer

- Work in linear colour for lighting. Convert sRGB swatches once. Apply the palette to diffuse light using normal orientation and existing shadow visibility. Keep indirect light, specular and fog separate. Check exposure before increasing saturation. Use the following as colour targets, never as a second global tint.

| Material | Deep shade | Local colour | Highlight |
|---|---|---|---|
| Neem | #193D39 | #527547 | #A6AE57 |
| Tropical understory | #153F43 | #39765A | #96BC60 |
| Red earth | #633E3A | #AD6945 | #DEAA70 |
| Granite | #494455 | #897C74 | #D5B98C |
| River | #173D50 | #387881 | #94BDB1 |
| Distant hills | #374958 | #647D83 | #99A8A0 |

- Group foliage by crown and exposure. Use shared atlas instances, darker understory and a few bright silhouettes. Watch alpha overdraw and atlas bleed. On Low, retain the main masses and sight lines. Fade an occluding foreground layer if needed. Keep flowers local to the path bend.
- Ground variation should describe use. Pack soil down the centre, accumulate leaves by roots, darken damp edges and wear the stone along the crossing. Use seeded world-space masks or vertex colours. Avoid noisy detail over the whole path.
- Keep contact shadows below boots, posts and rocks. Break up directional sunlight with foliage. Give the distant ridge overlapping shapes, lower contrast and cooler haze.
- Let stones show through the shallows. Use a coherent downstream flow, sparse streaks, foam at falls and obstructions, and a drifting leaf. Leave quiet water between events. Reuse noise samples before adding a full-screen pass.

## Research boundaries

The [Pixel Plays audit source](https://github.com/amirmushichge/pixel-plays/tree/b2202ba) informed these choices. Its engine uses five ramp entries with four available to solid figures. Study Stari Most for water streaks, Frescobol for depth and shorelines, Cricket for pose planning and grounded neighbourhood props. Keep implementations original. Do not import its CPU renderer, fixed canvas, white surround, global scripts, music or recorded assets. If substantial MIT code is actually reused, include the original copyright and full licence with the distribution and log file provenance. No dependency on either reference repository at runtime.

## Evidence required for review

- Deliver one playable build. Include reproducible setup and review controls. Provide A/B/C captures at the trailhead, bridge centre and cave. Record the same real-time walk and reversal for each if possible. Label offline captures separately.
- Test both directions, diagonal pressure on rails and end posts, shore seams, blocked rocks, cave range, exit and re-entry, rapid variant switching, pause, tab blur, lost touch, resize and Reduced Motion. Add repeatable browser checks for movement and collision. Record failures and remaining visual defects.
- Time a fixed route after warm-up. Record device, browser, viewport, internal dimensions, quality, median and p95 frame time, draw calls, triangles, cold transferred bytes and time to interactive. Aim for 60 fps desktop and 30 fps mobile. Distinguish physical phones, emulation and software rendering. If WebGL fails, report it and provide a runnable fallback for review. Never infer device results from a resized window.
- Write results and the commit tested to docs/RENDERING-RESULTS.md. List reused modules, asset gaps and one recommendation with trade-offs. Update docs/CHECKLIST.md only for verified work. Wait for Arun before expanding the scene or choosing the final treatment.

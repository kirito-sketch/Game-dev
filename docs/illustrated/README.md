# KONERU · Illustrated Edition
Hidden Valley • art test 01 • Classic remains the default

![The moonlit crossing and lotus door](valley.webp)

Vinay’s lantern should be the first thing you see. The pale bridge leads to a single lotus. Let the river move, leave the canopy mostly still, and keep the path quiet enough to spot a dropped stone.

## What's ready

[13 individual transparent PNGs](../../assets/illustrated/valley/) · [dimensions and anchors](../../assets/illustrated/valley/manifest.json)

![Isolated sprites, with an extra assembled door example](sheet.png)

The nine props include a banyan, banana plant, flowering fern, boulders, wall, survey marker, arch, movable slab and lantern. The sheet includes a composite example of the closed door. Vinay has four **idle** studies, named for screen direction. The bag mirrors between poses. Reconcile strap continuity before animating. No walk, carry, push or lantern-hand animation is included.

The three images with UI are approved visual targets, generated for this project. Layout, scale and prompts are illustrative. They are not collision maps or playable backgrounds. Sprites were generated from the Hidden Valley direction, separated, alpha cut, resized and colour reduced. No third-party pack, code, fonts or music included.

## Claude handoff

1. Read [the existing review](../VISUAL-REVIEW.md). Extend only the Hidden Valley in #visualreview on development. This experiment explicitly allows imported PNGs in the review mode only. Preserve the procedural art, existing review choices and default game. No changes to saves, audio, hints or camera in this comparison.
2. Offer Classic and Illustrated at the same camera position. Fetch the manifest and PNGs only on demand. Switch once decoded, retaining the previous style on errors. Do not reset the scene, time, input, or puzzle state. Check repeated switching for memory growth.
3. Keep the projection, depth buffer, movement, bridge, animated river, waterfall and puzzle geometry from src/scenes/valley.js. Begin with plants and rock clusters on existing non-walkable banks. Suppress only replaced decorations. Snap shared projected anchors to the same grid as the world. Disable image smoothing. Start at half source dimensions, round final sizes once, and tune to actual footprints.
4. Feet or prop bases are the default anchors. The lantern anchors at the handle. Use the marker only at the existing three cuts. The arch and slab are front studies. For a flat test composite at source scale draw the slab at (26,40) under the arch at (0,0). For gameplay align to the projected door plane, mask the moving slab and keep the compass, supporting stone, threshold and gap readable. Retain procedural geometry wherever registration fails.
5. Test Vinay separately in a stationary comparison. Keep his existing animated representation throughout walking and actions until a complete animation set exists. No sliding stills. Use an unobstructed silhouette and avoid camera-relative parallax, extra flicker or screen effects.
6. Show matched views at the near bank, bridge midpoint and door. Record one real-time walk, reversal, stop, stone pickup and style switch. Verify click targets and keyboard play, reduced motion, offline asset failure and no image requests outside review mode. Report frame times and visual trade-offs. Stop for review before expanding.

## Other locations · concept only

![Velaneri and the paper boat](velaneri.webp)

![Stepwell court and Nerali](stepwell.webp)

Keep the blue boat easy to spot on red earth. Give Kavya and Nerali different silhouettes and palettes in their production sheets.

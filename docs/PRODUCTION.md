# Upstream 02 · Production and art direction

**Design handoff only.** [Story](STORY.md) · [Map and puzzle plan](UPSTREAM.md) · [Opening](OPENING.md) · [History](STORY-CHANGES.md) · [Previous implementation notes](https://github.com/kirito-sketch/Game-dev/blob/235512ab2b2672409ed861f2055934ea3ab7372a/docs/PRODUCTION.md)

Arun owns approvals. The new chapter order governs future design. Existing gameplay, tests, recordings and reviews describe the earlier campaign. No release or save migration is approved by this document.

## Visual and sound direction

- Use the Illustrated Hidden Valley as the benchmark. Keep the locked isometric angle, broad quiet shapes, dark cool edges, warm faces and the option of reduced motion. The main contrast belongs to Vinay and one active clue. Keep Classic selectable. A new default needs approval.
- Build a forest village in layers. A canopy breaks behind tiled houses. The communal stair is the largest civic space. Show worn landing stones, pot rings, a high-water stain, domestic turns on a slate, and the forest notch. Use the running stream as a second sightline from the well. Keep the green canopy after the shortage. Change the exposed steps, channels and fields.
- Make underground rooms parts of one reservoir. Repeat the same water datum on distant pillars. Carry an aqueduct behind two playable spaces. Let a broken span reveal stairs far below. Use granite courses, Telugu village details and local plant silhouettes. Avoid floating rectangles, glittering floors and busy foreground motion.
- Start with [art pack 01](illustrated/art-pack-01/README.md). The map uses existing sprites as symbols. The round well icon stands for a new stepped public structure. Commission a multi-landing stepwell, split intake, refuge notch, channel gauges, linked cups, return spout and relief positions after layout testing. Preserve exact readable glyphs and the blue star in code.
- Separate forest rush, hollow feeder, individual drops and the pump pulse. Let silence expose the fault. Keep music sparse under navigation. Caption the knocks, gauge and cup signals. No ominous musical hint before V. No music under the final answer.

## Implementation order

1. Prototype the bus, well, feeder and house in an isolated preview. Test discovery before commissioning more paintings. Preserve the old route for comparison.
2. Define shared reach states and transitions. Prove all branches reversible, including a dry companion path. Test a prototype of the final distribution early.
3. Connect the six chapters. Relocate lesson, evidence, relief and gate beats. Audit chapter cards, film captions, journal, NPC memory, control prompts, hint text and lazy-loaded resources for premature answers.
4. Version the single browser save. Map old milestones by evidence and ability rather than chapter number. Resume from a safe equivalent if a removed puzzle was active. Preserve completed saves and user settings. Test storage denied and mid-action reloads. Keep the old save until migration succeeds.
5. Test mouse and keyboard from title to credits in both editions. Check a full film run, skips, optional hints off, slow defence, tab return, each wrong route and changes of edition. Record first-time comprehension and discomfort, performance, sound by ear, Safari and Firefox results separately. Report untested devices.
6. Review the opening and complete campaign with Arun before any live release. Archive large review recordings separately and commit lightweight evidence links.

## Exit questions

Can players point to the two outlets? Explain the difference between a blockage and extraction? Identify the culprit using evidence in V? Learn Raghava's fate only after controlling the fight? Bring water to the last house without drying the stream? A failed answer reopens its scene for revision.

---
name: koneru-playtest
description: Check bridge navigation, inputs, performance and accessibility for the KONERU prototype.
---

> The checks below were written for the discontinued bridge scene. For Velaneri, run `node tests/run.mjs` and `node tests/perf.mjs`.

Read CLAUDE.md. Walk from each bank across the bridge in both directions. Test diagonal railing pressure, running into rocks, quick reversals, stopping, tab blur, pause and touch cancellation. Verify the cave is reachable, the prompt appears in range, and the player can return. Check foreground occlusion, Reduced Motion, keyboard focus, touch targets and viewport changes. Run repeatable tests for collisions and spawn validity. Report browser, device, resolution, cold-load bytes, frame-time median and p95, triangles and draw calls using measured data. Distinguish emulation from device tests. Record motion in real time and state what could not be tested.

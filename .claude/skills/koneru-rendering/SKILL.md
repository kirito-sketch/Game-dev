---
name: koneru-rendering
description: Historical. The discontinued Three.js bridge benchmark. Do not use for current KONERU work.
---

> **Superseded, December 2026.** KONERU is now an isometric pixel-art game drawn in Canvas. Kept for history. See [CLAUDE.md](../../../CLAUDE.md).

Read CLAUDE.md and inspect docs/reference/bridge.png. Record camera, composition, warm/cool colour groups, scale and player silhouette. Compare at fixed poses on both banks and mid-bridge. Block in original geometry and collision first. Compare an elevated orthographic camera with a long-lens perspective if depth is too flat. Render the world at low internal resolution and upscale with nearest filtering. Keep HUD at display resolution. Check slow diagonal movement for shimmer and stutter. Test flowing water, depth visibility, foam, mist and foliage separately. Compare captures against the reference and report mismatches. Never substitute the concept image for the playable scene.
